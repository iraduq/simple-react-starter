import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  CalendarDays,
  Check,
  ChevronDown,
  Cpu,
  Info,
  Search,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { ApiError, apiFetch } from "../../lib/api";
import { humanizeError } from "../../lib/errorMessages";
import type { RoomUrgency } from "../../lib/useRoomHints";
import { ScarcityPill } from "./ScarcityBadge";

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
}

export interface SmartSearchResult {
  room_id: string;
  title: string;
  image_url: string | null;
  price_per_night: number;
  capacity?: number | null;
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
}

export interface SmartSearchAlternative {
  change: string;
  results: SmartSearchResult[];
}

export interface SmartSearchAnswer {
  engine: "ai" | "rules";
  understood: string[];
  notes?: string[];
  message: string | null;
  criteria?: SmartSearchCriteria | null;
  results: SmartSearchResult[];
  alternatives?: SmartSearchAlternative[];
}

const EXAMPLES: ReadonlyArray<string> = [
  "weekendul acesta pentru doi, cu balcon",
  "familie cu 2 copii, 4 nopți, buget total 2500 lei",
  "ocazie romantică cu jacuzzi și vedere la mare",
  "cea mai ieftină cameră pentru un cuplu",
  "cu animale de companie și mic dejun",
];

function formatShortDate(iso: string | null): string {
  if (!iso) return "";
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return iso;
  return `${m[3]}.${m[2]}.${m[1]}`;
}

function buildRoomLink(r: SmartSearchResult, criteria?: SmartSearchCriteria | null): string {
  const params = new URLSearchParams();
  if (r.check_in && r.check_out) {
    params.set("check_in", r.check_in);
    params.set("check_out", r.check_out);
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
        <circle
          cx="20"
          cy="20"
          r={radius}
          fill="none"
          stroke="#e2ecf7"
          strokeWidth="3.5"
        />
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
}: {
  result: SmartSearchResult;
  criteria?: SmartSearchCriteria | null;
  reduced: boolean;
  index: number;
}) {
  // Deschis implicit ca să fie vizibile imediat criteriile, dar pliabil cu „De ce această cameră”
  const [whyOpen, setWhyOpen] = useState(true);
  const matches = result.matches ?? [];
  const misses = result.misses ?? [];
  const hasDetails = matches.length > 0 || misses.length > 0;
  const showMatch = typeof result.match_percent === "number";

  return (
    <motion.article
      initial={reduced ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.25) }}
      className="flex flex-col overflow-hidden rounded-2xl border border-[#dce7f4] bg-white shadow-[0_12px_30px_-22px_rgba(8,28,59,0.2)] transition-colors hover:border-[#0284c7]/45"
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
              {formatShortDate(result.check_in)} – {formatShortDate(result.check_out)}
            </span>
          )}
        </div>
      ) : (
        result.check_in &&
        result.check_out && (
          <div className="border-b border-[#eef6ff] bg-[#f5f8fc] px-4 py-2 text-[11.5px] font-semibold text-[#133466] flex items-center gap-1.5">
            <CalendarDays size={13} className="text-[#0284c7]" />
            <span>
              {formatShortDate(result.check_in)} – {formatShortDate(result.check_out)}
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
            <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px]">
              <span className="font-extrabold text-[#0284c7] tabular-nums">
                {Math.round(result.price_per_night).toLocaleString("ro-RO")} RON / noapte
              </span>
              {typeof result.capacity === "number" && result.capacity > 0 && (
                <span className="inline-flex items-center gap-1 text-[12px] font-medium text-slate-500">
                  <Users size={12} className="text-[#0284c7]" />
                  {result.capacity} pers.
                </span>
              )}
            </div>
          </div>

          {showMatch && <MatchRing percent={result.match_percent as number} />}
        </div>

        {/* Indicator raritate / popularitate din rezultat (fără request suplimentar) */}
        <ScarcityPill
          urgency={result.urgency}
          label={result.left_label}
          booked24h={result.booked_24h}
          allowBookedOnly
          className="mt-2.5"
        />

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
              <ul className="m-0 mt-2 flex list-none flex-col gap-1.5 p-0 text-[12.5px]">
                {matches.map((m) => (
                  <li key={m} className="flex items-start gap-2 text-slate-700 leading-snug">
                    <Check size={14} className="mt-0.5 shrink-0 text-emerald-600" />
                    <span className="min-w-0 break-words">{m}</span>
                  </li>
                ))}
                {misses.map((m) => (
                  <li key={m} className="flex items-start gap-2 text-slate-400 leading-snug">
                    <X size={14} className="mt-0.5 shrink-0 text-slate-400" />
                    <span className="min-w-0 break-words">{m}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <Link
          to={buildRoomLink(result, criteria)}
          className="mt-4 block rounded-xl bg-gradient-to-r from-[#0f2950] to-[#0284c7] py-2.5 text-center text-[12.5px] font-bold text-white shadow-2xs transition hover:brightness-110 no-underline"
        >
          Vezi camera
        </Link>
      </div>
    </motion.article>
  );
}

/** Căutare în limbaj natural: oaspetele scrie ce vrea și vede de ce se potrivește fiecare cameră. */
export default function SmartSearch() {
  const reduced = Boolean(useReducedMotion());
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [answer, setAnswer] = useState<SmartSearchAnswer | null>(null);

  const run = async (text: string) => {
    const q = text.trim();
    if (q.length < 3 || busy) return;
    setQuery(q);
    setBusy(true);
    setError("");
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

  const notes = answer?.notes ?? [];
  const alternatives = answer?.alternatives ?? [];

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
            Căutare inteligentă de camere
          </span>
        </div>
        <span className="text-[11.5px] font-medium text-slate-500">
          Scrie natural: perioadă, buget, facilități sau atmosferă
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
            placeholder="Spune-ne ce cauți, cu cuvintele tale"
            className="h-12 w-full min-w-0 bg-transparent text-[14px] font-medium text-[#0f2950] placeholder:text-slate-400 outline-none"
          />
          {query && !busy && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setAnswer(null);
                setError("");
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
          {busy ? "Caut…" : "Caută cu AI"}
        </button>
      </form>

      {/* Exemple clicabile */}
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

      {/* Skeleton de încărcare */}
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

      {/* Rezultate */}
      {!busy && answer && (
        <div className="mt-5 space-y-4" aria-live="polite">
          {/* Rând „Am înțeles” + badge engine */}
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
                  <span>înțeles prin reguli</span>
                </>
              )}
            </span>

            <button
              type="button"
              onClick={() => setAnswer(null)}
              className="ml-auto border-0 bg-transparent text-[12px] font-bold text-[#0284c7] hover:text-[#0f2950] cursor-pointer"
            >
              Închide rezultatele
            </button>
          </div>

          {/* Note pentru cereri neverificabile */}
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

          {answer.results.length > 0 && (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {answer.results.map((r, idx) => (
                <SmartResultCard
                  key={r.room_id}
                  result={r}
                  criteria={answer.criteria}
                  reduced={reduced}
                  index={idx}
                />
              ))}
            </div>
          )}

          {/* Alternative „Ce se întâmplă dacă…” când results e gol */}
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
