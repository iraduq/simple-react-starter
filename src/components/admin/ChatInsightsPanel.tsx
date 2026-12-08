import { useEffect, useState } from "react";
import { get, errMsg, dateTimeFmt } from "../../lib/admin";
import { Card, inputCls } from "./ui";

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

function Stat({ label, value, testId }: { label: string; value: string; testId?: string }) {
  return (
    <div data-testid={testId}>
      <p className="text-xs text-[#8595aa]">{label}</p>
      <p className="text-2xl font-semibold text-[#0f2950] tabular-nums">{value}</p>
    </div>
  );
}

function Counts({ title, values }: { title: string; values: Record<string, number> }) {
  const rows = Object.entries(values).sort((a, b) => b[1] - a[1]);
  return (
    <div>
      <p className="mb-1 text-xs font-semibold text-[#0f2950]">{title}</p>
      {rows.length === 0 && <p className="text-xs text-[#8595aa]">Fără date.</p>}
      {rows.map(([name, count]) => (
        <p key={name} className="flex justify-between gap-4 text-xs text-[#516079]">
          <span>{name}</span>
          <span className="tabular-nums">{count}</span>
        </p>
      ))}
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

  // Raportul folosește AI, deci îl generăm doar la cerere.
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

  return (
    <div className="space-y-4">
      {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}

      <Card className="p-5">
        <h3 className="mb-3 text-sm font-semibold text-[#0f2950]">Securitate AI</h3>
        {security && (
          <div className="grid gap-5 md:grid-cols-3">
            <Stat label="Incidente blocate" value={String(security.total_incidents)} testId="incidents" />
            <Counts title="Pe tipuri" values={security.by_type} />
            <div>
              <p className="mb-1 text-xs font-semibold text-[#0f2950]">Ultimele incidente</p>
              {security.recent_incidents.length === 0 && <p className="text-xs text-[#8595aa]">Niciunul.</p>}
              {[...security.recent_incidents].reverse().map((incident, i) => (
                <p key={i} className="text-xs text-[#516079]">
                  {dateTimeFmt(new Date(incident.timestamp * 1000).toISOString())} · {incident.type} · risc {incident.risk_score}
                </p>
              ))}
            </div>
          </div>
        )}
        <p className="mt-3 text-[11px] text-[#8595aa]">Cifrele de aici și de la trafic se resetează la repornirea serverului.</p>
      </Card>

      <Card className="p-5">
        <h3 className="mb-3 text-sm font-semibold text-[#0f2950]">Trafic chat</h3>
        {traffic && (
          <div className="grid gap-5 md:grid-cols-4">
            <Stat label="Sesiuni active" value={String(traffic.sessions_active)} />
            <Stat label="Timp de răspuns (median)" value={traffic.latency_ms.p50 === null ? "—" : `${traffic.latency_ms.p50} ms`} testId="latency" />
            <Stat label="Timp de răspuns (p95)" value={traffic.latency_ms.p95 === null ? "—" : `${traffic.latency_ms.p95} ms`} />
            <Counts title="Contoare" values={traffic.counters} />
          </div>
        )}
      </Card>

      <Card className="p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-[#0f2950]">Raport lunar</h3>
          <div className="flex items-center gap-2">
            <input type="month" aria-label="Luna" value={month} min="2024-01" onChange={(e) => {
              if (!e.target.value) return;
              setMonth(e.target.value);
              setComparison(null);
              setReport(null);
            }} className={inputCls} />
            <button type="button" onClick={() => void generate()} disabled={generating} className="rounded-xl bg-[#0f2950] px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50">
              {generating ? "Se generează…" : "Generează raportul"}
            </button>
          </div>
        </div>

        {comparison && (
          <div className="grid gap-5 md:grid-cols-3">
            <Stat
              label={`Mesaje (${comparison.previous_messages} → ${comparison.current_messages})`}
              value={`${comparison.growth_rate_pct > 0 ? "+" : ""}${comparison.growth_rate_pct}%`}
              testId="growth"
            />
            <Stat label={`Timp mediu de răspuns (înainte ${comparison.previous_avg_latency_ms} ms)`} value={`${comparison.current_avg_latency_ms} ms`} />
            <Stat label={`Voturi pozitive (înainte ${comparison.previous_positive_feedback_pct}%)`} value={`${comparison.current_positive_feedback_pct}%`} />
          </div>
        )}

        {report && (
          <div className="mt-5 space-y-4">
            <p className="whitespace-pre-line text-sm text-[#0f2950]">{report.executive_ai_summary}</p>
            <div className="grid gap-5 md:grid-cols-4">
              <Stat label="Conversații" value={String(report.total_conversations)} />
              <Counts title="Intenții" values={report.intent_distribution} />
              <Counts title="Limbi" values={report.language_distribution} />
              <Counts title="Voturi" values={report.feedback_stats} />
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
