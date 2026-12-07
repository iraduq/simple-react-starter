import { useState } from "react";
import { Sparkles } from "lucide-react";
import { apiFetch } from "../../../lib/api";

interface ReviewAnalysis {
  source: "llm" | "rules";
  aspects: { aspect: string; sentiment: string; quote: string }[];
  suggested_reply: string | null;
}

const TONE: Record<string, string> = {
  positive: "border-emerald-200 bg-emerald-50 text-emerald-800",
  neutral: "border-slate-200 bg-slate-50 text-slate-700",
  negative: "border-rose-200 bg-rose-50 text-rose-800",
};

/** Propune un răspuns în câmpul de text; publicarea rămâne decizia personalului. */
export default function ReviewAiAssist({
  reviewId,
  onSuggest,
}: {
  reviewId: string;
  onSuggest: (text: string) => void;
}) {
  const [analysis, setAnalysis] = useState<ReviewAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const run = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await apiFetch<ReviewAnalysis>(`/reviews/${reviewId}/ai-analysis`, { method: "POST" });
      setAnalysis(result);
      if (result.suggested_reply) onSuggest(result.suggested_reply);
      else setError("Asistentul AI nu este disponibil acum. Folosește un șablon rapid.");
    } catch {
      setError("Analiza nu a reușit. Încearcă din nou.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => void run()}
        disabled={loading}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-violet-200 bg-violet-50 text-violet-800 text-[11px] font-bold transition cursor-pointer disabled:opacity-50"
      >
        <Sparkles size={12} />
        {loading ? "Se analizează..." : "Propune răspuns cu AI"}
      </button>
      {analysis && analysis.aspects.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {analysis.aspects.map((a) => (
            <span
              key={`${a.aspect}-${a.quote}`}
              title={a.quote}
              className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${TONE[a.sentiment] ?? TONE.neutral}`}
            >
              {a.aspect.replace("_", " și ")}
            </span>
          ))}
        </div>
      )}
      {error && <p className="text-[11px] text-rose-600">{error}</p>}
    </div>
  );
}
