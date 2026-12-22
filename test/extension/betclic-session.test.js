import { afterEach, describe, expect, test } from "bun:test";
import {
  readBetclicTokenFn,
  syncBetclicToken,
  usableBetclicToken,
} from "../../extension/src/betclic-session.js";

const NOW = Date.UTC(2026, 11, 22, 22, 50);
const b64 = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
const jwt = (payload) => `${b64({ alg: "RS256" })}.${b64(payload)}.assinatura`;
const VALID = jwt({ sub: "12345", exp: NOW / 1000 + 600, nome: "João?>" });
const EXPIRED = jwt({ sub: "12345", exp: NOW / 1000 - 1 });
const VISITOR = jwt({ sub: "0", exp: NOW / 1000 + 600 });

// Cada separador: { id, active, discarded, cookie } ou { throws: true }.
function fakeChrome(tabs, stored = {}) {
  const read = [];
  return {
    read,
    stored,
    tabs: { query: async () => tabs },
    scripting: {
      executeScript: async ({ target }) => {
        read.push(target.tabId);
        const tab = tabs.find((t) => t.id === target.tabId);
        if (tab.throws) throw new Error("tab protegida");
        return [{ result: tab.cookie ?? null }];
      },
    },
    storage: { local: { get: async () => ({ ...stored }), set: async (v) => { Object.assign(stored, v); } } },
  };
}

describe("token da sessão Betclic", () => {
  afterEach(() => { delete globalThis.document; });

  test("lê só o BC-TOKEN entre os cookies da página", () => {
    globalThis.document = { cookie: `X-BC-TOKEN=nao; BC-REFRESH=segredo; BC-TOKEN=a%2Bb.c.d; outro=1` };
    expect(readBetclicTokenFn()).toBe("a+b.c.d");
    globalThis.document = { cookie: "BC-REFRESH=segredo" };
    expect(readBetclicTokenFn()).toBeNull();
  });

  test("recusa visitantes, tokens expirados e lixo", () => {
    expect(usableBetclicToken(VALID, NOW)).toBe(VALID);
    for (const raw of [VISITOR, EXPIRED, "lixo", "a.b.c", "", null, undefined]) {
      expect(usableBetclicToken(raw, NOW)).toBeNull();
    }
  });

  test("troca o token velho guardado e volta ao host das apostas", async () => {
    const api = fakeChrome([{ id: 1, cookie: VALID }], {
      betclicToken: EXPIRED,
      betclicApiBase: "https://apif.begmedia.pt",
    });
    expect(await syncBetclicToken(api, NOW)).toEqual({ token: VALID, changed: true });
    expect(api.stored).toEqual({
      betclicToken: VALID,
      betclicApiBase: "https://betting.begmedia.pt",
      betclicCapturedAt: NOW,
    });
    expect((await syncBetclicToken(api, NOW)).changed).toBe(false);
  });

  test("começa no separador ativo e passa ao seguinte se esse falhar", async () => {
    const api = fakeChrome([
      { id: 1, cookie: VALID },
      { id: 2, discarded: true, cookie: VALID },
      { id: 3, active: true, throws: true },
    ]);
    expect((await syncBetclicToken(api, NOW)).token).toBe(VALID);
    expect(api.read).toEqual([3, 1]);
  });

  test("sem sessão válida em nenhum separador, não mexe no guardado", async () => {
    const api = fakeChrome([{ id: 1, cookie: VISITOR }], { betclicToken: "anterior" });
    expect(await syncBetclicToken(api, NOW)).toBeNull();
    expect(api.stored).toEqual({ betclicToken: "anterior" });
  });
});
