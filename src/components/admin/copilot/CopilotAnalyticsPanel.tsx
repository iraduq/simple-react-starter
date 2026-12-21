import { useEffect, useState } from "react";
import {
  BedDouble,
  DollarSign,
  Loader2,
  Sparkles,
  Star,
  TrendingDown,
  TrendingUp,
  Wrench,
} from "lucide-react";
import { apiFetch } from "../../../lib/api";

interface MetricDelta {
  a: number;
  b: number;
  diff: number;
  change_percent: number | null;
}

interface CompareMetricResponse {
  metric: string;
  a: Record<string, unknown>;
  b: Record<string, unknown>;
  deltas: Record<string, MetricDelta>;
}

interface CopilotAnalyticsPanelProps {
  onAskAi: (prompt: string) => void;
}

const PERIOD_OPTIONS = [
  { key: "azi", compare: "ieri", label: "Azi", compareLabel: "vs. Ieri" },
  { key: "saptamana_aceasta", compare: "saptamana_trecuta", label: "Săptămâna aceasta", compareLabel: "vs. Săpt. trecută" },
  { key: "luna_aceasta", compare: "luna_trecuta", label: "Luna aceasta", compareLabel: "vs. Luna trecută" },
  { key: "ultimele_30_zile", compare: "luna_trecuta", label: "30 zile", compareLabel: "vs. Luna trecută" },
] as const;

function num(v: unknown): number {
  return typeof v === "number" && Number.isFinite(v) ? v : 0;
}

function DeltaPill({ delta }: { delta?: MetricDelta }) {
  if (!delta || delta.change_percent === null) {
    return <span className="text-[10.5px] font-semibold text-slate-400">fără referință</span>;
  }
  const positive = delta.change_percent >= 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10.5px] font-extrabold tabular-nums ${
        positive ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
      }`}
    >
      {positive ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
      {positive ? "+" : ""}
      {delta.change_percent}%
    </span>
  );
}

export default function CopilotAnalyticsPanel({ onAskAi }: CopilotAnalyticsPanelProps) {
  const [periodIdx, setPeriodIdx] = useState(2); // Luna aceasta
  const [loading, setLoading] = useState(true);
  const [restricted, setRestricted] = useState(false);
  const [rev, setRev] = useState<CompareMetricResponse | null>(null);
  const [occ, setOcc] = useState<CompareMetricResponse | null>(null);
  const [tickets, setTickets] = useState<Record<string, unknown> | null>(null);
  const [reviews, setReviews] = useState<Record<string, unknown> | null>(null);

  const selected = PERIOD_OPTIONS[periodIdx];

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch<CompareMetricResponse>(
        `/analytics/metrics/revenue?period=${selected.key}&compare_to=${selected.compare}`,
      ),
      apiFetch<CompareMetricResponse>(
        `/analytics/metrics/occupancy?period=${selected.key}&compare_to=${selected.compare}`,
      ),
      apiFetch<Record<string, unknown>>(`/analytics/metrics/tickets?period=${selected.key}`),
      apiFetch<Record<string, unknown>>(`/analytics/metrics/reviews?period=${selected.key}`),
    ])
      .then(([r, o, t, rv]) => {
        if (!active) return;
        setRev(r);
        setOcc(o);
        setTickets(t);
        setReviews(rv);
        setRestricted(false);
      })
      .catch(() => {
        if (active) setRestricted(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selected.key, selected.compare]);

  const changePeriod = (idx: number) => {
    setLoading(true);
    setPeriodIdx(idx);
  };

  if (restricted) {
    return (
      <div className="rounded-2xl border border-[#e1e8f0] bg-white p-6 text-center space-y-2">
        <p className="m-0 text-[14px] font-extrabold text-[#0f2950]">
          Indicatorii financiari detaliați sunt disponibili pentru Administrator
        </p>
        <p className="m-0 text-[12.5px] text-slate-500">
          Poți folosi tab-ul „Copilot AI” pentru întrebările și uneltele autorizate rolului tău.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5 rounded-xl bg-slate-100/90 p-1 border border-slate-200/80">
          {PERIOD_OPTIONS.map((p, idx) => (
            <button
              key={p.key}
              type="button"
              onClick={() => changePeriod(idx)}
              className={`rounded-lg px-3 py-1.5 text-[11.5px] font-bold border-none transition cursor-pointer ${
                periodIdx === idx
                  ? "bg-white text-[#0f2950] shadow-xs"
                  : "bg-transparent text-slate-500 hover:text-[#0f2950]"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <span className="text-[11px] font-semibold text-slate-400">
          Comparație automată: <strong className="text-[#0f2950]">{selected.compareLabel}</strong>
        </span>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-12 text-[13px] font-semibold text-slate-500">
          <Loader2 size={16} className="animate-spin text-[#0284c7]" />
          <span>Se calculează indicatorii live din baza de date…</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Revenue Card */}
          <div className="rounded-2xl border border-[#dce6f2] bg-white p-4 space-y-3 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                <DollarSign size={13} className="text-emerald-600" /> Încasări totale
              </span>
              <DeltaPill delta={rev?.deltas.total_ron} />
            </div>
            <div>
              <span className="block text-[26px] font-black text-[#0f2950] tabular-nums leading-none">
                {Math.round(num(rev?.a.total_ron)).toLocaleString("ro-RO")}{" "}
                <span className="text-[14px] font-bold text-slate-400">RON</span>
              </span>
              <span className="mt-1.5 block text-[11.5px] text-slate-500">
                Cazare: <strong>{Math.round(num(rev?.a.rooms_ron))} RON</strong> · Restaurant:{" "}
                <strong>{Math.round(num(rev?.a.restaurant_ron))} RON</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                onAskAi(`Analizează veniturile pe ${selected.label.toLowerCase()} și compară-le cu perioada anterioară.`)
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50/70 px-3 py-1.5 text-[11.5px] font-bold text-[#0369a1] hover:bg-sky-100 transition cursor-pointer"
            >
              <Sparkles size={12} /> Explică cu Copilot AI
            </button>
          </div>

          {/* Occupancy Card */}
          <div className="rounded-2xl border border-[#dce6f2] bg-white p-4 space-y-3 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                <BedDouble size={13} className="text-[#0284c7]" /> Grad ocupare
              </span>
              <DeltaPill delta={occ?.deltas.occupancy_pct} />
            </div>
            <div>
              <span className="block text-[26px] font-black text-[#0f2950] tabular-nums leading-none">
                {num(occ?.a.occupancy_pct).toFixed(1)}%
              </span>
              <span className="mt-1.5 block text-[11.5px] text-slate-500">
                Nopți ocupate: <strong>{num(occ?.a.occupied_nights)}</strong> /{" "}
                <strong>{num(occ?.a.available_nights)}</strong> disponibile
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                onAskAi(`Care este gradul de ocupare pe ${selected.label.toLowerCase()} și ce camere au adus cel mai mult?`)
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50/70 px-3 py-1.5 text-[11.5px] font-bold text-[#0369a1] hover:bg-sky-100 transition cursor-pointer"
            >
              <Sparkles size={12} /> Analizează ocuparea
            </button>
          </div>

          {/* Maintenance Card */}
          <div className="rounded-2xl border border-[#dce6f2] bg-white p-4 space-y-2.5 shadow-2xs">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
              <Wrench size={13} className="text-amber-600" /> Mentenanță &amp; Tichete
            </span>
            <div className="flex items-baseline gap-4">
              <div>
                <span className="text-[24px] font-black text-[#0f2950] tabular-nums">
                  {num(tickets?.total)}
                </span>
                <span className="ml-1.5 text-[12px] text-slate-500">tichete</span>
              </div>
              <span className="text-[12px] font-semibold text-amber-700">
                Deschise: {num(tickets?.open)}
              </span>
              <span className="text-[12px] font-semibold text-emerald-700">
                Rezolvate: {num(tickets?.resolved)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onAskAi("Cum stăm cu tichetele de mentenanță și care sunt prioritare?")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11.5px] font-bold text-[#0f2950] hover:border-sky-300 transition cursor-pointer"
            >
              <Sparkles size={12} className="text-[#0284c7]" /> Sumar tichete AI
            </button>
          </div>

          {/* Reviews Card */}
          <div className="rounded-2xl border border-[#dce6f2] bg-white p-4 space-y-2.5 shadow-2xs">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
              <Star size={13} className="text-amber-500" /> Recenzii &amp; Sentiment
            </span>
            <div className="flex items-baseline gap-4">
              <div>
                <span className="text-[24px] font-black text-[#0f2950] tabular-nums">
                  {num(reviews?.average_rating) > 0 ? num(reviews?.average_rating).toFixed(2) : "—"}
                </span>
                <span className="ml-1 text-[12px] text-slate-400">/ 5</span>
              </div>
              <span className="text-[12px] text-slate-500">
                Total: <strong>{num(reviews?.count)}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => onAskAi("Ce recenzii și reclamații am avut în ultimele 30 de zile?")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11.5px] font-bold text-[#0f2950] hover:border-sky-300 transition cursor-pointer"
            >
              <Sparkles size={12} className="text-[#0284c7]" /> Raport satisfacție AI
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
