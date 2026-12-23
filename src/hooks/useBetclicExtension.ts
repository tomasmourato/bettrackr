// src/hooks/useBetclicExtension.ts
// Comunica com a extensão de browser BetTrackr através
// de window.postMessage (a extensão injeta um content script nesta origem que
// serve de ponte). Não precisa do ID da extensão nem de a publicar.
//
// Um site NUNCA consegue instalar uma extensão automaticamente - isso é uma
// fronteira de segurança do browser. O que isto permite é: detetar se a
// extensão está instalada e disparar a importação a partir de um botão do app.

import { useCallback, useEffect, useRef, useState } from "react";
import type { TKey } from "../lib/i18n";

const APP = "bettrackr-app";
const EXT = "bettrackr-ext";
const ANSWER_TIMEOUT_MS = 60_000;

// Pede à extensão o token da Betclic que ela já captou (inject.js -> storage) e
// resolve com ele. Usado pela ativação do bot no desktop (BotPanel). Promessa
// própria (listener temporário + timeout) porque é um pedido pontual, fora do
// ciclo de vida do hook. Resolve null se a extensão não responder ou não tiver
// token captado ainda.
export function requestBetclicToken(timeoutMs = 4000): Promise<{ token: string; capturedAt: number | null } | null> {
  return new Promise((resolve) => {
    let settled = false;
    function finish(value: { token: string; capturedAt: number | null } | null) {
      if (settled) return;
      settled = true;
      window.removeEventListener("message", onMessage);
      window.clearTimeout(timer);
      resolve(value);
    }
    function onMessage(event: MessageEvent) {
      if (event.source !== window || event.origin !== window.location.origin) return;
      const data = event.data;
      if (!data || data.source !== EXT || data.type !== "BETCLIC_TOKEN") return;
      finish(
        typeof data.token === "string" && data.token
          ? { token: data.token, capturedAt: typeof data.capturedAt === "number" ? data.capturedAt : null }
          : null,
      );
    }
    window.addEventListener("message", onMessage);
    window.postMessage({ source: APP, type: "GET_BETCLIC_TOKEN" }, window.location.origin);
    const timer = window.setTimeout(() => finish(null), timeoutMs);
  });
}

export interface BookmakerImportResult {
  ok: boolean;
  imported?: number;
  updated?: number;
  skipped?: number;
  unsupported?: number;
  fetched?: number;
  error?: string;
}

export interface AllSourcesImportResult extends BookmakerImportResult {
  sourceResults?: Record<string, BookmakerImportResult>;
  /**
   * Erro NOSSO, como chave. O `error` continua a existir para o que vem da
   * extensão, que escreve as suas próprias frases e não passa por aqui.
   */
  errorKey?: TKey;
}

export function useBetclicExtension() {
  // null = ainda a verificar; true/false = resposta conhecida
  const [installed, setInstalled] = useState<boolean | null>(null);
  const [version, setVersion] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [result, setResult] = useState<AllSourcesImportResult | null>(null);
  const reloadTimer = useRef<number | null>(null);
  const answerTimer = useRef<number | null>(null);

  // Salvaguarda: se a extensão se calar, não fica preso "a importar". Conta
  // desde o último sinal de vida, porque uma importação grande passa do minuto;
  // e só há um temporizador, senão o da importação anterior acabava com esta.
  const stopWaiting = useCallback(() => {
    if (answerTimer.current !== null) window.clearTimeout(answerTimer.current);
    answerTimer.current = null;
  }, []);
  const waitForAnswer = useCallback(() => {
    stopWaiting();
    answerTimer.current = window.setTimeout(() => {
      answerTimer.current = null;
      setImporting(false);
      setProgress(null);
      setResult({ ok: false, errorKey: "ext.noResponse" });
    }, ANSWER_TIMEOUT_MS);
  }, [stopWaiting]);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.source !== window || event.origin !== window.location.origin) return;
      const data = event.data;
      if (!data || data.source !== EXT) return;

      if (data.type === "PONG") {
        setInstalled(true);
        if (data.version) setVersion(String(data.version));
      } else if (data.type === "PROGRESS") {
        setProgress(String(data.text || ""));
        if (answerTimer.current !== null) waitForAnswer();
      } else if (data.type === "RESULT") {
        stopWaiting();
        setImporting(false);
        setProgress(null);
        setResult({
          ok: !!data.ok,
          imported: data.imported,
          skipped: data.skipped,
          fetched: data.fetched,
          updated: data.updated,
          unsupported: data.unsupported,
          sourceResults: data.sourceResults,
          error: data.error,
        });
        // Se entraram apostas novas, recarrega para o dashboard as refletir
        // (a extensão grava direto na BD, fora do estado do app).
        if (data.ok && (data.imported > 0 || data.updated > 0)) {
          reloadTimer.current = window.setTimeout(() => window.location.reload(), 1800);
        }
      }
    }

    window.addEventListener("message", onMessage);
    // Pergunta se a extensão está presente; se não responder, assume ausente.
    window.postMessage({ source: APP, type: "PING" }, window.location.origin);
    const probe = window.setTimeout(() => {
      setInstalled((prev) => (prev === null ? false : prev));
    }, 1500);

    return () => {
      window.removeEventListener("message", onMessage);
      window.clearTimeout(probe);
      if (reloadTimer.current) window.clearTimeout(reloadTimer.current);
      stopWaiting();
    };
  }, [stopWaiting, waitForAnswer]);

  const recheck = useCallback(() => {
    setInstalled(null);
    window.postMessage({ source: APP, type: "PING" }, window.location.origin);
    window.setTimeout(() => {
      setInstalled((prev) => (prev === null ? false : prev));
    }, 1500);
  }, []);

  // accountIds: casa (minúsculas, ex. "betclic") -> id da conta BetTrackr para
  // onde importar. Ausente/vazio = importar "sem conta" (comportamento antigo).
  const runImport = useCallback((accountIds?: Record<string, string>) => {
    setResult(null);
    setProgress(null);
    setImporting(true);
    window.postMessage(
      { source: APP, type: "IMPORT", sourceBookmakers: "all", accountIds: accountIds || null },
      window.location.origin
    );
    waitForAnswer();
  }, [waitForAnswer]);

  return { installed, version, importing, progress, result, runImport, recheck };
}
