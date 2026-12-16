"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Box,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Globe,
  Inbox,
  Layers,
  MapPin,
  Monitor,
  Printer,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tablet,
  TrendingUp,
  Users,
} from "lucide-react";
import { DualAxisTrendChart, DonutChart, MiniSparkline } from "./AnalyticsCharts";
import type { AnalyticsOverviewData } from "./types";

const RANGE_OPTIONS = [
  { id: "7d", label: "7D" },
  { id: "30d", label: "30D" },
  { id: "90d", label: "90D" },
  { id: "12m", label: "12M" },
  { id: "custom", label: "Custom" },
] as const;

const SOURCE_COLORS: Record<string, string> = {
  direct: "#00b2be",
  organic: "#22c55e",
  social: "#a855f7",
  referral: "#3b82f6",
  utm: "#f59e0b",
};

const DEVICE_COLORS: Record<string, string> = {
  desktop: "#00b2be",
  mobile: "#f59e0b",
  tablet: "#a855f7",
};

const PRESET_LABELS: Record<string, string> = {
  podcast: "Podcast Studio",
  lounge: "Lounge & Maskot",
  podium: "Podium & Molis",
  neon: "Prize Piggy Bank",
};

function DeltaBadge({ value, suffix = "%" }: { value: number; suffix?: string }) {
  if (value === 0) {
    return (
      <span className="inline-flex items-center rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-gray-400">
        0{suffix}
      </span>
    );
  }
  const positive = value > 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
        positive
          ? "bg-emerald-500/15 text-emerald-400"
          : "bg-rose-500/15 text-rose-400"
      }`}
    >
      {positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
      {positive ? "+" : ""}
      {value}
      {suffix}
    </span>
  );
}

export function AnalyticsDashboard() {
  const [range, setRange] = useState<string>("30d");
  const [customFrom, setCustomFrom] = useState<string>("");
  const [customTo, setCustomTo] = useState<string>("");
  const [locale, setLocale] = useState<string>("all");
  const [device, setDevice] = useState<string>("all");
  const [data, setData] = useState<AnalyticsOverviewData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOverview = useCallback(
    async (silent = false) => {
      if (silent) setRefreshing(true);
      else setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({ range, locale, device });
        if (range === "custom" && customFrom && customTo) {
          params.set("from", customFrom);
          params.set("to", customTo);
        }
        const res = await fetch(`/api/analytics/overview?${params.toString()}`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Failed to load analytics data");
        const json: AnalyticsOverviewData = await res.json();
        setData(json);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load analytics");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [range, locale, device, customFrom, customTo]
  );

  useEffect(() => {
    if (range === "custom" && (!customFrom || !customTo)) return;
    fetchOverview(false);
  }, [fetchOverview, range, customFrom, customTo]);

  // Auto-refresh realtime every 30s silently
  useEffect(() => {
    const id = window.setInterval(() => {
      fetchOverview(true);
    }, 30000);
    return () => window.clearInterval(id);
  }, [fetchOverview]);

  const handleExportCsv = () => {
    if (!data) return;
    const rows: string[][] = [
      ["MING Promotion Analytics Report", `${data.period.startDate} to ${data.period.endDate}`],
      [],
      ["Metric", "Current", "Previous", "Change (%)"],
      ["Unique Visitors", String(data.kpis.uniqueVisitors.current), String(data.kpis.uniqueVisitors.previous), `${data.kpis.uniqueVisitors.deltaPct}%`],
      ["Pageviews", String(data.kpis.pageviews.current), String(data.kpis.pageviews.previous), `${data.kpis.pageviews.deltaPct}%`],
      ["Total Inquiries", String(data.kpis.totalLeads.current), String(data.kpis.totalLeads.previous), `${data.kpis.totalLeads.deltaPct}%`],
      ["Conversion Rate (%)", String(data.kpis.conversionRate.current), String(data.kpis.conversionRate.previous), `${data.kpis.conversionRate.deltaPct}%`],
      ["Mockup Interactions", String(data.kpis.mockupInteractions.current), String(data.kpis.mockupInteractions.previous), `${data.kpis.mockupInteractions.deltaPct}%`],
      [],
      ["Date", "Visitors", "Pageviews", "Leads", "Mockup Interactions"],
      ...data.trendSeries.map((d) => [d.date, String(d.visitors), String(d.pageviews), String(d.leads), String(d.mockup)]),
      [],
      ["Solution Category", "Products", "Views", "Mockup Hits", "Leads"],
      ...data.solutionPerformance.map((s) => [s.title, String(s.productCount), String(s.views), String(s.mockupHits), String(s.leads)]),
    ];

    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ming-analytics-${data.period.startDate}-to-${data.period.endDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const visitorSpark = useMemo(() => (data?.trendSeries || []).slice(-14).map((d) => d.visitors), [data]);
  const pvSpark = useMemo(() => (data?.trendSeries || []).slice(-14).map((d) => d.pageviews), [data]);
  const leadSpark = useMemo(() => (data?.trendSeries || []).slice(-14).map((d) => d.leads), [data]);
  const mockupSpark = useMemo(() => (data?.trendSeries || []).slice(-14).map((d) => d.mockup), [data]);

  const sourceDonutItems = useMemo(
    () =>
      (data?.trafficSources || []).map((s) => ({
        label: s.source === "utm" ? "UTM / QR Campaign" : s.source,
        value: s.count,
        pct: s.pct,
        color: SOURCE_COLORS[s.source] || "#64748b",
      })),
    [data]
  );

  const deviceDonutItems = useMemo(
    () =>
      (data?.devices.breakdown || []).map((d) => ({
        label: d.device,
        value: d.count,
        pct: d.pct,
        color: DEVICE_COLORS[d.device] || "#64748b",
      })),
    [data]
  );

  return (
    <div className="space-y-6 pb-10">
      {/* Header + Global Filter Bar */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {data ? `${data.realtime.activeVisitors} live now` : "Live Analytics"}
            </span>
            {data && (
              <span className="text-xs text-gray-500">
                {data.period.startDate} → {data.period.endDate}
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Analytics & Business Intelligence
          </h1>
          <p className="text-sm text-gray-400 mt-0.5">
            Real-time web traffic, B2B lead funnel, OOH/DOOH inventory, 2D/3D mockup engagement & CMS health.
          </p>
        </div>

        {/* Filter & Export Toolbar */}
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <div className="inline-flex rounded-xl border border-white/10 bg-zinc-900 p-1">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  if (opt.id === "custom" && (!customFrom || !customTo) && data) {
                    setCustomFrom(data.period.startDate);
                    setCustomTo(data.period.endDate);
                  }
                  setRange(opt.id);
                }}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  range === opt.id
                    ? "bg-[#00b2be] text-black"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {range === "custom" && (
            <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-zinc-900 px-2.5 py-1 text-xs">
              <input
                type="date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                className="bg-transparent text-white outline-none"
              />
              <span className="text-gray-500">–</span>
              <input
                type="date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                className="bg-transparent text-white outline-none"
              />
            </div>
          )}

          <select
            value={locale}
            onChange={(e) => setLocale(e.target.value)}
            className="rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-xs font-medium text-white outline-none"
            aria-label="Filter language"
          >
            <option value="all">Lang: All</option>
            <option value="en">EN</option>
            <option value="id">ID</option>
          </select>

          <select
            value={device}
            onChange={(e) => setDevice(e.target.value)}
            className="rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-xs font-medium text-white outline-none"
            aria-label="Filter device"
          >
            <option value="all">Device: All</option>
            <option value="desktop">Desktop</option>
            <option value="mobile">Mobile</option>
            <option value="tablet">Tablet</option>
          </select>

          <button
            type="button"
            onClick={() => fetchOverview(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-xs font-medium text-gray-300 hover:border-white/20 hover:text-white"
            title="Refresh data"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin text-[#00b2be]" : ""}`} />
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={!data}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-xs font-semibold text-white hover:border-[#00b2be]/50 disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5 text-[#00b2be]" />
            CSV
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            disabled={!data}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#00b2be] px-3 py-2 text-xs font-semibold text-black hover:bg-[#00c4d1] disabled:opacity-40"
          >
            <Printer className="h-3.5 w-3.5" />
            PDF
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
          {error}
        </div>
      )}

      {loading && !data ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="h-32 animate-pulse rounded-2xl border border-white/10 bg-zinc-900/70" />
          ))}
        </div>
      ) : data ? (
        <>
          {/* STAGE 2: Executive KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
            <div className="rounded-2xl border border-white/10 bg-zinc-900/90 p-5 hover:border-[#00b2be]/30 transition-colors">
              <div className="flex items-center justify-between mb-3">
                <div className="rounded-lg bg-[#00b2be]/15 p-2 text-[#00b2be]">
                  <Users className="h-4 w-4" />
                </div>
                <DeltaBadge value={data.kpis.uniqueVisitors.deltaPct} />
              </div>
              <div className="flex items-end justify-between gap-2">
                <div>
                  <div className="text-2xl font-bold text-white">
                    {data.kpis.uniqueVisitors.current.toLocaleString()}
                  </div>
                  <div className="text-xs text-gray-400 mt-0.5">Unique Visitors</div>
                </div>
                <MiniSparkline values={visitorSpark} color="#00b2be" />
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-zinc-900/90 p-5 hover:border-blue-400/30 transition-colors">
              <div className="flex items-center justify-between mb-3">
                <div className="rounded-lg bg-blue-500/15 p-2 text-blue-400">
                  <Eye className="h-4 w-4" />
                </div>
                <DeltaBadge value={data.kpis.pageviews.deltaPct} />
              </div>
              <div className="flex items-end justify-between gap-2">
                <div>
                  <div className="text-2xl font-bold text-white">
                    {data.kpis.pageviews.current.toLocaleString()}
                  </div>
                  <div className="text-xs text-gray-400 mt-0.5">Total Pageviews</div>
                </div>
                <MiniSparkline values={pvSpark} color="#60a5fa" />
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-zinc-900/90 p-5 hover:border-amber-400/30 transition-colors">
              <div className="flex items-center justify-between mb-3">
                <div className="rounded-lg bg-amber-500/15 p-2 text-amber-400">
                  <Inbox className="h-4 w-4" />
                </div>
                <DeltaBadge value={data.kpis.totalLeads.deltaPct} />
              </div>
              <div className="flex items-end justify-between gap-2">
                <div>
                  <div className="text-2xl font-bold text-white">
                    {data.kpis.totalLeads.current.toLocaleString()}
                  </div>
                  <div className="text-xs text-gray-400 mt-0.5">
                    Inquiries • {data.kpis.unreadLeads} unread
                  </div>
                </div>
                <MiniSparkline values={leadSpark} color="#fbbf24" />
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-zinc-900/90 p-5 hover:border-emerald-400/30 transition-colors">
              <div className="flex items-center justify-between mb-3">
                <div className="rounded-lg bg-emerald-500/15 p-2 text-emerald-400">
                  <TrendingUp className="h-4 w-4" />
                </div>
                <DeltaBadge value={data.kpis.conversionRate.deltaPct} />
              </div>
              <div>
                <div className="text-2xl font-bold text-white">
                  {data.kpis.conversionRate.current}%
                </div>
                <div className="text-xs text-gray-400 mt-0.5">
                  Lead Conv. • {data.kpis.totalLeads.waClicks} WA clicks
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-zinc-900/90 p-5 hover:border-purple-400/30 transition-colors">
              <div className="flex items-center justify-between mb-3">
                <div className="rounded-lg bg-purple-500/15 p-2 text-purple-400">
                  <Box className="h-4 w-4" />
                </div>
                <DeltaBadge value={data.kpis.mockupInteractions.deltaPct} />
              </div>
              <div className="flex items-end justify-between gap-2">
                <div>
                  <div className="text-2xl font-bold text-white">
                    {data.kpis.mockupInteractions.current.toLocaleString()}
                  </div>
                  <div className="text-xs text-gray-400 mt-0.5">Mockup Interactions</div>
                </div>
                <MiniSparkline values={mockupSpark} color="#c084fc" />
              </div>
            </div>
          </div>

          {/* STAGE 2: Primary Trend Chart + Traffic Sources */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-zinc-900/90 p-6">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-white">Traffic vs Leads Trend</h2>
                <p className="text-xs text-gray-400">Daily visitors, pageviews, and incoming client inquiries</p>
              </div>
              <DualAxisTrendChart data={data.trendSeries} />
            </div>

            <div className="rounded-2xl border border-white/10 bg-zinc-900/90 p-6 flex flex-col">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-white">Traffic Sources</h2>
                <p className="text-xs text-gray-400">Acquisition channels by unique session</p>
              </div>
              <div className="flex-1 flex items-center">
                <DonutChart
                  items={sourceDonutItems}
                  centerLabel="Sessions"
                  centerValue={data.kpis.uniqueVisitors.current}
                />
              </div>
            </div>
          </div>

          {/* STAGE 3: B2B Lead Funnel + Leads by Interest & Area */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Conversion Funnel */}
            <div className="rounded-2xl border border-white/10 bg-zinc-900/90 p-6">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="h-4 w-4 text-[#00b2be]" />
                <h2 className="text-base font-semibold text-white">B2B Conversion Funnel</h2>
              </div>
              <div className="space-y-3.5">
                {data.funnelStages.map((step, idx) => {
                  const topCount = Math.max(1, data.funnelStages[0]?.count || 1);
                  const pct = Math.min(100, Math.round((step.count / topCount) * 100));
                  const barColors = [
                    "from-[#00b2be] to-cyan-400",
                    "from-blue-500 to-sky-400",
                    "from-purple-500 to-fuchsia-400",
                    "from-amber-500 to-yellow-400",
                  ];
                  return (
                    <div key={step.stage} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-300 font-medium">
                          {idx + 1}. {step.stage}
                        </span>
                        <span className="font-bold text-white">
                          {step.count.toLocaleString()}{" "}
                          <span className="text-gray-500 font-normal">({pct}%)</span>
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-white/5 overflow-hidden">
                        <div
                          className={`h-full rounded-full bg-gradient-to-r ${barColors[idx % barColors.length]}`}
                          style={{ width: `${Math.max(step.count > 0 ? 6 : 0, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Leads by Solution Interest */}
            <div className="rounded-2xl border border-white/10 bg-zinc-900/90 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-amber-400" />
                  <h2 className="text-base font-semibold text-white">Leads by Solution</h2>
                </div>
                <Link href="/dashboard/leads" className="text-xs text-[#00b2be] hover:underline">
                  All Leads →
                </Link>
              </div>
              {data.leadsByInterest.length === 0 ? (
                <p className="text-xs text-gray-500 py-8 text-center">No inquiries in this period yet.</p>
              ) : (
                <div className="space-y-3">
                  {data.leadsByInterest.slice(0, 6).map((item) => {
                    const max = Math.max(1, data.leadsByInterest[0]?.count || 1);
                    return (
                      <div key={item.name} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-300 truncate">{item.name}</span>
                          <span className="font-semibold text-white">{item.count}</span>
                        </div>
                        <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-amber-400/80"
                            style={{ width: `${Math.round((item.count / max) * 100)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Leads by Preferred City / Area */}
            <div className="rounded-2xl border border-white/10 bg-zinc-900/90 p-6">
              <div className="flex items-center gap-2 mb-4">
                <MapPin className="h-4 w-4 text-emerald-400" />
                <h2 className="text-base font-semibold text-white">Top Requested Areas</h2>
              </div>
              {data.leadsByArea.length === 0 ? (
                <p className="text-xs text-gray-500 py-8 text-center">No area requests in this period.</p>
              ) : (
                <div className="space-y-3">
                  {data.leadsByArea.map((item) => {
                    const max = Math.max(1, data.leadsByArea[0]?.count || 1);
                    return (
                      <div key={item.area} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-300 truncate">{item.area}</span>
                          <span className="font-semibold text-white">{item.count}</span>
                        </div>
                        <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-emerald-400/80"
                            style={{ width: `${Math.round((item.count / max) * 100)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* STAGE 3: Solution Pillars + Mockup Simulator Analytics */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Solution Performance Table */}
            <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-zinc-900/90 p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-semibold text-white">OOH / DOOH Solution Performance</h2>
                  <p className="text-xs text-gray-400">Traffic, mockup engagement, and inquiries per solution pillar</p>
                </div>
                <Link href="/dashboard/solutions" className="text-xs text-[#00b2be] hover:underline">
                  Manage Solutions →
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-gray-400">
                      <th className="pb-2.5 font-medium">Solution Pillar</th>
                      <th className="pb-2.5 font-medium text-right">Products</th>
                      <th className="pb-2.5 font-medium text-right">Views</th>
                      <th className="pb-2.5 font-medium text-right">Mockup Hits</th>
                      <th className="pb-2.5 font-medium text-right">Leads</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {data.solutionPerformance.map((sol) => (
                      <tr key={sol.slug} className="hover:bg-white/[0.02]">
                        <td className="py-2.5 font-semibold text-white">{sol.title}</td>
                        <td className="py-2.5 text-right text-gray-400">{sol.productCount}</td>
                        <td className="py-2.5 text-right text-[#00b2be] font-semibold">{sol.views}</td>
                        <td className="py-2.5 text-right text-purple-400">{sol.mockupHits}</td>
                        <td className="py-2.5 text-right text-amber-400 font-semibold">{sol.leads}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mockup Simulator Insights */}
            <div className="rounded-2xl border border-white/10 bg-zinc-900/90 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Box className="h-4 w-4 text-purple-400" />
                  <h2 className="text-base font-semibold text-white">Mockup Analytics</h2>
                </div>
                <Link href="/dashboard/mockups" className="text-xs text-[#00b2be] hover:underline">
                  Templates →
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-white/5 p-3">
                  <div className="text-lg font-bold text-white">{data.mockupAnalytics.views}</div>
                  <div className="text-[10px] text-gray-400">Views</div>
                </div>
                <div className="rounded-xl bg-white/5 p-3">
                  <div className="text-lg font-bold text-purple-400">{data.mockupAnalytics.interactions}</div>
                  <div className="text-[10px] text-gray-400">Interacts</div>
                </div>
                <div className="rounded-xl bg-white/5 p-3">
                  <div className="text-lg font-bold text-emerald-400">{data.mockupAnalytics.downloads}</div>
                  <div className="text-[10px] text-gray-400">Downloads</div>
                </div>
              </div>

              <div className="space-y-2 border-t border-white/10 pt-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                  Active Templates ({data.mockupAnalytics.activeTemplates})
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="rounded-lg border border-white/5 bg-black/30 px-2.5 py-2">
                    <div className="text-gray-400 text-[10px]">2D Mockup</div>
                    <div className="font-bold text-white">{data.mockupAnalytics.byEngine["2d_perspective"]}</div>
                  </div>
                  <div className="rounded-lg border border-white/5 bg-black/30 px-2.5 py-2">
                    <div className="text-gray-400 text-[10px]">3D LED</div>
                    <div className="font-bold text-white">{data.mockupAnalytics.byEngine["3d_truck"]}</div>
                  </div>
                  <div className="rounded-lg border border-white/5 bg-black/30 px-2.5 py-2">
                    <div className="text-gray-400 text-[10px]">3D Showcase</div>
                    <div className="font-bold text-white">{data.mockupAnalytics.byEngine["3d_showcase"]}</div>
                  </div>
                </div>
              </div>

              {data.mockupAnalytics.presetPopularity.length > 0 && (
                <div className="space-y-1.5 border-t border-white/10 pt-3">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Popular 3D Presets
                  </div>
                  {data.mockupAnalytics.presetPopularity.slice(0, 4).map((p) => (
                    <div key={p.preset} className="flex justify-between text-xs">
                      <span className="text-gray-300">{PRESET_LABELS[p.preset] || p.preset}</span>
                      <span className="font-semibold text-purple-400">{p.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* STAGE 3: Top Products + Content Performance (Blog & Case Studies) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Top Products / Inventory */}
            <div className="rounded-2xl border border-white/10 bg-zinc-900/90 p-6">
              <h2 className="text-base font-semibold text-white mb-1">Top Products & Locations</h2>
              <p className="text-xs text-gray-400 mb-4">Most viewed inventory pages</p>
              <div className="space-y-2.5">
                {data.topProducts.map((p) => (
                  <div
                    key={p.slug}
                    className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.03] px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-white truncate">{p.name}</div>
                      <div className="text-[10px] text-gray-500 truncate">{p.solutionTitle}</div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="font-semibold text-[#00b2be]">{p.views} views</span>
                      {p.hasMockup && (
                        <span className="rounded bg-purple-500/15 px-1.5 py-0.5 text-[10px] text-purple-300">
                          Mockup
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Blog Posts */}
            <div className="rounded-2xl border border-white/10 bg-zinc-900/90 p-6">
              <div className="flex items-center justify-between mb-1">
                <h2 className="text-base font-semibold text-white">Top Insight / Blog Posts</h2>
                <Link href="/dashboard/blog" className="text-xs text-[#00b2be] hover:underline">
                  Blog →
                </Link>
              </div>
              <p className="text-xs text-gray-400 mb-4">Article performance in selected period</p>
              <div className="space-y-2.5">
                {data.topPosts.length === 0 ? (
                  <p className="text-xs text-gray-500 py-6 text-center">No blog posts yet.</p>
                ) : (
                  data.topPosts.map((post) => (
                    <div
                      key={post.slug}
                      className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.03] px-3 py-2 text-xs"
                    >
                      <div className="min-w-0 flex items-center gap-2">
                        <FileText className="h-3.5 w-3.5 text-gray-500 flex-shrink-0" />
                        <span className="text-gray-200 truncate">{post.title}</span>
                      </div>
                      <span className="font-semibold text-white flex-shrink-0">{post.views}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Top Case Studies */}
            <div className="rounded-2xl border border-white/10 bg-zinc-900/90 p-6">
              <div className="flex items-center justify-between mb-1">
                <h2 className="text-base font-semibold text-white">Top Case Studies</h2>
                <Link href="/dashboard/case-studies" className="text-xs text-[#00b2be] hover:underline">
                  Cases →
                </Link>
              </div>
              <p className="text-xs text-gray-400 mb-4">Client portfolio views</p>
              <div className="space-y-2.5">
                {data.topCaseStudies.length === 0 ? (
                  <p className="text-xs text-gray-500 py-6 text-center">No case studies yet.</p>
                ) : (
                  data.topCaseStudies.map((cs) => (
                    <div
                      key={cs.slug}
                      className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.03] px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="text-gray-200 truncate font-medium">{cs.title}</div>
                        <div className="text-[10px] text-gray-500 truncate">{cs.clientName}</div>
                      </div>
                      <span className="font-semibold text-white flex-shrink-0">{cs.views}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* STAGE 3: Recent Leads Table */}
          <div className="rounded-2xl border border-white/10 bg-zinc-900/90 p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-semibold text-white">Recent Client Inquiries</h2>
                <p className="text-xs text-gray-400">Latest incoming B2B leads from Contact Us</p>
              </div>
              <Link
                href="/dashboard/leads"
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-white hover:border-[#00b2be]/50"
              >
                Open Lead Manager →
              </Link>
            </div>
            {data.recentLeads.length === 0 ? (
              <p className="text-xs text-gray-500 py-6 text-center">No leads submitted yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-gray-400">
                      <th className="pb-2.5 font-medium">Client / Company</th>
                      <th className="pb-2.5 font-medium">Interest</th>
                      <th className="pb-2.5 font-medium">Area</th>
                      <th className="pb-2.5 font-medium">Status</th>
                      <th className="pb-2.5 font-medium text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {data.recentLeads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-white/[0.02]">
                        <td className="py-2.5">
                          <div className="font-semibold text-white">{lead.name}</div>
                          <div className="text-[11px] text-gray-500">{lead.company || lead.email}</div>
                        </td>
                        <td className="py-2.5 text-gray-300 max-w-[240px] truncate">{lead.interests || "-"}</td>
                        <td className="py-2.5 text-gray-300">{lead.preferredArea}</td>
                        <td className="py-2.5">
                          <span
                            className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                              lead.status === "new"
                                ? "bg-amber-500/15 text-amber-400"
                                : "bg-emerald-500/15 text-emerald-400"
                            }`}
                          >
                            {lead.status}
                          </span>
                        </td>
                        <td className="py-2.5 text-right text-gray-400">
                          {new Date(lead.createdAt).toLocaleDateString("id-ID", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* STAGE 4: Enterprise Strip (Realtime + Devices + UTM/QR + CMS Health) */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {/* 1. Real-Time Visitors */}
            <div className="rounded-2xl border border-white/10 bg-zinc-900/90 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-emerald-400" />
                  <h3 className="text-sm font-semibold text-white">Real-Time (5m)</h3>
                </div>
                <span className="text-xl font-bold text-emerald-400">
                  {data.realtime.activeVisitors}
                </span>
              </div>
              <div className="space-y-2">
                {data.realtime.activePages.length === 0 ? (
                  <p className="text-xs text-gray-500">No active public visitors in the last 5 minutes.</p>
                ) : (
                  data.realtime.activePages.map((p) => (
                    <div key={p.path} className="flex items-center justify-between text-xs">
                      <span className="text-gray-300 truncate max-w-[180px]">{p.path}</span>
                      <span className="font-semibold text-emerald-400">{p.hits}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* 2. Device & Browser Breakdown */}
            <div className="rounded-2xl border border-white/10 bg-zinc-900/90 p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Monitor className="h-4 w-4 text-[#00b2be]" />
                <h3 className="text-sm font-semibold text-white">Devices & Browsers</h3>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                {deviceDonutItems.map((d) => {
                  const Icon = d.label === "mobile" ? Smartphone : d.label === "tablet" ? Tablet : Monitor;
                  return (
                    <div key={d.label} className="rounded-xl bg-white/5 p-2.5">
                      <Icon className="h-3.5 w-3.5 mx-auto mb-1" style={{ color: d.color }} />
                      <div className="font-bold text-white">{d.pct}%</div>
                      <div className="text-[10px] text-gray-400 capitalize">{d.label}</div>
                    </div>
                  );
                })}
              </div>
              {data.devices.browsers.length > 0 && (
                <div className="space-y-1.5 border-t border-white/10 pt-3">
                  {data.devices.browsers.map((b) => (
                    <div key={b.browser} className="flex justify-between text-xs">
                      <span className="text-gray-400">{b.browser}</span>
                      <span className="font-medium text-white">{b.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 3. UTM & QR Truck Campaigns */}
            <div className="rounded-2xl border border-white/10 bg-zinc-900/90 p-5 space-y-3">
              <div className="flex items-center gap-2">
                <QrCode className="h-4 w-4 text-amber-400" />
                <h3 className="text-sm font-semibold text-white">UTM & QR Campaigns</h3>
              </div>
              {data.utmCampaigns.length === 0 ? (
                <div className="rounded-xl bg-white/[0.03] p-3 text-xs text-gray-400 leading-relaxed">
                  <Globe className="h-4 w-4 text-gray-500 mb-1.5" />
                  Gunakan parameter <code className="text-[#00b2be]">?utm_source=truck_qr&amp;utm_campaign=...</code> pada QR truk atau iklan untuk melacak konversi otomatis di sini.
                </div>
              ) : (
                <div className="space-y-2">
                  {data.utmCampaigns.slice(0, 5).map((u) => (
                    <div key={`${u.source}-${u.campaign}`} className="rounded-lg bg-white/[0.03] px-2.5 py-2 text-xs">
                      <div className="flex justify-between font-medium text-white">
                        <span className="truncate">{u.campaign}</span>
                        <span className="text-amber-400">{u.visitors}</span>
                      </div>
                      <div className="text-[10px] text-gray-500">
                        {u.source} / {u.medium} • {u.hits} events
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 4. CMS Content Health Audit */}
            <div className="rounded-2xl border border-white/10 bg-zinc-900/90 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#00b2be]" />
                  <h3 className="text-sm font-semibold text-white">CMS Health</h3>
                </div>
                <span
                  className={`text-lg font-bold ${
                    data.cmsHealth.score >= 80
                      ? "text-emerald-400"
                      : data.cmsHealth.score >= 50
                      ? "text-amber-400"
                      : "text-rose-400"
                  }`}
                >
                  {data.cmsHealth.score}%
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-white/5 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#00b2be] to-emerald-400"
                  style={{ width: `${data.cmsHealth.score}%` }}
                />
              </div>
              <div className="space-y-1.5 text-xs pt-1">
                <div className="flex justify-between">
                  <span className="text-gray-400">Products missing mockup</span>
                  <span className={data.cmsHealth.productsMissingMockup > 0 ? "text-amber-400 font-semibold" : "text-emerald-400"}>
                    {data.cmsHealth.productsMissingMockup} / {data.cmsHealth.totalProducts}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Products missing image</span>
                  <span className={data.cmsHealth.productsMissingImage > 0 ? "text-rose-400 font-semibold" : "text-emerald-400"}>
                    {data.cmsHealth.productsMissingImage}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Published posts missing SEO</span>
                  <span className={data.cmsHealth.postsMissingMeta > 0 ? "text-amber-400 font-semibold" : "text-emerald-400"}>
                    {data.cmsHealth.postsMissingMeta}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Draft blog posts</span>
                  <span className="text-gray-300">{data.cmsHealth.draftPosts}</span>
                </div>
                {data.cmsHealth.score === 100 && (
                  <div className="flex items-center gap-1.5 text-emerald-400 pt-1">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    All CMS assets complete!
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
