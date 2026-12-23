// O dinheiro de uma aposta aberta no formulário.
//
// O formulário recalcula a odd e o lucro a partir das pernas, mas a casa
// arredonda à maneira dela: uma múltipla paga a 4,37 dá 4,36 pelo produto das
// odds que ela própria mostra. Por isso só se recalcula o que a pessoa mudou -
// abrir e gravar não pode alterar o que foi mesmo pago.
//
// Partilhado pelos dois formulários (BetsManager e useBetForm).

import type { Bet, BetStatus, FreebetType } from "../types";
import { parseDecimal, safeNum } from "../utils";
import { combineFormOdds, type FormSelectionRow } from "./betFormSelections";
import { defaultFreebetTypeFor } from "./bookmakers";

/** Os campos do formulário de que o retorno e o lucro dependem. */
export interface FormMoney {
  status: BetStatus;
  stake: string;
  isFreebet: boolean;
  freebetType: FreebetType;
  isRiskFree: boolean;
  cashoutReturn: string;
  settledReturn: string;
}

/** Como estes campos ficam ao abrir uma aposta gravada. */
export function formMoneyOf(bet: Bet): FormMoney {
  const isHalf = bet.status === "MEIO_GANHA" || bet.status === "MEIO_PERDIDA";
  return {
    status: bet.status,
    stake: bet.stake.toString(),
    isFreebet: bet.isFreebet,
    freebetType: bet.freebetType ?? defaultFreebetTypeFor(bet.bookmaker),
    isRiskFree: bet.isRiskFree ?? false,
    cashoutReturn: bet.status === "CASHOUT" ? String(bet.finalReturn ?? "") : "",
    settledReturn: isHalf ? safeNum(bet.finalReturn).toFixed(2) : "",
  };
}

/** A odd do boletim: a gravada, enquanto as pernas forem as mesmas. */
export function formOdd(rows: FormSelectionRow[], editing: Bet | null): number {
  const legs = editing?.selections ?? [];
  const untouched =
    editing !== null &&
    safeNum(editing.odd) > 1 &&
    rows.length === legs.length &&
    rows.every(
      (row, index) =>
        row.original === legs[index] &&
        parseDecimal(row.odd) === legs[index].odd &&
        row.result === legs[index].result,
    );
  return untouched ? editing.odd : combineFormOdds(rows, parseDecimal);
}

/** O retorno e o lucro gravados, se nada de que dependem mudou; senão null. */
export function untouchedReturns(
  editing: Bet | null,
  form: FormMoney,
  odd: number,
): Pick<Bet, "potentialReturn" | "finalReturn" | "netProfit"> | null {
  if (!editing || odd !== editing.odd) return null;

  const before = formMoneyOf(editing);
  const sameNumber = (a: string, b: string) => parseDecimal(a) === parseDecimal(b);
  const untouched =
    form.status === before.status &&
    form.isFreebet === before.isFreebet &&
    form.isRiskFree === before.isRiskFree &&
    (!form.isFreebet || form.freebetType === before.freebetType) &&
    sameNumber(form.stake, before.stake) &&
    (form.status !== "CASHOUT" || sameNumber(form.cashoutReturn, before.cashoutReturn)) &&
    (before.settledReturn === "" || sameNumber(form.settledReturn, before.settledReturn));
  if (!untouched) return null;

  const { potentialReturn, finalReturn, netProfit } = editing;
  return { potentialReturn, finalReturn, netProfit };
}
