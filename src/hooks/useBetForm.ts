// src/hooks/useBetForm.ts
// Estado + validação + construção do formulário de aposta, extraído do
// BetsManager para ser partilhado com a UI mobile (src/mobile/screens/
// MobileBets.tsx). A semântica espelha 1:1 o formulário desktop: mesmos
// defaults, mesma validação, mesma preservação de metadata (cashout) e os
// mesmos cálculos partilhados (calculateBetReturnAndProfit).
//
// Nota: o BetsManager desktop mantém, por agora, a sua própria cópia deste
// estado (pré-existente). Qualquer alteração às regras deve ser feita aqui
// e replicada lá até o desktop ser migrado para este hook.

import { useMemo, useState } from "react";
import { Bet, BookieAccount, Selection, BetStatus, BetType, FreebetType } from "../types";
import { calculateBetReturnAndProfit, AVAILABLE_BOOKMAKERS, parseDecimal } from "../utils";
import { combineClosingOdds } from "../lib/clv";
import { mergeSelection, type FormSelectionRow } from "../lib/betFormSelections";
import { formMoneyOf, formOdd, untouchedReturns } from "../lib/betFormMoney";
import { localMinute } from "../lib/localTime";
import { defaultFreebetTypeFor } from "../lib/bookmakers";
import { withoutCashoutSignal } from "../lib/betStatus";
import { useI18n } from "../lib/i18n";

// A linha do formulário vive em src/lib/betFormSelections.ts, ao lado da regra
// que a funde com a perna gravada. O desktop usa a mesma.
export type FormSelection = FormSelectionRow;

/** Casa e stake com que uma aposta nova começa (Definições). */
export interface BetFormDefaults {
  bookmaker: string;
  stake: number;
}

export function useBetForm(accounts: BookieAccount[], defaults: BetFormDefaults) {
  const { t } = useI18n();
  const [editingBet, setEditingBet] = useState<Bet | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [type, setType] = useState<BetType>("SIMPLES");
  const [status, setStatus] = useState<BetStatus>("POR_LIQUIDAR");
  const [bookmaker, setBookmaker] = useState("Betano");
  const [customBookmaker, setCustomBookmaker] = useState("");
  const [accountId, setAccountId] = useState(""); // "" = sem conta
  const [stake, setStake] = useState<string>("10.00");
  const [isFreebet, setIsFreebet] = useState(false);
  const [isRiskFree, setIsRiskFree] = useState(false);
  const [freebetType, setFreebetType] = useState<FreebetType>("SNR");
  const [cashoutReturn, setCashoutReturn] = useState<string>("");
  const [dateTime, setDateTime] = useState("");
  const [notes, setNotes] = useState("");
  const [settledReturn, setSettledReturn] = useState("");
  const [selections, setSelections] = useState<FormSelection[]>([
    { event: "", market: "", choice: "", odd: "1.80", closingOdd: "", originalOdd: "" },
  ]);

  // Odd de fecho combinada, irmã do calculatedOdd: null enquanto faltar a odd
  // de fecho de uma perna que seja. Meia múltipla não dá meia linha de fecho.
  const calculatedClosingOdd = useMemo(
    () =>
      combineClosingOdds(
        // O `result` vai junto: uma perna anulada não entra na linha de fecho,
        // tal como não entra na odd.
        selections.map((s) => ({
          closingOdd: parseDecimal(s.closingOdd) ?? undefined,
          result: s.result,
        })),
      ),
    [selections],
  );

  // Odd combinada (produto das odds das pernas que contam).
  const calculatedOdd = useMemo(
    () => formOdd(selections, editingBet),
    [selections, editingBet],
  );

  // Pré-visualização em tempo real do retorno/lucro (inclui cashout, tipo de
  // freebet e o retorno liquidado manual de meio-ganha/meio-perdida).
  const potentialWinnings = useMemo(() => {
    const untouched = untouchedReturns(
      editingBet,
      { status, stake, isFreebet, freebetType, isRiskFree, cashoutReturn, settledReturn },
      calculatedOdd,
    );
    if (untouched) return untouched;

    const stakeNum = parseDecimal(stake) ?? 0;
    const calcs = calculateBetReturnAndProfit(
      stakeNum,
      calculatedOdd,
      status,
      isFreebet,
      parseDecimal(cashoutReturn) ?? 0,
      freebetType,
      isRiskFree,
    );

    if (status === "MEIO_GANHA" || status === "MEIO_PERDIDA") {
      const customReturn = parseDecimal(settledReturn);
      if (customReturn !== null && customReturn >= 0) {
        const finalReturn = Number(customReturn.toFixed(2));
        return {
          ...calcs,
          finalReturn,
          netProfit: Number((isFreebet ? finalReturn : finalReturn - stakeNum).toFixed(2)),
        };
      }
    }

    return calcs;
  }, [editingBet, stake, calculatedOdd, status, isFreebet, isRiskFree, settledReturn, cashoutReturn, freebetType]);

  const reset = () => {
    setEditingBet(null);
    setType("SIMPLES");
    setStatus("POR_LIQUIDAR");
    const known = AVAILABLE_BOOKMAKERS.includes(defaults.bookmaker);
    setBookmaker(known ? defaults.bookmaker : "Outra");
    setCustomBookmaker(known ? "" : defaults.bookmaker);
    setAccountId("");
    setStake(defaults.stake > 0 ? defaults.stake.toFixed(2) : "");
    setIsFreebet(false);
    setIsRiskFree(false);
    setFreebetType(defaultFreebetTypeFor(defaults.bookmaker));
    setCashoutReturn("");
    setDateTime(localMinute());
    setNotes("");
    setSettledReturn("");
    setSelections([
      { event: "", market: "", choice: "", odd: "1.80", closingOdd: "", originalOdd: "" },
    ]);
    setError(null);
  };

  /** Prepara o formulário para uma nova aposta. */
  const startAdd = () => {
    reset();
  };

  /** Carrega uma aposta existente para edição. */
  const startEdit = (bet: Bet) => {
    setError(null);
    setEditingBet(bet);
    setType(bet.type);
    const money = formMoneyOf(bet);
    setStatus(money.status);

    if (AVAILABLE_BOOKMAKERS.includes(bet.bookmaker)) {
      setBookmaker(bet.bookmaker);
      setCustomBookmaker("");
    } else {
      setBookmaker("Outra");
      setCustomBookmaker(bet.bookmaker);
    }

    setAccountId(bet.accountId ?? "");
    setStake(money.stake);
    setIsFreebet(money.isFreebet);
    setIsRiskFree(money.isRiskFree);
    setFreebetType(money.freebetType);
    setCashoutReturn(money.cashoutReturn);
    setDateTime(bet.dateTime);
    setNotes(bet.notes || "");
    setSettledReturn(money.settledReturn);
    setSelections(
      bet.selections.map((s) => ({
        event: s.event,
        market: s.market,
        choice: s.choice,
        odd: s.odd.toString(),
        closingOdd: s.closingOdd ? String(s.closingOdd) : "",
        originalOdd: s.originalOdd ? String(s.originalOdd) : "",
        startsAt: s.startsAt,
        result: s.result,
        // A perna inteira, para o que o formulário não edita sobreviver.
        original: s,
      })),
    );
  };

  /** Muda a casa e ajusta o tipo de freebet por omissão dessa casa. */
  const changeBookmaker = (next: string) => {
    setBookmaker(next);
    if (next !== "Outra") setFreebetType(defaultFreebetTypeFor(next));
  };

  const addSelection = () => {
    setSelections((prev) => [
      ...prev,
      { event: "", market: "", choice: "", odd: "1.50", closingOdd: "", originalOdd: "" },
    ]);
  };

  const removeSelection = (index: number) => {
    setSelections((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));
  };

  const changeSelection = (index: number, field: keyof FormSelection, value: string) => {
    setSelections((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  /**
   * Valida e constrói a aposta final. Devolve null (e define `error`) se a
   * validação falhar. A preservação de metadata segue o desktop: comment/
   * tags/metadata não são editáveis mas têm de sobreviver ao PUT; se o
   * utilizador corrigiu o estado de um cashout, as marcas de cashout são
   * limpas para o servidor não o forçar de volta.
   */
  const buildBet = (): Bet | null => {
    const stakeNum = parseDecimal(stake);
    if (stakeNum === null || stakeNum <= 0) {
      setError(t("bets.error.stake"));
      return null;
    }

    const finalBookmaker = bookmaker === "Outra" ? customBookmaker.trim() : bookmaker;
    if (!finalBookmaker) {
      setError(t("bets.error.bookmaker"));
      return null;
    }

    const built: Selection[] = [];
    let isValid = true;

    let closingOddInvalid = false;
    let originalOddInvalid = false;

    selections.forEach((s, idx) => {
      const oddVal = parseDecimal(s.odd);
      if (!s.event.trim() || !s.market.trim() || !s.choice.trim() || oddVal === null || oddVal <= 1) {
        isValid = false;
      }
      // A odd de fecho é opcional, mas preenchida tem de ser uma odd a sério -
      // o servidor rejeita <= 1 e um 400 aqui perdia o formulário todo.
      const closingVal = parseDecimal(s.closingOdd);
      if (s.closingOdd.trim() !== "" && (closingVal === null || closingVal <= 1)) {
        closingOddInvalid = true;
      }
      // A odd original (antes do boost) segue a mesma regra: opcional, mas
      // preenchida tem de ser uma odd a sério - é sobre ela que o CLV é medido.
      const originalVal = parseDecimal(s.originalOdd ?? "");
      if ((s.originalOdd ?? "").trim() !== "" && (originalVal === null || originalVal <= 1)) {
        originalOddInvalid = true;
      }
      built.push(
        mergeSelection(
          s,
          `sel-${editingBet?.id || "new"}-${idx}-${Date.now()}`,
          oddVal ?? 0,
          closingVal,
          originalVal,
        ),
      );
    });

    if (!isValid) {
      setError(t("bets.error.selections"));
      return null;
    }

    if (closingOddInvalid) {
      setError(t("bets.error.closingOdd"));
      return null;
    }

    if (originalOddInvalid) {
      setError(t("bets.error.originalOdd"));
      return null;
    }

    setError(null);

    const { potentialReturn, finalReturn, netProfit } = potentialWinnings;

    const preservedMetadata =
      status === "CASHOUT" ? editingBet?.metadata : withoutCashoutSignal(editingBet?.metadata);

    return {
      id: editingBet ? editingBet.id : "bet-" + Date.now(),
      type,
      status,
      selections: built,
      stake: stakeNum,
      odd: calculatedOdd,
      // Derivada das pernas pela mesma função que o servidor usa.
      closingOdd: combineClosingOdds(built) ?? undefined,
      isFreebet,
      freebetType: isFreebet ? freebetType : undefined,
      isRiskFree,
      potentialReturn,
      finalReturn,
      netProfit,
      bookmaker: finalBookmaker,
      dateTime: dateTime || localMinute(),
      accountId: (() => {
        if (!accountId) return undefined;
        const account = accounts.find((a) => a.id === accountId);
        return account && account.bookmaker === finalBookmaker ? accountId : undefined;
      })(),
      notes: notes.trim() || undefined,
      origin: editingBet ? editingBet.origin : "MANUAL",
      comment: editingBet?.comment,
      tags: editingBet?.tags,
      metadata: preservedMetadata,
    };
  };

  return {
    editingBet,
    error,
    setError,
    // valores + setters
    type, setType,
    status, setStatus,
    bookmaker, changeBookmaker,
    customBookmaker, setCustomBookmaker,
    accountId, setAccountId,
    stake, setStake,
    isFreebet, setIsFreebet,
    isRiskFree, setIsRiskFree,
    freebetType, setFreebetType,
    cashoutReturn, setCashoutReturn,
    dateTime, setDateTime,
    notes, setNotes,
    settledReturn, setSettledReturn,
    selections,
    // derivados
    calculatedOdd,
    calculatedClosingOdd,
    potentialWinnings,
    // ações
    reset,
    startAdd,
    startEdit,
    addSelection,
    removeSelection,
    changeSelection,
    buildBet,
  };
}
