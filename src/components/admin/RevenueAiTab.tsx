import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  BedDouble,
  CalendarDays,
  Check,
  Flame,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
  X,
} from "lucide-react";
import { apiFetch } from "../../lib/api";
import { humanizeError } from "../../lib/errorMessages";
import { useToast } from "../Toast";
import { Card, SectionHeader, Skeleton } from "./ui";

export type PriceProposal = {
  id: number;
  room_title: string | null;
  start_date: string;
  end_date: string;
  current_price: number;
  suggested_price: number;
  change_pct: number;
  reason: string;
  status: string;
  signals: { occupancy_pct?: number; nights?: number };
};

type ForecastRow = {
  date: string;
  occupancy_pct: number;
  last_year_pct: number | null;
};

const dayShort = (iso: string) =>
  new Date(iso).toLocaleDateString("ro-RO", { day: "2-digit", month: "short" });

const dayWeekday = (iso: string) =>
  new Date(iso).toLocaleDateString("ro-RO", { weekday: "short" });

const lei = (n: number) => `${Math.round(n)} RON`;

/** Manager de venituri AI: prognoză de ocupare și propuneri de preț explicate, aprobate sau respinse cu un click. */
export default function RevenueAiTab() {
  const { toast } = useToast();
  const [proposals, setProposals] = useState<PriceProposal[]>([]);
  const [forecast, setForecast] = useState<ForecastRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [hoveredDay, setHoveredDay] = useState<ForecastRow | null>(null);

  const load = useCallback(async () => {
    const [pRes, fRes] = await Promise.allSettled([
      apiFetch<PriceProposal[]>("/api/revenue/proposals?status=pending"),
      apiFetch<ForecastRow[]>("/api/revenue/forecast?days=21"),
    ]);
    setProposals(
      pRes.status === "fulfilled" && Array.isArray(pRes.value) ? pRes.value : [],
    );
    setForecast(
      fRes.status === "fulfilled" && Array.isArray(fRes.value) ? fRes.value : [],
    );
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      apiFetch<PriceProposal[]>("/api/revenue/proposals?status=pending"),
      apiFetch<ForecastRow[]>("/api/revenue/forecast?days=21"),
    ]).then(([pRes, fRes]) => {
      if (!active) return;
      setProposals(
        pRes.status === "fulfilled" && Array.isArray(pRes.value) ? pRes.value : [],
      );
      setForecast(
        fRes.status === "fulfilled" && Array.isArray(fRes.value) ? fRes.value : [],
      );
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const runAction = async (key: string, action: () => Promise<string>) => {
    setBusyKey(key);
    try {
      const okMsg = await action();
      toast(okMsg, "success");
      await load();
    } catch (err: unknown) {
      toast(humanizeError(err, "admin").message, "error");
    } finally {
      setBusyKey(null);
    }
  };

  const generate = () =>
    void runAction("generate", async () => {
      const res = await apiFetch<{ created: number }>(
        "/api/revenue/proposals/generate",
        { method: "POST" },
      );
      if (!res.created) {
        return "Prețurile actuale sunt deja aliniate cererii (0 propuneri noi).";
      }
      return `Am generat ${res.created} ${res.created === 1 ? "propunere nouă" : "propuneri noi"} de preț.`;
    });

  const decide = (p: PriceProposal, verb: "approve" | "reject") =>
    void runAction(`${verb}-${p.id}`, async () => {
      await apiFetch(`/api/revenue/proposals/${p.id}/${verb}`, { method: "POST" });
      return verb === "approve"
        ? `Prețul de ${lei(p.suggested_price)} a fost aplicat cu succes.`
        : "Propunerea a fost respinsă.";
    });

  const kpis = useMemo(() => {
    const avgOcc =
      forecast.length > 0
        ? Math.round(
            forecast.reduce((acc, f) => acc + (Number(f.occupancy_pct) || 0), 0) /
              forecast.length,
          )
        : 0;
    const peakDays = forecast.filter((f) => f.occupancy_pct >= 75).length;
    const raises = proposals.filter((p) => p.change_pct > 0).length;
    const drops = proposals.filter((p) => p.change_pct < 0).length;
    const avgDelta =
      proposals.length > 0
        ? Math.round(
            proposals.reduce((acc, p) => acc + p.change_pct, 0) / proposals.length,
          )
        : 0;
    const potentialGainPerNight = proposals.reduce(
      (acc, p) => acc + Math.max(0, p.suggested_price - p.current_price),
      0,
    );
    return { avgOcc, peakDays, raises, drops, avgDelta, potentialGainPerNight };
  }, [forecast, proposals]);

  const isBusy = busyKey !== null;

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Optimizare tarifară · Revenue AI"
        title="Manager de venituri AI"
        description="Analizează ritmul rezervărilor și ocuparea pe următoarele 3 săptămâni, apoi propune ajustări de tarif explicate. Niciun preț nu se modifică fără aprobarea ta."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void load()}
              aria-label="Reîmprospătează propunerile"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#dce6f2] bg-white px-3.5 py-2.5 text-[12.5px] font-bold text-[#133466] hover:border-[#0284c7] hover:bg-sky-50/60 transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              <span className="hidden sm:inline">Actualizează</span>
            </button>
            <button
              type="button"
              onClick={generate}
              disabled={isBusy}
              className="inline-flex items-center gap-2 rounded-xl border-none bg-gradient-to-r from-[#0f2950] via-[#13386e] to-[#0284c7] px-5 py-2.5 text-[12.5px] font-bold text-white shadow-[0_12px_24px_-12px_rgba(2,132,199,0.7)] hover:brightness-110 transition cursor-pointer disabled:opacity-50"
            >
              {busyKey === "generate" ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Sparkles size={14} className="text-sky-200" />
              )}
              <span>Recalculează propunerile</span>
            </button>
          </div>
        }
      />

      {/* Executive KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <div className="rounded-2xl border border-[#dce6f2] bg-white p-4 sm:p-5 shadow-[0_10px_24px_-20px_rgba(15,41,80,0.22)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
              Propuneri în așteptare
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-[#0284c7]">
              <Sparkles size={16} />
            </span>
          </div>
          <p className="mt-2 mb-0 text-[28px] font-extrabold text-[#133466] leading-none tabular-nums">
            {proposals.length}
          </p>
          <p className="mt-1.5 mb-0 text-[12px] text-slate-500">
            {proposals.length > 0
              ? `${kpis.raises} majorări · ${kpis.drops} reduceri`
              : "Toate tarifele sunt la zi"}
          </p>
        </div>

        <div className="rounded-2xl border border-[#dce6f2] bg-white p-4 sm:p-5 shadow-[0_10px_24px_-20px_rgba(15,41,80,0.22)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
              Ocupare medie (21 zile)
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <BarChart3 size={16} />
            </span>
          </div>
          <p className="mt-2 mb-0 text-[28px] font-extrabold text-[#133466] leading-none tabular-nums">
            {kpis.avgOcc}%
          </p>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#0f2950] to-[#0284c7] transition-all duration-500"
              style={{ width: `${Math.min(100, kpis.avgOcc)}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[#dce6f2] bg-white p-4 sm:p-5 shadow-[0_10px_24px_-20px_rgba(15,41,80,0.22)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
              Zile cu cerere mare
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Flame size={16} />
            </span>
          </div>
          <p className="mt-2 mb-0 text-[28px] font-extrabold text-emerald-700 leading-none tabular-nums">
            {kpis.peakDays}
          </p>
          <p className="mt-1.5 mb-0 text-[12px] text-slate-500">
            Peste 75% grad de ocupare estimat
          </p>
        </div>

        <div className="rounded-2xl border border-[#dce6f2] bg-white p-4 sm:p-5 shadow-[0_10px_24px_-20px_rgba(15,41,80,0.22)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
              Ajustare medie propusă
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <TrendingUp size={16} />
            </span>
          </div>
          <p className="mt-2 mb-0 text-[28px] font-extrabold text-[#133466] leading-none tabular-nums">
            {kpis.avgDelta > 0 ? `+${kpis.avgDelta}%` : `${kpis.avgDelta}%`}
          </p>
          <p className="mt-1.5 mb-0 text-[12px] text-slate-500">
            {kpis.potentialGainPerNight > 0
              ? `+${Math.round(kpis.potentialGainPerNight)} RON/noapte potențial`
              : "Monitorizare activă pe sezonalitate"}
          </p>
        </div>
      </div>

      {/* 21-Day Interactive Occupancy Forecast */}
      <div className="overflow-hidden rounded-[22px] border border-[#dce6f2] bg-white shadow-[0_14px_34px_-24px_rgba(15,41,80,0.24)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf3fa] bg-gradient-to-r from-[#f7fbff] via-white to-[#f7fbff] px-5 py-4 sm:px-6">
          <div>
            <h3 className="m-0 text-[15.5px] font-bold text-[#133466]">
              Ocupare estimată · următoarele 3 săptămâni
            </h3>
            <p className="mt-0.5 mb-0 text-[12px] text-slate-500">
              {hoveredDay
                ? `${dayWeekday(hoveredDay.date)}, ${dayShort(hoveredDay.date)} — Ocupare ${Math.round(hoveredDay.occupancy_pct)}%${
                    hoveredDay.last_year_pct !== null
                      ? ` (anul trecut: ${Math.round(hoveredDay.last_year_pct)}%)`
                      : ""
                  }`
                : "Trece cursorul peste o zi pentru a vedea procentul exact de ocupare."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11.5px] font-semibold text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              ≥75% cerere mare
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#0284c7]" />
              40–74% moderată
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
              &lt;40% redusă
            </span>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {loading ? (
            <div className="grid grid-cols-7 sm:grid-cols-14 gap-2 h-36 items-end">
              {Array.from({ length: 14 }).map((_, i) => (
                <div
                  key={i}
                  className="w-full"
                  style={{ height: `${30 + ((i * 19) % 65)}%` }}
                >
                  <Skeleton className="h-full w-full rounded-t-lg" />
                </div>
              ))}
            </div>
          ) : forecast.length === 0 ? (
            <p className="m-0 py-8 text-center text-[13px] text-slate-400">
              Nu există încă date de prognoză disponibile pentru următoarele 21 de zile.
            </p>
          ) : (
            <div className="relative">
              {/* Subtle horizontal reference lines */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between"
              >
                {[100, 75, 40, 0].map((mark) => (
                  <div
                    key={mark}
                    className="flex items-center gap-2 border-b border-dashed border-slate-100"
                  >
                    <span className="text-[10px] font-semibold text-slate-300 tabular-nums -mt-3">
                      {mark}%
                    </span>
                  </div>
                ))}
              </div>

              <div
                className="relative flex items-end gap-1.5 sm:gap-2 h-40 pl-7 pt-2"
                role="img"
                aria-label="Ocuparea pe zile"
              >
                {forecast.map((f, idx) => {
                  const pct = Math.max(0, Math.min(100, Math.round(f.occupancy_pct)));
                  const isHigh = pct >= 75;
                  const isMed = pct >= 40 && pct < 75;
                  const isHovered = hoveredDay?.date === f.date;
                  const barCls = isHigh
                    ? "from-emerald-500 to-teal-400"
                    : isMed
                      ? "from-[#0f2950] to-[#0284c7]"
                      : "from-slate-300 to-slate-200";

                  return (
                    <div
                      key={f.date}
                      onMouseEnter={() => setHoveredDay(f)}
                      onMouseLeave={() => setHoveredDay(null)}
                      title={`${dayShort(f.date)}: ${pct}%`}
                      className="group flex-1 min-w-0 flex flex-col items-center justify-end h-full cursor-pointer"
                    >
                      <div className="relative w-full flex-1 flex items-end justify-center">
                        {f.last_year_pct !== null && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-1 h-0.5 rounded-full bg-amber-400/90 z-10"
                            style={{ bottom: `${Math.min(100, Math.max(0, f.last_year_pct))}%` }}
                          />
                        )}
                        <div
                          className={`w-full max-w-[32px] rounded-t-lg bg-gradient-to-t ${barCls} transition-all duration-200 ${
                            isHovered ? "brightness-110 scale-y-[1.03] shadow-sm" : ""
                          }`}
                          style={{ height: `${Math.max(5, pct)}%` }}
                        />
                      </div>
                      <span className="mt-2 text-[10px] font-semibold text-slate-400 tabular-nums truncate max-w-full">
                        {idx % 2 === 0 || forecast.length <= 10 ? dayShort(f.date).split(" ")[0] : ""}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Proposals Section */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h3 className="m-0 text-[15.5px] font-bold text-[#133466]">
              Propuneri de ajustare tarifară
            </h3>
            <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold text-[#0369a1] tabular-nums">
              {proposals.length}
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-slate-400">
            <ShieldCheck size={14} className="text-[#0284c7]" />
            Control uman: fiecare tarif se aplică doar cu aprobarea ta
          </span>
        </div>

        {loading && (
          <div className="space-y-3.5">
            <Card className="p-6 space-y-3">
              <Skeleton className="h-5 w-1/3" />
              <Skeleton className="h-12 w-1/2" />
              <Skeleton className="h-10 w-full" />
            </Card>
          </div>
        )}

        {!loading && proposals.length === 0 && (
          <div className="rounded-[22px] border border-[#dce6f2] bg-white p-8 sm:p-10 text-center shadow-[0_12px_30px_-24px_rgba(15,41,80,0.2)]">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-sky-100 bg-sky-50 text-[#0284c7]">
              <Sparkles size={22} />
            </div>
            <h4 className="m-0 text-[16px] font-bold text-[#133466]">
              Nicio propunere de preț în așteptare.
            </h4>
            <p className="mt-1.5 mb-5 mx-auto max-w-md text-[13px] leading-relaxed text-slate-500">
              Tarifele actuale sunt bine echilibrate față de cererea din următoarele săptămâni. Poți rula oricând o recalculare live.
            </p>
            <button
              type="button"
              disabled={isBusy}
              onClick={generate}
              className="inline-flex items-center gap-2 rounded-xl border-none bg-gradient-to-r from-[#0f2950] via-[#13386e] to-[#0284c7] px-5 py-2.5 text-[12.5px] font-bold text-white shadow-[0_10px_22px_-12px_rgba(2,132,199,0.65)] hover:brightness-110 transition cursor-pointer disabled:opacity-50"
            >
              {busyKey === "generate" ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Sparkles size={14} className="text-sky-200" />
              )}
              <span>Analizează cererea acum</span>
            </button>
          </div>
        )}

        {!loading &&
          proposals.map((p) => {
            const isRaise = p.change_pct > 0;
            const deltaRon = Math.round(p.suggested_price - p.current_price);
            const approving = busyKey === `approve-${p.id}`;
            const rejecting = busyKey === `reject-${p.id}`;

            return (
              <div
                key={p.id}
                className="overflow-hidden rounded-[22px] border border-[#dce6f2] bg-white shadow-[0_14px_34px_-24px_rgba(15,41,80,0.26)] hover:border-sky-200 transition-all"
              >
                <div
                  className={`h-1 w-full bg-gradient-to-r ${
                    isRaise
                      ? "from-emerald-500 via-teal-500 to-[#0284c7]"
                      : "from-amber-400 via-orange-400 to-[#0284c7]"
                  }`}
                />

                <div className="p-5 sm:p-6 space-y-4">
                  {/* Top row: room + date window + direction */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${
                          isRaise
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-amber-200 bg-amber-50 text-amber-700"
                        }`}
                      >
                        {isRaise ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                      </span>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="m-0 text-[16px] font-bold text-[#133466] truncate">
                            {p.room_title || `Propunere #${p.id}`}
                          </h4>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider ${
                              isRaise
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                : "border-amber-200 bg-amber-50 text-amber-800"
                            }`}
                          >
                            {isRaise ? "Majorare" : "Reducere"}
                          </span>
                        </div>

                        <div className="mt-1 flex flex-wrap items-center gap-2.5 text-[12px] text-slate-500">
                          <span className="inline-flex items-center gap-1 font-semibold text-[#0369a1]">
                            <CalendarDays size={13} />
                            {dayShort(p.start_date)}
                            {p.end_date !== p.start_date ? ` – ${dayShort(p.end_date)}` : ""}
                          </span>
                          {p.signals?.nights !== undefined && (
                            <span className="inline-flex items-center gap-1 text-slate-400">
                              <BedDouble size={12} />
                              {p.signals.nights} {p.signals.nights === 1 ? "noapte" : "nopți"}
                            </span>
                          )}
                          {p.signals?.occupancy_pct !== undefined && (
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                              Ocupare {Math.round(p.signals.occupancy_pct)}%
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Price transition badge */}
                    <div className="flex items-center gap-3 self-start sm:self-center rounded-2xl border border-[#dce6f2] bg-[#f7fbff] px-4 py-2.5 shrink-0">
                      <div className="text-right">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Actual
                        </span>
                        <span className="text-[15px] font-bold text-slate-500 line-through decoration-slate-300 tabular-nums">
                          {lei(p.current_price)}
                        </span>
                      </div>
                      <ArrowRight size={16} className="text-[#0284c7] shrink-0" />
                      <div>
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#0284c7]">
                          Propus AI
                        </span>
                        <span className="text-[20px] font-extrabold text-[#133466] leading-tight tabular-nums">
                          {lei(p.suggested_price)}
                        </span>
                      </div>
                      <span
                        className={`rounded-xl px-2.5 py-1 text-[12px] font-extrabold tabular-nums ${
                          isRaise
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-900"
                        }`}
                      >
                        {isRaise ? "+" : ""}
                        {p.change_pct}%
                      </span>
                    </div>
                  </div>

                  {/* AI rationale box */}
                  <div className="flex items-start gap-2.5 rounded-2xl border border-[#e3ecf6] border-l-4 border-l-[#0284c7] bg-gradient-to-r from-[#f7fafd] to-[#fbfdff] px-4 py-3 text-[13.5px] leading-relaxed text-slate-700">
                    <Sparkles size={15} className="mt-0.5 shrink-0 text-[#0284c7]" />
                    <p className="m-0">
                      {p.reason}
                      {deltaRon !== 0 && (
                        <span className="ml-1.5 font-semibold text-[#133466]">
                          ({deltaRon > 0 ? `+${deltaRon}` : deltaRon} RON / noapte)
                        </span>
                      )}
                    </p>
                  </div>

                  {/* Decision bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => decide(p, "approve")}
                        className="inline-flex items-center gap-2 rounded-xl border-none bg-gradient-to-r from-[#0f2950] via-[#13386e] to-[#0284c7] px-5 py-2.5 text-[13px] font-bold text-white shadow-[0_10px_22px_-12px_rgba(2,132,199,0.75)] hover:brightness-110 transition cursor-pointer disabled:opacity-50"
                      >
                        {approving ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Check size={15} className="text-sky-200" />
                        )}
                        <span>Aplică prețul</span>
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => decide(p, "reject")}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#dce6f2] bg-white px-4 py-2.5 text-[13px] font-semibold text-slate-600 hover:border-rose-200 hover:bg-rose-50/70 hover:text-rose-700 transition cursor-pointer disabled:opacity-50"
                      >
                        {rejecting ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <X size={14} />
                        )}
                        <span>Respinge</span>
                      </button>
                    </div>
                    <span className="text-[11.5px] text-slate-400">
                      Actualizează automat tariful în calendarul de prețuri
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}
