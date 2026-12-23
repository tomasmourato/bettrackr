// src/lib/betsApi.ts
// Camada de API para as apostas (bets). O PostgreSQL é a única fonte de
// verdade - estas funções falam com as rotas /api/bets protegidas por JWT
// e traduzem entre o formato snake_case da BD e o modelo Bet do frontend.

import { apiError } from "./apiError";
import { authFetch, parseJsonResponse } from "./authApi";
import { Bet, BetStatus, BetType, FreebetType, Selection, SelectionResult } from "../types";
import { safeNum } from "../utils";
import { normalizeBetStatus, parseBetMetadata } from "./betStatus";
import { combineClosingOdds } from "../../lib/clvClosingOdds";
import { normalizeSport } from "../../lib/sport";

// Linha crua devolvida pela API (colunas em snake_case).
type ApiBetRow = Record<string, any>;

const VALID_ORIGINS = ["MANUAL", "SCREENSHOT", "CSV"];
const VALID_FREEBET_TYPES: FreebetType[] = ["SNR", "SR"];
const VALID_SELECTION_RESULTS: SelectionResult[] = [
  "POR_LIQUIDAR",
  "GANHA",
  "PERDIDA",
  "ANULADA",
  "MEIO_GANHA",
  "MEIO_PERDIDA",
];

// ------------------------------------------------------------
// Normaliza as seleções vindas da BD (array, string JSON ou null)
// para um Selection[] garantindo que cada seleção tem um id.
// ------------------------------------------------------------
function normalizeSelections(raw: any, rowId: string): Selection[] {
  let arr: any = raw;

  if (typeof raw === "string") {
    try {
      arr = JSON.parse(raw);
    } catch {
      arr = [];
    }
  }

  if (!Array.isArray(arr)) return [];

  return arr.map((s: any, idx: number): Selection => ({
    id: s?.id ?? `sel-${rowId}-${idx}`,
    event: s?.event ?? "",
    market: s?.market ?? "",
    choice: s?.choice ?? "",
    odd: safeNum(s?.odd),
    // A odd de fecho pode legitimamente não existir, por isso não passa pelo
    // safeNum (que daria 0 e faria o CLV dividir por zero).
    closingOdd: s?.closingOdd == null ? undefined : safeNum(s.closingOdd),
    // O que esta página está a ver. Viaja com a perna até ao PUT, para o
    // servidor distinguir "apaguei a odd" de "esta página é anterior a ela".
    closingOddSeen: s?.closingOdd == null ? null : safeNum(s.closingOdd),
    closingOddNoVig:
      s?.closingOddNoVig == null ? undefined : safeNum(s.closingOddNoVig),
    closingOddMargin:
      s?.closingOddMargin == null ? undefined : safeNum(s.closingOddMargin),
    startsAt: typeof s?.startsAt === "string" ? s.startsAt : undefined,
    startsAtUtc: typeof s?.startsAtUtc === "string" ? s.startsAtUtc : undefined,
    // Sem estes dois a app perdia o que o servidor lhe manda: o isBoosted é o
    // sinal FIÁVEL de odd turbinada (a Betclic marca-a), e sem ele a separação
    // das promoções ficava só pelo palpite do texto do mercado; o sourceRef é
    // o que deixa voltar a pedir o preço à casa.
    isBoosted: s?.isBoosted === true ? true : undefined,
    // A odd de antes do boost. Como a de fecho, pode legitimamente não existir
    // (o normal é não haver boost), por isso não passa pelo safeNum.
    originalOdd: s?.originalOdd == null ? undefined : safeNum(s.originalOdd),
    sourceRef:
      s?.sourceRef && typeof s.sourceRef === "object" ? s.sourceRef : undefined,
    // Normalizado também aqui, e não só ao gravar: as apostas gravadas antes
    // do normalizador continuam com "FUTEBOL" e "Football" até a migração 027
    // correr, e o filtro não pode esperar por ela.
    sport: normalizeSport(s?.sport),
    competition:
      typeof s?.competition === "string" && s.competition.trim() !== ""
        ? s.competition
        : undefined,
    betType: s?.betType,
    result: VALID_SELECTION_RESULTS.includes(s?.result) ? s.result : undefined,
  }));
}

// ------------------------------------------------------------
// mapBetFromApi: linha snake_case da BD -> modelo Bet (camelCase).
// ------------------------------------------------------------
export function mapBetFromApi(row: ApiBetRow): Bet {
  const metadata = parseBetMetadata(row.metadata);
  // A metadata de imports antigos permite recuperar cashouts que chegaram a
  // ser guardados como meio-ganha/meio-perdida antes do estado dedicado.
  const status = normalizeBetStatus(row.status, metadata);

  // Tipo: valida contra SIMPLES/MULTIPLA.
  let type = row.type as BetType;
  if (type !== "SIMPLES" && type !== "MULTIPLA") type = "SIMPLES";

  // Origem: valida contra MANUAL/SCREENSHOT/CSV.
  let origin = row.origin as Bet["origin"];
  if (!VALID_ORIGINS.includes(origin as string)) origin = "MANUAL";

  const selections = normalizeSelections(row.selections, String(row.id));

  return {
    id: String(row.id),
    type,
    status,
    selections,
    stake: safeNum(row.stake),
    odd: safeNum(row.odd),
    // A odd de fecho é a única odd que pode legitimamente não existir, por
    // isso não passa pelo safeNum (que devolveria 0 e faria o CLV dividir por
    // zero): sem valor fica undefined, "ainda não se sabe".
    closingOdd: row.closing_odd == null ? undefined : safeNum(row.closing_odd),
    // A combinada sem margem não tem coluna na base de dados: deriva-se aqui
    // das pernas, pela MESMA função que dá a combinada crua, para as duas
    // nunca poderem discordar sobre o que é uma múltipla completa.
    closingOddNoVig:
      combineClosingOdds(
        // O `result` vai junto: sem ele, a combinada sem margem incluia as
        // pernas anuladas que a crua ja exclui, e as duas discordavam.
        selections.map((s) => ({ closingOdd: s.closingOddNoVig, result: s.result })),
      ) ?? undefined,
    isFreebet: row.is_freebet === true,
    freebetType: VALID_FREEBET_TYPES.includes(row.freebet_type)
      ? (row.freebet_type as FreebetType)
      : undefined,
    isRiskFree: row.is_risk_free === true,
    isIgnored: row.is_ignored === true,
    potentialReturn: safeNum(row.potential_return),
    finalReturn: safeNum(row.final_return),
    netProfit: safeNum(row.net_profit),
    bookmaker: row.bookmaker ?? "",
    accountId: row.account_id ? String(row.account_id) : undefined,
    dateTime: row.date_time ?? "",
    notes: row.notes ?? undefined,
    origin,
    comment: row.comment ?? undefined,
    tags: row.tags ?? undefined,
    metadata,
  };
}

// ------------------------------------------------------------
// mapBetToApi: modelo Bet -> corpo JSON (camelCase) que o backend espera.
// Sem id: o servidor gera-o na criação; na atualização o id vai no URL.
// ------------------------------------------------------------
export function mapBetToApi(bet: Bet) {
  return {
    type: bet.type,
    status: bet.status,
    stake: bet.stake,
    odd: bet.odd,
    closingOdd: bet.closingOdd ?? null,
    // Só conta ao criar (um backup traz as ignoradas); o PUT não mexe nisto.
    isIgnored: bet.isIgnored ?? false,
    isFreebet: bet.isFreebet,
    freebetType: bet.freebetType,
    isRiskFree: bet.isRiskFree ?? false,
    potentialReturn: bet.potentialReturn,
    finalReturn: bet.finalReturn,
    netProfit: bet.netProfit,
    bookmaker: bet.bookmaker,
    accountId: bet.accountId ?? null,
    dateTime: bet.dateTime,
    notes: bet.notes,
    origin: bet.origin,
    selections: bet.selections,
    comment: bet.comment,
    tags: bet.tags,
    metadata: bet.metadata,
  };
}

// ------------------------------------------------------------
// GET /api/bets -> lista todas as apostas do utilizador.
// ------------------------------------------------------------
export async function fetchBets(): Promise<Bet[]> {
  const res = await authFetch("/api/bets");
  const data = await parseJsonResponse(res);
  if (!res.ok) throw apiError(data, res, "errors.bets.list");
  return (data.bets as ApiBetRow[]).map(mapBetFromApi);
}

// ------------------------------------------------------------
// POST /api/bets -> cria uma aposta e devolve-a já mapeada.
// ------------------------------------------------------------
export async function createBet(bet: Bet): Promise<Bet> {
  const res = await authFetch("/api/bets", {
    method: "POST",
    body: JSON.stringify(mapBetToApi(bet)),
  });
  const data = await parseJsonResponse(res);
  if (!res.ok) throw apiError(data, res, "errors.bets.create");
  return mapBetFromApi(data.bet);
}

// Limites de um lote. O servidor aceita 1000 apostas e 4 MB por pedido, mas a
// resposta devolve-as todas e o alojamento também lhe põe um teto - daí a folga.
const BATCH_MAX_BETS = 500;
const BATCH_MAX_CHARS = 1_500_000;

/** Parte uma importação grande em lotes que o servidor aceita, pela ordem dada. */
export function betBatches(bets: Bet[]): Bet[][] {
  const batches: Bet[][] = [];
  let chars = 0;
  for (const bet of bets) {
    const size = JSON.stringify(mapBetToApi(bet)).length;
    const current = batches[batches.length - 1];
    if (!current || current.length >= BATCH_MAX_BETS || chars + size > BATCH_MAX_CHARS) {
      batches.push([bet]);
      chars = size;
    } else {
      current.push(bet);
      chars += size;
    }
  }
  return batches;
}

// ------------------------------------------------------------
// POST /api/bets/bulk -> cria um lote de apostas numa só transação.
// ------------------------------------------------------------
export async function createBets(bets: Bet[]): Promise<Bet[]> {
  const res = await authFetch("/api/bets/bulk", {
    method: "POST",
    body: JSON.stringify({ bets: bets.map(mapBetToApi) }),
  });
  const data = await parseJsonResponse(res);
  if (!res.ok) throw apiError(data, res, "errors.bets.import");
  return (data.bets as ApiBetRow[]).map(mapBetFromApi);
}

// ------------------------------------------------------------
// PUT /api/bets -> troca todas as apostas por estas, numa só transação: se a
// criação falhar, o servidor mantém as que existiam.
// ------------------------------------------------------------
export async function replaceBets(bets: Bet[]): Promise<Bet[]> {
  const res = await authFetch("/api/bets", {
    method: "PUT",
    body: JSON.stringify({ bets: bets.map(mapBetToApi) }),
  });
  const data = await parseJsonResponse(res);
  if (!res.ok) throw apiError(data, res, "errors.bets.import");
  return (data.bets as ApiBetRow[]).map(mapBetFromApi);
}

// ------------------------------------------------------------
// PUT /api/bets/:id -> atualiza uma aposta e devolve-a já mapeada.
// ------------------------------------------------------------
export async function updateBet(bet: Bet): Promise<Bet> {
  const res = await authFetch(`/api/bets/${bet.id}`, {
    method: "PUT",
    body: JSON.stringify(mapBetToApi(bet)),
  });
  const data = await parseJsonResponse(res);
  if (!res.ok) throw apiError(data, res, "errors.bets.update");
  return mapBetFromApi(data.bet);
}

// ------------------------------------------------------------
// PATCH /api/bets/:id/ignore -> marca/desmarca a aposta como ignorada
// (excluída das estatísticas) com um comentário/motivo opcional. Endpoint
// dedicado e leve - não passa pela substituição completa do PUT.
// ------------------------------------------------------------
export async function setBetIgnored(
  id: string,
  ignored: boolean,
  comment?: string | null
): Promise<Bet> {
  const body: Record<string, unknown> = { ignored };
  if (comment !== undefined) body.comment = comment;
  const res = await authFetch(`/api/bets/${encodeURIComponent(id)}/ignore`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
  const data = await parseJsonResponse(res);
  if (!res.ok) throw apiError(data, res, "errors.bets.ignore");
  return mapBetFromApi(data.bet);
}

// ------------------------------------------------------------
// PATCH /api/bets/:id/closing-odd -> grava (ou limpa, com null) a odd de
// fecho. Endpoint dedicado e leve, como o /ignore: a caixa de entrada do CLV
// preenche muitas apostas de seguida e não tem o Bet completo à mão.
// ------------------------------------------------------------
export interface ClosingOddInput {
  /** Odd de fecho do boletim. Ignorada quando `legs` vem preenchido. */
  closingOdd?: number | null;
  /** Odds de fecho por perna; o servidor deriva a combinada. */
  legs?: Array<{ index: number; closingOdd: number | null }>;
  /** Como a linha foi obtida ("manual", "betclic-api", "betclic-page"). */
  source?: string;
  capturedAt?: string;
  /** Minutos antes do apito - a marca de qualidade da linha. */
  leadMinutes?: number;
}

export async function setBetClosingOdd(
  id: string,
  input: ClosingOddInput
): Promise<Bet> {
  const res = await authFetch(`/api/bets/${encodeURIComponent(id)}/closing-odd`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
  const data = await parseJsonResponse(res);
  if (!res.ok) throw apiError(data, res, "errors.bets.closingOdd");
  return mapBetFromApi(data.bet);
}

// ------------------------------------------------------------
// DELETE /api/bets/:id -> apaga uma aposta.
// ------------------------------------------------------------
export async function deleteBet(id: string): Promise<void> {
  const res = await authFetch(`/api/bets/${id}`, { method: "DELETE" });
  const data = await parseJsonResponse(res);
  if (!res.ok) throw apiError(data, res, "errors.bets.delete");
}

// ------------------------------------------------------------
// DELETE /api/bets -> apaga todas as apostas do utilizador.
// ------------------------------------------------------------
export async function deleteAllBets(): Promise<void> {
  const res = await authFetch("/api/bets", { method: "DELETE" });
  const data = await parseJsonResponse(res);
  if (!res.ok) throw apiError(data, res, "errors.bets.deleteAll");
}
