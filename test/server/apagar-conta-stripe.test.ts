import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { cancelAllSubscriptions, stopBillingFor } from "../../routes/billingRoutes";

// Apagar uma conta leva consigo o id da subscrição. Se o Stripe não for
// avisado antes, continua a cobrar a alguém que já não consegue entrar para
// cancelar.

function fakeStripe(subs: { id: string; status: string }[], failOn?: { id: string; error: any }) {
  const cancelled: string[] = [];
  return {
    cancelled,
    api: {
      async *list() {
        yield* subs;
      },
      async cancel(id: string) {
        if (failOn?.id === id) throw failOn.error;
        cancelled.push(id);
      },
    },
  };
}

describe("cancelAllSubscriptions", () => {
  test("cancela a que está na base de dados e as que ela não conhece", async () => {
    const { api, cancelled } = fakeStripe([
      { id: "sub_a", status: "active" },
      { id: "sub_b", status: "past_due" },
    ]);
    expect(await cancelAllSubscriptions(api, { customerId: "cus", subscriptionId: "sub_a" })).toBe(2);
    expect(cancelled.sort()).toEqual(["sub_a", "sub_b"]);
  });

  test("não toca nas que já acabaram", async () => {
    const { api, cancelled } = fakeStripe([
      { id: "sub_a", status: "canceled" },
      { id: "sub_b", status: "incomplete_expired" },
    ]);
    expect(await cancelAllSubscriptions(api, { customerId: "cus", subscriptionId: "sub_a" })).toBe(0);
    expect(cancelled).toEqual([]);
  });

  test("uma subscrição que já não existe no Stripe não prende a conta", async () => {
    const { api } = fakeStripe([], { id: "sub_a", error: { code: "resource_missing" } });
    expect(await cancelAllSubscriptions(api, { customerId: null, subscriptionId: "sub_a" })).toBe(0);
  });

  test("uma falha a sério chega a quem chamou", async () => {
    const { api } = fakeStripe([{ id: "sub_a", status: "active" }], { id: "sub_a", error: new Error("rede") });
    await expect(cancelAllSubscriptions(api, { customerId: "cus", subscriptionId: null })).rejects.toThrow("rede");
  });
});

describe("stopBillingFor sem o Stripe configurado", () => {
  const key = process.env.STRIPE_SECRET_KEY;
  beforeEach(() => {
    delete process.env.STRIPE_SECRET_KEY;
  });
  afterEach(() => {
    if (key !== undefined) process.env.STRIPE_SECRET_KEY = key;
  });

  test("bloqueia se houver uma subscrição viva", async () => {
    const r = await stopBillingFor({ source: "stripe", status: "active", stripe_subscription_id: "sub_a" });
    expect(r.blocked?.status).toBe(409);
  });

  test("deixa apagar quem nunca pagou, tem oferta manual ou já cancelou", async () => {
    expect((await stopBillingFor({})).blocked).toBeUndefined();
    expect((await stopBillingFor({ source: "manual", status: "active" })).blocked).toBeUndefined();
    expect(
      (await stopBillingFor({ source: "stripe", status: "canceled", stripe_subscription_id: "s", stripe_customer_id: "c" })).blocked,
    ).toBeUndefined();
  });
});
