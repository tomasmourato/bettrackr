// src/hooks/useBets.ts
// Hook que gere o estado das apostas tendo o PostgreSQL como única fonte
// de verdade. Todas as mutações são server-first: o estado local só é
// atualizado a partir da resposta do servidor.

import { useEffect, useRef, useState } from "react";
import { Bet } from "../types";
import { SessionExpiredError } from "../lib/authApi";
import { messageOf } from "../lib/apiError";
import type { TFn } from "../lib/i18n";
import {
  fetchBets,
  createBet,
  betBatches,
  createBets,
  updateBet,
  deleteBet,
  deleteAllBets,
  replaceBets,
  setBetIgnored,
  setBetClosingOdd,
  type ClosingOddInput,
} from "../lib/betsApi";

// O `t` vem de fora de propósito: este hook corre ACIMA do <I18nProvider>
// (ver src/App.tsx), onde um useI18n() devolveria sempre o contexto por
// omissão - português - sem dar erro nenhum.
export function useBets(enabled: boolean, onSessionExpired: () => void, t: TFn, initialBets?: Bet[]) {
  const [bets, setBets] = useState<Bet[]>(() => initialBets ?? []);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const canUseInitialBetsRef = useRef(enabled && initialBets !== undefined);

  // Ref estável para o callback de sessão expirada, para que o efeito de
  // carregamento não volte a correr quando a identidade do callback muda.
  const onSessionExpiredRef = useRef(onSessionExpired);
  useEffect(() => {
    onSessionExpiredRef.current = onSessionExpired;
  }, [onSessionExpired]);

  // O `t` muda quando o idioma muda; a ref mantém o handleError estável.
  const tRef = useRef(t);
  useEffect(() => {
    tRef.current = t;
  }, [t]);

  // Tratamento central de erros das mutações/carregamento.
  const handleError = (err: unknown) => {
    if (err instanceof SessionExpiredError) {
      onSessionExpiredRef.current();
    } else {
      setError(messageOf(err, tRef.current));
    }
  };

  const clearError = () => setError(null);

  // Carregamento inicial (e sempre que `enabled` muda).
  useEffect(() => {
    if (!enabled) {
      canUseInitialBetsRef.current = false;
      setBets([]);
      return;
    }

    // O documento SSR já traz as apostas deste utilizador - pintamo-las de
    // imediato, sem loader. Mas o payload do SSR pode estar desatualizado ou
    // omitir campos; por isso refazemos o fetch em segundo plano para o cliente
    // convergir para o /api/bets (fonte de verdade, sempre com is_risk_free/
    // account_id). Sem este refetch, um campo em falta no SSR ficava invisível
    // para sempre (ex.: filtros "Sem risco"/conta a não encontrar nada).
    const silent = canUseInitialBetsRef.current;
    canUseInitialBetsRef.current = false;

    let cancelled = false;
    if (!silent) {
      setIsLoading(true);
      setError(null);
    }

    fetchBets()
      .then((loaded) => {
        if (!cancelled) setBets(loaded);
      })
      .catch((err) => {
        if (cancelled) return;
        // Uma sessão expirada é sempre tratada; outros erros do refetch
        // silencioso não devem apagar a vista já pintada pelo SSR.
        if (err instanceof SessionExpiredError) onSessionExpiredRef.current();
        else if (!silent) handleError(err);
      })
      .finally(() => {
        if (!cancelled && !silent) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);

  // Recarrega as apostas do servidor (usado no pull-to-refresh mobile).
  // Não mexe no isLoading para não trocar o ecrã pelo spinner de arranque;
  // o indicador de refresh é da responsabilidade de quem chama.
  const refresh = async (): Promise<void> => {
    if (!enabled) return;
    setError(null);
    try {
      const loaded = await fetchBets();
      setBets(loaded);
    } catch (err) {
      handleError(err);
    }
  };

  // ----------------------------------------------------
  // Mutações (server-first)
  // ----------------------------------------------------

  const addBet = async (bet: Bet): Promise<Bet | null> => {
    setError(null);
    try {
      const created = await createBet(bet);
      setBets((prev) => [created, ...prev]);
      return created;
    } catch (err) {
      handleError(err);
      return null;
    }
  };

  // Lote a lote: se um falhar, os anteriores já estão gravados e têm de
  // aparecer. Devolve null na mesma, porque a importação não ficou completa.
  const importBets = async (newBets: Bet[]): Promise<Bet[] | null> => {
    setError(null);
    try {
      const all: Bet[] = [];
      for (const batch of betBatches(newBets)) {
        const created = await createBets(batch);
        setBets((prev) => [...created, ...prev]);
        all.push(...created);
      }
      return all;
    } catch (err) {
      handleError(err);
      return null;
    }
  };

  const editBet = async (bet: Bet): Promise<Bet | null> => {
    setError(null);
    try {
      const updated = await updateBet(bet);
      setBets((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      return updated;
    } catch (err) {
      handleError(err);
      return null;
    }
  };

  const ignoreBet = async (
    id: string,
    ignored: boolean,
    comment?: string | null
  ): Promise<Bet | null> => {
    setError(null);
    try {
      const updated = await setBetIgnored(id, ignored, comment);
      setBets((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      return updated;
    } catch (err) {
      handleError(err);
      return null;
    }
  };

  const setClosingOdd = async (
    id: string,
    input: ClosingOddInput
  ): Promise<Bet | null> => {
    setError(null);
    try {
      const updated = await setBetClosingOdd(id, input);
      setBets((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      return updated;
    } catch (err) {
      handleError(err);
      return null;
    }
  };

  const removeBet = async (id: string): Promise<boolean> => {
    setError(null);
    try {
      await deleteBet(id);
      setBets((prev) => prev.filter((b) => b.id !== id));
      return true;
    } catch (err) {
      handleError(err);
      return false;
    }
  };

  const clearAllBets = async (): Promise<boolean> => {
    setError(null);
    try {
      await deleteAllBets();
      setBets([]);
      return true;
    } catch (err) {
      handleError(err);
      return false;
    }
  };

  const replaceAllBets = async (newBets: Bet[]): Promise<Bet[] | null> => {
    setError(null);
    try {
      const created = await replaceBets(newBets);
      setBets(created);
      return created;
    } catch (err) {
      handleError(err);
      return null;
    }
  };

  return {
    bets,
    isLoading,
    error,
    clearError,
    refresh,
    addBet,
    importBets,
    editBet,
    ignoreBet,
    setClosingOdd,
    removeBet,
    clearAllBets,
    replaceAllBets,
  };
}
