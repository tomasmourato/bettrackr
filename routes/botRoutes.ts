// routes/botRoutes.ts
// Estado e ativação do bot local da Betclic (bot/). Todas as rotas reservadas a
// quem tem acesso ao bot - staff (admin/founder) ou 'botuser' (amigos que usam o
// bot sem gerir nada; ver requireBotAccess e a migração 023). A feature é
// privada (ver db/migrations/021_bot_runs.sql):
//
//   POST   /api/bot/heartbeat       -> o bot reporta uma passagem
//   GET    /api/bot/status          -> o painel lê as passagens + ativações por conta
//                                      (+ as passagens do agente de CLV, só para staff)
//   POST   /api/bot/context-token   -> ativa UMA conta: entrega um token de contexto (cifrado)
//   GET    /api/bot/context-token   -> o bot no telemóvel puxa as ativações no arranque frio
//   DELETE /api/bot/context-token   -> desativa UMA conta
//   GET    /api/bot/watch           -> o vigia do "bot parado" (pg_cron, Bearer CRON_SECRET)
//
// ÂMBITO DE CONTA (migração 024): há donos com 2+ contas na Betclic, por isso a
// ativação é por (user_id, account_id) - account_id é uma bookie_account de
// bookmaker Betclic. O bot processa todas as ativações do dono, uma por conta, e
// etiqueta as apostas com esse account_id.
//
// A identidade vem sempre do JWT (req.user.id), nunca do corpo: cada dono só vê
// e escreve o seu próprio estado, e uma conta só se aceita depois de confirmada
// como dele (ownsBetclicAccount). O único segredo que aqui passa é o token de
// contexto da Betclic (curto, do próprio dono) - e esse é guardado CIFRADO
// (lib/botCrypto.ts), nunca em claro. A chave da passkey nunca toca no servidor.

import { Router } from "express";
import pool from "../db/pool.js";
import { authenticateToken, AuthenticatedRequest } from "../middleware/authMiddleware.js";
import { requireBotAccess, AccessRequest } from "../middleware/accessMiddleware.js";
import { isStaff } from "../lib/entitlements.js";
import { activationConfigured, encryptToken, decryptToken } from "../lib/botCrypto.js";
import { resolveBotAlert, runBotWatch, runClvAgentWatch } from "../lib/botWatch.js";
import { signToken } from "./authRoutes.js";

const router = Router();

// ------------------------------------------------------------
// GET /watch - o vigia (lib/botWatch.ts): abre um alerta, com push, a quem está
// sem passagens com sucesso há mais de 1 hora - e ao staff, quando o agente de
// CLV está calado há mais de meia hora. Chamado de 10 em 10 minutos pelo
// pg_cron do Supabase (db/cron/bot-watch.sql). Fica ANTES do authenticateToken:
// não há utilizador neste pedido, a autenticação é o segredo partilhado.
// ------------------------------------------------------------
router.get("/watch", async (req, res) => {
  const secret = process.env.CRON_SECRET;
  // Fail closed: sem segredo configurado, ninguém dispara o vigia.
  if (!secret || req.headers.authorization !== `Bearer ${secret}`) {
    res.status(401).json({ error: "Não autorizado." });
    return;
  }
  try {
    const summary = await runBotWatch();
    // O agente de CLV vigia-se na mesma passagem: não há outro cron a chamar.
    // Uma falha dele não esconde o que o vigia do bot já fez.
    let clvAgent: unknown;
    try {
      clvAgent = await runClvAgentWatch();
    } catch (error: any) {
      console.error("[clv-watch] falhou:", error);
      clvAgent = { error: error?.message };
    }
    console.info("[bot-watch] passagem:", JSON.stringify({ ...summary, clvAgent }));
    res.json({ ok: true, ...summary, clvAgent });
  } catch (error: any) {
    console.error("[bot-watch] falhou:", error);
    // A tabela das notificações vem da migração 025, aplicada à mão.
    const semTabela = error?.code === "42P01";
    res.status(semTabela ? 503 : 500).json({
      ok: false,
      error: semTabela ? "Falta aplicar a migração db/migrations/025_notificacoes.sql." : error?.message,
    });
  }
});

router.use(authenticateToken);
router.use(requireBotAccess);

const RUN_COLUMNS = `
  id, started_at, duration_ms, ok, read_count, imported, error, created_at
`;

const CLV_RUN_COLUMNS = `
  id, kind, started_at, duration_ms, ok, candidates, matches, read_count, written, failures, error, created_at
`;

// As passagens do agente de CLV (agent/clv-agent.ts, gravadas pelo POST
// /api/clv/heartbeat). A tabela vem da migração 026, aplicada à mão: sem ela o
// resto do estado do bot tem de carregar na mesma, e o painel só avisa do que
// falta. Qualquer outro erro sobe - aí não é a tabela que falta, é a BD.
async function clvAgentRuns(): Promise<{ runs: unknown[]; missingTable: boolean }> {
  try {
    const r = await pool.query(
      `SELECT ${CLV_RUN_COLUMNS} FROM clv_agent_runs ORDER BY started_at DESC LIMIT 20`,
    );
    return { runs: r.rows, missingTable: false };
  } catch (err: any) {
    if (err?.code !== "42P01") throw err;
    return { runs: [], missingTable: true };
  }
}

// Coage um valor a inteiro >= 0 (o corpo vem do bot, mas validamos na mesma).
function toCount(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
}

// Lê o exp (ms) de um JWT SEM o verificar - só para não guardar/servir tokens já
// mortos. Não temos (nem precisamos) a chave pública da Betclic: quem valida o
// token a sério é o próprio login por passkey ao usá-lo.
function decodeJwtExpMs(token: string): number | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  try {
    const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
    return typeof payload.exp === "number" ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

function isExpired(expiresAt: string | Date | null): boolean {
  if (!expiresAt) return false;
  return new Date(expiresAt).getTime() <= Date.now();
}

// Marca de uma conta desativada no painel. Vai na coluna `source` e não numa nova
// para não precisar de migração. Apagar a linha não chegava: o bot trata também
// as contas que já têm cofre no dispositivo, e na passagem seguinte importava na
// mesma e voltava a ativar a conta com o token que tinha acabado de renovar.
const DISABLED = "disabled";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// A conta é do próprio dono E de bookmaker Betclic? A ativação tem de estar
// ancorada a uma bookie_account real dele - senão o bot etiquetaria as apostas
// numa conta que não é sua. (Espelha o validateAccountOwnership de betsRoutes,
// duplicado de propósito para não acoplar as rotas.) Betclic case-insensitive.
async function ownsBetclicAccount(userId: string, accountId: string): Promise<boolean> {
  const r = await pool.query(
    "SELECT 1 FROM bookie_accounts WHERE id = $1 AND user_id = $2 AND LOWER(bookmaker) = 'betclic'",
    [accountId, userId],
  );
  return r.rows.length > 0;
}

// ------------------------------------------------------------
// POST /heartbeat - o bot reporta o resultado de uma passagem.
// Corpo: { ok, startedAt, durationMs?, read?, imported?, error? }
// ------------------------------------------------------------
router.post("/heartbeat", async (req: AuthenticatedRequest, res) => {
  const b = req.body ?? {};
  if (typeof b.ok !== "boolean") {
    res.status(400).json({ error: "Campo 'ok' (boolean) obrigatório." });
    return;
  }
  const started = b.startedAt ? new Date(b.startedAt) : new Date();
  if (Number.isNaN(started.getTime())) {
    res.status(400).json({ error: "startedAt inválido." });
    return;
  }
  const durationMs = b.durationMs === undefined || b.durationMs === null ? null : toCount(b.durationMs);
  const error = b.ok ? null : typeof b.error === "string" ? b.error.slice(0, 1000) : null;

  try {
    // Grava a passagem e, na mesma ida à BD, poda as antigas (> 30 dias) para
    // a tabela não crescer sem fim - é telemetria, não histórico eterno.
    const result = await pool.query(
      `INSERT INTO bot_runs (user_id, started_at, duration_ms, ok, read_count, imported, error)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING ${RUN_COLUMNS}`,
      [req.user!.id, started.toISOString(), durationMs, b.ok, toCount(b.read), toCount(b.imported), error],
    );
    await pool.query(
      "DELETE FROM bot_runs WHERE user_id = $1 AND started_at < NOW() - INTERVAL '30 days'",
      [req.user!.id],
    );
    // Uma passagem com sucesso fecha o alerta de "bot parado" que houver em
    // aberto (lib/botWatch.ts). Nunca atira: sem a migração 025 segue na mesma.
    if (b.ok) await resolveBotAlert(req.user!.id);
    res.status(201).json({ success: true, run: result.rows[0] });
  } catch (err) {
    console.error("Erro ao gravar heartbeat do bot:", err);
    res.status(500).json({ error: "Erro ao gravar o estado do bot." });
  }
});

// ------------------------------------------------------------
// GET /status - as passagens recentes + um resumo para o painel.
// ------------------------------------------------------------
router.get("/status", async (req: AccessRequest, res) => {
  try {
    const runs = await pool.query(
      `SELECT ${RUN_COLUMNS} FROM bot_runs WHERE user_id = $1 ORDER BY started_at DESC LIMIT 20`,
      [req.user!.id],
    );
    // Última passagem bem-sucedida (para o painel dizer "última importação há X").
    const lastOk = await pool.query(
      `SELECT started_at, imported
         FROM bot_runs WHERE user_id = $1 AND ok = true ORDER BY started_at DESC LIMIT 1`,
      [req.user!.id],
    );
    const totals = await pool.query(
      `SELECT COALESCE(SUM(imported), 0)::int AS imported_total,
              COUNT(*) FILTER (WHERE ok = false)::int AS failures_30d
         FROM bot_runs WHERE user_id = $1 AND started_at > NOW() - INTERVAL '30 days'`,
      [req.user!.id],
    );
    // Ativações POR CONTA (sem decifrar o token - só metadados para o painel).
    // Join a bookie_accounts para o painel mostrar o nome da conta. Só as que
    // têm conta associada (a linha legada de account_id NULL não aparece).
    const act = await pool.query(
      `SELECT t.account_id, t.expires_at, t.source, t.updated_at, a.label, a.username
         FROM bot_context_tokens t
         JOIN bookie_accounts a ON a.id = t.account_id
        WHERE t.user_id = $1 AND t.source <> $2
        ORDER BY a.label ASC`,
      [req.user!.id, DISABLED],
    );
    const activations = act.rows.map((row) => {
      const expired = isExpired(row.expires_at);
      return {
        accountId: row.account_id,
        label: row.label,
        username: row.username ?? null,
        active: !expired,
        expired,
        expiresAt: row.expires_at ?? null,
        source: row.source ?? null,
        updatedAt: row.updated_at ?? null,
      };
    });
    // O agente de CLV é um só para o serviço todo e os números dele somam as
    // apostas de todas as contas - só o staff os recebe. Ao botuser vai null e o
    // painel nem mostra a secção.
    const clvAgent = isStaff(req.access?.role) ? await clvAgentRuns() : null;
    res.json({
      runs: runs.rows,
      lastSuccess: lastOk.rows[0] ?? null,
      importedTotal30d: totals.rows[0].imported_total,
      failures30d: totals.rows[0].failures_30d,
      configured: activationConfigured(),
      activations,
      clvAgent,
    });
  } catch (err) {
    console.error("Erro ao ler o estado do bot:", err);
    res.status(500).json({ error: "Erro ao ler o estado do bot." });
  }
});

// ------------------------------------------------------------
// POST /context-token - ativa UMA conta Betclic: entrega um token de contexto
// (o Bearer que a página usa contra a begmedia). Guardado CIFRADO, por conta.
// Corpo: { token, accountId, source?: "manual" | "extension" | "bot" }
// ------------------------------------------------------------
router.post("/context-token", async (req: AuthenticatedRequest, res) => {
  if (!activationConfigured()) {
    res.status(503).json({ error: "Ativação não configurada no servidor (falta BOT_CTX_KEY/JWT_SECRET)." });
    return;
  }
  const token = typeof req.body?.token === "string" ? req.body.token.trim() : "";
  // "bot" = o proprio bot a devolver o token que renovou (bot/src/index.ts).
  const source = req.body?.source === "extension" || req.body?.source === "bot" ? req.body.source : "manual";
  const accountId = typeof req.body?.accountId === "string" ? req.body.accountId.trim() : "";
  if (!token) {
    res.status(400).json({ error: "Token em falta." });
    return;
  }
  if (!accountId || !UUID_RE.test(accountId)) {
    res.status(400).json({ error: "Falta a conta (accountId) a que esta ativação pertence." });
    return;
  }
  const expMs = decodeJwtExpMs(token);
  if (expMs === null) {
    res.status(400).json({ error: "Isto não parece um token válido da Betclic." });
    return;
  }
  if (expMs <= Date.now()) {
    res.status(400).json({ error: "Esse token já expirou. Abre a Betclic (histórico de apostas) e captura um novo." });
    return;
  }
  try {
    if (!(await ownsBetclicAccount(req.user!.id, accountId))) {
      res.status(400).json({ error: "Conta Betclic inválida ou inexistente." });
      return;
    }
    const enc = encryptToken(token);
    // Só o dono reativa uma conta desativada. O bot, ao devolver o token que
    // renovou, não a pode ligar outra vez.
    const saved = await pool.query(
      `INSERT INTO bot_context_tokens (user_id, account_id, token_enc, source, expires_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, TIMEZONE('utc', NOW()))
       ON CONFLICT (user_id, account_id) DO UPDATE
         SET token_enc = EXCLUDED.token_enc,
             source = EXCLUDED.source,
             expires_at = EXCLUDED.expires_at,
             updated_at = TIMEZONE('utc', NOW())
         WHERE bot_context_tokens.source <> $6 OR EXCLUDED.source <> 'bot'
       RETURNING account_id`,
      [req.user!.id, accountId, enc, source, new Date(expMs).toISOString(), DISABLED],
    );
    if (saved.rows.length === 0) {
      res.status(409).json({ error: "Esta conta está desativada no painel." });
      return;
    }
    res.status(201).json({ success: true, accountId, expiresAt: new Date(expMs).toISOString(), source });
  } catch (err) {
    console.error("Erro ao guardar o token de ativação do bot:", err);
    res.status(500).json({ error: "Erro ao guardar a ativação." });
  }
});

// ------------------------------------------------------------
// GET /context-token - o bot (no telemóvel do dono) puxa as ativações no
// arranque frio, autenticado com o JWT do BetTrackr do próprio dono. Devolve
// um ARRAY de ativações não expiradas (uma por conta) para o bot iterar. Uma
// lista vazia é resposta válida (o bot fica sem nada por que arrancar).
// `disabled` traz as contas desativadas no painel, que o bot tem de saltar mesmo
// tendo cofre local.
// ------------------------------------------------------------
router.get("/context-token", async (req: AuthenticatedRequest, res) => {
  if (!activationConfigured()) {
    res.status(503).json({ error: "Ativação não configurada no servidor." });
    return;
  }
  try {
    const r = await pool.query(
      `SELECT account_id, token_enc, expires_at, source
         FROM bot_context_tokens
        WHERE user_id = $1 AND account_id IS NOT NULL`,
      [req.user!.id],
    );
    const activations: Array<{ accountId: string; token: string; expiresAt: string | null; source: string }> = [];
    const disabled: string[] = [];
    for (const row of r.rows) {
      if (row.source === DISABLED) {
        disabled.push(row.account_id);
        continue;
      }
      if (isExpired(row.expires_at)) continue; // não servir tokens mortos
      let token: string;
      try {
        token = decryptToken(row.token_enc);
      } catch {
        continue; // chave do servidor mudou: ignora esta, não parte a resposta toda
      }
      activations.push({ accountId: row.account_id, token, expiresAt: row.expires_at ?? null, source: row.source });
    }
    res.json({ activations, disabled });
  } catch (err) {
    console.error("Erro ao ler os tokens de ativação do bot:", err);
    res.status(500).json({ error: "Erro ao ler a ativação." });
  }
});

// ------------------------------------------------------------
// DELETE /context-token - tira o token de UMA conta (?accountId=).
//   com &stop=1  -> o painel a desativar: fica a marca, e o bot pára essa conta
//                   até o dono a voltar a ativar.
//   sem stop     -> o bot a consumir uma ativação após um re-enrolment. Não
//                   mexe numa conta que o dono tenha desativado.
// ------------------------------------------------------------
router.delete("/context-token", async (req: AuthenticatedRequest, res) => {
  const accountId = typeof req.query.accountId === "string" ? req.query.accountId.trim() : "";
  if (!accountId || !UUID_RE.test(accountId)) {
    res.status(400).json({ error: "Falta a conta (accountId) a desativar." });
    return;
  }
  try {
    if (req.query.stop === "1") {
      if (!(await ownsBetclicAccount(req.user!.id, accountId))) {
        res.status(404).json({ error: "Conta Betclic inválida ou inexistente." });
        return;
      }
      await pool.query(
        `INSERT INTO bot_context_tokens (user_id, account_id, token_enc, source, expires_at, updated_at)
           VALUES ($1, $2, '', $3, NOW(), TIMEZONE('utc', NOW()))
         ON CONFLICT (user_id, account_id) DO UPDATE
           SET token_enc = '',
               source = EXCLUDED.source,
               expires_at = EXCLUDED.expires_at,
               updated_at = TIMEZONE('utc', NOW())`,
        [req.user!.id, accountId, DISABLED],
      );
    } else {
      await pool.query(
        "DELETE FROM bot_context_tokens WHERE user_id = $1 AND account_id = $2 AND source <> $3",
        [req.user!.id, accountId, DISABLED],
      );
    }
    res.json({ success: true });
  } catch (err) {
    console.error("Erro ao apagar o token de ativação do bot:", err);
    res.status(500).json({ error: "Erro ao desativar." });
  }
});

// ------------------------------------------------------------
// GET /token - emite um token do BetTrackr fresco para o bot se auto-renovar.
// O bot chama isto a cada passagem e guarda o novo (cifrado) para a proxima:
// como corre de 30 em 30 min e o token dura 7 dias, nunca "expira" enquanto o
// bot estiver a andar. O BETTRACKR_TOKEN do bot.env passa a ser so o arranque.
// Autenticado como qualquer rota do bot (admin), com a identidade do JWT.
// ------------------------------------------------------------
router.get("/token", (req: AuthenticatedRequest, res) => {
  const token = signToken({ id: req.user!.id, username: req.user!.username }, "bot");
  res.json({ token });
});

export default router;
