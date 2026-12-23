import { describe, expect, test } from "bun:test";
import { formMoneyOf, formOdd, untouchedReturns } from "../../src/lib/betFormMoney";
import { betSelectionReducer } from "../../src/lib/betSelection";
import { normalizeBetStatus, withoutCashoutSignal } from "../../src/lib/betStatus";
import { localDay, localMinute } from "../../src/lib/localTime";
import { parseAmount } from "../../src/utils";
import type { Bet } from "../../src/types";

const leg = (odd: number, over = {}) => ({ id: String(odd), event: "A vs B", market: "m", choice: "c", odd, ...over });

// A casa pagou 4,37; o produto das odds que ela mostra dá 4,36.
const multipla: Bet = {
  id: "m1",
  type: "MULTIPLA",
  status: "GANHA",
  selections: [leg(1.65), leg(2.64)],
  stake: 100,
  odd: 4.37,
  isFreebet: false,
  potentialReturn: 437,
  finalReturn: 437,
  netProfit: 337,
  bookmaker: "Betclic",
  dateTime: "2026-02-01 12:00",
  origin: "MANUAL",
};

const rowsOf = (bet: Bet) =>
  bet.selections.map((s) => ({
    event: s.event,
    market: s.market,
    choice: s.choice,
    odd: s.odd.toString(),
    closingOdd: "",
    result: s.result,
    original: s,
  }));

describe("abrir e gravar não altera o que foi pago", () => {
  test("a odd fica a da casa enquanto as pernas forem as mesmas", () => {
    expect(formOdd(rowsOf(multipla), null)).toBe(4.36);
    expect(formOdd(rowsOf(multipla), multipla)).toBe(4.37);
  });

  test("mudar, tirar ou juntar uma perna volta a calcular", () => {
    const [a, b] = rowsOf(multipla);
    expect(formOdd([a, { ...b, odd: "2,00" }], multipla)).toBe(3.3);
    expect(formOdd([a], multipla)).toBe(1.65);
    expect(formOdd([a, { ...b, original: undefined }], multipla)).toBe(4.36);
  });

  test("o lucro gravado fica se nada mudou", () => {
    expect(untouchedReturns(multipla, formMoneyOf(multipla), 4.37)?.netProfit).toBe(337);
  });

  test("escrever a stake de outra maneira não é mudá-la", () => {
    const form = { ...formMoneyOf(multipla), stake: "100,00" };
    expect(untouchedReturns(multipla, form, 4.37)).not.toBeNull();
  });

  test("mexer na stake, no estado, na freebet ou na odd recalcula", () => {
    const form = formMoneyOf(multipla);
    expect(untouchedReturns(multipla, { ...form, stake: "50" }, 4.37)).toBeNull();
    expect(untouchedReturns(multipla, { ...form, status: "PERDIDA" }, 4.37)).toBeNull();
    expect(untouchedReturns(multipla, { ...form, isFreebet: true }, 4.37)).toBeNull();
    expect(untouchedReturns(multipla, form, 4.36)).toBeNull();
    expect(untouchedReturns(null, form, 4.37)).toBeNull();
  });

  test("um cashout recalcula quando muda o valor recebido", () => {
    const cashout: Bet = { ...multipla, status: "CASHOUT", finalReturn: 200, netProfit: 100 };
    const form = formMoneyOf(cashout);
    expect(untouchedReturns(cashout, form, 4.37)?.finalReturn).toBe(200);
    expect(untouchedReturns(cashout, { ...form, cashoutReturn: "250" }, 4.37)).toBeNull();
  });
});

test("tirar de cashout limpa as marcas da casa e guarda o resto", () => {
  const metadata = { importKey: "betclic:1", isCashout: true, betclicResult: "CashedOut" } as any;
  const clean = withoutCashoutSignal(metadata);
  expect(normalizeBetStatus("GANHA", metadata)).toBe("CASHOUT");
  expect(normalizeBetStatus("GANHA", clean)).toBe("GANHA");
  expect(clean).toMatchObject({ importKey: "betclic:1" });
});

test("as que falham numa ação em massa ficam selecionadas", () => {
  const state = { isSelecting: true, selectedIds: new Set(["a", "b", "c"]) };
  const failed = betSelectionReducer(state, { type: "select-only", betIds: ["b"] });
  expect([...failed.selectedIds]).toEqual(["b"]);
  expect(betSelectionReducer(state, { type: "select-only", betIds: [] }).isSelecting).toBe(false);
});

test("a hora é a do relógio, não a UTC", () => {
  const meiaNoiteEMeia = new Date(2026, 6, 1, 0, 30);
  expect(localMinute(meiaNoiteEMeia)).toBe("2026-07-01 00:30");
  expect(localDay(meiaNoiteEMeia)).toBe("2026-07-01");
});

describe("parseAmount", () => {
  test.each([
    ["1.500,50", 1500.5],
    ["1,500.50", 1500.5],
    ["1 500,50", 1500.5],
    ["1.500", 1500],
    ["1.234.567,89", 1234567.89],
    ["-1.500,50", -1500.5],
    ["12,50", 12.5],
    ["12.5", 12.5],
    ["100", 100],
    ["0,125", 0.125],
  ])("%s", (text, expected) => {
    expect(parseAmount(text)).toBe(expected);
  });

  test("o que não é um valor dá null", () => {
    for (const text of ["", "abc", "1.500.50", "1,5,0"]) expect(parseAmount(text)).toBeNull();
  });
});
