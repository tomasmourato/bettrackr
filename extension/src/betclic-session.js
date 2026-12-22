// betclic-session.js - o token da sessão Betclic, lido no momento em que faz falta.
//
// Até dezembro de 2026 bastava ouvir o header Authorization do pedido a
// /me/bets que a página fazia (inject.js). A Betclic passou a servir "As minhas
// apostas" por um stream gRPC (flags BettingMyBetsV3FrontEnabled e
// BettingPushMyBetsFrontEnabled): esse pedido deixou de existir, e a extensão
// ficava com o último token que apanhou, já expirado.
//
// O site guarda o token em vigor no cookie BC-TOKEN, que ele próprio lê e
// escreve por JavaScript (não é HttpOnly) e renova sozinho. É daí que o lemos.
// O BC-REFRESH, ao lado, nunca é lido: não precisamos dele.

export const BETCLIC_API_BASE = "https://betting.begmedia.pt";
const BETCLIC_TAB_URLS = ["https://www.betclic.pt/*"];
const READ_TIMEOUT_MS = 2000;

// Corre DENTRO da página (chrome.scripting): não pode usar nada de fora dela.
export function readBetclicTokenFn() {
  const match = document.cookie.match(/(?:^|;\s*)BC-TOKEN=([^;]*)/);
  if (!match) return null;
  try { return decodeURIComponent(match[1]); } catch (_) { return match[1]; }
}

function decodeJwtPayload(token) {
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(part.padEnd(Math.ceil(part.length / 4) * 4, "=")));
  } catch (_) {
    return null;
  }
}

/**
 * O token, se servir para ler apostas; senão null. O cookie existe também para
 * visitantes (sub 0) e sobrevive ao próprio token cerca de 3 horas.
 */
export function usableBetclicToken(raw, now = Date.now()) {
  const token = typeof raw === "string" ? raw.trim().replace(/^"|"$/g, "") : "";
  const payload = token ? decodeJwtPayload(token) : null;
  if (!payload || !Number(payload.sub)) return null;
  if (Number.isFinite(payload.exp) && payload.exp * 1000 <= now) return null;
  return token;
}

// Um separador congelado pelo browser pode nunca responder ao executeScript.
function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((resolve) => { timer = setTimeout(() => resolve(null), ms); });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

/**
 * Lê o token em vigor num separador da Betclic e guarda-o. Devolve
 * { token, changed }, ou null se nenhum separador tiver uma sessão válida -
 * nesse caso o que estava guardado fica como estava.
 */
export async function syncBetclicToken(api = chrome, now = Date.now()) {
  let tabs = [];
  try { tabs = await api.tabs.query({ url: BETCLIC_TAB_URLS }); } catch (_) {}
  const candidates = tabs
    .filter((tab) => tab.id !== undefined && !tab.discarded)
    .sort((a, b) => Number(Boolean(b.active)) - Number(Boolean(a.active)));

  for (const tab of candidates) {
    let raw = null;
    try {
      const results = await withTimeout(
        api.scripting.executeScript({ target: { tabId: tab.id }, func: readBetclicTokenFn }),
        READ_TIMEOUT_MS,
      );
      raw = results && results[0] ? results[0].result : null;
    } catch (_) {}
    const token = usableBetclicToken(raw, now);
    if (!token) continue;

    const { betclicToken } = await api.storage.local.get(["betclicToken"]);
    await api.storage.local.set({
      betclicToken: token,
      betclicApiBase: BETCLIC_API_BASE,
      betclicCapturedAt: now,
    });
    return { token, changed: token !== betclicToken };
  }
  return null;
}
