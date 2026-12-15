import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AlertCircle, Star } from "lucide-react";
import { apiFetch, ApiError } from "../lib/api";
import { humanizeError } from "../lib/errorMessages";
import { Alert, Banner } from "../components/feedback";

const LABELS = ["Foarte slab", "Slab", "În regulă", "Bine", "Excelent"];

/** Părerea oaspetelui în timpul șederii; o notă slabă ajunge imediat la recepție. */
export default function StayFeedback() {
  const { code = "" } = useParams();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [done, setDone] = useState<{ case_opened: boolean; message: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating) return;
    setBusy(true);
    setError("");
    setNotFound(false);
    try {
      setDone(
        await apiFetch<{ case_opened: boolean; message: string }>("/api/stay-feedback", {
          method: "POST",
          body: JSON.stringify({ booking_code: code, rating, comment: comment.trim() || undefined }),
        }),
      );
    } catch (err: unknown) {
      if (err instanceof ApiError && err.status === 404) {
        setNotFound(true);
        setError("Nu găsim rezervarea cu acest cod.");
      } else {
        setError(humanizeError(err, "feedback").message);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f5f8fc] px-4 pt-28 pb-16 font-sans text-[#0f2950]">
      <div className="mx-auto max-w-[480px] rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-[0_22px_54px_-26px_rgba(19,52,102,0.18)]">
        {!code.trim() || notFound ? (
          <div role="alert" className="text-center py-4">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              <AlertCircle size={22} />
            </div>
            <h1 className="m-0 mb-2 text-[21px] font-extrabold text-[#0f2950]">
              Nu găsim rezervarea cu acest cod
            </h1>
            <p className="m-0 mb-6 text-[13.5px] text-slate-600">
              Verifică linkul primit pe email sau consultă lista rezervărilor tale din cont.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                to="/rezervarile-mele"
                className="inline-flex items-center justify-center rounded-xl bg-[#0f2950] px-5 py-2.5 text-[13px] font-bold text-white no-underline hover:bg-[#0284c7] transition-colors"
              >
                Vezi rezervările mele
              </Link>
              <Link
                to="/"
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-[13px] font-bold text-[#0f2950] no-underline hover:bg-slate-50 transition-colors"
              >
                Înapoi acasă
              </Link>
            </div>
          </div>
        ) : done ? (
          <div className="space-y-4">
            <Alert
              variant={done.case_opened ? "warning" : "success"}
              title={done.case_opened ? "Ne pare rău" : "Mulțumim!"}
              message={done.message}
            />
            <div className="text-center pt-1">
              <Link to="/" className="font-bold text-[#0369a1]">Înapoi la site</Link>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="flex flex-col gap-5">
            <div>
              <h1 className="m-0 text-[22px] font-extrabold">Cum vi se pare șederea?</h1>
              <p className="m-0 mt-1 text-[13.5px] text-slate-500">Rezervarea {code.toUpperCase()}. Durează 10 secunde.</p>
            </div>
            <div role="radiogroup" aria-label="Nota" className="flex justify-between gap-1">
              {LABELS.map((label, i) => {
                const value = i + 1;
                const on = value <= rating;
                return (
                  <button
                    key={label}
                    type="button"
                    role="radio"
                    aria-checked={rating === value}
                    aria-label={`${value} din 5: ${label}`}
                    onClick={() => setRating(value)}
                    className="flex-1 grid place-items-center gap-1 rounded-xl border-0 bg-transparent py-2 cursor-pointer"
                  >
                    <Star size={30} className={on ? "fill-amber-400 text-amber-400" : "text-slate-300"} />
                    <span className="text-[10.5px] font-semibold text-slate-500">{label}</span>
                  </button>
                );
              })}
            </div>
            <label className="flex flex-col gap-1.5 text-[12px] font-bold uppercase tracking-wider text-slate-500">
              Ce putem face mai bine? (opțional)
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                maxLength={2000}
                rows={4}
                className="rounded-xl border border-slate-200 p-3 text-[14px] font-medium normal-case tracking-normal text-[#0f2950] outline-none focus:border-[#0284c7]"
              />
            </label>
            {error && (
              <Banner variant="error" title="Nu am putut trimite părerea" message={error} />
            )}
            <button
              type="submit"
              disabled={busy || !rating}
              className="h-12 rounded-xl border-0 bg-[#133466] text-[14px] font-bold text-white cursor-pointer disabled:opacity-50"
            >
              {busy ? "Se trimite…" : "Trimite"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
