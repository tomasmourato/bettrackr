// bettrackr.ts - o lado do BetTrackr: ler o que ja la esta (para deduplicar) e
// enviar as apostas novas. Usa a API que ja existe (README do projeto):
//   GET  /api/bets        -> lista as apostas do utilizador autenticado
//   POST /api/bets/bulk   -> importa varias (max 1000), transacional
// Autentica com o JWT do BetTrackr do dono da conta (Authorization: Bearer).

export interface BettrackrConfig {
  base: string; // ex.: https://betrackr.vercel.app  ou  http://localhost:3000
  token: string; // JWT do BetTrackr da conta onde importar
}

function extractImportKey(bet: any): string | null {
  const meta =
    typeof bet.metadata === "string"
      ? (() => {
          try {
            return JSON.parse(bet.metadata);
          } catch {
            return {};
          }
        })()
      : bet.metadata || {};
  if (meta.importKey) return String(meta.importKey);
  if (meta.source && meta.ref) return `${meta.source}:${meta.ref}`;
  if (meta.ref) return `betclic:${meta.ref}`; // apostas antigas (so Betclic)
  return null;
}

// O que ja esta no BetTrackr, por importKey: o id (para o PUT) e o status atual
// (para saber se a aposta mudou de estado - ex.: pendente -> liquidada). E a
// base da reconciliacao: novo => inserir, conhecido com status diferente =>
// atualizar. (Substitui o antigo knownImportKeys, que so trazia o conjunto.)
export interface KnownBet {
  id: string;
  status: string;
  // Alguma perna ja traz a odd de antes do boost? Serve para o bot dar UMA
  // passagem de recuperacao sobre as apostas turbinadas que foram importadas
  // antes de o mapper saber ler o `initial_odds` da Betclic. Sem isto ficavam
  // para sempre com o CLV medido pela odd turbinada, e a turbinada esta acima
  // do mercado por construcao.
  temOddOriginal: boolean;
}

/** Alguma perna desta aposta (do BetTrackr ou mapeada) tem odd original? */
export function temOddOriginal(bet: any): boolean {
  const pernas = Array.isArray(bet?.selections) ? bet.selections : [];
  return pernas.some((perna: any) => Number(perna?.originalOdd) > 1);
}

export async function knownBets(cfg: BettrackrConfig): Promise<Map<string, KnownBet>> {
  const res = await fetch(`${cfg.base}/api/bets`, {
    headers: { Authorization: `Bearer ${cfg.token}` },
  });
  if (res.status === 401) throw new Error("Sessao BetTrackr expirada (401). Renova o token.");
  if (!res.ok) throw new Error(`BetTrackr respondeu ${res.status} ao listar apostas.`);
  const data: any = await res.json().catch(() => ({}));
  const map = new Map<string, KnownBet>();
  for (const bet of data.bets || []) {
    const k = extractImportKey(bet);
    if (k) {
      map.set(k, {
        id: String(bet.id),
        status: String(bet.status),
        temOddOriginal: temOddOriginal(bet),
      });
    }
  }
  return map;
}

export interface PushResult {
  enviadas: number;
  status: number;
  ok: boolean;
  body: string;
}

// Etiqueta uma aposta com a conta a que pertence (a bookie_account do BetTrackr).
// E o que encaminha as apostas de cada conta Betclic para a conta certa, tal
// como a extensao faz (ver betPayload em extension/src/background.js). accountId
// null/ausente = "sem conta" (comportamento antigo). Nao muta o objeto original.
export function withAccountId(bet: any, accountId: string | null | undefined): any {
  return accountId ? { ...bet, accountId } : bet;
}

// Envia um lote (max 1000). O corpo e { bets: Bet[] } em camelCase, tal como a
// extensao envia. NAO mexe em closingOdd: as apostas mapeadas nao a trazem, por
// isso a odd de fecho apanhada pelo cron do CLV fica intacta. Cada aposta leva o
// accountId da conta que se esta a importar.
export async function pushBets(cfg: BettrackrConfig, bets: any[], accountId?: string | null): Promise<PushResult> {
  const res = await fetch(`${cfg.base}/api/bets/bulk`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${cfg.token}` },
    body: JSON.stringify({ bets: bets.map((b) => withAccountId(b, accountId)) }),
  });
  const body = await res.text();
  return { enviadas: bets.length, status: res.status, ok: res.ok, body };
}

// Atualiza uma aposta existente (PUT /api/bets/:id) - usado quando uma aposta
// muda de estado (pendente -> liquidada). O corpo e a aposta mapeada, que NAO
// traz closingOdd; por isso o servidor cai no ramo de preservacao e a odd de
// fecho do CLV fica intacta (ver ownsClosingOdds em routes/betsRoutes.ts).
//
// O accountId TEM de ir no corpo: o PUT faz account_id = <corpo> e so preserva a
// closingOdd, nao a conta - omiti-lo apagava a conta da aposta.
export async function updateBet(
  cfg: BettrackrConfig,
  id: string,
  bet: any,
  accountId?: string | null,
): Promise<PushResult> {
  const res = await fetch(`${cfg.base}/api/bets/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${cfg.token}` },
    body: JSON.stringify(withAccountId(bet, accountId)),
  });
  const body = await res.text();
  return { enviadas: 1, status: res.status, ok: res.ok, body };
}

// Heartbeat: reporta uma passagem ao painel de admin (POST /api/bot/heartbeat).
// Best-effort - se falhar, nao faz a passagem falhar (a telemetria nao e critica).
export interface HeartbeatPayload {
  ok: boolean;
  startedAt: string; // ISO
  durationMs?: number;
  read?: number;
  imported?: number;
  error?: string;
}

export async function heartbeat(cfg: BettrackrConfig, payload: HeartbeatPayload): Promise<void> {
  try {
    await fetch(`${cfg.base}/api/bot/heartbeat`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${cfg.token}` },
      body: JSON.stringify(payload),
    });
  } catch {
    // silencioso de proposito
  }
}

// Pede ao BetTrackr um token do BetTrackr fresco (GET /api/bot/token), para o
// bot se auto-renovar e nao depender de um BETTRACKR_TOKEN atualizado a mao. O
// pedido usa o token atual (que tem de estar valido). Devolve null se falhar -
// o chamador fica com o token que ja tinha.
export async function fetchFreshToken(cfg: BettrackrConfig): Promise<string | null> {
  try {
    const res = await fetch(`${cfg.base}/api/bot/token`, {
      headers: { Authorization: `Bearer ${cfg.token}` },
    });
    if (!res.ok) return null;
    const data: any = await res.json().catch(() => ({}));
    return typeof data.token === "string" && data.token ? data.token : null;
  } catch {
    return null;
  }
}

// Apaga a ativacao guardada de UMA conta (DELETE /api/bot/context-token
// ?accountId=). Usado depois de um re-enrolment automatico para consumir o token
// dessa conta e nao repetir o registo em ciclo. Best-effort - se falhar, nao e
// critico.
export async function deleteContextToken(cfg: BettrackrConfig, accountId: string): Promise<void> {
  try {
    await fetch(`${cfg.base}/api/bot/context-token?accountId=${encodeURIComponent(accountId)}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${cfg.token}` },
    });
  } catch {
    // silencioso de proposito
  }
}

// Devolve ao BetTrackr o token de contexto que o bot acabou de renovar (o
// access_token do ultimo login por passkey) para UMA conta. Sem isto o servidor
// so conhecia o token entregue na ativacao, que morre em ~2h: o painel mostrava
// "expirado" com o bot a importar sem problemas, e um arranque frio (bot
// reinstalado, cofre perdido) nao tinha com que se re-registar. Best-effort.
export async function pushContextToken(cfg: BettrackrConfig, accountId: string, token: string): Promise<void> {
  try {
    await fetch(`${cfg.base}/api/bot/context-token`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${cfg.token}` },
      body: JSON.stringify({ token, accountId, source: "bot" }),
    });
  } catch {
    // silencioso de proposito
  }
}

// Uma ativacao ativada na app, por conta: o token de contexto da Betclic + a
// conta (bookie_account) a que pertence.
export interface Activation {
  accountId: string;
  token: string;
}

// Extrai as ativacoes validas do corpo do GET /context-token. Ignora entradas
// sem accountId ou sem token (defensivo: o corpo vem do servidor, mas validamos
// na mesma). Puro, para ser testavel sem rede.
export function parseActivations(data: any): Activation[] {
  const list = Array.isArray(data?.activations) ? data.activations : [];
  return list
    .filter((a: any) => typeof a?.accountId === "string" && a.accountId && typeof a?.token === "string" && a.token)
    .map((a: any) => ({ accountId: String(a.accountId), token: String(a.token) }));
}

// As contas que o dono desativou no painel. Um servidor antigo nao manda a lista.
export function parseDisabled(data: any): string[] {
  const list = Array.isArray(data?.disabled) ? data.disabled : [];
  return list.filter((id: any): id is string => typeof id === "string" && id !== "");
}

// As contas a tratar numa passagem: as que tem cofre neste dispositivo e as
// ativadas na app, menos as que o dono desativou. O cofre fica: se a conta for
// reativada, o bot continua com a mesma passkey.
export function accountsToProcess(local: string[], activated: string[], disabled: string[]): string[] {
  const off = new Set(disabled);
  return [...new Set([...local, ...activated])].filter((id) => !off.has(id));
}

// Vai buscar ao BetTrackr as ativacoes que o dono ativou na app (painel /bot ->
// GET /api/bot/context-token). E o que dispensa o BETCLIC_CONTEXT_TOKEN a mao:
// no arranque frio, o bot puxa daqui uma ativacao por conta. Lista vazia = nao ha
// nenhuma, ou expiraram todas.
//
// Atira se nao conseguir ler: sem resposta nao se sabe que contas o dono
// desativou, e seguir na mesma era importar uma que ele mandou parar. A passagem
// conta como falhada e a seguinte tenta outra vez. O 503 e a excecao: e o
// servidor a dizer que nao tem a ativacao configurada, logo nao ha desativadas.
export async function fetchActivations(
  cfg: BettrackrConfig,
): Promise<{ activations: Activation[]; disabled: string[] }> {
  const res = await fetch(`${cfg.base}/api/bot/context-token`, {
    headers: { Authorization: `Bearer ${cfg.token}` },
  });
  if (res.status === 503) return { activations: [], disabled: [] };
  if (!res.ok) throw new Error(`BetTrackr respondeu ${res.status} ao ler as contas ativadas`);
  const data: any = await res.json();
  return { activations: parseActivations(data), disabled: parseDisabled(data) };
}
