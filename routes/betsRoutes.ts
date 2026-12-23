import { Router, type Response } from "express";
import type { PoolClient } from "pg";
import { BET_SELECT_COLUMNS } from "../db/betColumns.js";
import pool from "../db/pool.js";
import {
    AuthenticatedRequest,
    authenticateToken,
} from "../middleware/authMiddleware.js";
import {
    attachAccess,
    requireSubscription,
    requireSubscriptionForExtension,
    type AccessRequest,
} from "../middleware/accessMiddleware.js";
import { semClv } from "../lib/clvVisibility.js";
import { normalizeSport } from "../lib/sport.js";
import { normalizeBetStatus } from "../src/lib/betStatus.js";

// Mantém esta regra dentro do bundle backend. A rota é compilada pela Vercel
// separadamente do frontend; não deve depender de módulos da camada `src` nem
// de uma resolução de imports TypeScript adicional para arrancar.
function combineClosingOdds(
    selections: Array<{ closingOdd?: unknown; result?: unknown }> | undefined,
): number | null {
    if (!Array.isArray(selections) || selections.length === 0) return null;

    // Uma perna anulada sai do produto, tal como ja saiu da odd da aposta: a
    // casa devolve-lhe o valor 1 quando o jogo nao se realiza. Manter-la aqui
    // punha o preco de uma perna a ser dividido pela linha de duas. A razao
    // longa esta em lib/clvClosingOdds.ts, que tem a copia irma desta regra.
    const contam = selections.filter((selection) => selection?.result !== "ANULADA");
    if (contam.length === 0) return null;

    let product = 1;
    for (const selection of contam) {
        const odd = Number(selection?.closingOdd);
        if (!Number.isFinite(odd) || odd <= 1) return null;
        product *= odd;
    }

    return Number(product.toFixed(2));
}

// ============================================================
// Preservar a odd de fecho quando quem grava não sabe dela
//
// A odd de fecho não existe do lado da casa de apostas: é a linha lida pouco
// antes do apito e guardada pela extensão. A importação, essa, reescreve a
// aposta inteira a partir do que a casa devolve - e a casa devolve seleções
// sem odd de fecho nenhuma. Sem as regras abaixo, o PUT da importação apagava
// o CLV exatamente no momento em que a aposta se resolvia, que é quando a
// extensão volta a mandá-la por o estado ter mudado.
//
// Quem manda a chave `closingOdd` no corpo está a falar de odds de fecho e
// manda nelas (é o site, que também precisa de as poder LIMPAR). Quem não a
// manda não lhes toca. É a mesma convenção do PATCH /:id/ignore, que só mexe
// no comentário quando o campo vem no corpo.
// ============================================================

/** Marca de captura escrita pelo PATCH /:id/closing-odd, não pela casa. */
const CLOSING_ODD_META_KEYS = [
    "closingOddSource",
    "closingOddCapturedAt",
    "closingOddLeadMinutes",
] as const;

export function ownsClosingOdds(body: any): boolean {
    return Object.prototype.hasOwnProperty.call(body ?? {}, "closingOdd");
}

/**
 * Identidade estável de uma perna: o id da casa quando existe, a posição quando
 * não. Sem o id, uma múltipla que voltasse com as pernas por outra ordem colava
 * a odd de fecho de um jogo a outro - um erro pior do que não ter odd nenhuma.
 */
function legKey(selection: any, index: number): string {
    const ref = selection?.sourceRef?.selectionId;
    return ref === undefined || ref === null || ref === ""
        ? `#${index}`
        : `id:${String(ref)}`;
}

function asSelections(raw: unknown): any[] {
    if (Array.isArray(raw)) return raw;
    if (typeof raw === "string") {
        try {
            const parsed = JSON.parse(raw || "[]");
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }
    return [];
}

/**
 * O corpo recebido, com as odds de fecho (e a marca de captura) que já estavam
 * gravadas. Só preenche o que vier vazio: uma perna que traga odd de fecho
 * própria continua a mandar, e a combinada é derivada a jusante como sempre.
 *
 * A odd ORIGINAL (a de antes do boost) viaja pela mesma regra e pela mesma
 * razão: é escrita à mão na app, a casa nunca a manda, e sem isto a primeira
 * reimportação do bot - que acontece sozinha assim que a aposta liquida -
 * apagava-a e o CLV voltava a ser medido pela odd turbinada.
 *
 * A competição também: quem a escreve é a captura do CLV, a partir da página
 * do jogo, e a casa nunca a manda na aposta.
 */
export function withStoredClosingOdds(body: any, stored: any): any {
    const incoming = asSelections(body?.selections);
    const previous = asSelections(stored?.selections);

    // A odd de fecho viaja com a justa e a margem que a acompanham: a casa não
    // manda nenhuma das três. Até 19/09/2026 só a crua era trazida de volta, e a
    // reimportação que liquida a aposta apagava a justa de TODAS as pernas - o
    // CLV sem margem desaparecia no momento em que a aposta fechava.
    const byKey = new Map<string, Record<string, number>>();
    const originalByKey = new Map<string, number>();
    const competitionByKey = new Map<string, string>();
    previous.forEach((selection, index) => {
        const key = legKey(selection, index);
        const odd = Number(selection?.closingOdd);
        if (Number.isFinite(odd) && odd > 1) {
            const fecho: Record<string, number> = { closingOdd: odd };
            const justa = Number(selection?.closingOddNoVig);
            const margem = Number(selection?.closingOddMargin);
            if (Number.isFinite(justa) && justa > 1 && Number.isFinite(margem)) {
                fecho.closingOddNoVig = justa;
                fecho.closingOddMargin = margem;
            }
            byKey.set(key, fecho);
        }
        const original = Number(selection?.originalOdd);
        if (Number.isFinite(original) && original > 1) originalByKey.set(key, original);
        const competition = selection?.competition;
        if (typeof competition === "string" && competition.trim() !== "") {
            competitionByKey.set(key, competition);
        }
    });

    const selections = incoming.map((selection, index) => {
        const key = legKey(selection, index);
        let merged = selection;

        if (merged?.closingOdd === undefined || merged?.closingOdd === null) {
            const fecho = byKey.get(key);
            if (fecho !== undefined) merged = { ...merged, ...fecho };
        }

        if (merged?.originalOdd === undefined || merged?.originalOdd === null) {
            const original = originalByKey.get(key);
            if (original !== undefined) merged = { ...merged, originalOdd: original };
        }

        if (!merged?.competition) {
            const competition = competitionByKey.get(key);
            if (competition !== undefined) merged = { ...merged, competition };
        }

        return merged;
    });

    // A metadata da aposta é substituída por inteiro pela importação; só a
    // marca de captura é nossa e é a única que se traz de volta.
    const storedMeta =
        stored?.metadata && typeof stored.metadata === "object" ? stored.metadata : {};
    const carried: Record<string, unknown> = {};
    for (const key of CLOSING_ODD_META_KEYS) {
        if (storedMeta[key] !== undefined) carried[key] = storedMeta[key];
    }

    const metadata =
        Object.keys(carried).length === 0
            ? body?.metadata
            : { ...carried, ...(body?.metadata ?? {}) };

    // Uma múltipla pode ter a linha de fecho só no total, sem as pernas. A casa
    // também não a manda, e aí não há pernas de onde a voltar a derivar. Não se
    // traz se entretanto caiu ou foi anulada uma perna: seria a linha de outro
    // boletim.
    const anuladas = (legs: any[]) => legs.filter((leg) => leg?.result === "ANULADA").length;
    const soNoTotal =
        combineClosingOdds(previous) === null &&
        incoming.length === previous.length &&
        anuladas(selections) === anuladas(previous);
    const closingOdd = soNoTotal ? (stored?.closing_odd ?? null) : null;

    return { ...body, selections, metadata, closingOdd };
}

/** O que a pessoa escreve na app e que a casa de apostas nunca sabe. */
const USER_TEXT_FIELDS = ["notes", "comment", "tags"] as const;

/**
 * O corpo de uma importação, com as notas, o comentário e as etiquetas que já
 * estavam gravados. O PUT substitui a aposta inteira e a casa não manda nenhum
 * dos três, por isso liquidar uma aposta apagava o que a pessoa lá escreveu.
 *
 * Só para importações: no site, uma nota vazia quer dizer "apaga a nota".
 */
export function withStoredUserText(body: any, stored: any): any {
    const merged = { ...body };
    for (const field of USER_TEXT_FIELDS) {
        if (trimOrNull(merged[field]) === null) merged[field] = stored?.[field] ?? null;
    }
    return merged;
}

/**
 * O site diz, em cada perna, que odd de fecho estava a ver quando a carregou
 * (`closingOddSeen`, posto por normalizeSelections em src/lib/betsApi.ts)?
 * Clientes antigos não dizem, e com esses tudo fica como era.
 */
export function saysWhatItSaw(body: any): boolean {
    return asSelections(body?.selections).some((leg) => leg?.closingOddSeen !== undefined);
}

/** A perna sai como foi carregada, ou a pessoa mexeu na odd de fecho? */
function closingOddUntouched(leg: any): boolean {
    if (leg?.closingOddSeen === undefined) return false;
    const seen = leg.closingOddSeen === null ? null : Number(leg.closingOddSeen);
    const sent = leg.closingOdd == null ? null : Number(leg.closingOdd);
    return seen === sent;
}

/**
 * A perna gravada que corresponde à recebida. O id da casa manda; sem ele, o
 * texto da perna, e só depois a posição - e esta apenas se não entraram nem
 * saíram pernas, senão a odd de um jogo colava-se a outro.
 */
function storedLegFor(leg: any, index: number, incoming: any[], stored: any[]): any | null {
    const ref = leg?.sourceRef?.selectionId;
    if (ref !== undefined && ref !== null && ref !== "") {
        return stored.find((s) => String(s?.sourceRef?.selectionId ?? "") === String(ref)) ?? null;
    }
    const texto = (s: any) =>
        [s?.event, s?.market, s?.choice].map((v) => String(v ?? "").trim()).join("\n");
    const iguais = stored.filter((s) => texto(s) === texto(leg));
    if (iguais.length === 1) return iguais[0];
    return incoming.length === stored.length ? (stored[index] ?? null) : null;
}

const CLOSING_ODD_LEG_KEYS = ["closingOdd", "closingOddNoVig", "closingOddMargin"] as const;

/**
 * Um separador aberto antes da captura não apaga a odd de fecho que entretanto
 * chegou.
 *
 * O site manda a aposta inteira e, com ela, as odds de fecho que conhecia. Se a
 * página é mais velha do que a leitura, "não tenho odd" não é uma ordem para a
 * apagar - é só não saber dela. Por isso as pernas em que ninguém mexeu ficam
 * com o que está gravado; as que a pessoa mudou, ou limpou, continuam a mandar.
 */
export function withUntouchedClosingOdds(body: any, stored: any): any {
    const incoming = asSelections(body?.selections);
    const previous = asSelections(stored?.selections);

    let allKept = incoming.length > 0 && incoming.length === previous.length;
    let anyTouched = false;

    const selections = incoming.map((leg, index) => {
        if (!closingOddUntouched(leg)) {
            allKept = false;
            anyTouched = true;
            return leg;
        }
        const match = storedLegFor(leg, index, incoming, previous);
        if (!match) {
            allKept = false;
            return leg;
        }
        const merged = { ...leg };
        for (const key of CLOSING_ODD_LEG_KEYS) {
            if (match[key] === undefined || match[key] === null) delete merged[key];
            else merged[key] = match[key];
        }
        return merged;
    });

    // Sem ninguém ter mexido, a combinada e a marca de captura (quem leu, e
    // quando) também são as gravadas: vêm no mesmo pacote que as pernas.
    const closingOdd = allKept ? (stored?.closing_odd ?? null) : body?.closingOdd;
    if (anyTouched) {
        // Uma odd escrita aqui é da pessoa. Com a marca antiga ("server") a
        // captura automática achava que era dela e passava-lhe por cima.
        const written = incoming.some(
            (leg) => !closingOddUntouched(leg) && leg?.closingOdd != null && leg.closingOdd !== "",
        );
        if (!written) return { ...body, selections, closingOdd };
        const { closingOddCapturedAt, closingOddLeadMinutes, ...rest } = body?.metadata ?? {};
        return {
            ...body,
            selections,
            closingOdd,
            metadata: { ...rest, closingOddSource: "manual" },
        };
    }

    const storedMeta =
        stored?.metadata && typeof stored.metadata === "object" ? stored.metadata : {};
    const metadata: Record<string, unknown> = { ...(body?.metadata ?? {}) };
    for (const key of CLOSING_ODD_META_KEYS) {
        if (storedMeta[key] === undefined) delete metadata[key];
        else metadata[key] = storedMeta[key];
    }
    return {
        ...body,
        selections,
        closingOdd,
        metadata: Object.keys(metadata).length === 0 ? body?.metadata : metadata,
    };
}

/** `closingOddSeen` é conversa entre o site e o servidor: nunca se grava. */
function withoutSeenMark(selections: unknown): unknown {
    if (!Array.isArray(selections)) return selections;
    return selections.map((leg) => {
        if (!leg || typeof leg !== "object" || !("closingOddSeen" in leg)) return leg;
        const { closingOddSeen, ...resto } = leg as Record<string, unknown>;
        return resto;
    });
}

const router = Router();

// Todas as rotas de bets exigem autenticação
router.use(authenticateToken);
// A extensão é funcionalidade paga; o registo manual de apostas não. Só os
// pedidos feitos com um token da extensão passam pelo portão da subscrição.
router.use(requireSubscriptionForExtension);

// A odd de fecho e o CLV sao pagos, mas registar e ler apostas nao. Por isso o
// acesso e CARREGADO aqui sem recusar nada: quem decide o que fazer com ele sao
// os handlers, que cortam o CLV do payload de quem nao tem subscricao.
router.use(attachAccess);

// Um id que não é um UUID não pode ser de nada: 404 logo aqui. Sem isto a base
// de dados recusava-o e saía um erro 500, como se o servidor tivesse falhado.
router.param("id", (_req, res, next, id) => {
    if (UUID_RE.test(id)) next();
    else res.status(404).json({ error: "Bet não encontrada." });
});

// Colunas devolvidas ao frontend - lista única partilhada com o SSR (server.ts).
const BET_COLUMNS = BET_SELECT_COLUMNS;

/**
 * Uma aposta tal como pode sair daqui: sem a linha de fecho para quem não tem
 * subscrição. Vale para TODAS as respostas e não só para a lista - gravar uma
 * aposta devolve-a inteira, e por aí a odd de fecho saía na mesma.
 */
function forViewer(req: AccessRequest, row: any): any {
    return req.access?.entitled === true ? row : semClv(row);
}

const VALID_FREEBET_TYPES = ["SNR", "SR"];
const UUID_RE =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// ============================================================
// Garante que todos os accountIds enviados pertencem ao utilizador.
// Devolve null se ok, ou a mensagem de erro (a rota responde 400).
// Sem isto, um payload podia associar apostas à conta de outro user.
// ============================================================
async function validateAccountOwnership(
    db: { query: (text: string, params?: any[]) => Promise<any> },
    userId: string,
    accountIds: (string | null)[],
): Promise<string | null> {
    const unique = [
        ...new Set(accountIds.filter((id): id is string => id !== null)),
    ];
    if (unique.length === 0) return null;
    const result = await db.query(
        "SELECT id FROM bookie_accounts WHERE user_id = $1 AND id = ANY($2::uuid[])",
        [userId, unique],
    );
    if (result.rows.length !== unique.length) {
        return "Conta de casa de apostas inválida ou inexistente.";
    }
    return null;
}

// ============================================================
// parseBetPayload
// Normaliza o corpo do pedido para os valores a gravar na BD.
// Devolve { error } quando algo é inválido (a rota responde 400)
// ou { values } com o array de valores prontos para o INSERT/UPDATE,
// pela mesma ordem das colunas.
// ============================================================
interface ParsedPayload {
    error?: string;
    values?: any[];
    accountId?: string | null;
    /** Só conta ao criar; numa aposta que já existe muda-se no PATCH /:id/ignore. */
    isIgnored?: boolean;
}

function trimOrNull(value: any): string | null {
    if (value === undefined || value === null) return null;
    const str = String(value).trim();
    return str === "" ? null : str;
}

/**
 * As pernas com o desporto normalizado. É aqui porque é por aqui que passam
 * todos os escritores - extensão, bot, CSV, formulário e edição em bloco - e
 * cada um escrevia o desporto à sua maneira (ver lib/sport.ts).
 */
export function withNormalizedSport(selections: unknown): unknown {
    if (!Array.isArray(selections)) return selections;
    return selections.map((selection) => {
        if (!selection || typeof selection !== "object") return selection;
        const { sport, ...resto } = selection as Record<string, unknown>;
        const normalized = normalizeSport(sport);
        return normalized === undefined ? resto : { ...resto, sport: normalized };
    });
}

function parseBetPayload(body: any): ParsedPayload {
    const b = body ?? {};

    // stake e odd são obrigatórios e têm de ser números finitos > 0
    const stake = Number(b.stake);
    const odd = Number(b.odd);
    if (!Number.isFinite(stake) || stake <= 0) {
        return { error: "stake tem de ser um número maior que 0." };
    }
    if (!Number.isFinite(odd) || odd <= 0) {
        return { error: "odd tem de ser um número maior que 0." };
    }

    // type: SIMPLES | MULTIPLA (default SIMPLES)
    let type =
        typeof b.type === "string" ? b.type.trim().toUpperCase() : "SIMPLES";
    if (type !== "SIMPLES" && type !== "MULTIPLA") type = "SIMPLES";

    // CASHOUT é um estado próprio. Além do valor explícito, aceitamos os nomes
    // usados pelas casas e corrigimos payloads legados cuja metadata ainda
    // acompanha MEIO_GANHA/MEIO_PERDIDA mas identifica um cashout real.
    const status = normalizeBetStatus(b.status, b.metadata);

    // Campos numéricos opcionais: NaN -> erro se enviados, senão null
    const numericOrNull = (
        raw: any,
        label: string,
    ): number | null | { error: string } => {
        if (raw === undefined || raw === null || raw === "") return null;
        const n = Number(raw);
        if (!Number.isFinite(n))
            return { error: `${label} não é um número válido.` };
        return n;
    };

    const potentialReturn = numericOrNull(b.potentialReturn, "potentialReturn");
    if (potentialReturn && typeof potentialReturn === "object")
        return { error: potentialReturn.error };
    const finalReturn = numericOrNull(b.finalReturn, "finalReturn");
    if (finalReturn && typeof finalReturn === "object")
        return { error: finalReturn.error };
    const netProfit = numericOrNull(b.netProfit, "netProfit");
    if (netProfit && typeof netProfit === "object")
        return { error: netProfit.error };

    // closingOdd: opcional. O limite é 1 e não 0 porque uma odd decimal abaixo
    // de 1 pagaria menos do que a stake; e nunca 0, senão o CLV dividia por zero.
    const closingOddRaw = b.closingOdd;
    let closingOdd: number | null = null;
    if (
        closingOddRaw !== undefined &&
        closingOddRaw !== null &&
        closingOddRaw !== ""
    ) {
        const n = Number(closingOddRaw);
        if (!Number.isFinite(n) || n <= 1) {
            return { error: "closingOdd tem de ser um número maior que 1." };
        }
        closingOdd = n;
    }

    // A combinada é DERIVADA das pernas sempre que todas a tenham: há dois
    // escritores (formulário e extensão) e a invariante "combinada = produto
    // das pernas" tem de ser garantida num sítio só. Sem pernas preenchidas
    // vale o que o cliente mandou - é o que mantém as apostas gravadas antes
    // das odds por perna existirem.
    const combined = combineClosingOdds(b.selections);
    if (combined !== null) closingOdd = combined;

    const isRiskFree = b.isRiskFree === true || b.isRiskFree === "true";
    // Freebet e "sem risco" são mutuamente exclusivos; sem risco tem prioridade.
    const isFreebet =
        !isRiskFree && (b.isFreebet === true || b.isFreebet === "true");

    // freebetType: SNR | SR, ou null (não-freebet ou desconhecido)
    let freebetType: string | null =
        typeof b.freebetType === "string"
            ? b.freebetType.trim().toUpperCase()
            : null;
    if (freebetType !== null && !VALID_FREEBET_TYPES.includes(freebetType))
        freebetType = null;

    // dateTime: string vazia -> null
    const dateTime = trimOrNull(b.dateTime);

    // bookmaker: mantém-se tal como enviado (pode ser string vazia)
    const bookmaker = b.bookmaker == null ? null : String(b.bookmaker);

    // Campos de texto nullable: '' -> null
    const notes = trimOrNull(b.notes);
    const comment = trimOrNull(b.comment);
    const tags = trimOrNull(b.tags);
    const origin = trimOrNull(b.origin);

    // accountId: UUID de uma conta do utilizador ou null ("sem conta").
    // A propriedade da conta é validada pela rota (validateAccountOwnership).
    const accountIdRaw = trimOrNull(b.accountId);
    if (accountIdRaw !== null && !UUID_RE.test(accountIdRaw)) {
        return { error: "accountId inválido." };
    }
    const accountId = accountIdRaw;

    // selections e metadata: JSON.stringify ou null
    const selections =
        b.selections === undefined || b.selections === null
            ? null
            : JSON.stringify(withoutSeenMark(withNormalizedSport(b.selections)));
    const metadata =
        b.metadata === undefined || b.metadata === null
            ? null
            : JSON.stringify(b.metadata);

    // Ordem: type, status, stake, odd, is_freebet, potential_return,
    // final_return, net_profit, bookmaker, date_time, notes, origin,
    // selections, comment, tags, metadata, freebet_type, is_risk_free,
    // account_id, closing_odd
    return {
        values: [
            type,
            status,
            stake,
            odd,
            isFreebet,
            potentialReturn as number | null,
            finalReturn as number | null,
            netProfit as number | null,
            bookmaker,
            dateTime,
            notes,
            origin,
            selections,
            comment,
            tags,
            metadata,
            freebetType,
            isRiskFree,
            accountId,
            closingOdd,
        ],
        accountId,
        isIgnored: b.isIgnored === true,
    };
}

// ============================================================
// Erros do Postgres causados pelo payload (e não pelo servidor):
// devolvê-los como 400 com mensagem legível em vez de um 500 opaco.
// Foi um destes (23514, constraint de status desatualizada) que
// mascarou a falha da importação em bloco durante dias.
// ============================================================
function dbErrorMessage(error: any): string | null {
    switch (error?.code) {
        case "23514": // check_violation
            return "A aposta tem valores não permitidos pela base de dados (estado ou tipo). Corre as migrações em db/migrations/.";
        case "23502": // not_null_violation
            return `Campo obrigatório em falta na aposta (${error?.column ?? "desconhecido"}).`;
        case "22007": // invalid_datetime_format
        case "22008": // datetime_field_overflow
            return "Data/hora da aposta em formato inválido (usa YYYY-MM-DD HH:mm).";
        default:
            return null;
    }
}

// ============================================================
// GET /api/bets  -> lista só as bets do utilizador autenticado
// ============================================================
router.get("/", async (req: AccessRequest, res) => {
    try {
        const result = await pool.query(
            `SELECT ${BET_COLUMNS}
       FROM bets
       WHERE user_id = $1
       ORDER BY date_time DESC NULLS LAST, created_at DESC`,
            [req.user!.id],
        );
        // Sem subscricao, a odd de fecho nem sai daqui. Esconder a coluna no
        // ecra deixava o valor a vista de quem abrisse a consola do browser.
        const entitled = req.access?.entitled === true;
        res.json({ bets: entitled ? result.rows : result.rows.map(semClv) });
    } catch (error) {
        console.error("Erro ao listar bets:", error);
        res.status(500).json({ error: "Erro ao obter as bets." });
    }
});

// ============================================================
// POST /api/bets  -> cria uma bet associada ao utilizador autenticado
// ============================================================
router.post("/", async (req: AccessRequest, res) => {
    try {
        const parsed = parseBetPayload(req.body);
        if (parsed.error) {
            res.status(400).json({ error: parsed.error });
            return;
        }

        const accountError = await validateAccountOwnership(
            pool,
            req.user!.id,
            [parsed.accountId ?? null],
        );
        if (accountError) {
            res.status(400).json({ error: accountError });
            return;
        }

        const result = await pool.query(
            `INSERT INTO bets
         (user_id, type, status, stake, odd, is_freebet, potential_return,
          final_return, net_profit, bookmaker, date_time, notes, origin,
          selections, comment, tags, metadata, freebet_type, is_risk_free,
          account_id, closing_odd, is_ignored)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22)
       RETURNING ${BET_COLUMNS}`,
            [req.user!.id, ...parsed.values!, parsed.isIgnored === true],
        );

        res.status(201).json({ success: true, bet: forViewer(req, result.rows[0]) });
    } catch (error: any) {
        const payloadError = dbErrorMessage(error);
        if (payloadError) {
            res.status(400).json({ error: payloadError });
            return;
        }
        console.error("Erro ao criar bet:", error);
        res.status(500).json({ error: "Erro ao guardar a bet." });
    }
});

// ============================================================
// Inserir um lote de apostas numa só transação. Com `replace`, as que existiam
// são apagadas DENTRO dela: se alguma coisa falhar a criar as novas, o ROLLBACK
// devolve as antigas. Apagar num pedido e criar noutro deixava uma falha a meio
// levar o histórico todo.
//
// Lança { statusCode: 400, message } quando o problema é do payload.
// ============================================================
export async function insertBetsInTransaction(
    client: { query: (text: string, params?: any[]) => Promise<any> },
    userId: string,
    bets: any[],
    { replace = false }: { replace?: boolean } = {},
): Promise<{ inserted: any[]; skipped: number }> {
    await client.query("BEGIN");
    try {
        // Valida todos os payloads (e a propriedade das contas) antes de inserir.
        const parsedAll: any[][] = [];
        const accountIds: (string | null)[] = [];
        for (let i = 0; i < bets.length; i++) {
            const parsed = parseBetPayload(bets[i]);
            if (parsed.error) {
                throw {
                    statusCode: 400,
                    message: `Bet inválida no índice ${i}: ${parsed.error}`,
                };
            }
            parsedAll.push([...parsed.values!, parsed.isIgnored === true]);
            accountIds.push(parsed.accountId ?? null);
        }
        const accountError = await validateAccountOwnership(client, userId, accountIds);
        if (accountError) throw { statusCode: 400, message: accountError };

        if (replace) {
            await client.query("DELETE FROM bets WHERE user_id = $1", [userId]);
        }

        const inserted: any[] = [];
        let skipped = 0;
        for (const values of parsedAll) {
            const result = await client.query(
                `INSERT INTO bets
           (user_id, type, status, stake, odd, is_freebet, potential_return,
            final_return, net_profit, bookmaker, date_time, notes, origin,
            selections, comment, tags, metadata, freebet_type, is_risk_free,
            account_id, closing_odd, is_ignored)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22)
         ON CONFLICT (user_id, (metadata->>'importKey'))
           WHERE metadata->>'importKey' IS NOT NULL
           DO NOTHING
         RETURNING ${BET_COLUMNS}`,
                [userId, ...values],
            );
            // Com ON CONFLICT DO NOTHING, uma aposta já importada (mesmo
            // importKey) não devolve linha: conta como ignorada, não como erro.
            // O lote é só para apostas NOVAS; as alterações passam pelo PUT, que
            // preserva a odd de fecho. Assim um re-envio é um no-op, e a
            // deduplicação deixa de depender só da comparação em memória do
            // cliente. Ver db/migrations/020_dedup_import_key.sql.
            if (result.rows[0]) inserted.push(result.rows[0]);
            else skipped += 1;
        }

        await client.query("COMMIT");
        return { inserted, skipped };
    } catch (error) {
        await client.query("ROLLBACK").catch(() => {});
        throw error;
    }
}

async function handleBatch(req: AccessRequest, res: Response, replace: boolean) {
    const { bets } = req.body ?? {};

    if (!Array.isArray(bets) || bets.length === 0) {
        res.status(400).json({
            error: "É necessário um array de bets não vazio.",
        });
        return;
    }
    if (bets.length > 1000) {
        res.status(400).json({
            error: "Não é possível importar mais de 1000 bets de uma vez.",
        });
        return;
    }

    const client = await pool.connect();
    try {
        const { inserted, skipped } = await insertBetsInTransaction(
            client,
            req.user!.id,
            bets,
            { replace },
        );
        res.status(201).json({
            success: true,
            bets: inserted.map((row) => forViewer(req, row)),
            skipped,
        });
    } catch (error: any) {
        if (error && error.statusCode === 400) {
            res.status(400).json({ error: error.message });
            return;
        }
        const payloadError = dbErrorMessage(error);
        if (payloadError) {
            res.status(400).json({ error: payloadError });
            return;
        }
        console.error("Erro ao importar bets em lote:", error);
        res.status(500).json({ error: "Erro ao importar as bets." });
    } finally {
        client.release();
    }
}

// ============================================================
// POST /api/bets/bulk  -> cria várias bets numa transação
// ============================================================
router.post("/bulk", (req: AccessRequest, res) => handleBatch(req, res, false));

// ============================================================
// PUT /api/bets  -> troca TODAS as bets do utilizador pelas recebidas,
// ou não troca nenhuma (usado por "repor dados demo")
// ============================================================
router.put("/", (req: AccessRequest, res) => handleBatch(req, res, true));

// ============================================================
// PUT /api/bets/:id  -> substitui os campos editáveis de uma bet
// (o frontend envia sempre a aposta completa)
// ============================================================
router.put("/:id", async (req: AccessRequest, res) => {
    const { id } = req.params;

    // Sem subscrição, o corpo NUNCA manda nas odds de fecho - mesmo que as
    // traga. Não é só o ecrã que as esconde: a esta conta o servidor também não
    // as devolve, por isso um PUT vindo dela traria o que ela viu, ou seja
    // nada, e gravá-lo apagava odds de fecho que estavam lá. Cair no ramo de
    // preservação é o que faz com que uma subscrição em pausa não custe
    // histórico a ninguém.
    const mandaNasOdds = ownsClosingOdds(req.body) && req.access?.entitled === true;

    // Um site atualizado diz que odds de fecho estava a ver, e assim percebe-se
    // se a página é mais velha do que a captura (ver withUntouchedClosingOdds).
    const comparaComGravado = mandaNasOdds && saysWhatItSaw(req.body);

    // Só se abre transação quando há odds de fecho a preservar. O bloqueio da
    // linha é preciso pela mesma razão do PATCH /:id/closing-odd: a captura
    // automática pode estar a escrever a odd de fecho no preciso momento em que
    // a importação reescreve a aposta.
    let client: PoolClient | null = null;
    let committed = false;

    try {
        if (!mandaNasOdds || comparaComGravado) client = await pool.connect();
        let body = req.body;
        if (client) {
            await client.query("BEGIN");
            const current = await client.query(
                `SELECT selections, metadata, closing_odd::float8 AS closing_odd,
                        notes, comment, tags
                   FROM bets WHERE id = $1 AND user_id = $2 FOR UPDATE`,
                [id, req.user!.id],
            );
            if (current.rows.length === 0) {
                res.status(404).json({ error: "Bet não encontrada." });
                return;
            }
            body = comparaComGravado
                ? withUntouchedClosingOdds(req.body, current.rows[0])
                : withStoredClosingOdds(req.body, current.rows[0]);
            // Sem a chave `closingOdd` é uma importação (extensão ou bot), que
            // não sabe das notas. Conta quem escreve e não quem paga: o site de
            // uma conta sem subscrição também tem de poder apagar uma nota.
            if (!ownsClosingOdds(req.body)) {
                body = withStoredUserText(body, current.rows[0]);
            }
        }

        const parsed = parseBetPayload(body);
        if (parsed.error) {
            res.status(400).json({ error: parsed.error });
            return;
        }

        const accountError = await validateAccountOwnership(
            client ?? pool,
            req.user!.id,
            [parsed.accountId ?? null],
        );
        if (accountError) {
            res.status(400).json({ error: accountError });
            return;
        }

        // A cláusula "AND user_id = $x" garante que um utilizador nunca
        // consegue editar a bet de outro, mesmo que adivinhe o ID.
        const result = await (client
            ? client.query.bind(client)
            : pool.query.bind(pool))(
            `UPDATE bets
       SET type = $1, status = $2, stake = $3, odd = $4, is_freebet = $5,
           potential_return = $6, final_return = $7, net_profit = $8,
           bookmaker = $9, date_time = $10, notes = $11, origin = $12,
           selections = $13, comment = $14, tags = $15, metadata = $16,
           freebet_type = $17, is_risk_free = $18, account_id = $19,
           closing_odd = $20,
           updated_at = timezone('utc', now())
       WHERE id = $21 AND user_id = $22
       RETURNING ${BET_COLUMNS}`,
            [...parsed.values!, id, req.user!.id],
        );

        if (result.rows.length === 0) {
            res.status(404).json({ error: "Bet não encontrada." });
            return;
        }
        if (client) {
            await client.query("COMMIT");
            committed = true;
        }
        res.json({ success: true, bet: forViewer(req, result.rows[0]) });
    } catch (error: any) {
        const payloadError = dbErrorMessage(error);
        if (payloadError) {
            res.status(400).json({ error: payloadError });
            return;
        }
        console.error("Erro ao atualizar bet:", error);
        res.status(500).json({ error: "Erro ao atualizar a bet." });
    } finally {
        // Qualquer saida que nao tenha chegado ao COMMIT (400, 404, excecao)
        // desfaz-se aqui - assim nenhum return antecipado deixa a transacao
        // aberta a segurar o bloqueio da linha.
        if (client) {
            if (!committed) await client.query("ROLLBACK").catch(() => {});
            client.release();
        }
    }
});

// ============================================================
// PATCH /api/bets/:id/ignore  -> marca/desmarca a aposta como ignorada
// (excluída das estatísticas), com um motivo opcional em `comment`.
// Endpoint dedicado e leve: não revalida nem substitui a aposta toda como o
// PUT - só alterna a flag e (opcionalmente) o comentário.
// ============================================================
router.patch("/:id/ignore", async (req: AccessRequest, res) => {
    try {
        const { id } = req.params;
        const ignored =
            req.body?.ignored === true || req.body?.ignored === "true";
        // Só mexemos no comentário quando o campo vem no corpo - assim desmarcar
        // não apaga o motivo por acidente, mas o utilizador pode limpá-lo com "".
        const hasComment = Object.prototype.hasOwnProperty.call(
            req.body ?? {},
            "comment",
        );
        const comment = hasComment ? trimOrNull(req.body.comment) : null;

        const result = await pool.query(
            `UPDATE bets
       SET is_ignored = $1,
           comment = CASE WHEN $2::boolean THEN $3 ELSE comment END,
           updated_at = timezone('utc', now())
       WHERE id = $4 AND user_id = $5
       RETURNING ${BET_COLUMNS}`,
            [ignored, hasComment, comment, id, req.user!.id],
        );

        if (result.rows.length === 0) {
            res.status(404).json({ error: "Bet não encontrada." });
            return;
        }
        res.json({ success: true, bet: forViewer(req, result.rows[0]) });
    } catch (error: any) {
        if (error?.code === "22P02") {
            res.status(404).json({ error: "Bet não encontrada." });
            return;
        }
        console.error("Erro ao ignorar bet:", error);
        res.status(500).json({ error: "Erro ao ignorar a aposta." });
    }
});

// ============================================================
// PATCH /api/bets/:id/closing-odd  -> grava (ou limpa) a odd de fecho
//
// Endpoint dedicado e leve, como o /ignore acima: a caixa de entrada do CLV
// preenche dezenas de apostas de seguida e o PUT obrigaria a mandar a aposta
// inteira de volta - revalidando estado, seleções e metadata só para escrever
// um número. `closingOdd: null` limpa o valor (volta a "ainda não se sabe").
// ============================================================
router.patch("/:id/closing-odd", requireSubscription, async (req: AuthenticatedRequest, res) => {
    const raw = req.body?.closingOdd;
    // null (ou vazio) é uma ordem para limpar; não vir no corpo não é ordem nenhuma.
    const clearsAll = raw === null || raw === "";
    let closingOdd: number | null = null;
    if (raw !== undefined && raw !== null && raw !== "") {
        const n = Number(raw);
        if (!Number.isFinite(n) || n <= 1) {
            res.status(400).json({
                error: "closingOdd tem de ser um número maior que 1.",
            });
            return;
        }
        closingOdd = n;
    }

    // Pernas: [{ index, closingOdd }]. É por aqui que a extensão escreve, e
    // também o preenchimento de uma múltipla. As pernas mandam sobre o valor
    // ao nível da aposta, que fica para as simples e para o histórico.
    const rawLegs = req.body?.legs;
    // Por perna: a crua, e opcionalmente a justa (sem a margem da casa) com a
    // margem que a produziu. A justa nunca substitui a crua - andam a par.
    const legs = new Map<number, number | null>();
    const legsNoVig = new Map<number, { odd: number; margin: number }>();
    if (rawLegs !== undefined && rawLegs !== null) {
        if (!Array.isArray(rawLegs)) {
            res.status(400).json({ error: "legs tem de ser um array." });
            return;
        }
        for (const leg of rawLegs) {
            const index = Number(leg?.index);
            if (!Number.isInteger(index) || index < 0) {
                res.status(400).json({ error: "Índice de perna inválido." });
                return;
            }
            const value = leg?.closingOdd;
            if (value === undefined) continue;
            if (value === null || value === "") {
                legs.set(index, null);
                continue;
            }
            const n = Number(value);
            if (!Number.isFinite(n) || n <= 1) {
                res.status(400).json({
                    error: "A odd de fecho de uma perna tem de ser maior que 1.",
                });
                return;
            }
            legs.set(index, n);

            const justa = Number(leg?.closingOddNoVig);
            const margem = Number(leg?.closingOddMargin);
            // A justa tem de ser MAIOR do que a crua: tirar a margem so pode
            // subir a odd. Se vier ao contrario, e sinal de que quem a mandou
            // se enganou, e uma justa errada e pior do que justa nenhuma.
            if (Number.isFinite(justa) && justa > n && Number.isFinite(margem)) {
                legsNoVig.set(index, { odd: justa, margin: margem });
            }
        }
    }

    if (raw === undefined && legs.size === 0) {
        res.status(400).json({ error: "Falta a odd de fecho a gravar." });
        return;
    }

    // Metadata da captura (origem, quando, e quantos minutos antes do apito).
    // Vai fundida, nunca substituída: por baixo está o importKey de que a
    // deduplicação da extensão depende.
    const capture: Record<string, unknown> = {};
    if (typeof req.body?.source === "string") {
        capture.closingOddSource = req.body.source.slice(0, 40);
    }
    if (typeof req.body?.capturedAt === "string") {
        capture.closingOddCapturedAt = req.body.capturedAt.slice(0, 40);
    }
    // Number(null) é 0: um "não sei" ficava gravado como "lida ao apito".
    const lead = req.body?.leadMinutes;
    if (lead !== null && lead !== "" && Number.isFinite(Number(lead))) {
        capture.closingOddLeadMinutes = Math.round(Number(lead));
    }

    // Escrever pernas é ler-modificar-escrever, e vêm em paralelo: preencher
    // uma múltipla de 5 dispara 5 pedidos ao mesmo tempo, e a extensão pode
    // estar a escrever enquanto o utilizador escreve. Sem o bloqueio da linha,
    // cada pedido leria as seleções antes de os outros gravarem e o último a
    // escrever levava as outras pernas à frente - silenciosamente.
    let client: PoolClient | null = null;

    try {
        // Limpar também passa pelas pernas: a combinada volta a sair delas, e
        // com as odds lá dentro a que se apagou reaparecia na gravação seguinte.
        if (legs.size > 0 || clearsAll) client = await pool.connect();
        let selectionsJson: string | null = null;
        if (client) {
            await client.query("BEGIN");
            const current = await client.query(
                "SELECT selections, metadata FROM bets WHERE id = $1 AND user_id = $2 FOR UPDATE",
                [req.params.id, req.user!.id],
            );
            if (current.rows.length === 0) {
                await client.query("ROLLBACK");
                res.status(404).json({ error: "Bet não encontrada." });
                return;
            }
            const raw = current.rows[0].selections;
            const selections = Array.isArray(raw)
                ? raw
                : typeof raw === "string"
                  ? JSON.parse(raw || "[]")
                  : [];

            // A extensao nao passa por cima do que o servidor apanhou.
            //
            // As duas capturas nao valem o mesmo: o servidor le entre os 30 e
            // os 5 minutos do apito e tira a margem da casa; a extensao le a
            // zero minutos, dentro da janela em que as odds da Betclic desabam,
            // e sem de-vig. Como a extensao nao se atualiza sozinha, e aqui que
            // se arbitra - senao a leitura pior chegava depois e ganhava.
            const jaDoServidor =
                current.rows[0].metadata?.closingOddSource === "server";
            const daExtensao = req.body?.source === "betclic";
            if (jaDoServidor && daExtensao) {
                await client.query("ROLLBACK");
                res.json({ success: true, ignorado: "ja ha leitura do servidor" });
                return;
            }

            if (legs.size === 0) selections.forEach((_: any, index: number) => legs.set(index, null));

            for (const [index, value] of legs) {
                if (!selections[index]) continue;
                if (value === null) {
                    selections[index] = { ...selections[index] };
                    for (const key of CLOSING_ODD_LEG_KEYS) delete selections[index][key];
                    continue;
                }
                const justa = legsNoVig.get(index);
                selections[index] = {
                    ...selections[index],
                    closingOdd: value,
                    ...(justa
                        ? { closingOddNoVig: justa.odd, closingOddMargin: justa.margin }
                        : {}),
                };
                // Sem justa nova, a antiga nao pode ficar ao lado de uma crua
                // nova - seria uma margem a dizer respeito a outro preco.
                if (!justa) {
                    delete selections[index].closingOddNoVig;
                    delete selections[index].closingOddMargin;
                }
            }
            selectionsJson = JSON.stringify(selections);
            // A combinada sai sempre do conjunto COMPLETO das pernas, já com
            // as que os outros pedidos gravaram - é o que o bloqueio garante.
            closingOdd = combineClosingOdds(selections);
        }

        // O union de tipos entre PoolClient e Pool não é chamável; ambos têm
        // o mesmo query() em runtime, por isso basta escolher um.
        const result = await (client
            ? client.query.bind(client)
            : pool.query.bind(pool))(
            `UPDATE bets
       SET closing_odd = $1,
           selections = COALESCE($2::jsonb, selections),
           metadata = COALESCE(metadata, '{}'::jsonb) || $3::jsonb,
           updated_at = timezone('utc', now())
       WHERE id = $4 AND user_id = $5
       RETURNING ${BET_COLUMNS}`,
            [
                closingOdd,
                selectionsJson,
                JSON.stringify(capture),
                req.params.id,
                req.user!.id,
            ],
        );
        if (client) await client.query("COMMIT");

        if (result.rows.length === 0) {
            res.status(404).json({ error: "Bet não encontrada." });
            return;
        }
        res.json({ success: true, bet: result.rows[0] });
    } catch (error: any) {
        if (client) await client.query("ROLLBACK").catch(() => {});
        if (error?.code === "22P02") {
            res.status(404).json({ error: "Bet não encontrada." });
            return;
        }
        const payloadError = dbErrorMessage(error);
        if (payloadError) {
            res.status(400).json({ error: payloadError });
            return;
        }
        console.error("Erro ao gravar a odd de fecho:", error);
        res.status(500).json({ error: "Erro ao gravar a odd de fecho." });
    } finally {
        client?.release();
    }
});

// ============================================================
// DELETE /api/bets/:id  -> apaga uma bet (só se pertencer ao utilizador)
// ============================================================
router.delete("/:id", async (req: AuthenticatedRequest, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            "DELETE FROM bets WHERE id = $1 AND user_id = $2 RETURNING id",
            [id, req.user!.id],
        );
        if (result.rows.length === 0) {
            res.status(404).json({ error: "Bet não encontrada." });
            return;
        }
        res.json({ success: true });
    } catch (error) {
        console.error("Erro ao apagar bet:", error);
        res.status(500).json({ error: "Erro ao apagar a bet." });
    }
});

// ============================================================
// DELETE /api/bets  -> apaga TODAS as bets do utilizador
// ============================================================
router.delete("/", async (req: AuthenticatedRequest, res) => {
    try {
        const result = await pool.query("DELETE FROM bets WHERE user_id = $1", [
            req.user!.id,
        ]);
        res.json({ success: true, deleted: result.rowCount });
    } catch (error) {
        console.error("Erro ao apagar todas as bets:", error);
        res.status(500).json({ error: "Erro ao apagar as bets." });
    }
});

export default router;
