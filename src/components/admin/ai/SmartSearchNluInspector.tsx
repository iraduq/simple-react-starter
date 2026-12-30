import { useState, type FormEvent } from "react";
import {
  Brain,
  CheckCircle2,
  Compass,
  Cpu,
  Loader2,
  Search,
  Sparkles,
  Tag,
  Wrench,
} from "lucide-react";
import { apiFetch, ApiError } from "../../../lib/api";
import { humanizeError } from "../../../lib/errorMessages";

interface ExplainSignal {
  token: string;
  category: string;
  mapped_to: string;
  reason: string;
}

interface SmartSearchExplain {
  intent?: string | null;
  budget_profile?: string | null;
  vibe?: string | null;
  exclusions?: string[];
  signals?: ExplainSignal[];
  tools_used?: string[];
  scoring_formula?: string;
}

interface ToolInsights {
  budget_tip?: string | null;
  best_coupon?: {
    code?: string;
    discount_percent?: number;
    description?: string;
  } | null;
  matched_db_facilities?: Array<{ name: string; category?: string }>;
  itinerary?: Array<{
    day: number;
    title: string;
    morning: string;
    afternoon: string;
    evening: string;
  }>;
}

interface SmartSearchDiagResponse {
  engine: "ai" | "rules";
  understood: string[];
  notes: string[];
  message: string | null;
  results: Array<{
    room_id: string;
    title: string;
    price_per_night: number;
    total_price?: number | null;
    total_price_after_coupon?: number | null;
    nights?: number | null;
    match_percent: number | null;
    why?: string | null;
  }>;
  alternatives: Array<{ change: string; results: Array<{ room_id: string; title: string }> }>;
  explain?: SmartSearchExplain | null;
  tool_insights?: ToolInsights | null;
}

const DEMO_QUERIES = [
  "nu prea am bani, am buget de 2200 lei, 3 persoane, 3 zile",
  "vin cu nevasta la aniversare, jacuzzi și vedere la mare",
  "lucrez remote de la mare, Wi-Fi bun, liniște și cafea",
  "familie cu 2 copii, 4 nopți, aproape de plajă, buget 2500 lei",
] as const;

export default function SmartSearchNluInspector() {
  const [query, setQuery] = useState<string>(DEMO_QUERIES[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SmartSearchDiagResponse | null>(null);

  const runDiagnostic = async (q: string) => {
    const trimmed = q.trim();
    if (trimmed.length < 3) {
      setError("Introdu o cerere de cel puțin 3 caractere.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<SmartSearchDiagResponse>("/rooms/search/smart", {
        method: "POST",
        body: JSON.stringify({ query: trimmed }),
      });
      setResult(data);
    } catch (err) {
      if (err instanceof ApiError && err.status === 429) {
        setError("Prea multe cereri de test. Încearcă din nou peste un minut.");
      } else {
        setError(humanizeError(err).message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runDiagnostic(query);
  };

  const explain = result?.explain ?? null;
  const insights = result?.tool_insights ?? null;

  return (
    <section
      aria-label="Diagnostic Căutare Colocvială și Tool Calling"
      className="rounded-2xl border border-[#dce7f4] bg-white p-5 sm:p-6 shadow-[0_12px_30px_-24px_rgba(8,28,59,0.2)] space-y-5"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0f2950] text-sky-300">
            <Brain size={17} />
          </span>
          <div>
            <h3 className="m-0 text-[16px] font-extrabold text-[#0f2950]">
              Diagnostic căutare colocvială (NLU &amp; Tool Calling)
            </h3>
            <p className="m-0 text-[12px] text-slate-500">
              Testează cum interpretează motorul AI cererile naturale ale oaspeților, ce semnale extrage și ce unelte apelează.
            </p>
          </div>
        </div>

        {result && (
          <span className="inline-flex items-center gap-1.5 self-start md:self-auto rounded-full border border-[#cce3f9] bg-[#eef6ff] px-3 py-1 text-[11.5px] font-bold text-[#0f2950]">
            {result.engine === "ai" ? (
              <Sparkles size={12} className="text-[#0284c7]" />
            ) : (
              <Cpu size={12} className="text-[#0284c7]" />
            )}
            {result.engine === "ai" ? "Motor AI + NLU" : "NLU colocvial (reguli)"}
          </span>
        )}
      </div>

      {/* Formular testare */}
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1 min-w-0">
          <Search
            size={15}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0284c7]"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            maxLength={300}
            placeholder="Scrie o cerere colocvială pentru analiză..."
            className="w-full rounded-xl border border-[#cce3f9] bg-[#f8fbff] pl-10 pr-3.5 py-2.5 text-[13.5px] text-[#081c3b] placeholder:text-slate-400 outline-none focus:border-[#0284c7] focus:bg-white transition-colors"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#081c3b] to-[#0284c7] px-5 py-2.5 text-[13px] font-bold text-white shadow-sm hover:opacity-95 disabled:opacity-60 cursor-pointer shrink-0"
        >
          {loading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
          {loading ? "Analizez..." : "Analizează cererea"}
        </button>
      </form>

      {/* Exemple rapide */}
      <div className="flex flex-wrap gap-1.5">
        {DEMO_QUERIES.map((sample) => (
          <button
            key={sample}
            type="button"
            disabled={loading}
            onClick={() => {
              setQuery(sample);
              void runDiagnostic(sample);
            }}
            className="rounded-full border border-[#dce7f4] bg-[#f8fbff] px-3 py-1 text-[11.5px] font-medium text-[#133466] hover:border-[#0284c7] hover:bg-[#eef6ff] transition-colors cursor-pointer disabled:opacity-50"
          >
            {sample}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-xl border border-[#f3c5bf] bg-[#fff4f2] px-4 py-3 text-[13px] text-[#a93c34]">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-4 pt-2 border-t border-[#e3edf8]">
          {/* Criterii înțelese + Unelte folosite */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            <div className="rounded-xl border border-[#e3edf8] bg-[#f8fbff] p-4 space-y-2.5">
              <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[#0284c7]">
                Criterii extrase ({result.understood.length})
              </span>
              <div className="flex flex-wrap gap-1.5">
                {result.understood.length > 0 ? (
                  result.understood.map((chip, idx) => (
                    <span
                      key={`${chip}-${idx}`}
                      className="rounded-full border border-[#cce3f9] bg-white px-2.5 py-0.5 text-[12px] font-semibold text-[#0f2950]"
                    >
                      {chip}
                    </span>
                  ))
                ) : (
                  <span className="text-[12px] text-slate-500">Niciun criteriu structurat detectat.</span>
                )}
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-[12px] text-slate-600">
                {explain?.intent && (
                  <span>
                    Intenție: <strong className="text-[#0f2950]">{explain.intent}</strong>
                  </span>
                )}
                {explain?.budget_profile && (
                  <span>
                    Profil buget: <strong className="text-[#0f2950]">{explain.budget_profile}</strong>
                  </span>
                )}
                {explain?.vibe && (
                  <span>
                    Atmosferă: <strong className="text-[#0f2950]">{explain.vibe}</strong>
                  </span>
                )}
              </div>
              {result.notes.length > 0 && (
                <p className="m-0 text-[11.5px] text-slate-500">
                  Neverificabile automat: <strong className="text-slate-700">{result.notes.join(", ")}</strong>
                </p>
              )}
            </div>

            <div className="rounded-xl border border-[#e3edf8] bg-[#f8fbff] p-4 space-y-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#0284c7]">
                <Wrench size={12} />
                <span>Unelte AI apelate ({explain?.tools_used?.length ?? 0})</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {explain?.tools_used && explain.tools_used.length > 0 ? (
                  explain.tools_used.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-lg border border-[#cce3f9] bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-[#0f2950]"
                    >
                      {tool}
                    </span>
                  ))
                ) : (
                  <span className="text-[12px] text-slate-500">Fără apeluri de unelte suplimentare.</span>
                )}
              </div>
              {explain?.scoring_formula && (
                <p className="m-0 text-[11.5px] text-slate-600 leading-relaxed">
                  <strong className="text-[#0f2950]">Formula:</strong> {explain.scoring_formula}
                </p>
              )}
            </div>
          </div>

          {/* Semnale colocviale recunoscute */}
          {explain?.signals && explain.signals.length > 0 && (
            <div className="space-y-2">
              <span className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                Semnale colocviale recunoscute ({explain.signals.length})
              </span>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {explain.signals.map((sig, idx) => (
                  <div
                    key={`${sig.token}-${idx}`}
                    className="rounded-xl border border-[#dce7f4] bg-white px-3.5 py-2.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-[12px]">
                      <span className="font-bold text-[#081c3b]">„{sig.token}”</span>
                      <span className="rounded-full bg-[#eef6ff] px-2 py-0.5 text-[10.5px] font-bold text-[#0284c7]">
                        {sig.mapped_to}
                      </span>
                    </div>
                    <p className="m-0 mt-1 text-[11.5px] text-slate-500 leading-snug">
                      {sig.reason}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Insights din unelte + Rezultate sumare */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            {(insights?.budget_tip ||
              insights?.best_coupon?.code ||
              (insights?.matched_db_facilities && insights.matched_db_facilities.length > 0)) && (
              <div className="rounded-xl border border-[#cce3f9] bg-[#eef6ff]/50 p-4 space-y-2.5">
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#0284c7]">
                  <Compass size={12} />
                  <span>Recomandări &amp; plan generat de unelte</span>
                </div>
                {insights?.budget_tip && (
                  <p className="m-0 text-[12.5px] font-semibold text-[#081c3b]">
                    {insights.budget_tip}
                  </p>
                )}
                {insights?.best_coupon?.code && (
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-[#cce3f9] bg-white px-2.5 py-0.5 text-[11.5px] font-bold text-[#0f2950]">
                    <Tag size={11} className="text-[#0284c7]" />
                    Cupon optim: {insights.best_coupon.code}
                    {insights.best_coupon.discount_percent
                      ? ` (−${insights.best_coupon.discount_percent}%)`
                      : ""}
                  </div>
                )}
                {insights?.matched_db_facilities && insights.matched_db_facilities.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {insights.matched_db_facilities.map((f) => (
                      <span
                        key={f.name}
                        className="rounded-full border border-[#dce7f4] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#133466]"
                      >
                        {f.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="rounded-xl border border-[#e3edf8] bg-white p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  Camere returnate ({result.results.length})
                </span>
                {result.alternatives.length > 0 && (
                  <span className="text-[11px] font-semibold text-[#0284c7]">
                    +{result.alternatives.length} scenarii alternative
                  </span>
                )}
              </div>

              {result.results.length > 0 ? (
                <ul className="m-0 list-none p-0 space-y-1.5">
                  {result.results.slice(0, 4).map((r) => {
                    const price =
                      r.total_price_after_coupon ?? r.total_price ?? r.price_per_night;
                    return (
                      <li
                        key={r.room_id}
                        className="flex items-center justify-between gap-2 rounded-lg bg-[#f8fbff] px-3 py-1.5 text-[12.5px]"
                      >
                        <span className="flex items-center gap-1.5 font-bold text-[#081c3b] truncate">
                          <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                          <span className="truncate">{r.title}</span>
                        </span>
                        <span className="shrink-0 font-bold text-[#0f2950] tabular-nums">
                          {Math.round(price).toLocaleString("ro-RO")} RON
                          {r.match_percent != null ? ` · ${r.match_percent}%` : ""}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="m-0 text-[12.5px] text-slate-600">
                  {result.message || "Nicio cameră nu îndeplinește strict criteriile."}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
