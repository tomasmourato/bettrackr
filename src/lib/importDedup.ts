// O que falta mesmo importar de um ficheiro.
//
// Importar é aditivo, por isso o mesmo ficheiro duas vezes tem de dar o mesmo
// que uma. O servidor só reconhece uma repetida pelo importKey, que as apostas
// feitas à mão, por screenshot ou por CSV não têm.

import type { Bet } from "../types";
import { safeNum } from "../utils";

const importKeyOf = (bet: Bet) => bet.metadata?.importKey ?? null;

// "2026-02-01" e "2026-02-01 00:00" são a mesma hora escrita de duas maneiras.
const instantOf = (bet: Bet) => {
  const raw = String(bet.dateTime ?? "").trim();
  return raw.length === 10 ? `${raw} 00:00` : raw;
};

const bucketOf = (bet: Bet) => `${instantOf(bet)}|${bet.selections?.[0]?.event ?? ""}`;

function sameBet(a: Bet, b: Bet): boolean {
  const keyA = importKeyOf(a);
  const keyB = importKeyOf(b);
  if (keyA && keyB) return keyA === keyB;

  if (Math.abs(safeNum(a.stake) - safeNum(b.stake)) >= 0.01) return false;
  if (Math.abs(safeNum(a.odd) - safeNum(b.odd)) >= 0.01) return false;
  // O CSV junta as escolhas numa célula e nem sempre as consegue separar.
  if (a.origin === "CSV" || b.origin === "CSV") return true;
  return (a.selections?.[0]?.choice ?? "") === (b.selections?.[0]?.choice ?? "");
}

/**
 * As apostas do ficheiro que ainda não existem.
 *
 * Cada aposta existente só justifica UMA do ficheiro: quem fez duas iguais no
 * mesmo minuto tem duas, e restaurar o backup tem de as trazer às duas.
 */
export function onlyNewBets(existing: Bet[], incoming: Bet[]): Bet[] {
  const unclaimed = new Set(existing);

  // Primeiro pelo id: apanha a mesma aposta mesmo que entretanto tenha sido
  // editada, e não a deixa ser gasta por outra parecida.
  const byId = new Map(existing.map((bet) => [bet.id, bet]));
  const rest = incoming.filter((bet) => {
    const match = bet.id ? byId.get(bet.id) : undefined;
    if (!match || !unclaimed.has(match)) return true;
    unclaimed.delete(match);
    return false;
  });

  const buckets = new Map<string, Bet[]>();
  for (const bet of unclaimed) {
    const key = bucketOf(bet);
    const bucket = buckets.get(key);
    if (bucket) bucket.push(bet);
    else buckets.set(key, [bet]);
  }

  return rest.filter((bet) => {
    const bucket = buckets.get(bucketOf(bet));
    const index = bucket?.findIndex((candidate) => sameBet(candidate, bet)) ?? -1;
    if (index === -1) return true;
    bucket!.splice(index, 1);
    return false;
  });
}
