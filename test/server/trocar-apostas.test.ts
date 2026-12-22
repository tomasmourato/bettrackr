import { describe, expect, test } from "bun:test";
import { insertBetsInTransaction } from "../../routes/betsRoutes";

// "Repor dados demo" apagava tudo num pedido e criava noutro: uma falha no
// segundo deixava a conta vazia. Aqui a base de dados falsa respeita BEGIN,
// COMMIT e ROLLBACK, para se ver o que sobra.

function fakeDb(initial: string[], failOnInsert = false) {
  let rows = [...initial];
  let snapshot: string[] = [];
  const client = {
    async query(text: string, params: any[] = []) {
      if (text === "BEGIN") snapshot = [...rows];
      else if (text === "ROLLBACK") rows = snapshot;
      else if (text.startsWith("DELETE")) rows = [];
      else if (text.startsWith("INSERT")) {
        if (failOnInsert) throw new Error("a ligação caiu");
        rows.push(params[9]);
        return { rows: [{ bookmaker: params[9] }] };
      }
      return { rows: [] };
    },
  };
  return { client, rows: () => rows };
}

const bet = (bookmaker: string, over = {}) => ({ stake: 10, odd: 2, bookmaker, selections: [], ...over });

describe("insertBetsInTransaction", () => {
  test("trocar deixa só as novas", async () => {
    const db = fakeDb(["antiga"]);
    await insertBetsInTransaction(db.client, "u", [bet("nova")], { replace: true });
    expect(db.rows()).toEqual(["nova"]);
  });

  test("uma falha a criar devolve as antigas", async () => {
    const db = fakeDb(["antiga"], true);
    await expect(insertBetsInTransaction(db.client, "u", [bet("nova")], { replace: true })).rejects.toThrow();
    expect(db.rows()).toEqual(["antiga"]);
  });

  test("uma aposta inválida devolve as antigas", async () => {
    const db = fakeDb(["antiga"]);
    await expect(
      insertBetsInTransaction(db.client, "u", [bet("nova"), bet("má", { stake: 0 })], { replace: true }),
    ).rejects.toMatchObject({ statusCode: 400 });
    expect(db.rows()).toEqual(["antiga"]);
  });

  test("importar sem trocar junta às que existem", async () => {
    const db = fakeDb(["antiga"]);
    await insertBetsInTransaction(db.client, "u", [bet("nova")]);
    expect(db.rows()).toEqual(["antiga", "nova"]);
  });
});
