// src/lib/monthlyProfit.ts
// Lucro por mês do dashboard mobile, já dentro do período escolhido.

import type { Bet } from "../types";
import { safeNum } from "../utils";

export interface MonthProfit {
  year: number;
  /** 0 = janeiro. */
  month: number;
  profit: number;
}

/** Sem período escolhido mostram-se os últimos meses: num telemóvel não cabe tudo. */
const DEFAULT_MONTHS = 6;
/** Uma data mal escrita ("0002") não pode pedir milhares de barras. */
const MAX_MONTHS = 60;

/** "2026-03-04" -> número de meses desde o ano 0. null se não for uma data. */
function monthIndex(day: string | undefined): number | null {
  const [year, month] = (day ?? "").split("-").map(Number);
  return year && month ? year * 12 + (month - 1) : null;
}

/**
 * `bets` já vem filtrada; `range` são os dias escolhidos ("" = sem limite desse
 * lado). Os meses vazios dentro do período aparecem a zero, os de fora não.
 */
export function monthlyProfit(
  bets: Bet[],
  range: { start: string; end: string },
  now = new Date(),
): MonthProfit[] {
  const profits = new Map<number, number>();
  for (const bet of bets) {
    if (bet.status === "POR_LIQUIDAR") continue;
    const index = monthIndex(bet.dateTime?.slice(0, 10));
    if (index !== null) profits.set(index, (profits.get(index) ?? 0) + safeNum(bet.netProfit));
  }

  const today = now.getFullYear() * 12 + now.getMonth();
  const rangeStart = monthIndex(range.start);
  const rangeEnd = monthIndex(range.end);

  let first: number;
  let last: number;
  if (rangeStart === null && rangeEnd === null) {
    last = today;
    first = today - (DEFAULT_MONTHS - 1);
  } else {
    // Só um dos lados escolhido: o outro vai até onde houver apostas.
    last = rangeEnd ?? Math.max(today, rangeStart!, ...profits.keys());
    first = rangeStart ?? Math.min(last, ...profits.keys());
    if (first > last) [first, last] = [last, first];
  }
  first = Math.max(first, last - (MAX_MONTHS - 1));

  const months: MonthProfit[] = [];
  for (let index = first; index <= last; index++) {
    months.push({
      year: Math.floor(index / 12),
      month: index % 12,
      profit: Number((profits.get(index) ?? 0).toFixed(2)),
    });
  }
  return months;
}
