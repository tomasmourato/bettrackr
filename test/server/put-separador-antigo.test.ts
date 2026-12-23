import { describe, expect, test } from "bun:test";
import { saysWhatItSaw, withStoredUserText, withUntouchedClosingOdds } from "../../routes/betsRoutes";
import { mapBetFromApi, mapBetToApi } from "../../src/lib/betsApi";
import { mergeSelection } from "../../src/lib/betFormSelections";
import { combineClosingOdds } from "../../src/lib/clv";
import { legsToRead } from "../../lib/clvCapture";
import type { Bet } from "../../src/types";

/** A linha tal como o servidor a tinha quando a página carregou. */
const row = (over: Record<string, unknown> = {}) => ({
  id: "b1",
  type: "SIMPLES",
  status: "POR_LIQUIDAR",
  stake: 10,
  odd: 2,
  closing_odd: null,
  bookmaker: "Betclic",
  selections: [
    { id: "s0", event: "A vs B", market: "1X2", choice: "A", odd: 2, sourceRef: { selectionId: "100" } },
  ],
  metadata: { importKey: "betclic:1" },
  ...over,
});

/** A mesma linha depois de o servidor apanhar a odd de fecho. */
const captured = (odd = 1.8) =>
  row({
    closing_odd: odd,
    selections: [
      { ...(row().selections as any[])[0], closingOdd: odd, closingOddNoVig: 1.9, closingOddMargin: 5 },
    ],
    metadata: { importKey: "betclic:1", closingOddSource: "server", closingOddLeadMinutes: 12 },
  });

/** O corpo que o formulário manda, passando pelo código verdadeiro do site. */
function formBody(loaded: any, closingOdd: number | null, over: Partial<Bet> = {}) {
  const bet = mapBetFromApi(loaded);
  const selections = bet.selections.map((s, i) =>
    mergeSelection(
      { event: s.event, market: s.market, choice: s.choice, odd: String(s.odd), closingOdd: "", original: s },
      `sel-novo-${i}`,
      s.odd,
      closingOdd,
    ),
  );
  return JSON.parse(JSON.stringify(mapBetToApi({
    ...bet,
    selections,
    // Como os dois formulários: a combinada sai sempre das pernas.
    closingOdd: combineClosingOdds(selections) ?? undefined,
    ...over,
  })));
}

describe("página mais velha do que a captura", () => {
  test("mudar só a nota não apaga a odd de fecho", () => {
    const merged = withUntouchedClosingOdds(formBody(row(), null, { notes: "nova" }), captured());
    expect(merged.selections[0]).toMatchObject({ closingOdd: 1.8, closingOddNoVig: 1.9, closingOddMargin: 5 });
    expect(merged.closingOdd).toBe(1.8);
    expect(merged.metadata).toMatchObject({ importKey: "betclic:1", closingOddSource: "server" });
    expect(merged.notes).toBe("nova");
  });

  test("não repõe uma leitura antiga por cima de uma mais recente", () => {
    const merged = withUntouchedClosingOdds(formBody(captured(1.8), 1.8), captured(1.7));
    expect(merged.selections[0].closingOdd).toBe(1.7);
    expect(merged.closingOdd).toBe(1.7);
  });

  test("a edição em massa, que não passa pelo formulário, também está protegida", () => {
    const body = mapBetToApi({ ...mapBetFromApi(row()), bookmaker: "Betano" });
    expect(withUntouchedClosingOdds(body, captured()).selections[0].closingOdd).toBe(1.8);
  });
});

describe("a pessoa continua a mandar na odd de fecho", () => {
  test("pode limpá-la", () => {
    const merged = withUntouchedClosingOdds(formBody(captured(), null), captured());
    expect(merged.selections[0].closingOdd).toBeUndefined();
    expect(merged.closingOdd ?? null).toBeNull();
  });

  test("pode corrigi-la", () => {
    const merged = withUntouchedClosingOdds(formBody(captured(), 1.6), captured());
    expect(merged.selections[0].closingOdd).toBe(1.6);
    expect(merged.selections[0].closingOddNoVig).toBeUndefined();
  });

  test("a que ela escreve passa a ser dela, e a captura não a troca", () => {
    const merged = withUntouchedClosingOdds(formBody(captured(), 1.6), captured());
    expect(merged.metadata).toEqual({ importKey: "betclic:1", closingOddSource: "manual" });
    const kickoff = Date.now() + 15 * 60_000;
    const legs = (metadata: unknown) => legsToRead([{
      id: "b1",
      metadata,
      selections: [{
        ...merged.selections[0],
        startsAtUtc: new Date(kickoff).toISOString(),
        sourceRef: { matchId: "1", selectionId: "100" },
      }],
    } as any], Date.now());
    expect(legs({ closingOddSource: "server" })).toHaveLength(1);
    expect(legs(merged.metadata)).toHaveLength(0);
  });
});

test("tirar uma perna manual não cola a odd de um jogo a outro", () => {
  const leg = (event: string, extra = {}) => ({ event, market: "1X2", choice: "1", odd: 2, ...extra });
  const stored = { selections: [leg("A", { closingOdd: 1.5 }), leg("B", { closingOdd: 1.7 })], metadata: {} };
  const body = { selections: [leg("B", { closingOddSeen: null })], closingOdd: null };
  expect(withUntouchedClosingOdds(body, stored).selections[0].closingOdd).toBe(1.7);
  const outra = { selections: [leg("C", { closingOddSeen: null })], closingOdd: null };
  expect(withUntouchedClosingOdds(outra, stored).selections[0].closingOdd).toBeUndefined();
});

test("um cliente antigo não diz o que viu", () => {
  expect(saysWhatItSaw({ selections: [{ closingOdd: 2 }] })).toBe(false);
  expect(saysWhatItSaw(mapBetToApi(mapBetFromApi(row())))).toBe(true);
});

describe("withStoredUserText", () => {
  const stored = { notes: "minha nota", comment: "motivo", tags: "valor" };

  test("a importação não apaga o que a pessoa escreveu", () => {
    expect(withStoredUserText({ status: "GANHA" }, stored)).toEqual({ status: "GANHA", ...stored });
    expect(withStoredUserText({ notes: null, comment: "" }, stored)).toEqual(stored);
  });

  test("mas o que a importação trouxer de seu, fica", () => {
    expect(withStoredUserText({ notes: "da casa" }, stored).notes).toBe("da casa");
  });
});
