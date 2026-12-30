import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  Crown,
  Info,
  Maximize2,
  Scale,
  Search,
  Sparkles,
  Star,
  Tag,
  TrendingDown,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { ApiError, apiFetch } from "../../lib/api";
import { humanizeError } from "../../lib/errorMessages";
import type { RoomUrgency } from "../../lib/useRoomHints";
import { ScarcityPill } from "./ScarcityBadge";

export interface SmartSearchCoupon {
  code: string;
  description?: string;
  discount_type?: string;
  discount_value?: number;
  discount_ron: number;
  label: string;
}

export interface SmartSearchCheaperWindow {
  check_in: string;
  check_out: string;
  nights: number;
  total_ron: number;
  savings_ron: number;
  label: string;
}

export interface SmartSearchCriteria {
  guests?: number | null;
  children?: number | null;
  max_price?: number | null;
  total_budget?: number | null;
  nights?: number | null;
  check_in_from?: string | null;
  features?: string[];
  hotel_features?: string[];
  vibe?: string | null;
  intent?: string | null;
  budget_profile?: string | null;
  exclusions?: string[];
}

export interface SmartSearchVipDiscount {
  tier: string;
  percent: number;
  discount_ron: number;
}

export interface SmartSearchResult {
  room_id: string;
  title: string;
  image_url: string | null;
  price_per_night: number;
  stay_total_ron?: number | null;
  final_stay_total_ron?: number | null;
  nights?: number | null;
  vip_discount?: SmartSearchVipDiscount | null;
  best_coupon?: SmartSearchCoupon | null;
  budget_remaining_ron?: number | null;
  capacity?: number | null;
  size_sqm?: number | null;
  check_in: string | null;
  check_out: string | null;
  matches: string[];
  misses: string[];
  score?: number | null;
  match_percent?: number | null;
  why?: string | null;
  rooms_left?: number | null;
  urgency?: RoomUrgency | null;
  left_label?: string | null;
  booked_24h?: number | null;
  cheaper_window?: SmartSearchCheaperWindow | null;
}

export interface SmartSearchAlternative {
  change: string;
  results: SmartSearchResult[];
}

export interface SmartSearchToolInsights {
  budget_tip?: string | null;
  best_coupon?: SmartSearchCoupon | null;
}

export interface SmartSearchAnswer {
  engine: "ai" | "rules";
  understood: string[];
  notes?: string[];
  message: string | null;
  criteria?: SmartSearchCriteria | null;
  results: SmartSearchResult[];
  alternatives?: SmartSearchAlternative[];
  tool_insights?: SmartSearchToolInsights | null;
}

interface CompareRoomItem {
  room_id: string;
  title: string;
  image_url: string | null;
  capacity: number;
  max_children: number;
  size_sqm: number | null;
  nights: number;
  check_in: string;
  check_out: string;
  stay_total_ron: number;
  final_stay_total_ron: number;
  best_coupon?: SmartSearchCoupon | null;
  avg_rating: number;
  reviews_count: number;
  total_facilities: number;
  unique_facilities: string[];
}

interface CompareRoomsResponse {
  check_in: string;
  check_out: string;
  nights: number;
  common_facilities_count: number;
  rooms: CompareRoomItem[];
  verdict: string;
}

const EXAMPLES: ReadonlyArray<string> = [
  "n-am bani, vreau ceva cât mai ieftin 2 nopți",
  "am buget de 2500 lei pe 5 zile pentru 2 persoane",
  "vin cu nevasta la aniversare, jacuzzi și vedere la mare",
  "familie cu 2 copii, 4 nopți, aproape de plajă",
];

function formatShortDate(iso: string | null): string {
  if (!iso) return "";
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return iso;
  return `${m[3]}.${m[2]}`;
}

function buildRoomLink(
  r: Pick<SmartSearchResult, "room_id" | "check_in" | "check_out" | "best_coupon">,
  criteria?: SmartSearchCriteria | null,
  overrideDates?: { check_in: string; check_out: string },
): string {
  const params = new URLSearchParams();
  const ci = overrideDates?.check_in || r.check_in;
  const co = overrideDates?.check_out || r.check_out;
  if (ci && co) {
    params.set("check_in", ci);
    params.set("check_out", co);
  }
  if (criteria?.guests && criteria.guests > 0) {
    params.set("adults", String(criteria.guests));
  }
  if (criteria?.children && criteria.children > 0) {
    params.set("children", String(criteria.children));
  }
  if (r.best_coupon?.code) {
    params.set("coupon", r.best_coupon.code);
  }
  const qs = params.toString();
  return `/camere/${r.room_id}${qs ? `?${qs}` : ""}`;
}

function MatchRing({ percent }: { percent: number }) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const r = 18;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - clamped / 100);
  return (
    <div
      className="relative flex h-12 w-12 shrink-0 items-center justify-center"
      title={`Potrivire ${clamped}%`}
      aria-label={`Potrivire ${clamped}%`}
    >
      <svg className="h-12 w-12 -rotate-90" viewBox="0 0 44 44" aria-hidden="true">
        <circle
          cx="22"
          cy="22"
          r={r}
          fill="#f5f9ff"
          stroke="#dcecf9"
          strokeWidth="3.5"
        />
        <circle
          cx="22"
          cy="22"
          r={r}
          fill="none"
          stroke="#0284c7"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute text-[11px] font-extrabold text-[#081c3b] tabular-nums">
        {clamped}%
      </span>
    </div>
  );
}

function SmartResultCard({
  result,
  criteria,
  reduced,
  index,
  selectedForCompare,
  onToggleCompare,
}: {
  result: SmartSearchResult;
  criteria?: SmartSearchCriteria | null;
  reduced: boolean;
  index: number;
  selectedForCompare: boolean;
  onToggleCompare: (roomId: string) => void;
}) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const matches = result.matches ?? [];
  const misses = result.misses ?? [];
  const hasDetails = matches.length > 0 || misses.length > 0;

  const nights = result.nights ?? criteria?.nights ?? 2;
  const stayTotal = result.stay_total_ron ?? Math.round(result.price_per_night * nights);
  const finalStayTotal = result.final_stay_total_ron ?? stayTotal;
  const hasAnyDiscount = finalStayTotal < stayTotal - 0.5;

  return (
    <motion.article
      initial={reduced ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: Math.min(index * 0.05, 0.2) }}
      className={`group flex flex-col overflow-hidden rounded-[22px] border bg-white shadow-[0_14px_34px_-22px_rgba(8,28,59,0.18)] transition-all duration-200 ${
        selectedForCompare
          ? "border-[#0284c7] ring-2 ring-[#0284c7]/20"
          : "border-[#dce7f4] hover:border-[#0284c7]/50 hover:shadow-[0_20px_44px_-22px_rgba(8,28,59,0.24)]"
      }`}
    >
      {/* Clean Editorial Photo */}
      <Link
        to={buildRoomLink(result, criteria)}
        className="relative block h-48 w-full overflow-hidden bg-[#eef6ff] no-underline"
      >
        {result.image_url && (
          <img
            src={result.image_url}
            alt={result.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081c3b]/55 via-transparent to-transparent" />

        {result.check_in && result.check_out && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-[#081c3b]/82 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
            <CalendarDays size={12} className="text-sky-300" />
            {formatShortDate(result.check_in)} – {formatShortDate(result.check_out)} · {nights}{" "}
            {nights === 1 ? "noapte" : "nopți"}
          </span>
        )}
      </Link>

      {/* Crisp Body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link to={buildRoomLink(result, criteria)} className="no-underline">
              <h3 className="m-0 text-[17px] font-extrabold leading-snug text-[#081c3b] group-hover:text-[#0284c7] transition-colors">
                {result.title}
              </h3>
            </Link>

            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[12px] font-medium text-slate-500">
              {typeof result.capacity === "number" && result.capacity > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Users size={12.5} className="text-[#0284c7]" />
                  Max {result.capacity} adulți
                </span>
              )}
              {typeof result.size_sqm === "number" && result.size_sqm > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Maximize2 size={11.5} className="text-[#0284c7]" />
                  {result.size_sqm} m²
                </span>
              )}
            </div>
          </div>

          {typeof result.match_percent === "number" && (
            <MatchRing percent={result.match_percent} />
          )}
        </div>

        {/* Total sejur, reducere și bani rămași din buget — strict paleta Hotel Radu */}
        <div className="mt-4 rounded-2xl border border-[#cce3f9] bg-[#f5f8fc] p-3.5 space-y-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="text-[22px] font-extrabold tracking-tight text-[#081c3b] tabular-nums">
                {Math.round(finalStayTotal).toLocaleString("ro-RO")} RON
              </span>
              {hasAnyDiscount && (
                <span className="text-[12.5px] font-semibold text-slate-400 line-through tabular-nums">
                  {Math.round(stayTotal).toLocaleString("ro-RO")} RON
                </span>
              )}
            </div>
            <span className="rounded-full bg-white border border-[#dce7f4] px-2.5 py-0.5 text-[11px] font-bold text-[#133466] whitespace-nowrap">
              {nights} {nights === 1 ? "noapte" : "nopți"}
            </span>
          </div>

          {result.vip_discount && result.vip_discount.discount_ron > 0 && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[#cce3f9] bg-white px-3 py-1.5 text-[11.5px] font-semibold text-[#0f2950]">
              <span className="inline-flex items-center gap-1.5">
                <Crown size={12} className="text-[#0284c7] shrink-0" />
                <span>
                  Reducere <strong className="font-extrabold">{result.vip_discount.tier}</strong> (−{result.vip_discount.percent}%)
                </span>
              </span>
              <span className="font-extrabold text-[#0284c7] tabular-nums whitespace-nowrap">
                −{Math.round(result.vip_discount.discount_ron).toLocaleString("ro-RO")} RON
              </span>
            </div>
          )}

          {result.best_coupon && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[#cce3f9] bg-[#eef6ff] px-3 py-1.5 text-[11.5px] font-semibold text-[#0f2950]">
              <span className="inline-flex items-center gap-1.5">
                <Tag size={12} className="text-[#0284c7] shrink-0" />
                <span>
                  Cupon <strong className="font-extrabold">{result.best_coupon.code}</strong> ({result.best_coupon.label})
                </span>
              </span>
              {result.best_coupon.discount_ron > 0 && (
                <span className="font-extrabold text-[#0284c7] tabular-nums whitespace-nowrap">
                  −{Math.round(result.best_coupon.discount_ron).toLocaleString("ro-RO")} RON
                </span>
              )}
            </div>
          )}

          {typeof result.budget_remaining_ron === "number" && result.budget_remaining_ron >= 0 && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[#dce7f4] bg-white px-3 py-1.5 text-[11.5px] font-semibold text-[#133466]">
              <span className="inline-flex items-center gap-1.5">
                <Wallet size={12} className="text-[#0284c7] shrink-0" />
                <span>
                  Îți rămân{" "}
                  <strong className="font-extrabold text-[#081c3b] tabular-nums">
                    {Math.round(result.budget_remaining_ron).toLocaleString("ro-RO")} RON
                  </strong>
                  {criteria?.total_budget
                    ? ` din bugetul de ${Math.round(criteria.total_budget).toLocaleString("ro-RO")} RON`
                    : " din buget"}
                </span>
              </span>
            </div>
          )}
        </div>

        {/* Bandă uniformă de tarif / disponibilitate — prezentă consecvent pe toate cardurile */}
        <div className="mt-2.5 space-y-2">
          {result.cheaper_window ? (
            <Link
              to={buildRoomLink(result, criteria, {
                check_in: result.cheaper_window.check_in,
                check_out: result.cheaper_window.check_out,
              })}
              className="flex items-center justify-between gap-2 rounded-xl border border-[#cce3f9] bg-[#eef6ff]/80 px-3 py-2 text-[11.5px] font-bold text-[#0f2950] hover:border-[#0284c7] hover:bg-[#eef6ff] transition no-underline"
            >
              <span className="inline-flex items-center gap-1.5 min-w-0">
                <TrendingDown size={13} className="text-[#0284c7] shrink-0" />
                <span className="truncate">
                  Mai ieftin cu {Math.round(result.cheaper_window.savings_ron).toLocaleString("ro-RO")} RON pe{" "}
                  {formatShortDate(result.cheaper_window.check_in)} – {formatShortDate(result.cheaper_window.check_out)}
                </span>
              </span>
              <span className="shrink-0 font-extrabold text-[#0284c7] tabular-nums">
                {Math.round(result.cheaper_window.total_ron).toLocaleString("ro-RO")} RON
              </span>
            </Link>
          ) : (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[#e3eef9] bg-[#f8fbff] px-3 py-2 text-[11.5px] font-semibold text-[#133466]">
              <span className="inline-flex items-center gap-1.5 min-w-0">
                <Check size={13} className="text-[#0284c7] shrink-0" />
                <span className="truncate">Cel mai bun tarif disponibil în această perioadă</span>
              </span>
            </div>
          )}

          {result.urgency && result.urgency !== "ok" && result.left_label ? (
            <ScarcityPill
              urgency={result.urgency}
              label={result.left_label}
              booked24h={result.booked_24h}
              allowBookedOnly
            />
          ) : (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#dce7f4] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0284c7]" />
              <span>
                {typeof result.rooms_left === "number" && result.rooms_left > 0
                  ? `${result.rooms_left} ${result.rooms_left === 1 ? "cameră disponibilă" : "camere disponibile"} pentru datele alese`
                  : "Disponibilă pentru rezervare imediată"}
              </span>
            </div>
          )}
        </div>

        {/* Detalii potrivire — închis implicit ca să rămână cardul aerisit */}
        {hasDetails && (
          <div className="mt-3">
            <button
              type="button"
              onClick={() => setDetailsOpen((prev) => !prev)}
              aria-expanded={detailsOpen}
              className="inline-flex items-center gap-1 border-0 bg-transparent p-0 text-[11.5px] font-bold text-slate-500 hover:text-[#0284c7] transition-colors cursor-pointer"
            >
              <span>De ce această cameră</span>
              <ChevronDown
                size={13}
                className={`transition-transform duration-200 ${detailsOpen ? "rotate-180" : ""}`}
              />
            </button>

            {detailsOpen && (
              <ul className="m-0 mt-2 flex list-none flex-col gap-1.5 p-0 text-[12px]">
                {matches.map((m) => (
                  <li key={m} className="flex items-start gap-2 text-slate-600 leading-snug">
                    <Check size={13} className="mt-0.5 shrink-0 text-[#0284c7]" />
                    <span className="min-w-0 break-words">{m}</span>
                  </li>
                ))}
                {misses.map((m) => (
                  <li key={m} className="flex items-start gap-2 text-slate-400 leading-snug">
                    <X size={13} className="mt-0.5 shrink-0 text-slate-400" />
                    <span className="min-w-0 break-words">{m}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Bottom Actions */}
        <div className="mt-auto pt-4 flex items-center gap-2">
          <Link
            to={buildRoomLink(result, criteria)}
            className="flex-1 inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#081c3b] to-[#0284c7] text-[12.5px] font-bold text-white shadow-2xs transition hover:opacity-95 no-underline"
          >
            <span>Vezi sejurul</span>
            <ArrowRight size={13.5} />
          </Link>
          <button
            type="button"
            onClick={() => onToggleCompare(result.room_id)}
            className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-[12px] font-bold transition cursor-pointer ${
              selectedForCompare
                ? "border-[#0284c7] bg-[#eef6ff] text-[#0369a1]"
                : "border-[#dce7f4] bg-white text-slate-600 hover:border-[#0284c7] hover:text-[#081c3b]"
            }`}
            title="Compară această cameră cu altele"
          >
            <Scale size={13} />
            <span>{selectedForCompare ? "Selectat" : "Compară"}</span>
          </button>
        </div>
      </div>
    </motion.article>
  );
}

/** Căutare inteligentă curată, orientată pe sejur complet și comparație rapidă. */
export default function SmartSearch() {
  const reduced = Boolean(useReducedMotion());
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [answer, setAnswer] = useState<SmartSearchAnswer | null>(null);

  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareLoading, setCompareLoading] = useState(false);
  const [compareData, setCompareData] = useState<CompareRoomsResponse | null>(null);

  const run = async (text: string) => {
    const q = text.trim();
    if (q.length < 3 || busy) return;
    setQuery(q);
    setBusy(true);
    setError("");
    setCompareIds([]);
    setCompareData(null);
    try {
      const data = await apiFetch<SmartSearchAnswer>("/rooms/search/smart", {
        method: "POST",
        body: JSON.stringify({ query: q }),
      });
      setAnswer(data);
    } catch (err: unknown) {
      setAnswer(null);
      if (err instanceof ApiError && err.status === 429) {
        setError("Prea multe căutări, încearcă peste un minut");
      } else {
        setError(humanizeError(err, "booking").message);
      }
    } finally {
      setBusy(false);
    }
  };

  const toggleCompare = (roomId: string) => {
    setCompareData(null);
    setCompareIds((prev) =>
      prev.includes(roomId)
        ? prev.filter((id) => id !== roomId)
        : prev.length >= 3
          ? [...prev.slice(1), roomId]
          : [...prev, roomId],
    );
  };

  const runCompare = async () => {
    if (compareIds.length < 2 || !answer) return;
    const allCards = [
      ...answer.results,
      ...(answer.alternatives ?? []).flatMap((a) => a.results),
    ];
    const first = allCards.find((r) => compareIds.includes(r.room_id));
    setCompareLoading(true);
    try {
      const res = await apiFetch<CompareRoomsResponse>("/rooms/search/compare", {
        method: "POST",
        body: JSON.stringify({
          room_ids: compareIds,
          check_in: first?.check_in || undefined,
          check_out: first?.check_out || undefined,
          adults: answer.criteria?.guests || 2,
        }),
      });
      setCompareData(res);
    } catch (err: unknown) {
      setError(humanizeError(err, "booking").message);
    } finally {
      setCompareLoading(false);
    }
  };

  const notes = answer?.notes ?? [];
  const alternatives = answer?.alternatives ?? [];

  return (
    <section
      aria-label="Căutare inteligentă"
      className="mb-10 rounded-[26px] border border-[#cce3f9] bg-gradient-to-b from-[#f3f8ff] via-[#f8fbff] to-white p-5 sm:p-6 shadow-[0_16px_40px_-24px_rgba(8,28,59,0.18)]"
    >
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#081c3b] text-sky-300">
            <Sparkles size={14} />
          </span>
          <span className="text-[12.5px] font-extrabold tracking-[0.02em] text-[#081c3b]">
            Căutare inteligentă
          </span>
        </div>
        <span className="text-[12px] font-medium text-slate-400">
          Spune-ne bugetul, perioada sau preferințele, cu cuvintele tale
        </span>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void run(query);
        }}
        className="flex flex-col sm:flex-row gap-2.5"
      >
        <label className="flex-1 flex items-center gap-2.5 rounded-2xl border border-[#cce3f9] bg-white px-4 shadow-[0_2px_10px_-6px_rgba(8,28,59,0.12)] focus-within:border-[#0284c7] focus-within:ring-2 focus-within:ring-[#0284c7]/15 transition">
          <Search size={17} className="shrink-0 text-[#0284c7]" />
          <span className="sr-only">Descrie camera dorită</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            maxLength={300}
            placeholder="Ex: am buget de 2500 lei pe 5 zile pentru 2 persoane…"
            className="h-12 w-full min-w-0 bg-transparent text-[14px] font-medium text-[#081c3b] placeholder:text-slate-400 outline-none"
          />
          {query && !busy && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setAnswer(null);
                setError("");
                setCompareIds([]);
                setCompareData(null);
              }}
              aria-label="Șterge căutarea"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-200/70 text-slate-500 hover:bg-slate-200 border-0 cursor-pointer"
            >
              <X size={13} />
            </button>
          )}
        </label>
        <button
          type="submit"
          disabled={busy || query.trim().length < 3}
          className="h-12 rounded-2xl border-0 bg-gradient-to-r from-[#081c3b] to-[#0284c7] px-6 text-[13.5px] font-bold text-white shadow-sm transition hover:opacity-95 cursor-pointer disabled:opacity-50 shrink-0"
        >
          {busy ? "Caut…" : "Caută cu AI"}
        </button>
      </form>

      {/* Exemple scurte și clare */}
      <div className="mt-3 flex flex-wrap gap-2">
        {EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            disabled={busy}
            onClick={() => void run(example)}
            className="rounded-full border border-[#cce3f9] bg-white px-3 py-1.5 text-left text-[12px] font-semibold text-[#133466] transition hover:border-[#0284c7] hover:bg-[#eef6ff] hover:text-[#081c3b] cursor-pointer disabled:opacity-50"
          >
            {example}
          </button>
        ))}
      </div>

      {error && (
        <p
          role="alert"
          className="m-0 mt-3 rounded-2xl border border-[#f3c5bf] bg-[#fff4f2] px-4 py-3 text-[13px] font-semibold text-[#a93c34]"
        >
          {error}
        </p>
      )}

      {busy && (
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3" role="status" aria-live="polite" aria-label="Se caută camere potrivite">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={`h-72 rounded-[22px] border border-[#dce7f4] bg-[#f8fbff] p-4 space-y-3 ${reduced ? "" : "animate-pulse"}`}
            >
              <div className="h-36 w-full rounded-xl bg-[#e6f0fa]" />
              <div className="h-4 w-3/4 rounded bg-[#dce8f5]" />
              <div className="h-10 w-full rounded-xl bg-[#e6f0fa]" />
            </div>
          ))}
        </div>
      )}

      {!busy && answer && (
        <div className="mt-5 space-y-4 border-t border-[#eef4fb] pt-4" aria-live="polite">
          {/* Bară minimală de rezultate */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
            <div className="flex flex-wrap items-center gap-1.5">
              {answer.understood.slice(0, 5).map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-[#d4e4f5] bg-[#f4f9ff] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#081c3b]"
                >
                  {chip}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setAnswer(null)}
              className="border-0 bg-transparent text-[12px] font-bold text-slate-400 hover:text-[#081c3b] cursor-pointer"
            >
              Închide
            </button>
          </div>

          {notes.length > 0 && (
            <div className="flex items-start gap-2 rounded-xl border border-slate-200/80 bg-[#f8fbff] px-3.5 py-2 text-[12px] text-slate-600">
              <Info size={14} className="mt-0.5 shrink-0 text-[#0284c7]" />
              <span>Nu pot verifica: {notes.join(", ")}</span>
            </div>
          )}

          {answer.tool_insights?.budget_tip && (
            <div className="flex items-center gap-2.5 rounded-2xl border border-[#cce3f9] bg-[#eef6ff] px-4 py-2.5 text-[13px] font-semibold text-[#081c3b]">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#081c3b] text-sky-300">
                <Sparkles size={12} />
              </span>
              <span className="leading-snug">{answer.tool_insights.budget_tip}</span>
            </div>
          )}

          {answer.message && (
            <p className="m-0 rounded-2xl border border-[#d4e4f5] bg-[#f7faff] px-4 py-3 text-[13.5px] font-semibold text-[#081c3b]">
              {answer.message}
            </p>
          )}

          {compareIds.length >= 2 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0284c7]/35 bg-[#eef6ff] px-4 py-2.5">
              <span className="inline-flex items-center gap-2 text-[12.5px] font-bold text-[#081c3b]">
                <Scale size={14} className="text-[#0284c7]" />
                {compareIds.length} camere selectate pentru comparație
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCompareIds([]);
                    setCompareData(null);
                  }}
                  className="rounded-xl border border-[#cde0f3] bg-white px-3 py-1.5 text-[12px] font-bold text-slate-600 cursor-pointer"
                >
                  Resetează
                </button>
                <button
                  type="button"
                  disabled={compareLoading}
                  onClick={() => void runCompare()}
                  className="rounded-xl border-0 bg-[#081c3b] px-4 py-1.5 text-[12px] font-bold text-white hover:bg-[#0284c7] transition cursor-pointer disabled:opacity-50"
                >
                  {compareLoading ? "Compar…" : "Compară acum"}
                </button>
              </div>
            </div>
          )}

          {compareData && compareData.rooms.length >= 2 && (
            <div className="rounded-2xl border border-[#cde0f3] bg-[#f8fbff] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="m-0 text-[14px] font-extrabold text-[#081c3b]">
                  Comparație directă · {compareData.nights} nopți ({formatShortDate(compareData.check_in)} –{" "}
                  {formatShortDate(compareData.check_out)})
                </h4>
                <button
                  type="button"
                  onClick={() => setCompareData(null)}
                  className="border-0 bg-transparent text-[12px] font-bold text-[#0284c7] cursor-pointer"
                >
                  Închide
                </button>
              </div>
              <p className="m-0 text-[12.5px] font-semibold text-[#0369a1]">{compareData.verdict}</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {compareData.rooms.map((cr) => (
                  <div key={cr.room_id} className="rounded-xl border border-[#dce8f5] bg-white p-3.5 space-y-2">
                    <div className="font-extrabold text-[14px] text-[#081c3b]">{cr.title}</div>
                    <div className="text-[17px] font-extrabold text-[#0284c7] tabular-nums">
                      {Math.round(cr.final_stay_total_ron).toLocaleString("ro-RO")} RON{" "}
                      <span className="text-[11px] font-semibold text-slate-500">/ {cr.nights} nopți</span>
                    </div>
                    <div className="flex flex-wrap gap-2 text-[11.5px] font-semibold text-slate-600">
                      <span>{cr.size_sqm ? `${cr.size_sqm} m²` : "—"}</span>
                      <span>·</span>
                      <span>{cr.capacity} adulți</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-0.5 text-[#081c3b]">
                        <Star size={11} className="fill-[#0284c7] text-[#0284c7]" />
                        {cr.avg_rating.toFixed(1)}
                      </span>
                    </div>
                    {cr.unique_facilities.length > 0 && (
                      <div className="pt-1.5 border-t border-[#eef4fb] flex flex-wrap gap-1">
                        {cr.unique_facilities.slice(0, 4).map((uf) => (
                          <span
                            key={uf}
                            className="rounded-md bg-[#eef6ff] px-2 py-0.5 text-[10.5px] font-semibold text-[#0369a1]"
                          >
                            {uf}
                          </span>
                        ))}
                      </div>
                    )}
                    <Link
                      to={buildRoomLink(cr, answer.criteria)}
                      className="mt-2 block rounded-lg bg-[#081c3b] py-2 text-center text-[12px] font-bold text-white hover:bg-[#0284c7] transition no-underline"
                    >
                      Alege această cameră
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          {answer.results.length > 0 && (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {answer.results.map((r, idx) => (
                <SmartResultCard
                  key={r.room_id}
                  result={r}
                  criteria={answer.criteria}
                  reduced={reduced}
                  index={idx}
                  selectedForCompare={compareIds.includes(r.room_id)}
                  onToggleCompare={toggleCompare}
                />
              ))}
            </div>
          )}

          {answer.results.length === 0 && alternatives.length > 0 && (
            <div className="space-y-4 pt-1">
              {alternatives.map((alt) => (
                <div
                  key={alt.change}
                  className="rounded-2xl border border-[#dce8f5] bg-[#f8fbff]/70 p-4 space-y-3"
                >
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#0284c7] shrink-0" />
                    <h4 className="m-0 text-[14px] font-extrabold text-[#081c3b]">
                      {alt.change}
                    </h4>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {alt.results.slice(0, 3).map((r, idx) => (
                      <SmartResultCard
                        key={`${alt.change}-${r.room_id}`}
                        result={r}
                        criteria={answer.criteria}
                        reduced={reduced}
                        index={idx}
                        selectedForCompare={compareIds.includes(r.room_id)}
                        onToggleCompare={toggleCompare}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
