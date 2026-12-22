// Só o tipo das chaves de tradução. Vem do pt.ts (que não importa nada) e
// não do índice do i18n, para não fechar um ciclo com este ficheiro.
import type { TKey } from "./lib/i18n/pt";

export type BetStatus = 'POR_LIQUIDAR' | 'GANHA' | 'PERDIDA' | 'ANULADA' | 'MEIO_GANHA' | 'MEIO_PERDIDA' | 'CASHOUT';
export type BetType = 'SIMPLES' | 'MULTIPLA';
export type SelectionResult = Exclude<BetStatus, 'CASHOUT'>;

// Regra de pagamento de uma freebet:
//  SNR = Stake Not Returned (ganho = (odd-1) * stake) - padrão da indústria
//  SR  = Stake Returned     (ganho = odd * stake)     - variante da Betclic
export type FreebetType = 'SNR' | 'SR';

export interface Selection {
  id: string;
  event: string;
  market: string;
  choice: string;
  odd: number;
  // Odd de fecho desta perna. A do boletim (Bet.closingOdd) é o produto
  // destas, tal como Bet.odd é o produto das odds. Ver src/lib/clv.ts.
  closingOdd?: number;
  // A odd de fecho que esta página recebeu ao carregar a aposta (null = não
  // havia). Nunca se grava: vai no PUT para o servidor perceber se a pessoa
  // mexeu na odd ou se a página é só mais velha do que a captura.
  closingOddSeen?: number | null;
  // A mesma odd de fecho, mas sem a margem da casa (de-vig sobre o mercado
  // completo). É SEMPRE maior do que a crua, e é a que diz o preço justo:
  // medido num 1X2 real, uma odd de 1.23 com 9.8% de margem vale 1.351 justa.
  // Ausente quando o mercado completo não estava na página para se confiar.
  closingOddNoVig?: number;
  // A margem do mercado de onde saiu a odd justa, em percentagem. Guardada
  // para a correção ser auditável e para se poder medir se a margem sobe
  // perto do apito.
  closingOddMargin?: number;
  // Hora do apito, "YYYY-MM-DD HH:mm". Não confundir com Bet.dateTime, que na
  // Betclic é o momento em que o boletim foi feito (placed_date_utc).
  startsAt?: string;
  // O mesmo instante em ISO-8601 UTC. O startsAt acima é escrito na hora local
  // de quem importou, o que engana quem o leia noutro fuso.
  startsAtUtc?: string;
  // Odd turbinada pela casa (a Betclic marca-a em is_boosted_odd). Está acima
  // do mercado por construção, por isso fica fora das médias do CLV.
  isBoosted?: boolean;
  // A odd ANTES do boost - o preço que o mercado dava sem a promoção.
  //
  // Quando existe, `odd` continua a ser o preço TURBINADO (é o que a casa
  // paga, e é sobre ele que o retorno e o lucro são calculados) e esta é a
  // odd contra a qual o CLV se mede: comparar uma odd turbinada com a linha
  // de fecho media a generosidade da casa, não a qualidade da escolha - uma
  // 2.32 turbinada para 2.98 contra um fecho de 2.37 dava +25.7% de CLV a uma
  // escolha que na verdade ficou 2.1% ABAIXO do mercado.
  //
  // A casa não a manda (nem no CSV nem na API da Betclic, que só marca
  // is_boosted_odd): é escrita à mão no formulário. Ausente = não houve boost,
  // ou não se sabe qual era o preço original.
  originalOdd?: number;
  // Identificadores da perna na casa de apostas, para se poder voltar a pedir
  // o preço corrente. Nomes genéricos de propósito: hoje só a Betclic os dá.
  sourceRef?: {
    matchId?: string;
    marketId?: string;
    selectionId?: string;
  };
  // Um nome por desporto ("Futebol", nunca "FUTEBOL" nem "Football"), ver
  // lib/sport.ts.
  sport?: string;
  // A liga ou competição do jogo, como a Betclic a escreve na página dele
  // ("Liga Portugal Betclic"). A casa não a manda na aposta: é preenchida pelo
  // servidor a partir do sourceRef.matchId - na captura do CLV e pelas odds do
  // dia. Ausente nas apostas sem matchId.
  competition?: string;
  betType?: string;
  result?: SelectionResult;
}

export interface BetMetadata {
  screenshotConfidence?: number;
  detectedFields?: string[];
  correctedFields?: string[];
  source?: 'betclic' | 'betano' | string;
  ref?: string | null;
  importKey?: string | null;
  originalStatus?: string | number | null;
  originalReturn?: number | string | null;
  promotionType?: string | null;
  promotionAmount?: number | null;
  bonusType?: string | number | null;
  bonusTokens?: Array<{ type?: string | null; amount?: number | null }>;
  [key: string]: unknown;
}

export interface Bet {
  id: string;
  type: BetType;
  status: BetStatus;
  selections: Selection[];
  stake: number; // For normal bets, this is real cash. For freebets, it's the freebet value.
  odd: number; // Multiplied odds of all selections
  // Odd de fecho combinada: o produto das odds de fecho das pernas, tal como
  // `odd` é o produto das odds. undefined = ainda não se sabe, e "ainda não
  // sei" é diferente de "não bati a linha" - é isso que a cobertura do CLV
  // mede. Derivada de Selection.closingOdd por combineClosingOdds (src/lib/clv.ts).
  closingOdd?: number;
  // A combinada sem a margem da casa, derivada de Selection.closingOddNoVig
  // pela MESMA função. Só existe quando TODAS as pernas têm odd justa; meia
  // múltipla não dá meia linha. Não vive na base de dados - é derivada na
  // leitura, em mapBetFromApi.
  closingOddNoVig?: number;
  isFreebet: boolean;
  freebetType?: FreebetType; // só relevante quando isFreebet; default resolvido pela casa
  // Aposta sem risco: stake é dinheiro REAL e conta para o lucro como uma
  // aposta normal - uma derrota perde a stake. A freebet de reembolso, quando
  // existe, é registada à parte. Mutuamente exclusivo com isFreebet.
  isRiskFree?: boolean;
  // Aposta ignorada: continua visível no histórico mas é excluída de todas as
  // estatísticas (ex.: uma aposta feita para um amigo). O motivo, quando dado,
  // fica no campo `comment`.
  isIgnored?: boolean;
  potentialReturn: number;
  finalReturn: number;
  netProfit: number;
  bookmaker: string;
  // Conta da casa a que a aposta pertence (ver BookieAccount); undefined = "sem conta".
  accountId?: string;
  dateTime: string;
  notes?: string;
  origin: 'MANUAL' | 'SCREENSHOT' | 'CSV';
  comment?: string;
  tags?: string;
  metadata?: BetMetadata;
}

// ------------------------------------------------------------
// Conta numa casa de apostas. Um utilizador pode ter várias contas na mesma
// casa (ex.: duas contas Betclic) e associar cada aposta a uma delas.
// ------------------------------------------------------------
export interface BookieAccount {
  id: string;
  bookmaker: string;
  label: string;
  // Username real na casa (ex.: "pedroocoragem" na Betclic); a extensão usa-o
  // para encaminhar automaticamente as apostas importadas. undefined = sem username.
  username?: string;
  createdAt?: string;
}

// ------------------------------------------------------------
// Banca. Só entra aqui dinheiro real a entrar e a sair das casas - o saldo é
// derivado destes movimentos mais o lucro das apostas já liquidadas, por isso
// uma aposta nunca precisa de ser lançada à mão. Ver src/lib/bankroll.ts.
// ------------------------------------------------------------
export type BankrollMovementKind = 'DEPOSITO' | 'LEVANTAMENTO' | 'AJUSTE';

export interface BankrollMovement {
  id: string;
  kind: BankrollMovementKind;
  // Efeito com sinal na banca: depósito positivo, levantamento negativo.
  // O AJUSTE é o único que pode ir nos dois sentidos.
  amount: number;
  // "YYYY-MM-DD HH:mm", o mesmo formato de Bet.dateTime.
  occurredAt: string;
  note?: string;
  // Reservado para a banca por conta; hoje fica sempre undefined.
  accountId?: string;
  createdAt?: string;
}

/** Um ponto da evolução do saldo, já com o acumulado. */
export interface BankrollPoint {
  at: string;
  balance: number;
  delta: number;
  source: 'MOVEMENT' | 'BET';
}

export interface BankrollSummary {
  balance: number;
  deposited: number;
  withdrawn: number;
  adjustments: number;
  betsProfit: number;
  /** Dinheiro real preso em apostas por liquidar. */
  exposure: number;
  available: number;
  /** Lucro sobre o capital depositado. null quando não há depósitos. */
  roi: number | null;
  /** Maior queda pico-a-vale, em dinheiro e positiva. */
  maxDrawdown: number;
  maxDrawdownPct: number | null;
  /** false quando não há movimentos nenhuns: a UI mostra o estado vazio. */
  hasData: boolean;
  series: BankrollPoint[];
}

export type ThemeMode = 'light' | 'dark' | 'system';
export type Language = 'pt' | 'en';

// ------------------------------------------------------------
// Social (amizades)
// ------------------------------------------------------------
// Relação entre o utilizador autenticado e outro, do ponto de vista de "mim":
//  none     -> sem relação
//  friends  -> amizade aceite
//  incoming -> o outro enviou-me um pedido (posso aceitar)
//  outgoing -> eu enviei-lhe um pedido (aguarda resposta)
export type Relationship = 'none' | 'friends' | 'incoming' | 'outgoing';

export interface Friend {
  id: string;
  username: string;
  since?: string;
}

export interface UserSearchResult {
  id: string;
  username: string;
  relationship: Relationship;
}

export interface FriendRequest {
  id: string;        // id da linha de amizade (para aceitar/recusar/cancelar)
  user_id: string;   // id do outro utilizador
  username: string;
  created_at: string;
}

export interface Preferences {
  currency: string;
  defaultBookmaker: string;
  defaultStake: number;
  theme: ThemeMode;
  language: Language;
}

/**
 * A linha do registo, guardada como CHAVE + variáveis e não como frase.
 * A frase forma-se na renderização (src/lib/auditDisplay.ts), para o registo
 * acompanhar a mudança de idioma em vez de ficar congelado na língua em que
 * a operação foi feita.
 */
export interface AuditDetail {
  key: TKey;
  vars?: Record<string, string | number>;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  /** Código da operação, não texto. Traduzido por auditAction(). */
  action: string;
  details: AuditDetail;
}

export interface DashboardStats {
  totalBets: number;
  pendingBets: number;
  wonBets: number;
  lostBets: number;
  refundedBets: number; // Anuladas
  halfWonBets: number;
  halfLostBets: number;
  cashoutBets: number;
  totalStake: number;
  totalReturn: number;
  netProfit: number;
  // Lucro líquido sobre o volume apostado. O ROI sobre o capital depositado
  // vive na banca (BankrollSummary.roi), que é a única que sabe os depósitos.
  yield: number; // (netProfit / totalStake) * 100
  winRate: number; // (won + 0.5 * halfWon) / settled bets * 100
}

export interface FilteredBetsSummary {
  settledStake: number;
  pendingStake: number;
  freebetStake: number;
  totalReturn: number;
  netProfit: number;
  betCount: number;
}
