import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  Brain,
  CalendarDays,
  Check,
  ChevronDown,
  Compass,
  Cpu,
  Info,
  Scale,
  Search,
  Sparkles,
  Star,
  Tag,
  TrendingDown,
  Users,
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

export interface SmartSearchResult {
  room_id: string;
  title: string;
  image_url: string | null;
  price_per_night: number;
  stay_total_ron?: number | null;
  final_stay_total_ron?: number | null;
  nights?: number | null;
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

export interface SmartSearchExplainSignal {
  token: string;
  category: string;
  mapped_to: string;
  reason: string;
}

export interface SmartSearchItinerary {
  places_available?: string[];
  beach_spot_from_ron?: number;
  estimated_extras_total_ron?: number;
  estimated_full_vacation_ron?: number | null;
  days?: Array<{ day: number; date: string; plan: string; estimated_extras_ron: number }>;
}

export interface SmartSearchAnswer {
  engine: "ai" | "rules";
  understood: string[];
  notes?: string[];
  message: string | null;
  criteria?: SmartSearchCriteria | null;
  results: SmartSearchResult[];
  alternatives?: SmartSearchAlternative[];
  tool_insights?: {
    budget_tip?: string | null;
    best_coupon?: SmartSearchCoupon | null;
    matched_db_facilities?: string[];
    itinerary?: SmartSearchItinerary | null;
  } | null;
  explain?: {
    intent?: string;
    budget_profile?: string;
    vibe?: string | null;
    exclusions?: string[];
    signals?: SmartSearchExplainSignal[];
    tools_used?: string[];
    scoring_formula?: string;
  } | null;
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
  "lucrez remote de la mare, Wi-Fi bun, liniște și cafea",
];

function formatShortDate(iso: string | null): string {
  if (!iso) return "";
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return iso;
  return `${m[3]}.${m[2]}`;
}

function buildRoomLink(
  r: Pick<SmartSearchResult, "room_id" | "check_in" | "check_out">,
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
  const qs = params.toString();
  return `/camere/${r.room_id}${qs ? `?${qs}` : ""}`;
}

function MatchRing({ percent }: { percent: number }) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const radius = 16;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative flex h-11 w-11 shrink-0 items-center justify-center"
      title={`Potrivire ${clamped}%`}
      aria-label={`Potrivire ${clamped}%`}
    >
      <svg viewBox="0 0 40 40" className="h-11 w-11 -rotate-90" aria-hidden="true">
        <circle cx="20" cy="20" r={radius} fill="none" stroke="#e2ecf7" strokeWidth="3.5" />
        <circle
          cx="20"
          cy="20"
          r={radius}
          fill="none"
          stroke={clamped >= 75 ? "#0284c7" : "#0f2950"}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute text-[10.5px] font-extrabold text-[#0f2950] tabular-nums">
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
  const [whyOpen, setWhyOpen] = useState(true);
  const matches = result.matches ?? [];
  const misses = result.misses ?? [];
  const hasDetails = matches.length > 0 || misses.length > 0;
  const showMatch = typeof result.match_percent === "number";

  const nights = result.nights ?? criteria?.nights ?? 2;
  const stayTotal = result.stay_total_ron ?? Math.round(result.price_per_night * nights);
  const finalStayTotal = result.final_stay_total_ron ?? stayTotal;
  const hasCouponDiscount = Boolean(result.best_coupon && finalStayTotal < stayTotal);

  return (
    <motion.article
      initial={reduced ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.25) }}
      className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-[0_12px_30px_-22px_rgba(8,28,59,0.2)] transition-colors ${
        selectedForCompare ? "border-[#0284c7] ring-2 ring-[#0284c7]/20" : "border-[#dce7f4] hover:border-[#0284c7]/45"
      }`}
    >
      {result.image_url ? (
        <div className="relative h-40 w-full overflow-hidden bg-[#eef6ff]">
          <img
            src={result.image_url}
            alt={result.title}
            loading="lazy"
            className="h-full w-full object-cover"
          />
          {result.check_in && result.check_out && (
            <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#081c3b]/85 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
              <CalendarDays size={12} className="text-sky-300" />
              {formatShortDate(result.check_in)} – {formatShortDate(result.check_out)} · {nights}{" "}
              {nights === 1 ? "noapte" : "nopți"}
            </span>
          )}
        </div>
      ) : (
        result.check_in &&
        result.check_out && (
          <div className="border-b border-[#eef6ff] bg-[#f5f8fc] px-4 py-2 text-[11.5px] font-semibold text-[#133466] flex items-center gap-1.5">
            <CalendarDays size={13} className="text-[#0284c7]" />
            <span>
              {formatShortDate(result.check_in)} – {formatShortDate(result.check_out)} · {nights}{" "}
              {nights === 1 ? "noapte" : "nopți"}
            </span>
          </div>
        )
      )}

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="m-0 text-[15.5px] font-extrabold leading-snug text-[#0f2950] break-words">
              {result.title}
            </h3>

            {/* Preț TOTAL SEJUR (fără preț per zi pe card!) */}
            <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              {hasCouponDiscount && (
                <span className="text-[12px] font-semibold text-slate-400 line-through tabular-nums">
                  {Math.round(stayTotal).toLocaleString("ro-RO")} RON
                </span>
              )}
              <span className="text-[18px] font-extrabold text-[#0284c7] tabular-nums">
                {Math.round(finalStayTotal).toLocaleString("ro-RO")} RON
              </span>
              <span className="text-[11.5px] font-semibold text-slate-500">
                total {nights} {nights === 1 ? "noapte" : "nopți"}
              </span>
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              {result.best_coupon && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#cde0f3] bg-[#eef6ff] px-2 py-0.5 text-[10.5px] font-bold text-[#0369a1]">
                  <Tag size={10} />
                  {result.best_coupon.code} ({result.best_coupon.label})
                </span>
              )}
              {typeof result.budget_remaining_ron === "number" && result.budget_remaining_ron >= 0 && (
                <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10.5px] font-bold text-emerald-700 tabular-nums">
                  −{Math.round(result.budget_remaining_ron).toLocaleString("ro-RO")} RON rezervă din buget
                </span>
              )}
              {typeof result.capacity === "number" && result.capacity > 0 && (
                <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-slate-500">
                  <Users size={11.5} className="text-[#0284c7]" />
                  {result.capacity} pers.
                </span>
              )}
            </div>
          </div>

          {showMatch && <MatchRing percent={result.match_percent as number} />}
        </div>

        <ScarcityPill
          urgency={result.urgency}
          label={result.left_label}
          booked24h={result.booked_24h}
          allowBookedOnly
          className="mt-2.5"
        />

        {result.cheaper_window && (
          <Link
            to={buildRoomLink(result, criteria, {
              check_in: result.cheaper_window.check_in,
              check_out: result.cheaper_window.check_out,
            })}
            className="mt-2 inline-flex items-center gap-1.5 rounded-xl border border-[#cde0f3] bg-[#f4f9ff] px-2.5 py-1.5 text-[11.5px] font-bold text-[#0369a1] hover:border-[#0284c7] hover:bg-[#eef6ff] transition no-underline"
          >
            <TrendingDown size={13} className="shrink-0 text-[#0284c7]" />
            <span>{result.cheaper_window.label}</span>
          </Link>
        )}

        {result.why && (
          <p className="m-0 mt-2.5 rounded-xl bg-[#f5f8fc] px-3 py-2 text-[12.5px] leading-relaxed text-[#133466] border border-[#e3edf8]">
            {result.why}
          </p>
        )}

        {hasDetails && (
          <div className="mt-3 flex-1">
            <button
              type="button"
              onClick={() => setWhyOpen((prev) => !prev)}
              aria-expanded={whyOpen}
              className="inline-flex items-center gap-1.5 border-0 bg-transparent p-0 text-[12px] font-bold text-[#0284c7] hover:text-[#0f2950] transition-colors cursor-pointer"
            >
              <span>De ce această cameră</span>
              <ChevronDown
                size={14}
                className={`transition-transform duration-200 ${whyOpen ? "rotate-180" : ""}`}
              />
            </button>

            {whyOpen && (
              <ul className="m-0 mt-2 flex list-none flex-col gap-1.5 p-0 text-[12px]">
                {matches.map((m) => (
                  <li key={m} className="flex items-start gap-2 text-slate-700 leading-snug">
                    <Check size={13.5} className="mt-0.5 shrink-0 text-emerald-600" />
                    <span className="min-w-0 break-words">{m}</span>
                  </li>
                ))}
                {misses.map((m) => (
                  <li key={m} className="flex items-start gap-2 text-slate-400 leading-snug">
                    <X size={13.5} className="mt-0.5 shrink-0 text-slate-400" />
                    <span className="min-w-0 break-words">{m}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="mt-4 flex items-center gap-2">
          <Link
            to={buildRoomLink(result, criteria)}
            className="flex-1 rounded-xl bg-gradient-to-r from-[#0f2950] to-[#0284c7] py-2.5 text-center text-[12.5px] font-bold text-white shadow-2xs transition hover:brightness-110 no-underline"
          >
            Rezervă sejurul
          </Link>
          <button
            type="button"
            onClick={() => onToggleCompare(result.room_id)}
            className={`inline-flex h-[38px] items-center gap-1 rounded-xl border px-3 text-[12px] font-bold transition cursor-pointer ${
              selectedForCompare
                ? "border-[#081c3b] bg-[#081c3b] text-white"
                : "border-[#cde0f3] bg-[#f4f9ff] text-[#0f2950] hover:border-[#0284c7]"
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

/** Căutare inteligentă colocvială cu preț total sejur, comparator și Explainable AI. */
export default function SmartSearch() {
  const reduced = Boolean(useReducedMotion());
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [answer, setAnswer] = useState<SmartSearchAnswer | null>(null);
  const [explainOpen, setExplainOpen] = useState(false);
  const [itineraryOpen, setItineraryOpen] = useState(false);

  // Room Comparator state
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
    const first = answer.results.find((r) => compareIds.includes(r.room_id));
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
  const explain = answer?.explain;
  const insights = answer?.tool_insights;

  return (
    <section
      aria-label="Căutare inteligentă"
      className="mb-10 rounded-3xl border border-[#cce3f9] bg-gradient-to-br from-[#eef6ff] via-[#f5f8fc] to-white p-4 sm:p-6 shadow-[0_14px_38px_-24px_rgba(8,28,59,0.16)]"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#0f2950] text-sky-300">
            <Sparkles size={14} />
          </span>
          <span className="text-[12px] font-extrabold uppercase tracking-[0.14em] text-[#133466]">
            Căutare inteligentă de camere · NLU Colocvial
          </span>
        </div>
        <span className="text-[11.5px] font-medium text-slate-500">
          Scrie absolut natural: „n-am bani”, „buget 2500 lei pe 5 zile”, „cu nevasta la aniversare”
        </span>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void run(query);
        }}
        className="flex flex-col sm:flex-row gap-2.5"
      >
        <label className="flex-1 flex items-center gap-2.5 rounded-2xl border border-[#cce3f9] bg-white px-4 focus-within:border-[#0284c7] focus-within:ring-2 focus-within:ring-[#0284c7]/15 transition">
          <Search size={17} className="shrink-0 text-[#0284c7]" />
          <span className="sr-only">Descrie camera dorită</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            maxLength={300}
            placeholder="Spune-ne ce cauți, exact cum ai vorbi cu un prieten…"
            className="h-12 w-full min-w-0 bg-transparent text-[14px] font-medium text-[#0f2950] placeholder:text-slate-400 outline-none"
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
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 border-0 cursor-pointer"
            >
              <X size={13} />
            </button>
          )}
        </label>
        <button
          type="submit"
          disabled={busy || query.trim().length < 3}
          className="h-12 rounded-2xl border-0 bg-gradient-to-r from-[#081c3b] via-[#133466] to-[#0284c7] px-6 text-[13.5px] font-bold text-white shadow-sm transition hover:brightness-110 cursor-pointer disabled:opacity-50 shrink-0"
        >
          {busy ? "Analizez…" : "Caută cu AI"}
        </button>
      </form>

      {/* Exemple colocviale clicabile */}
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
        <div className="mt-5 space-y-3" role="status" aria-live="polite" aria-label="Se caută camere potrivite">
          <div className="flex flex-wrap gap-2">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className={`h-7 w-28 rounded-full bg-[#dcebfa] ${reduced ? "" : "animate-pulse"}`}
              />
            ))}
          </div>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className={`h-64 rounded-2xl border border-[#dce7f4] bg-white p-4 space-y-3 ${reduced ? "" : "animate-pulse"}`}
              >
                <div className="h-32 w-full rounded-xl bg-[#eef6ff]" />
                <div className="h-4 w-3/4 rounded bg-[#e2ecf7]" />
                <div className="h-3.5 w-1/2 rounded bg-[#eef6ff]" />
                <div className="h-9 w-full rounded-xl bg-[#eef6ff]" />
              </div>
            ))}
          </div>
        </div>
      )}

      {!busy && answer && (
        <div className="mt-5 space-y-4" aria-live="polite">
          {/* Rând „Am înțeles” + badge engine + Explainable AI toggle */}
          <div className="flex flex-wrap items-center gap-2 text-[12px] text-slate-600">
            <span className="font-bold text-[#0f2950]">Am înțeles:</span>
            {answer.understood.length === 0 && (
              <span>nu am recunoscut criterii specifice, îți arăt cele mai bune opțiuni.</span>
            )}
            {answer.understood.map((chip, idx) => (
              <motion.span
                key={chip}
                initial={reduced ? false : { opacity: 0, scale: 0.92, y: 4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.22, delay: Math.min(idx * 0.04, 0.35) }}
                className="rounded-full border border-[#cce3f9] bg-white px-2.5 py-1 font-semibold text-[#0f2950] shadow-2xs"
              >
                {chip}
              </motion.span>
            ))}

            <span className="inline-flex items-center gap-1 rounded-full border border-[#cce3f9] bg-[#eef6ff] px-2.5 py-1 text-[11px] font-bold text-[#0284c7]">
              {answer.engine === "ai" ? (
                <>
                  <Sparkles size={11} />
                  <span>înțeles de AI</span>
                </>
              ) : (
                <>
                  <Cpu size={11} />
                  <span>NLU colocvial</span>
                </>
              )}
            </span>

            {explain && (
              <button
                type="button"
                onClick={() => setExplainOpen((v) => !v)}
                className="inline-flex items-center gap-1 rounded-full border border-[#bfd7f0] bg-white px-2.5 py-1 text-[11px] font-bold text-[#081c3b] hover:border-[#0284c7] hover:bg-[#eef6ff] transition cursor-pointer"
              >
                <Brain size={11.5} className="text-[#0284c7]" />
                <span>Cum a gândit AI-ul</span>
                <ChevronDown size={11.5} className={`transition-transform ${explainOpen ? "rotate-180" : ""}`} />
              </button>
            )}

            {insights?.itinerary?.days && insights.itinerary.days.length > 0 && (
              <button
                type="button"
                onClick={() => setItineraryOpen((v) => !v)}
                className="inline-flex items-center gap-1 rounded-full border border-[#bfd7f0] bg-white px-2.5 py-1 text-[11px] font-bold text-[#0369a1] hover:border-[#0284c7] hover:bg-[#eef6ff] transition cursor-pointer"
              >
                <Compass size={11.5} className="text-[#0284c7]" />
                <span>Plan de vacanță & buget</span>
                <ChevronDown size={11.5} className={`transition-transform ${itineraryOpen ? "rotate-180" : ""}`} />
              </button>
            )}

            <button
              type="button"
              onClick={() => setAnswer(null)}
              className="ml-auto border-0 bg-transparent text-[12px] font-bold text-[#0284c7] hover:text-[#0f2950] cursor-pointer"
            >
              Închide rezultatele
            </button>
          </div>

          {/* Recomandare buget din budget_stay_optimizer */}
          {insights?.budget_tip && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-[#cde0f3] bg-white px-4 py-3 text-[13px] font-semibold text-[#081c3b]">
              <Sparkles size={15} className="mt-0.5 shrink-0 text-[#0284c7]" />
              <span>{insights.budget_tip}</span>
            </div>
          )}

          {/* Explainable AI Panel („Cum a gândit AI-ul căutarea”) */}
          {explainOpen && explain && (
            <div className="rounded-2xl border border-[#cde0f3] bg-white p-4 space-y-3 text-[12.5px]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#edf3fa] pb-2.5">
                <div className="flex items-center gap-2 font-extrabold text-[#081c3b]">
                  <Brain size={15} className="text-[#0284c7]" />
                  <span>Transparență AI (Explainable NLU & Tool Calling)</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(explain.tools_used ?? []).map((t) => (
                    <span
                      key={t}
                      className="rounded-md border border-[#d4e4f5] bg-[#f4f9ff] px-2 py-0.5 font-mono text-[10.5px] font-bold text-[#0369a1]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {explain.signals && explain.signals.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {explain.signals.map((s, i) => (
                    <div
                      key={`${s.token}-${i}`}
                      className="rounded-xl border border-[#e6eff8] bg-[#f8fbff] px-3 py-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11.5px] font-bold text-[#081c3b]">
                          „{s.token}”
                        </span>
                        <span className="rounded-full bg-[#eef6ff] px-2 py-0.5 text-[10px] font-bold text-[#0284c7]">
                          {s.mapped_to}
                        </span>
                      </div>
                      <p className="m-0 mt-1 text-[11px] text-slate-500">{s.reason}</p>
                    </div>
                  ))}
                </div>
              )}

              {explain.scoring_formula && (
                <p className="m-0 text-[11.5px] text-slate-500">{explain.scoring_formula}</p>
              )}
            </div>
          )}

          {/* Plan de vacanță estimat din stay_itinerary_planner */}
          {itineraryOpen && insights?.itinerary?.days && (
            <div className="rounded-2xl border border-[#cde0f3] bg-white p-4 space-y-3 text-[12.5px]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#edf3fa] pb-2.5">
                <div className="flex items-center gap-2 font-extrabold text-[#081c3b]">
                  <Compass size={15} className="text-[#0284c7]" />
                  <span>Plan orientativ de sejur (din locațiile și meniurile reale Hotel Radu)</span>
                </div>
                {typeof insights.itinerary.estimated_full_vacation_ron === "number" && (
                  <span className="rounded-full border border-[#cde0f3] bg-[#eef6ff] px-3 py-0.5 text-[11.5px] font-bold text-[#0369a1] tabular-nums">
                    Buget complet estimat (cazare + mese/plajă): ~
                    {Math.round(insights.itinerary.estimated_full_vacation_ron).toLocaleString("ro-RO")} RON
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {insights.itinerary.days.map((d) => (
                  <div key={d.day} className="rounded-xl border border-[#e6eff8] bg-[#f8fbff] p-3">
                    <div className="flex items-center justify-between text-[11.5px] font-bold text-[#0369a1]">
                      <span>Ziua {d.day} ({formatShortDate(d.date)})</span>
                      <span className="tabular-nums">~{Math.round(d.estimated_extras_ron)} RON extra</span>
                    </div>
                    <p className="m-0 mt-1 text-[12px] text-[#081c3b] leading-snug">{d.plan}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {notes.length > 0 && (
            <div className="flex items-start gap-2 rounded-xl border border-slate-200/90 bg-white/85 px-3.5 py-2 text-[12px] text-slate-600">
              <Info size={14} className="mt-0.5 shrink-0 text-[#0284c7]" />
              <span>
                <strong className="font-semibold text-[#0f2950]">Nu pot verifica:</strong>{" "}
                {notes.join(", ")}
              </span>
            </div>
          )}

          {answer.message && (
            <p className="m-0 rounded-2xl border border-[#cce3f9] bg-white px-4 py-3 text-[13.5px] font-semibold text-[#0f2950]">
              {answer.message}
            </p>
          )}

          {/* Bara de comparare camere (când utilizatorul a bifat 2–3 camere) */}
          {compareIds.length >= 2 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0284c7]/40 bg-[#eef6ff] px-4 py-3">
              <div className="flex items-center gap-2 text-[13px] font-bold text-[#081c3b]">
                <Scale size={15} className="text-[#0284c7]" />
                <span>{compareIds.length} camere selectate pentru comparație side-by-side</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCompareIds([]);
                    setCompareData(null);
                  }}
                  className="rounded-xl border border-[#cde0f3] bg-white px-3 py-1.5 text-[12px] font-bold text-slate-600 hover:text-[#081c3b] cursor-pointer"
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

          {/* Tabel comparație side-by-side */}
          {compareData && compareData.rooms.length >= 2 && (
            <div className="rounded-2xl border border-[#cde0f3] bg-white p-4 space-y-3 overflow-x-auto">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="m-0 text-[14px] font-extrabold text-[#081c3b]">
                  Comparație directă ({compareData.nights} nopți · {formatShortDate(compareData.check_in)} –{" "}
                  {formatShortDate(compareData.check_out)})
                </h4>
                <button
                  type="button"
                  onClick={() => setCompareData(null)}
                  className="border-0 bg-transparent text-[12px] font-bold text-[#0284c7] cursor-pointer"
                >
                  Închide comparația
                </button>
              </div>
              <p className="m-0 rounded-xl bg-[#f4f9ff] px-3 py-2 text-[12.5px] font-semibold text-[#0369a1]">
                {compareData.verdict}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {compareData.rooms.map((cr) => (
                  <div key={cr.room_id} className="rounded-xl border border-[#e3edf7] bg-[#fafdff] p-3.5 space-y-2">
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
                      <div className="pt-1 border-t border-[#e6eff8]">
                        <span className="block text-[10.5px] font-bold uppercase text-slate-400 mb-1">
                          Dotări în plus față de celelalte:
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {cr.unique_facilities.slice(0, 5).map((uf) => (
                            <span
                              key={uf}
                              className="rounded-md bg-[#eef6ff] px-2 py-0.5 text-[10.5px] font-semibold text-[#0369a1]"
                            >
                              {uf}
                            </span>
                          ))}
                        </div>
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
              <h3 className="m-0 text-[15px] font-extrabold text-[#0f2950]">
                Ce se întâmplă dacă…
              </h3>
              {alternatives.map((alt) => (
                <div
                  key={alt.change}
                  className="rounded-2xl border border-[#cce3f9] bg-white/90 p-4 space-y-3"
                >
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#0284c7] shrink-0" />
                    <h4 className="m-0 text-[14px] font-bold text-[#133466]">
                      {alt.change}
                    </h4>
                  </div>
                  <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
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
