import { describe, expect, test } from "bun:test";
import { monthlyProfit } from "../../src/lib/monthlyProfit";
import type { Bet } from "../../src/types";

const now = new Date(2026, 11, 23);
const bet = (day: string, netProfit: number, status = "GANHA") =>
  ({ dateTime: `${day} 20:00`, netProfit, status }) as Bet;
const bets = [bet("2026-12-01", 10), bet("2026-12-31", -4), bet("2026-10-05", 7), bet("2025-03-02", 50), bet("2026-12-02", 99, "POR_LIQUIDAR")];
const keys = (range: { start: string; end: string }, list = bets) =>
  monthlyProfit(list, range, now).map((m) => `${m.year}-${m.month + 1}:${m.profit}`);

describe("monthlyProfit", () => {
  test("sem período, os últimos 6 meses", () => {
    expect(keys({ start: "", end: "" })).toEqual([
      "2026-7:0", "2026-8:0", "2026-9:0", "2026-10:7", "2026-11:0", "2026-12:6",
    ]);
  });

  test("com período, só os meses dele - também os antigos", () => {
    expect(keys({ start: "2026-12-01", end: "2026-12-23" })).toEqual(["2026-12:6"]);
    expect(keys({ start: "2025-02-10", end: "2025-04-01" })).toEqual(["2025-2:0", "2025-3:50", "2025-4:0"]);
  });

  test("só um dos lados escolhido", () => {
    expect(keys({ start: "2026-11-01", end: "" })).toEqual(["2026-11:0", "2026-12:6"]);
    expect(keys({ start: "", end: "2025-04-30" })).toEqual(["2025-3:50", "2025-4:0"]);
    expect(keys({ start: "", end: "2025-04-30" }, [])).toEqual(["2025-4:0"]);
  });

  test("datas trocadas ou absurdas não rebentam o gráfico", () => {
    expect(keys({ start: "2026-12-01", end: "2026-11-01" })).toEqual(["2026-11:0", "2026-12:6"]);
    expect(keys({ start: "0002-01-01", end: "2026-12-23" })).toHaveLength(60);
  });
});
