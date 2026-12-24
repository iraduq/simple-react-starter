import { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  Globe,
  Info,
  Loader2,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { get, errMsg, dateTimeFmt } from "../../lib/admin";
import { Card } from "./ui";

type SecurityMetrics = {
  total_incidents: number;
  by_type: Record<string, number>;
  recent_incidents: { timestamp: number; type: string; session_id?: string; risk_score: number }[];
};
type TrafficMetrics = {
  counters: Record<string, number>;
  latency_ms: { p50: number | null; p95: number | null; n: number };
  sessions_active: number;
};
type Comparison = {
  current_period: string;
  previous_period: string;
  current_messages: number;
  previous_messages: number;
  growth_rate_pct: number;
  current_avg_latency_ms: number;
  previous_avg_latency_ms: number;
  current_positive_feedback_pct: number;
  previous_positive_feedback_pct: number;
};
type MonthlyReport = {
  total_conversations: number;
  total_messages: number;
  intent_distribution: Record<string, number>;
  language_distribution: Record<string, number>;
  feedback_stats: Record<string, number>;
  executive_ai_summary: string;
};

const thisMonth = () => new Date().toISOString().slice(0, 7);
const monthQuery = (value: string) => {
  const [year, month] = value.split("-").map(Number);
  return `year=${year}&month=${month}`;
};

function formatLatencyDisplay(ms: number | null): string {
  if (ms === null || Number.isNaN(ms)) return "—";
  return `${Math.round(ms * 10) / 10} ms`;
}

function formatKeyLabel(key: string): string {
  return key.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}

function BarBreakdown({
  title,
  values,
  barCls,
  emptyText,
}: {
  title: string;
  values: Record<string, number>;
  barCls: string;
  emptyText: string;
}) {
  const rows = Object.entries(values).sort((a, b) => b[1] - a[1]);
  const maxVal = rows.length > 0 ? Math.max(1, rows[0][1]) : 1;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
          {title}
        </span>
        {rows.length > 0 && (
          <span className="text-[11px] font-semibold text-slate-400 tabular-nums">
            {rows.length} {rows.length === 1 ? "element" : "elemente"}
          </span>
        )}
      </div>

      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#dce6f2] bg-[#f8fbff] px-3.5 py-3 text-[12px] text-slate-400">
          {emptyText}
        </div>
      ) : (
        <div className="space-y-2">
          {rows.map(([name, count]) => {
            const pct = Math.max(6, Math.round((count / maxVal) * 100));
            return (
              <div key={name} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="font-semibold text-[#133466] truncate">
                    {formatKeyLabel(name)}
                  </span>
                  <span className="font-bold text-slate-600 tabular-nums shrink-0">{count}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#eef3f9] overflow-hidden">
                  <div className={`h-full rounded-full ${barCls}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function ChatInsightsPanel() {
  const [month, setMonth] = useState(thisMonth);
  const [security, setSecurity] = useState<SecurityMetrics | null>(null);
  const [traffic, setTraffic] = useState<TrafficMetrics | null>(null);
  const [comparison, setComparison] = useState<Comparison | null>(null);
  const [report, setReport] = useState<MonthlyReport | null>(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fail = (e: unknown) => setError(errMsg(e));
    get<SecurityMetrics>("/api/chat/admin/security-metrics").then(setSecurity).catch(fail);
    get<TrafficMetrics>("/api/chat/admin/metrics").then(setTraffic).catch(fail);
  }, []);

  useEffect(() => {
    get<Comparison>(`/api/chat/admin/analytics/compare?${monthQuery(month)}`)
      .then(setComparison)
      .catch((e) => setError(errMsg(e)));
  }, [month]);

  const generate = async () => {
    setGenerating(true);
    setError("");
    try {
      setReport(await get<MonthlyReport>(`/api/chat/admin/reports/monthly?${monthQuery(month)}`));
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setGenerating(false);
    }
  };

  const hasIncidents = (security?.total_incidents ?? 0) > 0;
  const growthPositive = (comparison?.growth_rate_pct ?? 0) >= 0;
  const latencyImproved =
    comparison !== null &&
    comparison.previous_avg_latency_ms > 0 &&
    comparison.current_avg_latency_ms <= comparison.previous_avg_latency_ms;

  return (
    <div className="space-y-5">
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] font-medium text-rose-700"
        >
          <AlertTriangle size={16} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 1. Top 4 Live KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch auto-rows-fr">
        {/* Incidente blocate */}
        <div
          data-testid={security ? "incidents" : undefined}
          className="h-full rounded-2xl border border-[#dce6f2] bg-white p-5 shadow-[0_8px_24px_-18px_rgba(15,41,80,0.2)] flex flex-col justify-between"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-slate-400 block">
                Incidente blocate
              </span>
              <span
                className={`mt-2 block text-[28px] font-extrabold leading-none tabular-nums ${
                  hasIncidents ? "text-rose-600" : "text-emerald-600"
                }`}
              >
                {security ? String(security.total_incidents) : "—"}
              </span>
            </div>
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                hasIncidents
                  ? "border-rose-200 bg-rose-50 text-rose-600"
                  : "border-emerald-200 bg-emerald-50 text-emerald-600"
              }`}
            >
              {hasIncidents ? <ShieldAlert size={19} /> : <ShieldCheck size={19} />}
            </span>
          </div>
          <div className="mt-3 pt-2.5 border-t border-[#eef3f9] flex items-center justify-between text-[11.5px]">
            <span className={hasIncidents ? "font-semibold text-rose-600" : "font-semibold text-emerald-700"}>
              {hasIncidents ? "Amenințări filtrate" : "Protecție activă"}
            </span>
            <span className="text-slate-400">Anti-injection</span>
          </div>
        </div>

        {/* Sesiuni active */}
        <div className="h-full rounded-2xl border border-[#dce6f2] bg-white p-5 shadow-[0_8px_24px_-18px_rgba(15,41,80,0.2)] flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-slate-400 block">
                Sesiuni active chat
              </span>
              <span className="mt-2 block text-[28px] font-extrabold leading-none text-[#133466] tabular-nums">
                {traffic ? String(traffic.sessions_active) : "—"}
              </span>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 text-[#0284c7]">
              <MessageSquare size={18} />
            </span>
          </div>
          <div className="mt-3 pt-2.5 border-t border-[#eef3f9] flex items-center justify-between text-[11.5px]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#0369a1]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Monitorizare live
            </span>
            <span className="text-slate-400 tabular-nums">
              {traffic ? `${traffic.latency_ms.n} cereri` : ""}
            </span>
          </div>
        </div>

        {/* Latență mediană P50 */}
        <div
          data-testid={traffic ? "latency" : undefined}
          className="h-full rounded-2xl border border-[#dce6f2] bg-white p-5 shadow-[0_8px_24px_-18px_rgba(15,41,80,0.2)] flex flex-col justify-between"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-slate-400 block">
                Timp răspuns (P50)
              </span>
              <span className="mt-2 block text-[28px] font-extrabold leading-none text-[#0284c7] tabular-nums">
                {traffic ? formatLatencyDisplay(traffic.latency_ms.p50) : "—"}
              </span>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-600">
              <Clock size={18} />
            </span>
          </div>
          <div className="mt-3 pt-2.5 border-t border-[#eef3f9] flex items-center justify-between text-[11.5px]">
            <span className="text-slate-500 font-medium">Latență P95</span>
            <span className="font-bold text-[#133466] tabular-nums">
              {traffic ? formatLatencyDisplay(traffic.latency_ms.p95) : "—"}
            </span>
          </div>
        </div>

        {/* Evoluție lunară mesaje */}
        <div
          data-testid={comparison ? "growth" : undefined}
          className="h-full rounded-2xl border border-[#dce6f2] bg-white p-5 shadow-[0_8px_24px_-18px_rgba(15,41,80,0.2)] flex flex-col justify-between"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-slate-400 block">
                Evoluție mesaje
              </span>
              <span
                className={`mt-2 block text-[28px] font-extrabold leading-none tabular-nums ${
                  comparison
                    ? growthPositive
                      ? "text-emerald-600"
                      : "text-rose-600"
                    : "text-slate-400"
                }`}
              >
                {comparison
                  ? `${comparison.growth_rate_pct > 0 ? "+" : ""}${comparison.growth_rate_pct}%`
                  : "—"}
              </span>
            </div>
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                growthPositive
                  ? "border-emerald-200 bg-emerald-50 text-emerald-600"
                  : "border-rose-200 bg-rose-50 text-rose-600"
              }`}
            >
              {growthPositive ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
            </span>
          </div>
          <div className="mt-3 pt-2.5 border-t border-[#eef3f9] flex items-center justify-between text-[11.5px]">
            <span className="text-slate-500">Luna anterioară → acum</span>
            <span className="font-bold text-[#133466] tabular-nums">
              {comparison ? `${comparison.previous_messages} → ${comparison.current_messages}` : "—"}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Security & Live Traffic Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Securitate AI */}
        <Card className="lg:col-span-6 p-5 sm:p-6 border-[#dce6f2] flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-[#eef3f9]">
              <div className="flex items-center gap-2.5">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                    hasIncidents
                      ? "border-rose-200 bg-rose-50 text-rose-600"
                      : "border-emerald-200 bg-emerald-50 text-emerald-600"
                  }`}
                >
                  <ShieldCheck size={17} />
                </span>
                <div>
                  <h3 className="m-0 text-[15.5px] font-bold text-[#133466] leading-tight">
                    Securitate AI
                  </h3>
                  <p className="m-0 text-[11.5px] text-slate-400">
                    Garduri prompt injection, protecție PII și filtrare abuz
                  </p>
                </div>
              </div>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                  hasIncidents
                    ? "border-rose-200 bg-rose-50 text-rose-700"
                    : "border-emerald-200 bg-emerald-50 text-emerald-700"
                }`}
              >
                {hasIncidents ? `${security?.total_incidents} blocate` : "0 incidente"}
              </span>
            </div>

            {security && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <BarBreakdown
                  title="Incidente pe tipuri"
                  values={security.by_type}
                  barCls="bg-gradient-to-r from-rose-400 to-amber-500"
                  emptyText="Nicio tentativă detectată în această sesiune."
                />

                <div className="space-y-2.5">
                  <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                    Ultimele incidente
                  </span>
                  {security.recent_incidents.length === 0 ? (
                    <div className="rounded-xl border border-emerald-200/75 bg-emerald-50/60 px-3.5 py-3 flex items-start gap-2.5">
                      <CheckCircle2 size={15} className="text-emerald-600 shrink-0 mt-0.5" />
                      <p className="m-0 text-[12px] text-emerald-900 leading-snug">
                        Sistemul rulează curat. Nu au existat cereri suspecte sau blocări recente.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-44 overflow-y-auto">
                      {[...security.recent_incidents].reverse().map((incident, i) => (
                        <div
                          key={i}
                          className="rounded-xl border border-rose-200/80 bg-rose-50/50 px-3 py-2 flex items-center justify-between gap-2 text-[12px]"
                        >
                          <div className="min-w-0">
                            <span className="font-bold text-rose-800 block truncate">
                              {formatKeyLabel(incident.type)}
                            </span>
                            <span className="text-[11px] text-slate-500 tabular-nums">
                              {dateTimeFmt(new Date(incident.timestamp * 1000).toISOString())}
                            </span>
                          </div>
                          <span className="rounded-lg bg-white border border-rose-200 px-2 py-0.5 text-[11px] font-bold text-rose-700 shrink-0 tabular-nums">
                            Risc {incident.risk_score}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-[#eef3f9] flex items-center gap-1.5 text-[11.5px] text-slate-400">
            <Info size={13} className="text-[#0284c7] shrink-0" />
            <span>Metricile live de securitate și trafic se resetează la repornirea serverului.</span>
          </div>
        </Card>

        {/* Trafic chat */}
        <Card className="lg:col-span-6 p-5 sm:p-6 border-[#dce6f2] flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-[#eef3f9]">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 text-[#0284c7]">
                  <Activity size={17} />
                </span>
                <div>
                  <h3 className="m-0 text-[15.5px] font-bold text-[#133466] leading-tight">
                    Trafic și latență chat
                  </h3>
                  <p className="m-0 text-[11.5px] text-slate-400">
                    Viteza de răspuns a asistentului și contoare operaționale
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-sky-200/80 bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold text-[#0369a1] tabular-nums">
                {traffic ? `${traffic.sessions_active} active` : "—"}
              </span>
            </div>

            {traffic && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-[#e3ecf7] bg-[#f8fbff] p-3.5">
                    <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 block">
                      Mediană (P50)
                    </span>
                    <span className="mt-1 block text-[20px] font-bold text-[#133466] tabular-nums">
                      {formatLatencyDisplay(traffic.latency_ms.p50)}
                    </span>
                    <span className="text-[11px] text-slate-400">50% dintre răspunsuri</span>
                  </div>
                  <div className="rounded-xl border border-[#e3ecf7] bg-[#f8fbff] p-3.5">
                    <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 block">
                      Percentila 95 (P95)
                    </span>
                    <span className="mt-1 block text-[20px] font-bold text-[#0284c7] tabular-nums">
                      {formatLatencyDisplay(traffic.latency_ms.p95)}
                    </span>
                    <span className="text-[11px] text-slate-400">Răspunsuri în vârf de sarcină</span>
                  </div>
                </div>

                <BarBreakdown
                  title="Contoare trafic"
                  values={traffic.counters}
                  barCls="bg-gradient-to-r from-[#0f2950] to-[#0284c7]"
                  emptyText="Nu s-au înregistrat contoare de trafic în sesiunea curentă."
                />
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-[#eef3f9] flex items-center justify-between text-[11.5px] text-slate-400">
            <span>Eșantion latență curent</span>
            <span className="font-semibold text-[#133466] tabular-nums">
              {traffic ? `${traffic.latency_ms.n} măsurători` : "—"}
            </span>
          </div>
        </Card>
      </div>

      {/* 3. Monthly Report & Comparison Studio */}
      <Card className="overflow-hidden border-[#dce6f2]">
        <div className="px-5 sm:px-6 py-4 border-b border-[#eef3f9] bg-gradient-to-r from-[#f8fbff] via-white to-[#f4f9ff] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 text-[#0284c7]">
              <BarChart3 size={18} />
            </span>
            <div>
              <h3 className="m-0 text-[16px] font-bold text-[#133466] leading-tight">
                Raport lunar și performanță AI
              </h3>
              <p className="m-0 mt-0.5 text-[12px] text-slate-500">
                Comparație automată față de luna precedentă și rezumat executiv generat de AI
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative inline-flex items-center">
              <Calendar size={14} className="pointer-events-none absolute left-3 text-[#0284c7]" />
              <input
                type="month"
                aria-label="Luna"
                value={month}
                min="2024-01"
                onChange={(e) => {
                  if (!e.target.value) return;
                  setMonth(e.target.value);
                  setComparison(null);
                  setReport(null);
                }}
                className="h-9 rounded-xl border border-[#dce6f2] bg-white pl-9 pr-3 text-[12.5px] font-semibold text-[#133466] outline-none transition focus:border-[#0284c7] focus:ring-3 focus:ring-[#0284c7]/10"
              />
            </div>

            <button
              type="button"
              onClick={() => void generate()}
              disabled={generating}
              className="inline-flex items-center gap-1.5 h-9 rounded-xl border-none bg-gradient-to-r from-[#0f2950] via-[#15407d] to-[#0284c7] px-4 text-[12.5px] font-semibold text-white shadow-[0_8px_18px_-10px_rgba(2,132,199,0.7)] hover:brightness-110 transition cursor-pointer disabled:opacity-50"
            >
              {generating ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Sparkles size={14} className="text-sky-200" />
              )}
              <span>{generating ? "Se generează…" : "Generează raportul"}</span>
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {comparison && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Mesaje comparate */}
              <div className="rounded-2xl border border-[#e3ecf7] bg-[#f8fbff]/80 p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Volum mesaje
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                      growthPositive
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-rose-50 text-rose-700 border border-rose-200"
                    }`}
                  >
                    {growthPositive ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                    {comparison.growth_rate_pct > 0 ? "+" : ""}
                    {comparison.growth_rate_pct}%
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-[24px] font-extrabold text-[#133466] tabular-nums">
                    {comparison.current_messages}
                  </span>
                  <span className="text-[12px] text-slate-400 tabular-nums">
                    față de {comparison.previous_messages} anterior
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#e6eef8] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#0284c7] to-emerald-500"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(
                          12,
                          Math.round(
                            (comparison.current_messages /
                              Math.max(1, comparison.current_messages, comparison.previous_messages)) *
                              100,
                          ),
                        ),
                      )}%`,
                    }}
                  />
                </div>
              </div>

              {/* Timp mediu de răspuns */}
              <div className="rounded-2xl border border-[#e3ecf7] bg-[#f8fbff]/80 p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Timp mediu de răspuns
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      latencyImproved
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-amber-50 text-amber-800 border border-amber-200"
                    }`}
                  >
                    <Clock size={11} />
                    {latencyImproved ? "Mai rapid" : "Mai lent"}
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-[24px] font-extrabold text-[#133466] tabular-nums">
                    {comparison.current_avg_latency_ms} ms
                  </span>
                  <span className="text-[12px] text-slate-400 tabular-nums">
                    înainte {comparison.previous_avg_latency_ms} ms
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#e6eef8] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      latencyImproved
                        ? "bg-gradient-to-r from-emerald-400 to-teal-500"
                        : "bg-gradient-to-r from-amber-400 to-orange-400"
                    }`}
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(
                          15,
                          Math.round(
                            (comparison.current_avg_latency_ms /
                              Math.max(
                                1,
                                comparison.current_avg_latency_ms,
                                comparison.previous_avg_latency_ms,
                              )) *
                              100,
                          ),
                        ),
                      )}%`,
                    }}
                  />
                </div>
              </div>

              {/* Voturi pozitive */}
              <div className="rounded-2xl border border-[#e3ecf7] bg-[#f8fbff]/80 p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Satisfacție (voturi pozitive)
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                    <ThumbsUp size={11} />
                    Pozitive
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-[24px] font-extrabold text-emerald-600 tabular-nums">
                    {comparison.current_positive_feedback_pct}%
                  </span>
                  <span className="text-[12px] text-slate-400 tabular-nums">
                    înainte {comparison.previous_positive_feedback_pct}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#e6eef8] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-500"
                    style={{
                      width: `${Math.min(100, Math.max(4, Math.round(comparison.current_positive_feedback_pct)))}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {report && (
            <div className="space-y-5 pt-2 border-t border-[#eef3f9]">
              <div className="rounded-2xl border border-sky-200/80 bg-gradient-to-br from-[#f4f9ff] to-[#eef6ff] p-5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#0369a1]">
                    <Sparkles size={14} />
                    Rezumat executiv AI
                  </span>
                  <div className="flex items-center gap-2 text-[11.5px] font-bold">
                    <span className="rounded-full bg-white border border-sky-200 px-2.5 py-0.5 text-[#133466] tabular-nums">
                      {report.total_conversations} conversații
                    </span>
                    <span className="rounded-full bg-white border border-sky-200 px-2.5 py-0.5 text-[#0284c7] tabular-nums">
                      {report.total_messages} mesaje
                    </span>
                  </div>
                </div>
                <p className="m-0 whitespace-pre-line text-[13.5px] leading-relaxed text-[#1e3554]">
                  {report.executive_ai_summary}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="rounded-2xl border border-[#e3ecf7] bg-white p-4">
                  <BarBreakdown
                    title="Intenții frecvente"
                    values={report.intent_distribution}
                    barCls="bg-gradient-to-r from-[#0f2950] to-[#0284c7]"
                    emptyText="Fără intenții înregistrate."
                  />
                </div>
                <div className="rounded-2xl border border-[#e3ecf7] bg-white p-4">
                  <div className="flex items-center gap-1.5 mb-2">
                    <Globe size={13} className="text-[#0284c7]" />
                    <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                      Distribuție limbi
                    </span>
                  </div>
                  <BarBreakdown
                    title=""
                    values={report.language_distribution}
                    barCls="bg-gradient-to-r from-sky-400 to-cyan-500"
                    emptyText="Fără limbi detectate."
                  />
                </div>
                <div className="rounded-2xl border border-[#e3ecf7] bg-white p-4">
                  <BarBreakdown
                    title="Voturi oaspeți"
                    values={report.feedback_stats}
                    barCls="bg-gradient-to-r from-emerald-400 to-teal-500"
                    emptyText="Fără voturi în această lună."
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
