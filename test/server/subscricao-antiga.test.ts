import { describe, expect, test } from "bun:test";
import { withStoredClosingOdds } from "../../routes/betsRoutes";
import { isFinishedStatus, replacesStored } from "../../routes/billingRoutes";

const NOW = new Date("2026-12-22T12:00:00Z");
const stored = (over = {}) => ({
  stripe_subscription_id: "sub_nova",
  status: "active",
  current_period_end: "2027-01-22T12:00:00Z",
  ...over,
});

describe("replacesStored", () => {
  test("o fim de uma subscrição antiga não tira o acesso da nova", () => {
    expect(replacesStored(stored(), { id: "sub_velha", status: "canceled" }, NOW)).toBe(false);
  });

  test("nem o de uma oferta da equipa, com ou sem fim marcado", () => {
    const gift = stored({ stripe_subscription_id: null });
    expect(replacesStored(gift, { id: "sub_velha", status: "canceled" }, NOW)).toBe(false);
    expect(replacesStored({ ...gift, current_period_end: null }, { id: "sub_velha", status: "canceled" }, NOW)).toBe(false);
  });

  test("a própria subscrição atualiza-se sempre", () => {
    expect(replacesStored(stored(), { id: "sub_nova", status: "canceled" }, NOW)).toBe(true);
  });

  test("uma nova que fica ativa substitui a que lá estava", () => {
    expect(replacesStored(stored(), { id: "sub_outra", status: "active" }, NOW)).toBe(true);
    expect(replacesStored(null, { id: "sub_outra", status: "incomplete" }, NOW)).toBe(true);
  });

  test("uma já terminada ou fora de prazo não segura ninguém", () => {
    expect(replacesStored(stored({ status: "canceled" }), { id: "sub_x", status: "past_due" }, NOW)).toBe(true);
    expect(
      replacesStored(stored({ current_period_end: "2026-12-01T00:00:00Z" }), { id: "sub_x", status: "past_due" }, NOW),
    ).toBe(true);
  });
});

test("só cancelada e nunca iniciada contam como terminadas", () => {
  expect(["canceled", "incomplete_expired"].every(isFinishedStatus)).toBe(true);
  expect(["active", "past_due", "unpaid", "incomplete", null].some(isFinishedStatus)).toBe(false);
});

describe("odd de fecho só no total de uma múltipla", () => {
  const legs = [
    { event: "A", market: "m", choice: "1", odd: 2 },
    { event: "B", market: "m", choice: "1", odd: 2 },
  ];
  const gravada = { closing_odd: 3.6, selections: legs, metadata: {} };

  test("sobrevive a uma importação", () => {
    expect((withStoredClosingOdds({ selections: legs }, gravada) as any).closingOdd).toBe(3.6);
  });

  test("não passa para um boletim a que se anulou uma perna", () => {
    const anulada = [legs[0], { ...legs[1], result: "ANULADA" }];
    expect((withStoredClosingOdds({ selections: anulada }, gravada) as any).closingOdd).toBeNull();
  });
});
