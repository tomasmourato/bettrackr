// src/mobile/screens/MobileDashboard.tsx
// Dashboard mobile touch-first com paridade total com o dashboard web:
// filtros (em bottom sheet), 4 cartões KPI, evolução do lucro, distribuição
// de resultados, lucro por mês, desempenho por casa, análise de freebets e
// insights. Reutiliza calculateDashboardStats (src/utils.ts) e espelha as
// agregações do desktop para os números baterem certo.
//
// Gráficos em modo estático (isAnimationActive=false): melhor desempenho no
// WebView e sem dependência de requestAnimationFrame.

import { useMemo, useState, type ComponentType, type ReactNode } from "react";
import {
  TrendingUp,
  TrendingDown,
  Percent,
  PiggyBank,
  Layers,
  Award,
  Clock,
  Filter,
  CheckCircle2,
  ArrowUpRight,
  Crosshair,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  Tooltip,
} from "recharts";
import { Bet, BetStatus, BookieAccount, BankrollMovement } from "../../types";
import { calculateBankroll } from "../../lib/bankroll";
import { calculateClv } from "../../lib/clv";
import { ClvLockPanel } from "../../components/ClvLock";
import ClosingOddsSheet from "../components/ClosingOddsSheet";
import type { ClosingOddInput } from "../../lib/betsApi";
import type { DashboardBetsFilters } from "../../components/Dashboard";
import { calculateDashboardStats, safeNum } from "../../utils";
import { useI18n, type TKey } from "../../lib/i18n";
import { hasBetsWithoutSport, listSports, matchesSportFilter, NO_SPORT } from "../../lib/sportFilter";
import { SectionHeader, MobileCard, ListGroup, ListItem, BottomSheet, Pressable, ChipGroup } from "../ui";

interface MobileDashboardProps {
  bets: Bet[];
  currency: string;
  isDark: boolean;
  accounts?: BookieAccount[];
  onOpenBets?: (filters: DashboardBetsFilters) => void;
  // Movimentos da banca. Ausente na vista de um amigo: o saldo e privado.
  bankrollMovements?: BankrollMovement[];
  // Gravar a odd de fecho a partir da caixa de entrada do CLV. Ausente na
  // vista de um amigo, que e so de leitura.
  onSetClosingOdd?: (id: string, input: ClosingOddInput) => Promise<boolean>;
  // O CLV e funcionalidade paga: a false, os KPIs e a seccao dao lugar ao
  // cartao que explica a metrica. Omitido = ligado, para a vista de um amigo
  // nao ter de saber disto.
  clvEnabled?: boolean;
  /** Leva a subscricao, a partir do cadeado. */
  onSubscribe?: () => void;
}

type Timeframe = "ALL" | "7_DAYS" | "30_DAYS" | "90_DAYS" | "THIS_MONTH" | "THIS_YEAR" | "CUSTOM";

// As listas guardam CHAVES de traducao; o texto e resolvido dentro do
// componente, onde o useI18n() esta disponivel.
const TIMEFRAME_OPTIONS: { value: Timeframe; key: TKey }[] = [
  { value: "ALL", key: "timeframe.all" },
  { value: "7_DAYS", key: "timeframe.7days" },
  { value: "30_DAYS", key: "timeframe.30days" },
  { value: "90_DAYS", key: "timeframe.90days" },
  { value: "THIS_MONTH", key: "timeframe.thisMonth" },
  { value: "THIS_YEAR", key: "timeframe.thisYear" },
  { value: "CUSTOM", key: "timeframe.custom" },
];

const TYPE_OPTIONS: { value: string; key: TKey }[] = [
  { value: "ALL", key: "filters.anyType" },
  { value: "SIMPLES", key: "filters.type.single" },
  { value: "MULTIPLA", key: "filters.type.multiple" },
];

const MONEY_OPTIONS: { value: string; key: TKey }[] = [
  { value: "ALL", key: "filters.money.all" },
  { value: "NORMAL", key: "filters.money.real" },
  { value: "FREEBET", key: "filters.money.freebet" },
  { value: "RISK_FREE", key: "filters.money.riskFree" },
];

const STATUS_META: { key: TKey; status: BetStatus; color: string }[] = [
  { key: "status.won", status: "GANHA", color: "#10B981" },
  { key: "status.halfWon", status: "MEIO_GANHA", color: "#34D399" },
  { key: "status.cashout", status: "CASHOUT", color: "#8B5CF6" },
  { key: "status.void", status: "ANULADA", color: "#9CA3AF" },
  { key: "status.halfLost", status: "MEIO_PERDIDA", color: "#F87171" },
  { key: "status.lost", status: "PERDIDA", color: "#EF4444" },
];

const toKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export default function MobileDashboard({
  bets: allBets,
  currency,
  isDark,
  accounts = [],
  onOpenBets,
  bankrollMovements,
  onSetClosingOdd,
  clvEnabled = true,
  onSubscribe,
}: MobileDashboardProps) {
  const { t, formatMoney, formatSignedMoney, formatDate } = useI18n();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filterBookmaker, setFilterBookmaker] = useState("ALL");
  const [filterAccount, setFilterAccount] = useState("ALL");
  const [filterSport, setFilterSport] = useState("ALL");
  const [filterType, setFilterType] = useState("ALL");
  const [filterMoney, setFilterMoney] = useState("ALL");
  const [filterTimeframe, setFilterTimeframe] = useState<Timeframe>("ALL");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [isClosingOddsOpen, setIsClosingOddsOpen] = useState(false);

  const money = (n: number) => formatMoney(safeNum(n), currency);
  const signed = (n: number) => formatSignedMoney(safeNum(n), currency);

  const bookmakerOptions = useMemo(
    () => Array.from(new Set(allBets.map((b) => b.bookmaker).filter((b): b is string => !!b))).sort(),
    [allBets],
  );
  const sportOptions = useMemo(() => listSports(allBets), [allBets]);
  const anyWithoutSport = useMemo(() => hasBetsWithoutSport(allBets), [allBets]);

  const range = useMemo(() => {
    if (filterTimeframe === "ALL") return { start: "", end: "" };
    if (filterTimeframe === "CUSTOM") return { start: customStart, end: customEnd };
    const today = new Date();
    const start = new Date(today);
    if (filterTimeframe === "7_DAYS") start.setDate(today.getDate() - 6);
    if (filterTimeframe === "30_DAYS") start.setDate(today.getDate() - 29);
    if (filterTimeframe === "90_DAYS") start.setDate(today.getDate() - 89);
    if (filterTimeframe === "THIS_MONTH") start.setDate(1);
    if (filterTimeframe === "THIS_YEAR") start.setMonth(0, 1);
    return { start: toKey(start), end: toKey(today) };
  }, [filterTimeframe, customStart, customEnd]);

  // Subconjunto filtrado - mesma semântica do dashboard desktop.
  const bets = useMemo(
    () =>
      allBets.filter((b) => {
        // Apostas ignoradas nunca contam para estatísticas/gráficos (mesma
        // regra do Dashboard desktop - sem isto os números divergiam).
        if (b.isIgnored) return false;
        if (filterBookmaker !== "ALL" && b.bookmaker !== filterBookmaker) return false;
        if (filterAccount === "NONE" && b.accountId) return false;
        if (filterAccount !== "ALL" && filterAccount !== "NONE" && b.accountId !== filterAccount) return false;
        if (filterType !== "ALL" && b.type !== filterType) return false;
        if (filterMoney === "FREEBET" && !b.isFreebet) return false;
        if (filterMoney === "RISK_FREE" && !b.isRiskFree) return false;
        if (filterMoney === "NORMAL" && (b.isFreebet || b.isRiskFree)) return false;
        if (!matchesSportFilter(b, filterSport)) return false;
        if (range.start || range.end) {
          const day = b.dateTime?.slice(0, 10) || "";
          if (!day) return false;
          if (range.start && day < range.start) return false;
          if (range.end && day > range.end) return false;
        }
        return true;
      }),
    [allBets, filterBookmaker, filterAccount, filterSport, filterType, filterMoney, range],
  );

  const activeFilterCount = [filterBookmaker, filterAccount, filterSport, filterType, filterMoney, filterTimeframe]
    .filter((v) => v !== "ALL").length;

  const clearFilters = () => {
    setFilterBookmaker("ALL");
    setFilterAccount("ALL");
    setFilterSport("ALL");
    setFilterType("ALL");
    setFilterMoney("ALL");
    setFilterTimeframe("ALL");
    setCustomStart("");
    setCustomEnd("");
  };

  const stats = useMemo(() => calculateDashboardStats(bets), [bets]);

  // A banca e dinheiro global: usa TODAS as apostas, nao o subconjunto
  // filtrado. Filtrar por casa nao muda o saldo que se tem no bolso.
  const bankroll = useMemo(
    () => (bankrollMovements ? calculateBankroll(bankrollMovements, allBets) : null),
    [bankrollMovements, allBets],
  );
  const settledCount = useMemo(() => bets.filter((b) => b.status !== "POR_LIQUIDAR").length, [bets]);

  // O CLV e por aposta, por isso - ao contrario da banca, que e dinheiro
  // global - usa o subconjunto FILTRADO.
  const clv = useMemo(() => calculateClv(bets), [bets]);

  const clvSeries = useMemo(() => {
    if (!clv.hasData) return [];
    return [
      { at: t("bet.start"), clv: 0 },
      ...clv.series.map((point) => ({ at: point.at, clv: point.cumulative })),
    ];
  }, [clv, t]);

  // Drill-down mantendo os filtros ativos, como no desktop.
  const openBetsForStatus = (status: BetStatus) => {
    onOpenBets?.({
      status,
      bookmaker: filterBookmaker !== "ALL" ? filterBookmaker : undefined,
      account: filterAccount !== "ALL" ? filterAccount : undefined,
      sport: filterSport !== "ALL" ? filterSport : undefined,
      type: filterType !== "ALL" ? filterType : undefined,
      money: filterMoney !== "ALL" ? filterMoney : undefined,
      dateFrom: range.start || undefined,
      dateTo: range.end || undefined,
    });
  };

  // Evolução cumulativa do lucro.
  const profitSeries = useMemo(() => {
    const settled = bets
      .filter((b) => b.status !== "POR_LIQUIDAR")
      .sort(
        (a, b) =>
          new Date(a.dateTime.replace(" ", "T")).getTime() - new Date(b.dateTime.replace(" ", "T")).getTime(),
      );
    let running = 0;
    const data = settled.map((bet, i) => {
      running += safeNum(bet.netProfit);
      return { i: i + 1, lucro: Number(running.toFixed(2)) };
    });
    return [{ i: 0, lucro: 0 }, ...data];
  }, [bets]);

  // Lucro por mês (últimos 6 meses).
  const monthlySeries = useMemo(() => {
    const now = new Date();
    const months: { year: number; month: number; label: string; profit: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({ year: d.getFullYear(), month: d.getMonth(), label: formatDate(d, { month: "short" }), profit: 0 });
    }
    bets.forEach((b) => {
      if (b.status === "POR_LIQUIDAR" || !b.dateTime) return;
      const [y, m] = b.dateTime.split(" ")[0].split("-").map(Number);
      if (!y || !m) return;
      const found = months.find((md) => md.year === y && md.month === m - 1);
      if (found) found.profit += safeNum(b.netProfit);
    });
    return months.map((md) => ({ month: md.label, profit: Number(md.profit.toFixed(2)) }));
  }, [bets, formatDate]);

  // Distribuição de resultados (só resolvidas).
  const statusData = useMemo(() => {
    const counts: Record<string, number> = {};
    bets.forEach((b) => {
      counts[b.status] = (counts[b.status] || 0) + 1;
    });
    return STATUS_META.map((m) => ({ ...m, name: t(m.key), value: counts[m.status] || 0 })).filter((m) => m.value > 0);
  }, [bets, t]);

  // Desempenho por casa de apostas.
  const bookmakerData = useMemo(() => {
    const acc: Record<string, { stake: number; profit: number; count: number }> = {};
    bets.forEach((b) => {
      const key = b.bookmaker || t("bet.otherBookmaker");
      if (!acc[key]) acc[key] = { stake: 0, profit: 0, count: 0 };
      acc[key].count++;
      if (b.status !== "POR_LIQUIDAR") {
        if (!b.isFreebet) acc[key].stake += safeNum(b.stake);
        acc[key].profit += safeNum(b.netProfit);
      }
    });
    return Object.entries(acc)
      .map(([name, d]) => ({
        name,
        bets: d.count,
        volume: Number(safeNum(d.stake).toFixed(2)),
        profit: Number(safeNum(d.profit).toFixed(2)),
      }))
      .sort((a, b) => b.profit - a.profit);
  }, [bets, t]);

  // Análise de freebets.
  const freebetStats = useMemo(() => {
    const fb = bets.filter((b) => b.isFreebet);
    const resolved = fb.filter((b) => b.status !== "POR_LIQUIDAR");
    const profit = resolved.reduce((s, b) => s + safeNum(b.netProfit), 0);
    const wins = resolved.filter((b) => b.status === "GANHA" || b.status === "MEIO_GANHA").length;
    return {
      usageCount: fb.length,
      resolvedCount: resolved.length,
      totalStakeUsed: fb.reduce((s, b) => s + safeNum(b.stake), 0),
      profit,
      winRate: resolved.length > 0 ? (wins / resolved.length) * 100 : 0,
    };
  }, [bets]);

  // Insights.
  const insights = useMemo(() => {
    const settled = bets.filter((b) => b.status !== "POR_LIQUIDAR");
    if (settled.length === 0) return null;
    const highestWin = [...settled]
      .filter((b) => b.status === "GANHA" || b.status === "MEIO_GANHA")
      .sort((a, b) => safeNum(b.netProfit) - safeNum(a.netProfit))[0];
    const wins = settled.filter((b) => b.status === "GANHA" || b.status === "MEIO_GANHA");
    const averageWonOdd =
      wins.length > 0 ? wins.reduce((acc, c) => acc + safeNum(c.odd), 0) / wins.length : 1.0;
    return { highestWin, averageWonOdd: Number(averageWonOdd.toFixed(2)), bestBkm: bookmakerData[0] };
  }, [bets, bookmakerData]);

  const profitPositive = stats.netProfit >= 0;
  const areaColor = profitPositive ? "#10b981" : "#f43f5e";
  const axisColor = isDark ? "#71717a" : "#a1a1aa";
  const tooltipStyle = {
    background: isDark ? "#18181b" : "#fff",
    border: `1px solid ${isDark ? "#3f3f46" : "#e4e4e7"}`,
    borderRadius: 8,
    fontSize: 11,
  };

  return (
    <div className="space-y-4">
      {/* Barra de filtros */}
      <div className="flex items-center gap-2">
        <Pressable
          as="button"
          onClick={() => setFiltersOpen(true)}
          className="flex items-center gap-2 px-3.5 py-2 rounded-full border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-semibold text-zinc-700 dark:text-zinc-200"
        >
          <Filter size={14} />
          {t("common.filters")}
          {activeFilterCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-600 px-1.5 text-[10px] font-bold text-white">
              {activeFilterCount}
            </span>
          )}
        </Pressable>
        {activeFilterCount > 0 && (
          <Pressable
            as="button"
            onClick={clearFilters}
            className="px-3 py-2 rounded-full text-xs font-semibold text-zinc-500 dark:text-zinc-400"
          >
            {t("common.clear")}
          </Pressable>
        )}
      </div>

      {/* KPI 1 - Lucro líquido (herói, com evolução) */}
      <MobileCard className="!p-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 font-mono">
              {t("dashboard.netProfit")}
            </p>
            <h3 className={`mt-1.5 text-3xl font-bold font-display tabular-nums ${profitPositive ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
              {signed(stats.netProfit)}
            </h3>
          </div>
          <span className={`p-2 rounded-lg ${profitPositive ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-rose-500/10 text-rose-600 dark:text-rose-400"}`}>
            {profitPositive ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
          </span>
        </div>

        <div className="h-24 mt-2 -mx-1">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={profitSeries} margin={{ top: 4, right: 4, bottom: 0, left: 4 }}>
              <defs>
                <linearGradient id="dashArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={areaColor} stopOpacity={0.35} />
                  <stop offset="100%" stopColor={areaColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area type="monotone" dataKey="lucro" stroke={areaColor} strokeWidth={2} fill="url(#dashArea)" isAnimationActive={false} dot={false} />
              <Tooltip cursor={false} contentStyle={tooltipStyle} formatter={(v) => [money(Number(v)), t("dashboard.profit")]} labelFormatter={() => ""} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-2 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
          <span>{t("dashboard.return")}: <strong className="text-zinc-700 dark:text-zinc-200 font-medium">{money(stats.totalReturn)}</strong></span>
          <span className={`font-semibold ${profitPositive ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
            {stats.netProfit >= 0 ? "+" : ""}{stats.totalStake > 0 ? (safeNum(stats.netProfit / stats.totalStake) * 100).toFixed(1) : "0.0"}%
          </span>
        </div>
      </MobileCard>

      {/* KPIs 2-4 em grelha */}
      <div className="grid grid-cols-2 gap-3">
        <KpiCard
          label={t("dashboard.roi")}
          icon={Percent}
          tone={stats.yield >= 0 ? "positive" : "negative"}
          value={`${stats.yield >= 0 ? "+" : ""}${safeNum(stats.yield).toFixed(2)}%`}
          footer={<span>{t("dashboard.volume")} <strong className="text-zinc-700 dark:text-zinc-200">{money(stats.totalStake)}</strong></span>}
        />
        <KpiCard
          label={t("dashboard.winRate")}
          icon={Award}
          tone="cyan"
          value={`${safeNum(stats.winRate).toFixed(1)}%`}
          footer={
            <div className="w-full">
              <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                <div className="bg-cyan-500 h-full rounded-full" style={{ width: `${Math.min(100, stats.winRate)}%` }} />
              </div>
              <div className="flex justify-between text-[10px] mt-1">
                <span>{t("dashboard.statWon", { n: stats.wonBets })}</span>
                <span>{t("dashboard.statResolved", { n: settledCount })}</span>
              </div>
            </div>
          }
        />
        <KpiCard
          label={t("dashboard.totalBets")}
          icon={Layers}
          tone="blue"
          value={String(stats.totalBets)}
          footer={<span className="flex items-center gap-1"><Clock size={11} className="text-blue-500" />{t("dashboard.statPending", { n: stats.pendingBets })}</span>}
        />
        <KpiCard
          label={t("dashboard.totalVolume")}
          icon={TrendingUp}
          tone="neutral"
          value={money(stats.totalStake)}
          footer={<span>{t("dashboard.return")} {money(stats.totalReturn)}</span>}
        />
        {/* Banca: dois cartoes para a grelha de 2 colunas nao ficar coxa. */}
        {bankroll?.hasData && (
          <>
            <KpiCard
              label={t("dashboard.bankroll.title")}
              icon={PiggyBank}
              tone="neutral"
              value={money(bankroll.balance)}
              footer={<span>{t("dashboard.bankroll.available")} <strong className="text-zinc-700 dark:text-zinc-200">{money(bankroll.available)}</strong></span>}
            />
            <KpiCard
              label={t("dashboard.bankroll.roi")}
              icon={Percent}
              tone={bankroll.roi !== null && bankroll.roi >= 0 ? "positive" : "negative"}
              value={
                bankroll.roi === null
                  ? "-"
                  : `${bankroll.roi >= 0 ? "+" : ""}${bankroll.roi.toFixed(2)}%`
              }
              footer={<span>{t("dashboard.bankroll.drawdown")} <strong className="text-zinc-700 dark:text-zinc-200">{money(bankroll.maxDrawdown)}</strong></span>}
            />
          </>
        )}
        {/* CLV: dois cartoes, pelo mesmo motivo da banca - a grelha e de duas
            colunas e um cartao sozinho ficava coxo. */}
        {clvEnabled && clv.hasData && (
          <>
            <KpiCard
              label={t("clv.avg")}
              icon={Crosshair}
              tone={clv.avgClvPct >= 0 ? "positive" : "negative"}
              value={`${clv.avgClvPct >= 0 ? "+" : ""}${clv.avgClvPct.toFixed(2)}%`}
              footer={<span>{t("clv.beatRate")} <strong className="text-zinc-700 dark:text-zinc-200">{clv.beatCloseRate.toFixed(0)}%</strong></span>}
            />
            <KpiCard
              label={t("clv.money")}
              icon={clv.moneyClv >= 0 ? TrendingUp : TrendingDown}
              tone={clv.moneyClv >= 0 ? "positive" : "negative"}
              value={signed(clv.moneyClv)}
              footer={
                <span>
                  {t("clv.coverage")}{" "}
                  <strong className="text-zinc-700 dark:text-zinc-200">
                    {t("clv.coverageValue", { tracked: clv.trackedBets, eligible: clv.eligibleBets })}
                  </strong>
                </span>
              }
            />
          </>
        )}
      </div>

      {/* Distribuição de resultados */}
      {statusData.length > 0 && (
        <>
          <SectionHeader>{t("dashboard.statusDistribution.title")}</SectionHeader>
          <MobileCard>
            <div className="h-44 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius="62%"
                    outerRadius="88%"
                    paddingAngle={2}
                    stroke="none"
                    isAnimationActive={false}
                  >
                    {statusData.map((entry) => (
                      <Cell key={entry.status} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
              {/* Total ao centro */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-bold font-display tabular-nums text-zinc-900 dark:text-zinc-100">{settledCount}</span>
                <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 dark:text-zinc-500">{t("dashboard.resolved")}</span>
              </div>
            </div>

            {/* Legenda tocável (drill-down) */}
            <div className="mt-2 -mx-4 -mb-4">
              <div className="divide-y divide-zinc-100 dark:divide-zinc-800 border-t border-zinc-100 dark:border-zinc-800">
                {statusData.map((row) => (
                  <ListItem
                    key={row.status}
                    title={
                      <span className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: row.color }} />
                        {row.name}
                      </span>
                    }
                    trailing={String(row.value)}
                    chevron={!!onOpenBets}
                    onClick={onOpenBets ? () => openBetsForStatus(row.status) : undefined}
                  />
                ))}
              </div>
            </div>
          </MobileCard>
        </>
      )}

      {/* CLV: a odd apanhada contra a linha de fecho. Ao contrario do resto do
          painel, inclui as apostas por liquidar - e essa a graca da metrica. */}
      {!clvEnabled && (
        <>
          <SectionHeader>{t("clv.titleLong")}</SectionHeader>
          <ClvLockPanel onSubscribe={onSubscribe} />
        </>
      )}
      {clvEnabled && (clv.hasData || (clv.pendingFill > 0 && onSetClosingOdd)) && (
        <>
          <SectionHeader>{t("clv.titleLong")}</SectionHeader>
          <MobileCard>
            {clv.hasData ? (
              <>
                <div className="h-40">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={clvSeries} margin={{ top: 6, right: 0, bottom: 0, left: 0 }}>
                      <defs>
                        <linearGradient id="mobileClvGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="at" tick={{ fontSize: 10, fill: axisColor }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={tooltipStyle} formatter={(v) => [signed(Number(v)), t("clv.money")]} />
                      <Area type="monotone" dataKey="clv" stroke="#8b5cf6" strokeWidth={2} fill="url(#mobileClvGradient)" isAnimationActive={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                {clv.noVigBets > 0 && (
                  <div className="mt-2 flex items-center justify-between border-t border-zinc-100 dark:border-zinc-800 pt-2 text-xs">
                    <span className="text-zinc-500 dark:text-zinc-400">{t("clv.noVig")}</span>
                    <span className={`font-mono ${clv.noVigAvgClvPct >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                      {t("clv.noVigValue", {
                        n: clv.noVigBets,
                        pct: `${clv.noVigAvgClvPct >= 0 ? "+" : ""}${clv.noVigAvgClvPct.toFixed(1)}%`,
                      })}
                    </span>
                  </div>
                )}
                {clv.promoBets > 0 && (
                  <div className="mt-2 flex items-center justify-between border-t border-zinc-100 dark:border-zinc-800 pt-2 text-xs">
                    <span className="text-zinc-500 dark:text-zinc-400">{t("clv.promo")}</span>
                    <span className="font-mono text-zinc-600 dark:text-zinc-300">
                      {t("clv.promoValue", {
                        n: clv.promoBets,
                        pct: `${clv.promoAvgClvPct >= 0 ? "+" : ""}${clv.promoAvgClvPct.toFixed(1)}%`,
                      })}
                    </span>
                  </div>
                )}
                <p className="mt-2 text-[10px] text-zinc-400 dark:text-zinc-500">{t("clv.help")}</p>
              </>
            ) : (
              <>
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t("clv.empty.title")}</p>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{t("clv.empty.desc")}</p>
              </>
            )}
          </MobileCard>
          {/* Por casa: so faz sentido quando ha mais do que uma para comparar. */}
          {clv.byBookmaker.length > 1 && (
            <div className="mt-2">
              <SectionHeader>{t("clv.byBookmaker")}</SectionHeader>
              <ListGroup>
                {clv.byBookmaker.slice(0, 5).map((row) => (
                  <ListItem
                    key={row.bookmaker}
                    title={row.bookmaker || t("bet.otherBookmaker")}
                    subtitle={t("dashboard.statResolved", { n: row.bets })}
                    trailing={
                      <span className={row.avgClvPct >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}>
                        {row.avgClvPct >= 0 ? "+" : ""}{row.avgClvPct.toFixed(2)}%
                      </span>
                    }
                  />
                ))}
              </ListGroup>
            </div>
          )}
          {clv.pendingFill > 0 && onSetClosingOdd && (
            <div className="mt-2">
              <ListGroup>
                <ListItem
                  icon={Crosshair}
                  title={t("clv.fill.title")}
                  subtitle={t("clv.fill.pending", { n: clv.pendingFill })}
                  chevron
                  onClick={() => setIsClosingOddsOpen(true)}
                />
              </ListGroup>
            </div>
          )}
        </>
      )}

      {onSetClosingOdd && (
        <ClosingOddsSheet
          open={isClosingOddsOpen}
          bets={allBets}
          onClose={() => setIsClosingOddsOpen(false)}
          onSetClosingOdd={onSetClosingOdd}
        />
      )}

      {/* Lucro por mês */}
      <SectionHeader>{t("dashboard.monthlyProfit")}</SectionHeader>
      <MobileCard>
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlySeries} margin={{ top: 6, right: 0, bottom: 0, left: 0 }}>
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: axisColor }} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: isDark ? "#27272a55" : "#f4f4f555" }} contentStyle={tooltipStyle} formatter={(v) => [money(Number(v)), t("dashboard.profit")]} />
              <Bar dataKey="profit" radius={[4, 4, 0, 0]} isAnimationActive={false}>
                {monthlySeries.map((m, i) => (
                  <Cell key={i} fill={m.profit >= 0 ? "#10b981" : "#f43f5e"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </MobileCard>

      {/* Desempenho por casa de apostas */}
      <SectionHeader>{t("dashboard.bookmakers.titleShort")}</SectionHeader>
      {bookmakerData.length > 0 ? (
        <ListGroup>
          {bookmakerData.map((bkm) => {
            const roi = bkm.volume > 0 ? (bkm.profit / bkm.volume) * 100 : 0;
            return (
              <ListItem
                key={bkm.name}
                title={bkm.name}
                subtitle={t("dashboard.bookmakers.subtitle", { n: bkm.bets, volume: money(bkm.volume) })}
                trailing={
                  <span className="text-right">
                    <span className={`block font-semibold ${bkm.profit >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                      {signed(bkm.profit)}
                    </span>
                    <span className={`block text-[10px] ${roi >= 0 ? "text-emerald-500" : "text-rose-500"}`}>
                      {roi >= 0 ? "+" : ""}{roi.toFixed(1)}% ROI
                    </span>
                  </span>
                }
              />
            );
          })}
        </ListGroup>
      ) : (
        <MobileCard className="text-center text-xs text-zinc-400 dark:text-zinc-500">{t("dashboard.noRecords")}</MobileCard>
      )}

      {/* Análise de freebets */}
      <SectionHeader>{t("dashboard.freebets.title")}</SectionHeader>
      <MobileCard>
        <div className="space-y-2.5 text-xs">
          <Row label={t("dashboard.freebets.count")} value={String(freebetStats.usageCount)} />
          <Row label={t("dashboard.freebets.invested")} value={money(freebetStats.totalStakeUsed)} />
          <Row
            label={t("dashboard.freebets.profit")}
            value={signed(freebetStats.profit)}
            valueClass={freebetStats.profit >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}
          />
          <Row label={t("dashboard.freebets.winRate")} value={`${safeNum(freebetStats.winRate).toFixed(1)}%`} />
        </div>
        <div className="mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800">
          <div className="flex justify-between text-[11px] text-zinc-400 dark:text-zinc-500 mb-1">
            <span>{t("dashboard.freebets.resolvedRatio")}</span>
            <span>{t("dashboard.freebets.ofTotal", { resolved: freebetStats.resolvedCount, total: freebetStats.usageCount })}</span>
          </div>
          <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
            <div
              className="bg-emerald-600 h-full rounded-full"
              style={{ width: `${freebetStats.usageCount > 0 ? (freebetStats.resolvedCount / freebetStats.usageCount) * 100 : 0}%` }}
            />
          </div>
        </div>
      </MobileCard>

      {/* Insights */}
      {insights && (
        <>
          <SectionHeader>{t("dashboard.insights.title")}</SectionHeader>
          <MobileCard className="space-y-4">
            <Insight
              icon={CheckCircle2}
              tone="emerald"
              title={t("dashboard.insights.bestBookmaker")}
              hint={t("dashboard.insights.bestBookmakerHint")}
              value={
                insights.bestBkm && insights.bestBkm.profit > 0
                  ? `${insights.bestBkm.name} (${signed(insights.bestBkm.profit)})`
                  : t("dashboard.insights.notEnoughData")
              }
            />
            <Insight
              icon={ArrowUpRight}
              tone="emerald"
              title={t("dashboard.insights.avgOddShort")}
              hint={t("dashboard.insights.avgOddHint")}
              value={insights.averageWonOdd > 1 ? safeNum(insights.averageWonOdd).toFixed(2) : "1.00"}
            />
            <Insight
              icon={Award}
              tone="amber"
              title={t("dashboard.insights.biggestWin")}
              hint={t("dashboard.insights.biggestWinHint")}
              value={
                insights.highestWin
                  ? `${signed(safeNum(insights.highestWin.netProfit))} · ${insights.highestWin.selections?.[0]?.event || t("bet.multiple")}`
                  : t("dashboard.insights.noWin")
              }
            />
          </MobileCard>
        </>
      )}

      {stats.totalBets === 0 && (
        <div className="text-center py-16 text-zinc-400 dark:text-zinc-500 text-sm">
          {t("dashboard.empty")}
        </div>
      )}

      {/* Sheet de filtros */}
      <BottomSheet
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
title={t("common.filters")}
        headerAction={
          activeFilterCount > 0 ? (
            <Pressable as="button" onClick={clearFilters} className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 px-2 py-1">
              {t("common.clearAll")}
            </Pressable>
          ) : undefined
        }
      >
        <div className="space-y-4 pb-2">
          <ChipGroup
            label={t("filters.period")}
            options={TIMEFRAME_OPTIONS.map((o) => ({ value: o.value, label: t(o.key) }))}
            value={filterTimeframe}
            onChange={(v) => setFilterTimeframe(v as Timeframe)}
          />

          {filterTimeframe === "CUSTOM" && (
            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-mono">{t("common.from")}</span>
                <input
                  type="date"
                  value={customStart}
                  max={customEnd || undefined}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="mt-1 w-full h-11 px-3 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent text-sm"
                />
              </label>
              <label className="block">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-mono">{t("common.to")}</span>
                <input
                  type="date"
                  value={customEnd}
                  min={customStart || undefined}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="mt-1 w-full h-11 px-3 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent text-sm"
                />
              </label>
            </div>
          )}

          <ChipGroup
            label={t("filters.bookmaker")}
            options={[{ value: "ALL", label: t("filters.allFem") }, ...bookmakerOptions.map((b) => ({ value: b, label: b }))]}
            value={filterBookmaker}
            onChange={setFilterBookmaker}
          />

          {accounts.length > 0 && (
            <ChipGroup
              label={t("filters.account")}
              options={[
                { value: "ALL", label: t("filters.allFem") },
                ...accounts.map((a) => ({ value: a.id, label: `${a.bookmaker} · ${a.label}` })),
                { value: "NONE", label: t("filters.noAccount") },
              ]}
              value={filterAccount}
              onChange={setFilterAccount}
            />
          )}

          {sportOptions.length > 0 && (
            <ChipGroup
              label={t("filters.sport")}
              options={[
                { value: "ALL", label: t("filters.allMasc") },
                ...sportOptions.map((s) => ({ value: s, label: s })),
                ...(anyWithoutSport ? [{ value: NO_SPORT, label: t("filters.noSport") }] : []),
              ]}
              value={filterSport}
              onChange={setFilterSport}
            />
          )}

          <ChipGroup
            label={t("filters.type")}
            options={TYPE_OPTIONS.map((o) => ({ value: o.value, label: t(o.key) }))}
            value={filterType}
            onChange={setFilterType}
          />
          <ChipGroup
            label={t("filters.money")}
            options={MONEY_OPTIONS.map((o) => ({ value: o.value, label: t(o.key) }))}
            value={filterMoney}
            onChange={setFilterMoney}
          />

          <Pressable
            as="button"
            onClick={() => setFiltersOpen(false)}
            className="w-full py-3 rounded-xl bg-emerald-600 text-white text-sm font-semibold text-center"
          >
            {t("dashboard.viewBets", { n: bets.length })}
          </Pressable>
        </div>
      </BottomSheet>
    </div>
  );
}

// ---------------------------------------------------------------- auxiliares

const TONES: Record<string, string> = {
  positive: "text-emerald-600 dark:text-emerald-400",
  negative: "text-rose-600 dark:text-rose-400",
  cyan: "text-cyan-600 dark:text-cyan-400",
  blue: "text-blue-600 dark:text-blue-400",
  neutral: "text-zinc-800 dark:text-zinc-100",
  emerald: "text-emerald-600 dark:text-emerald-400",
  amber: "text-amber-600 dark:text-amber-400",
};

function KpiCard({
  label,
  icon: Icon,
  value,
  tone,
  footer,
}: {
  label: string;
  icon: ComponentType<{ size?: number; className?: string }>;
  value: string;
  tone: keyof typeof TONES | string;
  footer?: ReactNode;
}) {
  return (
    <div className="rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-3.5 flex flex-col justify-between">
      <div className="flex items-start justify-between gap-1">
        <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-mono leading-tight">
          {label}
        </p>
        <Icon size={14} className={TONES[tone] || TONES.neutral} />
      </div>
      <p className={`mt-1.5 text-xl font-bold font-display tabular-nums ${TONES[tone] || TONES.neutral}`}>{value}</p>
      {footer && (
        <div className="mt-2 pt-2 border-t border-zinc-100 dark:border-zinc-800 text-[11px] text-zinc-500 dark:text-zinc-400">
          {footer}
        </div>
      )}
    </div>
  );
}

function Row({ label, value, valueClass = "text-zinc-800 dark:text-zinc-100" }: { label: string; value: string; valueClass?: string }) {
  return (
    <div className="flex justify-between items-center gap-3">
      <span className="text-zinc-500 dark:text-zinc-400">{label}</span>
      <span className={`font-semibold tabular-nums ${valueClass}`}>{value}</span>
    </div>
  );
}

function Insight({
  icon: Icon,
  tone,
  title,
  hint,
  value,
}: {
  icon: ComponentType<{ size?: number; className?: string }>;
  tone: string;
  title: string;
  hint: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className={`p-2 rounded-lg shrink-0 ${tone === "amber" ? "bg-amber-500/10" : "bg-emerald-500/10"} ${TONES[tone]}`}>
        <Icon size={15} />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">{title}</p>
        <p className="text-[11px] text-zinc-400 dark:text-zinc-500">{hint}</p>
        <p className="text-sm font-bold text-zinc-800 dark:text-zinc-100 mt-0.5 break-words">{value}</p>
      </div>
    </div>
  );
}

