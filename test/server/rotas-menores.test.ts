import { afterAll, beforeAll, beforeEach, describe, expect, spyOn, test } from "bun:test";
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { Server } from "node:http";
import pool from "../../db/pool";
import authRoutes from "../../routes/authRoutes";
import betsRoutes from "../../routes/betsRoutes";
import botRoutes from "../../routes/botRoutes";
import socialRoutes from "../../routes/socialRoutes";

// As rotas verdadeiras por cima de uma base de dados falsa, que só conhece as
// poucas consultas destes casos e recusa ids que não sejam UUID, como o Postgres.

const USER = "11111111-1111-4111-8111-111111111111";
const ACCOUNT = "22222222-2222-4222-8222-222222222222";
const BET = "33333333-3333-4333-8333-333333333333";

const db = {
  users: [] as any[],
  bet: null as any,
  tokens: new Map<string, any>(),
  failConnect: false,
  failAccounts: false,
};

async function query(text: any, p: any[] = []): Promise<any> {
  const sql = String(text).replace(/\s+/g, " ").trim();
  const rows = (list: any[]) => ({ rows: structuredClone(list), rowCount: list.length });

  if (sql.includes("FROM users u LEFT JOIN subscriptions")) {
    return rows([{
      id: USER, role: "founder", trial_ends_at: null, status: "active", source: "manual",
      current_period_end: null, plan: "pro_monthly", price_cents: 0, currency: "eur",
    }]);
  }
  if (sql.startsWith("SELECT id, username, email, password_hash")) {
    const found = db.users.filter((u) => u.email.toLowerCase() === p[0]);
    return rows(found.sort((a, b) => Number(b.email === p[1]) - Number(a.email === p[1])).slice(0, 1));
  }
  if (sql.startsWith("SELECT id FROM users WHERE username")) {
    return rows(db.users.filter((u) => u.username === p[0] || u.email.toLowerCase() === p[1]));
  }
  if (sql.startsWith("INSERT INTO users")) {
    const user = { id: USER, username: p[0], email: p[1], password_hash: p[2] };
    db.users.push(user);
    return rows([user]);
  }
  if (sql.includes("FROM bookie_accounts WHERE id")) {
    if (db.failAccounts) throw new Error("a ligação caiu");
    return rows(p[0] === ACCOUNT ? [{ ok: 1 }] : []);
  }
  if (sql.startsWith("INSERT INTO bot_context_tokens")) {
    const stop = sql.includes("token_enc = ''");
    const source = stop ? p[2] : p[3];
    if (!stop && db.tokens.get(p[1])?.source === p[5] && source === "bot") return rows([]);
    const row = {
      account_id: p[1], source, token_enc: stop ? "" : p[2],
      expires_at: stop ? new Date().toISOString() : p[4], label: "Betclic", username: null, updated_at: null,
    };
    db.tokens.set(p[1], row);
    return rows([row]);
  }
  if (sql.startsWith("DELETE FROM bot_context_tokens")) {
    if (db.tokens.get(p[1])?.source !== p[2]) db.tokens.delete(p[1]);
    return rows([]);
  }
  if (sql.startsWith("SELECT account_id, token_enc")) return rows([...db.tokens.values()]);
  if (sql.includes("FROM bot_context_tokens t")) {
    return rows([...db.tokens.values()].filter((row) => row.source !== p[1]));
  }
  if (sql.includes("imported_total")) return rows([{ imported_total: 0, failures_30d: 0 }]);
  if (/FROM (bot_runs|clv_agent_runs)/.test(sql)) return rows([]);

  if (/\b(bets|friendships)\b/.test(sql) && p.some((v) => v === "nao-e-um-id")) {
    throw Object.assign(new Error("invalid input syntax for type uuid"), { code: "22P02" });
  }
  if (sql.startsWith("SELECT selections, metadata")) return rows(db.bet ? [db.bet] : []);
  if (sql.startsWith("UPDATE bets SET closing_odd")) {
    db.bet.closing_odd = p[0];
    if (p[1]) db.bet.selections = JSON.parse(p[1]);
    db.bet.metadata = { ...db.bet.metadata, ...JSON.parse(p[2]) };
    return rows([db.bet]);
  }
  return rows([]);
}

let server: Server;
let base = "";
const env = { JWT_SECRET: process.env.JWT_SECRET, BOT_CTX_KEY: process.env.BOT_CTX_KEY };
const spies: Array<{ mockRestore(): void }> = [];

beforeAll(async () => {
  process.env.JWT_SECRET = "segredo-so-dos-testes";
  spies.push(spyOn(pool, "query").mockImplementation(query as any));
  spies.push(
    spyOn(pool, "connect").mockImplementation((async () => {
      if (db.failConnect) throw new Error("sem ligações livres");
      return { query, release() {} };
    }) as any),
  );
  spies.push(spyOn(console, "error").mockImplementation(() => {}));
  const app = express();
  app.use(express.json());
  app.use("/api/auth", authRoutes);
  app.use("/api/bets", betsRoutes);
  app.use("/api/bot", botRoutes);
  app.use("/api/social", socialRoutes);
  await new Promise<void>((resolve) => {
    server = app.listen(0, "127.0.0.1", () => resolve());
  });
  base = `http://127.0.0.1:${(server.address() as any).port}`;
});

afterAll(() => {
  server.close();
  spies.forEach((spy) => spy.mockRestore());
  for (const [key, value] of Object.entries(env)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

beforeEach(() => {
  db.users = [];
  db.bet = null;
  db.tokens.clear();
  db.failConnect = false;
  db.failAccounts = false;
});

async function api(method: string, path: string, body?: unknown) {
  const token = jwt.sign({ id: USER, username: "ana" }, process.env.JWT_SECRET!);
  const res = await fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(3000),
  });
  return { status: res.status, body: (await res.json().catch(() => null)) as any };
}

describe("email no login e no registo", () => {
  const user = async (email: string, password: string, username = "ana") => ({
    id: USER, username, email, password_hash: await bcrypt.hash(password, 4),
  });

  test("entra-se com o email escrito com outras maiúsculas ou espaços", async () => {
    db.users = [await user("Ana@Exemplo.pt", "palavra-passe")];
    const r = await api("POST", "/api/auth/login", { email: " ana@exemplo.PT ", password: "palavra-passe" });
    expect(r.status).toBe(200);
  });

  test("com duas contas antigas que só diferem nas maiúsculas, ganha a exata", async () => {
    db.users = [await user("ana@exemplo.pt", "primeira", "ana1"), await user("Ana@exemplo.pt", "segunda", "ana2")];
    const r = await api("POST", "/api/auth/login", { email: "Ana@exemplo.pt", password: "segunda" });
    expect(r.body.user.username).toBe("ana2");
  });

  test("não se cria uma segunda conta só por mudar as maiúsculas", async () => {
    db.users = [await user("Ana@Exemplo.pt", "palavra-passe")];
    const novo = { username: "outra", password: "palavra-passe" };
    expect((await api("POST", "/api/auth/register", { ...novo, email: "ana@exemplo.pt" })).status).toBe(409);
    const criada = await api("POST", "/api/auth/register", { ...novo, email: " Rui@Exemplo.pt " });
    expect(criada.status).toBe(201);
    expect(criada.body.user.email).toBe("rui@exemplo.pt");
  });

  test("um email que nem texto é dá 400, não 500", async () => {
    expect((await api("POST", "/api/auth/register", { username: "ana", email: { a: 1 }, password: "palavra-passe" })).status).toBe(400);
  });
});

test("um id inválido é 404 e não erro do servidor", async () => {
  const aposta = { stake: 10, odd: 2, closingOdd: null, selections: [] };
  const pedidos: Array<[string, string, unknown?]> = [
    ["PUT", "/api/bets/nao-e-um-id", aposta],
    ["DELETE", "/api/bets/nao-e-um-id"],
    ["PATCH", "/api/bets/nao-e-um-id/ignore", { ignored: true }],
    ["PATCH", "/api/bets/nao-e-um-id/closing-odd", { closingOdd: 2 }],
    ["POST", "/api/social/requests/nao-e-um-id/accept"],
    ["DELETE", "/api/social/requests/nao-e-um-id"],
    ["DELETE", "/api/social/friends/nao-e-um-id"],
    ["GET", "/api/social/friends/nao-e-um-id/bets"],
  ];
  for (const [method, path, body] of pedidos) {
    expect([path, (await api(method, path, body)).status]).toEqual([path, 404]);
  }
});

describe("uma falha da base de dados tem resposta", () => {
  test("sem ligações livres, gravar devolve 500 em vez de ficar pendurado", async () => {
    db.failConnect = true;
    expect((await api("PUT", `/api/bets/${BET}`, { stake: 10, odd: 2, selections: [] })).status).toBe(500);
    expect((await api("PATCH", `/api/bets/${BET}/closing-odd`, { legs: [{ index: 0, closingOdd: 2 }] })).status).toBe(500);
  });

  test("ativar o bot também", async () => {
    db.failAccounts = true;
    expect((await api("POST", "/api/bot/context-token", { token: betclicToken(), accountId: ACCOUNT })).status).toBe(500);
  });
});

describe("PATCH da odd de fecho", () => {
  const leg = (odd: number) => ({ event: "A", odd: 2, closingOdd: odd, closingOddNoVig: odd + 0.1, closingOddMargin: 4 });
  const patch = (body: unknown) => api("PATCH", `/api/bets/${BET}/closing-odd`, body);
  beforeEach(() => {
    db.bet = { id: BET, closing_odd: 3, selections: [leg(1.5), leg(2)], metadata: { importKey: "k" } };
  });

  test("limpa uma perna, e a combinada deixa de existir", async () => {
    expect((await patch({ legs: [{ index: 0, closingOdd: null }] })).status).toBe(200);
    expect(db.bet.selections[0]).toEqual({ event: "A", odd: 2 });
    expect(db.bet.selections[1].closingOdd).toBe(2);
    expect(db.bet.closing_odd).toBeNull();
  });

  test("limpar a aposta limpa também as pernas", async () => {
    await patch({ closingOdd: null });
    expect(db.bet.closing_odd).toBeNull();
    expect(db.bet.selections.some((s: any) => "closingOdd" in s)).toBe(false);
  });

  test("um pedido sem odd nenhuma não apaga nada", async () => {
    expect((await patch({ source: "manual" })).status).toBe(400);
    expect(db.bet.closing_odd).toBe(3);
  });

  test("não saber a antecedência não é lida ao apito", async () => {
    await patch({ legs: [{ index: 0, closingOdd: 1.6 }], leadMinutes: null });
    expect(db.bet.closing_odd).toBe(3.2);
    expect("closingOddLeadMinutes" in db.bet.metadata).toBe(false);
  });
});

/** Um token como os da Betclic: só se lê o prazo. */
function betclicToken() {
  return jwt.sign({ sub: "x" }, "outra-chave", { expiresIn: "2h" });
}

describe("desativar uma conta do bot", () => {
  const url = `/api/bot/context-token`;
  const ativar = (source?: string) => api("POST", url, { token: betclicToken(), accountId: ACCOUNT, source });
  const doBot = async () => (await api("GET", url)).body;

  test("o bot fica a saber, e não a consegue reativar", async () => {
    expect((await ativar()).status).toBe(201);
    expect((await doBot()).activations).toHaveLength(1);

    expect((await api("DELETE", `${url}?accountId=${ACCOUNT}&stop=1`)).status).toBe(200);
    expect(await doBot()).toEqual({ activations: [], disabled: [ACCOUNT] });
    expect((await api("GET", "/api/bot/status")).body.activations).toEqual([]);

    expect((await ativar("bot")).status).toBe(409);
    await api("DELETE", `${url}?accountId=${ACCOUNT}`); // o bot a consumir a ativação
    expect((await doBot()).disabled).toEqual([ACCOUNT]);
  });

  test("o dono volta a ligá-la", async () => {
    await api("DELETE", `${url}?accountId=${ACCOUNT}&stop=1`);
    expect((await ativar("extension")).status).toBe(201);
    const { activations, disabled } = await doBot();
    expect([activations.length, disabled.length]).toEqual([1, 0]);
    expect((await ativar("bot")).status).toBe(201);
  });

  test("não se desativa uma conta de outra pessoa", async () => {
    expect((await api("DELETE", `${url}?accountId=${BET}&stop=1`)).status).toBe(404);
  });
});
