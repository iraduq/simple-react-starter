import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, Minus, Sparkles } from "lucide-react";
import { apiFetch } from "../../lib/api";

type Result = {
  room_id: string;
  title: string;
  image_url: string | null;
  price_per_night: number;
  matches: string[];
  misses: string[];
  check_in: string | null;
  check_out: string | null;
};
type Answer = { engine: "ai" | "rules"; understood: string[]; message: string | null; results: Result[] };

const EXAMPLES = [
  "ceva liniștit pentru doi, cu balcon, sub 400 de lei, după 15 iulie",
  "familie cu 2 copii, 15-18 august, maxim 600 de lei",
  "pentru un cuplu, cu vedere la mare",
];

const roomLink = (r: Result) =>
  `/camere/${r.room_id}${r.check_in ? `?check_in=${r.check_in}&check_out=${r.check_out}` : ""}`;

/** Căutare în limbaj natural: oaspetele scrie ce vrea și vede de ce se potrivește fiecare cameră. */
export default function SmartSearch() {
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [answer, setAnswer] = useState<Answer | null>(null);

  const run = async (text: string) => {
    const q = text.trim();
    if (q.length < 3 || busy) return;
    setQuery(q);
    setBusy(true);
    setError("");
    try {
      setAnswer(await apiFetch<Answer>("/rooms/search/smart", { method: "POST", body: JSON.stringify({ query: q }) }));
    } catch (err) {
      setAnswer(null);
      setError((err instanceof Error && err.message) || "Nu am putut face căutarea. Încearcă din nou.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-label="Căutare inteligentă" className="mb-10 rounded-3xl border border-sky-200/80 bg-sky-50/60 p-4 sm:p-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void run(query);
        }}
        className="flex flex-col sm:flex-row gap-2.5"
      >
        <label className="flex-1 flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-white px-4">
          <Sparkles size={18} className="shrink-0 text-[#0284c7]" />
          <span className="sr-only">Descrie camera dorită</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            maxLength={300}
            placeholder="Spune-ne ce cauți, cu cuvintele tale"
            className="h-12 w-full min-w-0 bg-transparent text-[14px] font-medium text-[#0f2950] outline-none"
          />
        </label>
        <button
          type="submit"
          disabled={busy || query.trim().length < 3}
          className="h-12 rounded-2xl border-0 bg-[#0f2950] px-6 text-[13.5px] font-bold text-white cursor-pointer disabled:opacity-50"
        >
          {busy ? "Caut…" : "Caută cu AI"}
        </button>
      </form>

      {!answer && (
        <div className="mt-3 flex flex-wrap gap-2">
          {EXAMPLES.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => void run(example)}
              className="rounded-full border border-sky-200 bg-white px-3 py-1.5 text-left text-[12px] font-semibold text-[#0369a1] cursor-pointer"
            >
              {example}
            </button>
          ))}
        </div>
      )}

      {error && <p role="alert" className="m-0 mt-3 text-[13px] font-semibold text-rose-600">{error}</p>}

      {answer && (
        <div className="mt-4" aria-live="polite">
          <div className="flex flex-wrap items-center gap-2 text-[12px] text-slate-500">
            <span className="font-bold">Am înțeles:</span>
            {answer.understood.length === 0 && <span>nu am recunoscut criterii, îți arăt toate camerele.</span>}
            {answer.understood.map((chip) => (
              <span key={chip} className="rounded-full bg-white border border-slate-200 px-2.5 py-1 font-semibold text-[#0f2950]">
                {chip}
              </span>
            ))}
            <button type="button" onClick={() => setAnswer(null)} className="ml-auto border-0 bg-transparent font-bold text-[#0369a1] cursor-pointer">
              Închide rezultatele
            </button>
          </div>
          {answer.message && <p className="m-0 mt-3 text-[13.5px] font-semibold text-[#0f2950]">{answer.message}</p>}
          <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {answer.results.map((r) => (
              <article key={r.room_id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4">
                {r.image_url && <img src={r.image_url} alt="" loading="lazy" className="mb-3 h-36 w-full rounded-xl object-cover" />}
                <h3 className="m-0 text-[15px] font-extrabold text-[#0f2950]">{r.title}</h3>
                <p className="m-0 text-[13px] font-bold text-[#0369a1]">{Math.round(r.price_per_night)} RON / noapte</p>
                <ul className="m-0 mt-2.5 flex flex-1 list-none flex-col gap-1.5 p-0 text-[12.5px]">
                  {r.matches.map((m) => (
                    <li key={m} className="flex gap-2 text-slate-700">
                      <Check size={14} className="mt-0.5 shrink-0 text-emerald-600" />
                      {m}
                    </li>
                  ))}
                  {r.misses.map((m) => (
                    <li key={m} className="flex gap-2 text-slate-400">
                      <Minus size={14} className="mt-0.5 shrink-0" />
                      {m}
                    </li>
                  ))}
                </ul>
                <Link to={roomLink(r)} className="mt-3 rounded-xl bg-sky-50 py-2 text-center text-[12.5px] font-bold text-[#0369a1] no-underline">
                  Vezi camera
                </Link>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
