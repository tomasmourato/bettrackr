import { useState, useEffect, useMemo, Suspense, lazy } from "react";

import { Bet, BankrollMovement, Preferences } from "./types";
import type { ClosingOddInput } from "./lib/betsApi";
import { INITIAL_BETS, safeNum } from "./utils";

import type { DashboardBetsFilters } from "./components/Dashboard";
import type { AppTab, ShellProps } from "./navigation";
import { canSeeAdmin, canSeeBot, NOTIFICATIONS_VIEW_SEARCH, TAB_PATHS, tabFromPath } from "./navigation";
import { serializeFilters } from "./lib/filterParams";
import AuthPage from "./components/AuthPage";
import { isAuthenticated, logout, getStoredUser, restoreBrowserSession } from "./lib/authApi";
import { forgetPushDevice } from "./lib/push";
import { usePreferences, DEFAULT_PREFERENCES } from "./hooks/usePreferences";
import { useTheme } from "./hooks/useTheme";
import { useAuditLog } from "./hooks/useAuditLog";
import { useBets } from "./hooks/useBets";
import { useAccounts } from "./hooks/useAccounts";
import { useBankroll } from "./hooks/useBankroll";
import { calculateBankroll } from "./lib/bankroll";
import { onlyNewBets } from "./lib/importDedup";
import { useLanguageSync } from "./hooks/useLanguageSync";
import { useSubscription } from "./hooks/useSubscription";
import { usePushNotifications } from "./hooks/usePushNotifications";
import { I18nProvider, translate, type TFn } from "./lib/i18n";
import { updateLanguage } from "./lib/settingsApi";
import { useMobileUI } from "./lib/platform";
import type { InitialAppData } from "./initialData";

// Os dois shells carregam sob demanda: cada plataforma só descarrega o seu
// próprio código de UI. A lógica (estado + handlers) vive toda aqui.
const DesktopApp = lazy(() => import("./DesktopApp"));
const MobileApp = lazy(() => import("./mobile/MobileApp"));

interface AppProps {
  initialData?: InitialAppData;
}

export default function App({ initialData }: AppProps) {


  // Autenticação: gate de login/registo antes de mostrar a app
  const [authed, setAuthed] = useState<boolean>(() =>
    initialData ? initialData.authenticated : isAuthenticated()
  );
  const [currentUser, setCurrentUser] = useState(() =>
    initialData ? initialData.user : getStoredUser()
  );

  // Escolhe o shell (desktop vs mobile nativa-feel).
  const isMobileUIRaw = useMobileUI();

  // Cada área tem um URL próprio e continua a navegar como SPA.
  const [activeTab, setActiveTab] = useState<AppTab>(() =>
    tabFromPath(initialData?.pathname ?? window.location.pathname)
  );
  const [locationSearch, setLocationSearch] = useState(() =>
    initialData?.search ?? window.location.search
  );
  const [routeAnimationsReady, setRouteAnimationsReady] = useState(false);

  // Painel lateral de conta (detalhes do utilizador + terminar sessão).
  const [isAccountOpen, setIsAccountOpen] = useState(false);

  const navigateToTab = (tab: AppTab) => {
    const nextPath = TAB_PATHS[tab];
    const isSameTab = tab === activeTab;
    const hadFilters = Boolean(window.location.search);

    if (`${window.location.pathname}${window.location.search}` !== nextPath) {
      window.history.pushState({ tab }, "", nextPath);
    }
    setActiveTab(tab);
    setLocationSearch("");

    // Clicar no separador já ativo limpa os filtros. Como a página não é
    // remontada, não chega mudar `initialSearch` (só é lido no arranque) - o
    // popstate é o mesmo canal que o back/forward usa para reaplicar o URL.
    if (isSameTab && hadFilters) {
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
  };

  const navigateToFilteredBets = (filters: DashboardBetsFilters) => {
    // Serializado pelo mesmo helper que o histórico usa: o URL do drill-down
    // fica igual ao que a página produziria sozinha, por isso ao montar não há
    // divergência (nem uma entrada de histórico extra para a corrigir).
    const search = serializeFilters({
      status: filters.status,
      bookmaker: filters.bookmaker ?? "ALL",
      account: filters.account ?? "ALL",
      sport: filters.sport ?? "ALL",
      type: filters.type ?? "ALL",
      money: filters.money ?? "ALL",
      clv: filters.clv ?? "ALL",
      search: "",
      timeframe: {
        timeframe: filters.timeframe ?? "ALL",
        startDate: filters.dateFrom ?? "",
        endDate: filters.dateTo ?? "",
      },
    });
    window.history.pushState({ tab: "BETS" }, "", `${TAB_PATHS.BETS}${search}`);
    setActiveTab("BETS");
    setLocationSearch(search);
  };

  // Preferências (armazenamento local) e auditoria (em memória)
  const { preferences, updatePreferences } = usePreferences(
    initialData ? DEFAULT_PREFERENCES : undefined
  );
  const { auditLogs, addLog } = useAuditLog();

  // Tradução do shell. O <I18nProvider> na raiz cobre toda a árvore (incluindo
  // o AuthPage), por isso o resto da app usa useI18n() em vez desta prop.
  const t: TFn = (key, vars) => translate(preferences.language, key, vars);

  // O idioma guardado no servidor manda assim que a sessão abre, para o
  // utilizador o reencontrar noutro dispositivo/instalação.
  useLanguageSync(authed, preferences, updatePreferences);

  // Aplica o tema ao <html> e devolve o tema efetivo (resolve "system")
  const isDark = useTheme(preferences.theme);

  // Sessão expirada -> termina a sessão e volta ao ecrã de login
  const handleSessionExpired = () => {
    logout();
    setCurrentUser(null);
    setAuthed(false);
  };

  // Apostas: PostgreSQL é a única fonte de verdade
  const {
    bets,
    isLoading,
    error,
    clearError,
    refresh: refreshBets,
    addBet,
    importBets,
    editBet,
    ignoreBet,
    setClosingOdd,
    removeBet,
    clearAllBets,
    replaceAllBets
  } = useBets(
    authed,
    handleSessionExpired,
    t,
    initialData?.authenticated ? initialData.bets : undefined
  );

  // Subscrição: decide o que os ecrãs pagos mostram e se o separador de
  // gestão aparece. O acesso real é validado no servidor a cada pedido.
  const {
    status: subscription,
    isLoading: subscriptionLoading,
    refresh: refreshSubscription,
  } = useSubscription(authed, handleSessionExpired, t);

  // Contas por casa de apostas (partilhadas por Configurações, filtros e extensão)
  const {
    accounts,
    error: accountsError,
    clearError: clearAccountsError,
    addAccount,
    editAccount: renameAccount,
    removeAccount,
  } = useAccounts(authed, handleSessionExpired, t);

  // Banca (movimentos de dinheiro real; o saldo é derivado destes + apostas)
  const {
    movements: bankrollMovements,
    error: bankrollError,
    clearError: clearBankrollError,
    addMovement,
    editMovement,
    removeMovement,
  } = useBankroll(authed, handleSessionExpired, t);

  // Online status
  // Saldo da banca, calculado uma vez aqui para as duas shells (e o Kelly dos
  // insights) verem o mesmo número.
  //
  // Fica AQUI, entre os outros hooks, e não junto ao shellProps que o consome:
  // lá em baixo já passou o gate `if (!authed)`, e um hook depois de um return
  // condicional muda de contagem no instante em que o utilizador entra - o
  // React aborta o render com "Rendered more hooks than during the previous
  // render" e remonta a app toda pelo ErrorBoundary.
  const bankrollBalance = useMemo(
    () => calculateBankroll(bankrollMovements, bets).balance,
    [bankrollMovements, bets],
  );

  // Push da app Android, só para quem tem o bot - é quem recebe alertas. Fica
  // aqui em cima pela mesma razão do saldo. Tocar num alerta abre-o: a página de
  // notificações vive na Gestão; quem não a vê (o botuser) vai para o painel do
  // bot, que mostra o mesmo aviso no topo.
  usePushNotifications(
    authed && canSeeBot(subscription?.role),
    { name: t("notif.channel.name"), description: t("notif.channel.description") },
    () => {
      const tab: AppTab = canSeeAdmin(subscription?.role) ? "ADMIN" : "BOT";
      const search = tab === "ADMIN" ? NOTIFICATIONS_VIEW_SEARCH : "";
      window.history.pushState({ tab }, "", `${TAB_PATHS[tab]}${search}`);
      setActiveTab(tab);
      setLocationSearch(search);
    },
  );

  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator === "undefined" ? true : navigator.onLine
  );

  // One-time migration for sessions created before the SSR cookie existed.
  // A valid local bearer token is verified by /me, which also sets the cookie
  // used by the next document request.
  useEffect(() => {
    if (!initialData || initialData.authenticated || !isAuthenticated()) return;
    let cancelled = false;
    restoreBrowserSession()
      .then((user) => {
        if (!cancelled && user) {
          setCurrentUser(user);
          setAuthed(true);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [initialData]);

  useEffect(() => {
    setRouteAnimationsReady(true);
  }, []);

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);

    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  useEffect(() => {
    const syncTabWithUrl = () => {
      setActiveTab(tabFromPath(window.location.pathname));
      setLocationSearch(window.location.search);
    };

    // Normaliza a página inicial e URLs desconhecidos para a visão geral.
    // A query string é preservada: agora descreve os filtros e um link
    // partilhado tipo "/bets/?status=GANHA" não pode perdê-los ao normalizar.
    const currentTab = tabFromPath(window.location.pathname);
    if (window.location.pathname !== TAB_PATHS[currentTab]) {
      window.history.replaceState(
        { tab: currentTab },
        "",
        `${TAB_PATHS[currentTab]}${window.location.search}`
      );
    }

    window.addEventListener("popstate", syncTabWithUrl);
    return () => window.removeEventListener("popstate", syncTabWithUrl);
  }, []);

  // ----------------------------------------------------
  // BET OPERATIONS (server-first: cada handler é um wrapper fino)
  // ----------------------------------------------------

  // Cada handler diz se a ação ficou mesmo feita, para quem chama só anunciar
  // sucesso - ou fechar um formulário - quando o servidor a gravou.
  const handleAddBet = async (newBet: Bet): Promise<boolean> => {
    const created = await addBet(newBet);
    if (created) {
      addLog("ADICIONAR_APOSTA", {
        key: "audit.bet.add",
        vars: {
          event: created.selections[0]?.event || t("bet.multiple"),
          stake: `${created.stake}${preferences.currency}`,
        },
      });
    }
    return created !== null;
  };

  const handleUpdateBet = async (updatedBet: Bet): Promise<boolean> => {
    const updated = await editBet(updatedBet);
    if (updated) {
      addLog("ATUALIZAR_APOSTA", {
        key: "audit.bet.update",
        vars: {
          id: updated.id.substring(0, 8),
          profit: `${updated.netProfit}${preferences.currency}`,
        },
      });
    }
    return updated !== null;
  };

  const handleIgnoreBet = async (id: string, ignored: boolean, comment?: string | null): Promise<boolean> => {
    const updated = await ignoreBet(id, ignored, comment);
    if (updated) {
      addLog(ignored ? "IGNORAR_APOSTA" : "REPOR_APOSTA", {
        key: ignored ? "audit.bet.ignore" : "audit.bet.restore",
        vars: { id: updated.id.substring(0, 8) },
      });
    }
    return updated !== null;
  };

  const handleSetClosingOdd = async (id: string, input: ClosingOddInput): Promise<boolean> => {
    const updated = await setClosingOdd(id, input);
    if (updated) {
      addLog("ODD_DE_FECHO", {
        key: updated.closingOdd ? "audit.bet.closingOdd" : "audit.bet.closingOddRemoved",
        vars: { id: updated.id.substring(0, 8), odd: updated.closingOdd ?? "" },
      });
    }
    return updated !== null;
  };

  const handleDeleteBet = async (id: string): Promise<boolean> => {
    const betToDelete = bets.find(b => b.id === id);
    if (!betToDelete) return false;

    const ok = await removeBet(id);
    if (ok) {
      addLog("REMOVER_APOSTA", {
        key: "audit.bet.delete",
        vars: { event: betToDelete.selections[0]?.event || t("bet.multiple") },
      });
    }
    return ok;
  };

  const handleDuplicateBets = async (duplicatedBets: Bet[]): Promise<boolean> => {
    const created = await importBets(duplicatedBets);
    if (created) {
      addLog("DUPLICAR_APOSTAS", {
        key: "audit.bet.duplicate",
        vars: { n: created.length },
      });
    }
    return created !== null;
  };

  // ----------------------------------------------------
  // PREFERENCES & GENERAL OPERATIONS
  // ----------------------------------------------------

  const handleUpdatePreferences = (updatedPrefs: Preferences) => {
    const languageChanged = updatedPrefs.language !== preferences.language;
    updatePreferences(updatedPrefs);
    // A UI muda já (localStorage); o servidor é atualizado em segundo plano
    // para o idioma seguir o utilizador. Falhar aqui não desfaz a escolha.
    if (languageChanged) {
      void updateLanguage(updatedPrefs.language).catch(() => undefined);
    }
    addLog("PREFERENCIAS", { key: "audit.preferences" });
  };

  // Alterna entre claro/escuro a partir do tema efetivo, mesmo que a
  // preferência atual seja "system".
  const handleToggleTheme = () => {
    updatePreferences({ ...preferences, theme: isDark ? "light" : "dark" });
  };

  const handleClearData = async (): Promise<boolean> => {
    const ok = await clearAllBets();
    if (ok) {
      addLog("LIMPAR_DADOS", { key: "audit.data.clear" });
    }
    return ok;
  };

  const handleResetDemoData = async (): Promise<boolean> => {
    const created = await replaceAllBets(INITIAL_BETS);
    if (created) {
      addLog("REPOR_DADOS", { key: "audit.data.reset" });
    }
    return created !== null;
  };

  // Movimentos da banca vindos de um backup. Segue a mesma regra do import de
  // apostas: é aditivo e o que já existe não entra outra vez, para reimportar
  // o mesmo ficheiro não duplicar o saldo. Dois movimentos são o mesmo quando
  // coincidem o tipo, o instante e o valor. Devolve quantos entraram, ou null
  // se algum falhou.
  const handleImportBankroll = async (importedMovements: BankrollMovement[]): Promise<number | null> => {
    const alreadyKnown = (movement: BankrollMovement) =>
      bankrollMovements.some(
        (existing) =>
          existing.kind === movement.kind &&
          existing.occurredAt === movement.occurredAt &&
          Math.abs(safeNum(existing.amount) - safeNum(movement.amount)) < 0.01
      );

    const newMovements = importedMovements.filter((m) => !alreadyKnown(m));
    if (newMovements.length === 0) return 0;

    // Um de cada vez: são poucos e assim o servidor continua a ser quem valida
    // e assina cada movimento, como em qualquer outra escrita da banca.
    let imported = 0;
    for (const movement of newMovements) {
      // O amount vai com o sinal do ficheiro: o servidor volta a aplicar o
      // sinal que o kind implica, por isso um levantamento negativo continua
      // negativo e um ajuste mantém o sentido que tinha.
      const created = await addMovement({
        kind: movement.kind,
        amount: movement.amount,
        occurredAt: movement.occurredAt,
        note: movement.note ?? null,
      });
      if (created) imported++;
    }

    if (imported > 0) {
      addLog("IMPORTACAO", { key: "audit.bankroll.import", vars: { n: imported } });
    }
    return imported === newMovements.length ? imported : null;
  };

  // Apostas de um CSV ou de um backup JSON. Devolve quantas entraram, ou null
  // se a importação não ficou completa.
  const handleImportBets = async (importedBets: Bet[]): Promise<number | null> => {
    if (importedBets.length === 0) {
      addLog("IMPORTACAO", { key: "audit.import.empty" });
      return 0;
    }

    // Só as genuinamente novas vão para o servidor (sem merge/sort no cliente).
    const uniqueNewBets = onlyNewBets(bets, importedBets);
    if (uniqueNewBets.length === 0) {
      addLog("IMPORTACAO", { key: "audit.import.allExisting" });
      return 0;
    }

    const created = await importBets(uniqueNewBets);
    if (created) {
      addLog("IMPORTACAO", { key: "audit.import.synced", vars: { n: created.length } });
    }
    return created ? created.length : null;
  };

  // Logout: termina a sessão e volta a mostrar o ecrã de login
  const handleLogout = () => {
    setIsAccountOpen(false);
    // Antes do logout: o pedido para o servidor esquecer este telemóvel (e não
    // lhe mandar mais os alertas desta conta) vai autenticado com a sessão.
    forgetPushDevice();
    logout();
    setCurrentUser(null);
    setAuthed(false);
  };

  // Gate de autenticação: enquanto não houver sessão válida, mostra só o
  // AuthPage - dentro do I18nProvider, para o ecrã de login também traduzir.
  if (!authed) {
    return (
      <I18nProvider lang={preferences.language}>
        <AuthPage
          onAuthenticated={(user) => {
            setCurrentUser(user);
            setAuthed(true);
          }}
        />
      </I18nProvider>
    );
  }

  // O documento SSR é sempre renderizado com o shell desktop (o servidor não
  // conhece o viewport). Para a hidratação bater certo, o primeiro render no
  // cliente usa também o desktop quando há initialData; o shell certo entra
  // logo após montar (routeAnimationsReady vira true no primeiro effect).
  const isMobileUI = initialData && !routeAnimationsReady ? false : isMobileUIRaw;

  // Os separadores de gestão e do bot existem no URL, mas cada um só é servido a
  // quem tem o acesso respetivo: ADMIN precisa de canSeeAdmin, BOT de canSeeBot
  // (que inclui o 'botuser'). Enquanto a subscrição ainda não respondeu não se
  // decide nada: expulsar alguém só porque a resposta demorou seria pior do que
  // esperar um instante.
  const effectiveTab: AppTab =
    subscription &&
    ((activeTab === "ADMIN" && !canSeeAdmin(subscription.role)) ||
      (activeTab === "BOT" && !canSeeBot(subscription.role)))
      ? "DASHBOARD"
      : activeTab;

  const shellProps: ShellProps = {
    activeTab: effectiveTab,
    locationSearch,
    routeAnimationsReady,
    navigateToTab,
    navigateToFilteredBets,
    currentUser,
    isAccountOpen,
    setIsAccountOpen,
    onLogout: handleLogout,
    onSessionExpired: handleSessionExpired,
    preferences,
    onUpdatePreferences: handleUpdatePreferences,
    isDark,
    onToggleTheme: handleToggleTheme,
    t,
    isOnline,
    subscription,
    subscriptionLoading,
    refreshSubscription,
    bets,
    isLoading,
    error,
    clearError,
    onRefresh: refreshBets,
    onAddBet: handleAddBet,
    onUpdateBet: handleUpdateBet,
    onIgnoreBet: handleIgnoreBet,
    onSetClosingOdd: handleSetClosingOdd,
    onDeleteBet: handleDeleteBet,
    onDuplicateBets: handleDuplicateBets,
    onImportCSV: handleImportBets,
    onClearData: handleClearData,
    onResetDemoData: handleResetDemoData,
    accounts,
    accountsError,
    clearAccountsError,
    onAddAccount: addAccount,
    onRenameAccount: renameAccount,
    onDeleteAccount: removeAccount,

    bankrollMovements,
    bankrollBalance,
    bankrollError,
    clearBankrollError,
    onAddMovement: addMovement,
    onEditMovement: editMovement,
    onDeleteMovement: removeMovement,
    onImportBankroll: handleImportBankroll,
    auditLogs,
  };

  return (
    <I18nProvider lang={preferences.language}>
      <Suspense fallback={<div className="min-h-screen bg-zinc-100 dark:bg-zinc-950" />}>
        {isMobileUI ? <MobileApp {...shellProps} /> : <DesktopApp {...shellProps} />}
      </Suspense>
    </I18nProvider>
  );
}
