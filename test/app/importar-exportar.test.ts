import { describe, expect, test } from "bun:test";
import { betBatches, mapBetToApi } from "../../src/lib/betsApi";
import { buildBetsCSV, importBetsFromFile } from "../../src/lib/dataTransfer";
import { onlyNewBets } from "../../src/lib/importDedup";
import type { Bet } from "../../src/types";

// Exportar e voltar a importar tem de devolver as mesmas apostas, uma só vez.

if (typeof (globalThis as any).FileReader === "undefined") {
  (globalThis as any).FileReader = class {
    onload: ((event: { target: { result: string } }) => void) | null = null;
    readAsText(file: File) {
      void file.text().then((text) => this.onload?.({ target: { result: text } }));
    }
  };
}

const bet = (over: Partial<Bet> = {}): Bet => ({
  id: "b1",
  type: "SIMPLES",
  status: "GANHA",
  selections: [{ id: "s1", event: "Benfica vs Porto", market: "Vencedor", choice: "Benfica", odd: 2 }],
  stake: 10,
  odd: 2,
  isFreebet: false,
  potentialReturn: 20,
  finalReturn: 20,
  netProfit: 10,
  bookmaker: "Betclic",
  dateTime: "2026-02-01 12:00",
  origin: "MANUAL",
  ...over,
});

async function importFile(content: string, outcome: (bets: Bet[]) => number | null = (bets) => bets.length) {
  let bets: Bet[] = [];
  const result = await importBetsFromFile(new File([content], "ficheiro"), [], async (parsed) => {
    bets = parsed;
    return outcome(parsed);
  });
  return { bets, result };
}

const roundTrip = async (bets: Bet[]) => (await importFile(buildBetsCSV(bets, []))).bets;

describe("CSV: ida e volta", () => {
  test("meia-ganha e meia-perdida mantêm o estado", async () => {
    const back = await roundTrip([bet({ status: "MEIO_GANHA" }), bet({ status: "MEIO_PERDIDA" })]);
    expect(back.map((b) => b.status)).toEqual(["MEIO_GANHA", "MEIO_PERDIDA"]);
  });

  test("uma ignorada volta ignorada e as outras não", async () => {
    const back = await roundTrip([bet({ isIgnored: true }), bet()]);
    expect(back.map((b) => b.isIgnored)).toEqual([true, false]);
  });

  test("um CSV antigo, sem a coluna IGNORED, continua a entrar", async () => {
    const { bets } = await importFile("DATE;GAME;STAKE;ODDS\n2026-02-01;A vs B;5;1,90\n");
    expect(bets).toHaveLength(1);
    expect(bets[0]).toMatchObject({ stake: 5, odd: 1.9, isIgnored: false });
  });

  test("quebras de linha, ponto e vírgula e aspas na nota sobrevivem", async () => {
    const notes = 'primeira linha\nsegunda; com "aspas"\n\núltima';
    const back = await roundTrip([bet({ notes }), bet({ notes: "outra" })]);
    expect(back.map((b) => b.notes)).toEqual([notes, "outra"]);
  });

  test("uma aspa por fechar não engole as linhas seguintes", async () => {
    const { bets } = await importFile(
      'DATE;GAME;STAKE;ODDS\n2026-02-01;"A vs B;5;1.9\n2026-02-02;C vs D;5;1.9\n',
    );
    expect(bets.some((b) => b.selections[0].event === "C vs D")).toBe(true);
  });
});

describe("mensagem da importação", () => {
  const backup = JSON.stringify({ version: "1.1", bets: [bet()] });

  test("só há sucesso se tudo entrou", async () => {
    await expect(importFile(backup, () => null)).rejects.toMatchObject({ key: "errors.transfer.incomplete" });
  });

  test("diz quando não havia nada de novo", async () => {
    expect((await importFile(backup, () => 0)).result.key).toBe("transfer.nothingNew");
    expect((await importFile(backup)).result.key).toBe("transfer.backupImported");
  });
});

describe("onlyNewBets", () => {
  test("reimportar o mesmo backup não traz nada", () => {
    const all = [bet(), bet({ id: "b2", origin: "SCREENSHOT", stake: 7 })];
    expect(onlyNewBets(all, structuredClone(all))).toEqual([]);
  });

  test("depois de restaurado noutra conta os ids mudam e continua a não repetir", () => {
    expect(onlyNewBets([bet({ id: "id-novo" })], [bet()])).toEqual([]);
  });

  test("uma aposta editada depois do backup é a mesma", () => {
    expect(onlyNewBets([bet({ stake: 99, odd: 3 })], [bet()])).toEqual([]);
  });

  test("duas iguais são duas: só falta a que não existe", () => {
    const twins = [bet({ id: "x1" }), bet({ id: "x2" })];
    expect(onlyNewBets([], twins)).toHaveLength(2);
    expect(onlyNewBets([bet({ id: "outro" })], twins)).toHaveLength(1);
  });

  test("chaves de importação diferentes são apostas diferentes", () => {
    const a = bet({ id: "a", metadata: { importKey: "betclic:1" } as any });
    const b = bet({ id: "b", metadata: { importKey: "betclic:2" } as any });
    expect(onlyNewBets([a], [b])).toHaveLength(1);
  });

  test("escolhas diferentes no mesmo jogo são apostas diferentes", () => {
    const other = bet({ id: "z", selections: [{ ...bet().selections[0], choice: "Porto" }] });
    expect(onlyNewBets([bet()], [other])).toHaveLength(1);
  });
});

describe("betBatches", () => {
  test("parte 1001 apostas sem perder nem trocar nenhuma", () => {
    const bets = Array.from({ length: 1001 }, (_, i) => bet({ id: String(i) }));
    const batches = betBatches(bets);
    expect(batches.every((batch) => batch.length <= 500)).toBe(true);
    expect(batches.flat().map((b) => b.id)).toEqual(bets.map((b) => b.id));
  });

  test("também parte pelo tamanho", () => {
    const heavy = Array.from({ length: 10 }, (_, i) => bet({ id: String(i), notes: "x".repeat(400_000) }));
    const batches = betBatches(heavy);
    expect(batches.length).toBeGreaterThan(1);
    expect(batches.flat()).toHaveLength(10);
  });

  test("sem apostas não há lotes", () => {
    expect(betBatches([])).toEqual([]);
  });
});

test("o que vai para o servidor leva a marca de ignorada", () => {
  expect(mapBetToApi(bet({ isIgnored: true })).isIgnored).toBe(true);
  expect(mapBetToApi(bet()).isIgnored).toBe(false);
});
