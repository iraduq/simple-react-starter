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
import { Card, Pagination, SectionHeader, Skeleton, usePaged } from "./ui";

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

function cleanRoomName(raw?: string | null, fallbackId?: number): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return fallbackId ? `Cameră #${fallbackId}` : "Cameră Hotel Radu";
  if (/(.{1,3})\1{4,}/i.test(trimmed)) return "Cameră Hotel Radu";
  if (trimmed.length > 42 && !trimmed.includes(" ")) return "Cameră Hotel Radu";
  return trimmed;
}

/** Manager de venituri AI: prognoză de ocupare și propuneri de preț explicate, aprobate sau respinse cu un click. */
export default function RevenueAiTab() {
  const { toast } = useToast();
  const [proposals, setProposals] = useState<PriceProposal[]>([]);
  const [forecast, setForecast] = useState<ForecastRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [hoveredDay, setHoveredDay] = useState<ForecastRow | null>(null);
  const [dirFilter, setDirFilter] = useState<"all" | "raise" | "drop">("all");
  const [roomFilter, setRoomFilter] = useState<string>("all");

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

  const roomOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of proposals) {
      if (p.room_title) {
        map.set(p.room_title, cleanRoomName(p.room_title, p.id));
      }
    }
    return Array.from(map.entries());
  }, [proposals]);

  const filteredProposals = useMemo(() => {
    return proposals.filter((p) => {
      if (dirFilter === "raise" && p.change_pct <= 0) return false;
      if (dirFilter === "drop" && p.change_pct >= 0) return false;
      if (roomFilter !== "all" && (p.room_title || "") !== roomFilter) return false;
      return true;
    });
  }, [proposals, dirFilter, roomFilter]);

  const pagedProposals = usePaged(filteredProposals, 10);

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

      {/* Proposals Section: Vibrant Coastal Yield Table */}
      <div className="space-y-4">
        {loading && (
          <Card className="p-6 space-y-3">
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </Card>
        )}

        {!loading && proposals.length === 0 && (
          <div className="rounded-2xl border border-[#dce6f2] bg-gradient-to-br from-white via-[#f7fbff] to-[#eef6ff] p-8 sm:p-10 text-center shadow-[0_12px_28px_-20px_rgba(15,41,80,0.2)]">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0f2950] to-[#0284c7] text-white shadow-md">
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
              className="inline-flex items-center gap-2 rounded-xl border-none bg-gradient-to-r from-[#0f2950] via-[#13407e] to-[#0284c7] px-5 py-2.5 text-[12.5px] font-semibold text-white shadow-[0_10px_22px_-12px_rgba(2,132,199,0.7)] hover:brightness-110 transition cursor-pointer disabled:opacity-50"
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

        {!loading && proposals.length > 0 && (
          <div className="rounded-[22px] border border-[#cde0f5] bg-white overflow-hidden shadow-[0_14px_34px_-22px_rgba(15,41,80,0.28)]">
            {/* Vibrant Single-Row Coastal Header & Controls */}
            <div className="relative bg-gradient-to-r from-[#0f2950] via-[#163d77] to-[#0284c7] px-5 py-4 text-white">
              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/14 border border-white/20 text-sky-200 backdrop-blur-xs">
                    <Sparkles size={18} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="m-0 text-[16px] font-bold text-white leading-tight">
                        Propuneri de ajustare tarifară
                      </h3>
                      <span className="inline-flex items-center rounded-full bg-white/18 border border-white/25 px-2.5 py-0.5 text-[11px] font-bold text-white tabular-nums">
                        {filteredProposals.length}
                        {filteredProposals.length !== proposals.length ? ` / ${proposals.length}` : ""}
                      </span>
                    </div>
                    <p className="m-0 mt-0.5 flex items-center gap-1.5 text-[11.5px] text-sky-100/85">
                      <ShieldCheck size={13} className="text-emerald-300 shrink-0" />
                      <span>Control uman: fiecare tarif se aplică doar cu aprobarea ta</span>
                    </p>
                  </div>
                </div>

                {/* Single-line Direction Switcher + Compact Room Dropdown (never wraps!) */}
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
                  <div className="inline-flex items-center gap-1 rounded-xl bg-white/12 border border-white/20 p-1 shrink-0 whitespace-nowrap backdrop-blur-xs">
                    {(
                      [
                        { id: "all", label: "Toate", count: proposals.length, dot: "bg-sky-300" },
                        { id: "raise", label: "Majorări", count: kpis.raises, dot: "bg-emerald-400" },
                        { id: "drop", label: "Reduceri", count: kpis.drops, dot: "bg-amber-300" },
                      ] as const
                    ).map((d) => {
                      const active = dirFilter === d.id;
                      return (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => {
                            setDirFilter(d.id);
                            pagedProposals.setPage(1);
                          }}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-semibold transition border-none cursor-pointer whitespace-nowrap ${
                            active
                              ? "bg-white text-[#0f2950] shadow-xs"
                              : "bg-transparent text-white/85 hover:bg-white/12 hover:text-white"
                          }`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${active ? (d.id === "raise" ? "bg-emerald-500" : d.id === "drop" ? "bg-amber-500" : "bg-[#0284c7]") : d.dot}`} />
                          <span>{d.label}</span>
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums leading-none ${
                              active ? "bg-[#eef5fc] text-[#133466]" : "bg-white/15 text-white"
                            }`}
                          >
                            {d.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {roomOptions.length > 1 && (
                    <select
                      aria-label="Filtrează după tipul de cameră"
                      value={roomFilter}
                      onChange={(e) => {
                        setRoomFilter(e.target.value);
                        pagedProposals.setPage(1);
                      }}
                      className="h-[38px] max-w-[220px] rounded-xl border border-white/25 bg-white/14 px-3 text-[12px] font-semibold text-white outline-none transition hover:bg-white/20 focus:bg-white focus:text-[#0f2950] cursor-pointer shrink-0"
                    >
                      <option value="all" className="text-[#0f2950] bg-white">
                        Toate camerele ({roomOptions.length})
                      </option>
                      {roomOptions.map(([raw, label]) => (
                        <option key={raw} value={raw} className="text-[#0f2950] bg-white">
                          {label}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            </div>

            {filteredProposals.length === 0 ? (
              <div className="p-8 text-center text-[13px] text-slate-500">
                Nicio propunere nu corespunde filtrului ales.
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[860px] text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#e2edf8] bg-[#f4f9ff] text-[10.5px] font-bold uppercase tracking-[0.13em] text-[#4b678a]">
                        <th className="py-3 pl-5 pr-3">Cameră și perioadă</th>
                        <th className="py-3 px-3">Ocupare</th>
                        <th className="py-3 px-3">Explicație AI</th>
                        <th className="py-3 px-3">Ajustare tarif</th>
                        <th className="py-3 pl-3 pr-5 text-right">Decizie</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ebf2fa] text-[13px]">
                      {pagedProposals.slice.map((p) => {
                        const isRaise = p.change_pct > 0;
                        const deltaRon = Math.round(p.suggested_price - p.current_price);
                        const occPct =
                          p.signals?.occupancy_pct !== undefined
                            ? Math.min(100, Math.max(0, Math.round(p.signals.occupancy_pct)))
                            : null;
                        const approving = busyKey === `approve-${p.id}`;
                        const rejecting = busyKey === `reject-${p.id}`;
                        const roomLabel = cleanRoomName(p.room_title, p.id);

                        return (
                          <tr
                            key={p.id}
                            className="group hover:bg-gradient-to-r hover:from-[#f0f7ff] hover:to-[#f9fcff] transition-colors"
                          >
                            {/* Cameră și perioadă */}
                            <td className="py-3.5 pl-5 pr-3 align-middle">
                              <div className="flex items-center gap-3">
                                <span
                                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-xs ${
                                    isRaise
                                      ? "bg-gradient-to-br from-emerald-500 to-teal-600"
                                      : "bg-gradient-to-br from-amber-400 to-orange-500"
                                  }`}
                                >
                                  {isRaise ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                                </span>
                                <div className="min-w-0">
                                  <div className="font-bold text-[#133466] leading-snug truncate max-w-[210px]" title={roomLabel}>
                                    {roomLabel}
                                  </div>
                                  <div className="mt-0.5 flex items-center gap-2 text-[11.5px]">
                                    <span className="inline-flex items-center gap-1 rounded-md bg-sky-50 border border-sky-200/70 px-1.5 py-0.5 font-semibold text-[#0369a1]">
                                      <CalendarDays size={11} />
                                      {dayShort(p.start_date)}
                                      {p.end_date !== p.start_date ? ` – ${dayShort(p.end_date)}` : ""}
                                    </span>
                                    {p.signals?.nights !== undefined && (
                                      <span className="inline-flex items-center gap-1 text-slate-500 font-medium">
                                        <BedDouble size={11} className="text-[#0284c7]" />
                                        {p.signals.nights} {p.signals.nights === 1 ? "noapte" : "nopți"}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* Ocupare */}
                            <td className="py-3.5 px-3 align-middle">
                              {occPct !== null ? (
                                <div className="w-28">
                                  <div className="flex items-center justify-between text-[11.5px] font-bold tabular-nums mb-1.5">
                                    <span
                                      className={
                                        occPct >= 75
                                          ? "text-emerald-700"
                                          : occPct >= 35
                                            ? "text-[#0284c7]"
                                            : "text-amber-700"
                                      }
                                    >
                                      {occPct}%
                                    </span>
                                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                      {occPct >= 75 ? "Ridicată" : occPct >= 35 ? "Medie" : "Scăzută"}
                                    </span>
                                  </div>
                                  <div className="h-2 w-full rounded-full bg-[#e6eef8] overflow-hidden">
                                    <div
                                      className={`h-full rounded-full ${
                                        occPct >= 75
                                          ? "bg-gradient-to-r from-emerald-400 to-teal-500"
                                          : occPct >= 35
                                            ? "bg-gradient-to-r from-sky-400 to-[#0284c7]"
                                            : "bg-gradient-to-r from-amber-400 to-orange-400"
                                      }`}
                                      style={{ width: `${Math.max(8, occPct)}%` }}
                                    />
                                  </div>
                                </div>
                              ) : (
                                <span className="text-[12px] text-slate-400">—</span>
                              )}
                            </td>

                            {/* Explicație AI */}
                            <td className="py-3.5 px-3 align-middle max-w-[320px]">
                              <p className="m-0 text-[12.5px] leading-snug text-slate-700 font-medium">
                                {p.reason}
                              </p>
                              {deltaRon !== 0 && (
                                <span
                                  className={`mt-1 inline-block text-[11px] font-bold tabular-nums ${
                                    isRaise ? "text-emerald-600" : "text-amber-700"
                                  }`}
                                >
                                  {deltaRon > 0 ? `+${deltaRon}` : deltaRon} RON / noapte
                                </span>
                              )}
                            </td>

                            {/* Ajustare tarif */}
                            <td className="py-3.5 px-3 align-middle whitespace-nowrap">
                              <div className="inline-flex items-center gap-2 rounded-xl border border-[#dce8f5] bg-[#f8fbff] px-3 py-1.5">
                                <span className="text-[12.5px] font-medium text-slate-400 line-through tabular-nums">
                                  {lei(p.current_price)}
                                </span>
                                <ArrowRight size={13} className="text-[#0284c7] shrink-0" />
                                <span className="text-[15.5px] font-extrabold text-[#0f2950] tabular-nums">
                                  {lei(p.suggested_price)}
                                </span>
                                <span
                                  className={`rounded-lg px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                                    isRaise
                                      ? "bg-emerald-500 text-white"
                                      : "bg-gradient-to-r from-amber-400 to-orange-500 text-white"
                                  }`}
                                >
                                  {isRaise ? "+" : ""}
                                  {p.change_pct}%
                                </span>
                              </div>
                            </td>

                            {/* Decizie */}
                            <td className="py-3.5 pl-3 pr-5 align-middle text-right whitespace-nowrap">
                              <div className="inline-flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => decide(p, "approve")}
                                  className="inline-flex items-center gap-1.5 rounded-xl border-none bg-gradient-to-r from-[#0f2950] via-[#15407d] to-[#0284c7] px-3.5 py-2 text-[12px] font-semibold text-white shadow-[0_8px_18px_-10px_rgba(2,132,199,0.75)] hover:brightness-110 transition cursor-pointer disabled:opacity-50"
                                >
                                  {approving ? (
                                    <Loader2 size={13} className="animate-spin" />
                                  ) : (
                                    <Check size={13} className="text-sky-200" />
                                  )}
                                  <span>Aplică prețul</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => decide(p, "reject")}
                                  title="Respinge propunerea"
                                  aria-label={`Respinge propunerea pentru ${roomLabel}`}
                                  className="inline-flex items-center justify-center rounded-xl border border-rose-200/80 bg-rose-50/60 px-2.5 py-2 text-[12px] font-semibold text-rose-600 hover:bg-rose-500 hover:text-white hover:border-rose-500 transition cursor-pointer disabled:opacity-50"
                                >
                                  {rejecting ? (
                                    <Loader2 size={13} className="animate-spin" />
                                  ) : (
                                    <X size={14} />
                                  )}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {pagedProposals.pages > 1 && (
                  <div className="border-t border-[#e6eef8] px-5 py-3 bg-[#f8fbff]">
                    <Pagination
                      page={pagedProposals.page}
                      pages={pagedProposals.pages}
                      total={pagedProposals.total}
                      perPage={pagedProposals.perPage}
                      onPage={pagedProposals.setPage}
                      onPerPageChange={pagedProposals.setPerPage}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
