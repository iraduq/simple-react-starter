import { useState } from "react";
import { ArrowUpRight, Check, Copy, Gift, Loader2, Star } from "lucide-react";
import { apiFetch } from "../../lib/api";

export type ReviewPromptData = {
  booking_id: string;
  booking_code: string;
  room_id: string;
  room_title: string;
  check_out: string;
};

export type ReturnPromoData = {
  code: string;
  discount_percent: number;
  valid_until?: string | null;
};

export default function ChatPostStayReviewCard({
  prompt,
  onCompleted,
}: {
  prompt: ReviewPromptData;
  onCompleted?: (coupon: ReturnPromoData) => void;
}) {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    rating: number;
    return_coupon: ReturnPromoData;
    google_review_url?: string | null;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const submit = async () => {
    setBusy(true);
    setError("");
    try {
      const data = await apiFetch<{
        ok: boolean;
        rating: number;
        return_coupon: ReturnPromoData;
        google_review_url?: string | null;
      }>("/api/chat/post-stay-review", {
        method: "POST",
        body: JSON.stringify({
          room_id: prompt.room_id,
          booking_code: prompt.booking_code,
          rating,
          comment: comment.trim(),
        }),
      });
      setResult(data);
      if (data.return_coupon) onCompleted?.(data.return_coupon);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Nu am putut salva recenzia.",
      );
    } finally {
      setBusy(false);
    }
  };

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  if (result) {
    return (
      <div className="rounded-2xl border border-sky-200/80 bg-sky-50/75 p-3.5 space-y-2.5">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#0284c7] text-white">
            <Gift size={14} />
          </span>
          <div className="min-w-0">
            <p className="text-[12.5px] font-bold text-[#0f2950]">
              Mulțumim pentru recenzie!
            </p>
            <p className="text-[11px] text-slate-600">
              Codul tău personal de −{result.return_coupon.discount_percent}% pentru următorul sejur:
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl border border-sky-200 bg-white px-3 py-2">
          <code className="text-[13px] font-extrabold tracking-wider text-[#0f2950]">
            {result.return_coupon.code}
          </code>
          <button
            type="button"
            onClick={() => copyCode(result.return_coupon.code)}
            className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1 text-[11px] font-bold text-[#0284c7] hover:bg-sky-100 cursor-pointer border-none"
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            {copied ? "Copiat" : "Copiază"}
          </button>
        </div>

        {result.google_review_url && (
          <a
            href={result.google_review_url}
            target="_blank"
            rel="noreferrer"
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0f2950] py-2 text-[11.5px] font-bold !text-white no-underline hover:bg-[#0284c7] transition-colors"
          >
            <span>Lasă 5★ și pe Google Reviews</span>
            <ArrowUpRight size={13} />
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-sky-200/80 bg-white p-3.5 shadow-[0_2px_10px_-6px_rgba(15,41,80,0.16)] space-y-2.5">
      <div>
        <p className="text-[12.5px] font-bold text-[#0f2950]">
          Cum a fost sejurul în {prompt.room_title}?
        </p>
        <p className="text-[11px] text-slate-500">
          Primești automat −10% la următoarea rezervare.
        </p>
      </div>

      <div className="flex items-center gap-1" role="radiogroup" aria-label="Evaluare stele">
        {[1, 2, 3, 4, 5].map((star) => {
          const active = star <= (hoverRating || rating);
          return (
            <button
              key={star}
              type="button"
              aria-label={`${star} stele`}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              onClick={() => setRating(star)}
              className="p-1 bg-transparent border-none cursor-pointer transition-transform hover:scale-110"
            >
              <Star
                size={20}
                className={
                  active
                    ? "fill-[#0284c7] text-[#0284c7]"
                    : "text-slate-300"
                }
              />
            </button>
          );
        })}
      </div>

      <input
        type="text"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Spune-ne în câteva cuvinte (opțional)…"
        maxLength={300}
        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-[12px] text-[#0f2950] outline-none focus:border-[#0284c7] focus:bg-white"
      />

      {error && <p className="text-[11px] font-semibold text-rose-600">{error}</p>}

      <button
        type="button"
        disabled={busy}
        onClick={submit}
        className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0f2950] py-2 text-[12px] font-bold text-white hover:bg-[#0284c7] transition-colors cursor-pointer border-none disabled:opacity-60"
      >
        {busy && <Loader2 size={13} className="animate-spin" />}
        <span>Trimite recenzia</span>
      </button>
    </div>
  );
}
