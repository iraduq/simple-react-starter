import React from "react";
import { BedDouble, CheckCircle2, Clock, Eye, EyeOff, MessageSquareReply, Sparkles, Star, Trash2 } from "lucide-react";
import { dateFmt } from "../../../lib/admin";
import { formatScore, getInitials, SENTIMENT_STYLE, type AdminReviewItem } from "./reviewTypes";

function metricColor(v: number): string {
  if (v >= 4.5) return "text-emerald-700";
  if (v >= 3.5) return "text-indigo-700";
  return "text-rose-600";
}

export default function ReviewCard({
  review: r,
  onReply,
  onToggleVisible,
  onDelete,
}: {
  review: AdminReviewItem;
  onReply: (r: AdminReviewItem) => void;
  onToggleVisible: (r: AdminReviewItem) => void;
  onDelete: (r: AdminReviewItem) => void;
}) {
  const cleanRoomTitle = !r.room_title || /^([a-zA-Z0-9])\1{5,}$/.test(r.room_title.trim()) ? "Cameră Hotel Radu" : r.room_title;
  const sent = SENTIMENT_STYLE[r.ai_sentiment || "positive"];
  const SentIcon = sent.icon;
  const bookingTag = (r.booking_code || "").replace(/^#/, "");
  const keywords = r.ai_keywords || [];
  const visibleKeywords = keywords.slice(0, 2);
  const extraKeywords = Math.max(0, keywords.length - visibleKeywords.length);

  const metrics = [
    { label: "Curățenie", value: Number(r.rating_cleanliness || 5) },
    { label: "Confort", value: Number(r.rating_comfort || 5) },
    { label: "Personal", value: Number(r.rating_service || 5) },
    { label: "Restaurant", value: Number(r.rating_restaurant ?? 5) },
  ];

  return (
    <article
      className={`group rounded-2xl border bg-white overflow-hidden flex flex-col sm:h-[430px] transition-all duration-200 hover:border-slate-300 hover:shadow-[0_14px_34px_rgba(13,44,92,0.08)] ${
        r.is_visible ? "border-slate-200/80" : "border-dashed border-slate-300 bg-slate-50/50"
      }`}
    >
      <div className={`h-1 w-full shrink-0 ${sent.topBar}`} />

      <div className="p-5 flex-1 flex flex-col min-h-0">
        {/* 1. Identity & Score Row (fixed height) */}
        <div className="flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative shrink-0">
              <div className={`w-10 h-10 rounded-full font-extrabold text-[12.5px] flex items-center justify-center ${sent.avatar}`}>
                {getInitials(r.guest_name)}
              </div>
              {r.is_verified && (
                <span title="Sejur verificat" className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-emerald-600 text-white ring-2 ring-white flex items-center justify-center">
                  <CheckCircle2 size={10} strokeWidth={3} />
                </span>
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <h4 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[15px] font-extrabold text-slate-900 leading-tight truncate">
                  {r.guest_name}
                </h4>
                {bookingTag && (
                  <span className="shrink-0 rounded-md bg-slate-100 border border-slate-200/80 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600">
                    #{bookingTag}
                  </span>
                )}
                {!r.is_visible && (
                  <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-slate-100 border border-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                    <EyeOff size={10} /> Ascunsă
                  </span>
                )}
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-[11.5px] text-slate-500 truncate">
                <BedDouble size={12} className="text-slate-400 shrink-0" />
                <span className="truncate font-medium text-slate-600">{cleanRoomTitle}</span>
                {r.unit_number && <span className="shrink-0 font-mono text-[11px] font-bold text-slate-700">· Cam. {r.unit_number}</span>}
                <span className="text-slate-300 shrink-0">•</span>
                <span className="shrink-0">{dateFmt(r.created_at)}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5 shrink-0">
            <div className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-0.5 ${sent.scoreBadge}`}>
              <Star size={12} className={sent.starCls} />
              <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[13.5px] font-extrabold tabular-nums">
                {formatScore(r.rating_overall)}
              </span>
            </div>
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10.5px] font-bold ${sent.pill}`}>
              <SentIcon size={11} />
              {sent.label} · {Math.round((r.ai_confidence || sent.conf) * 100)}%
            </span>
          </div>
        </div>

        {/* 2. Comment (uniform 3-line slot) */}
        <div className={`mt-4 pl-3.5 border-l-2 h-[66px] shrink-0 flex items-start ${sent.accentBorder}`}>
          <p className="text-[13.5px] text-slate-700 leading-[1.6] line-clamp-3" title={r.comment}>
            {r.comment}
          </p>
        </div>

        {/* 3. Compact 4-Metric Strip (uniform height) */}
        <div className="mt-3.5 grid grid-cols-4 divide-x divide-slate-200/70 rounded-xl bg-slate-50/90 border border-slate-200/60 py-2 shrink-0">
          {metrics.map((m) => (
            <div key={m.label} className="px-2 flex flex-col items-center justify-center">
              <span className="text-[10px] font-semibold text-slate-400 truncate max-w-full">{m.label}</span>
              <span className={`text-[13px] font-extrabold tabular-nums ${metricColor(m.value)}`}>
                {formatScore(m.value)}
                <span className="text-[10px] font-semibold text-slate-400">/5</span>
              </span>
            </div>
          ))}
        </div>

        {/* 4. AI Keywords (uniform 1-line slot) */}
        <div className="mt-3 h-[26px] shrink-0 flex items-center gap-1.5 overflow-hidden">
          <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-indigo-500 shrink-0 mr-0.5">
            <Sparkles size={11} /> AI
          </span>
          {visibleKeywords.length > 0 ? (
            <>
              {visibleKeywords.map((kw, i) => {
                const bad = kw.toLowerCase().includes("atenție") || kw.toLowerCase().includes("reclam");
                return (
                  <span
                    key={i}
                    title={kw}
                    className={`truncate max-w-[195px] px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${
                      bad
                        ? "bg-rose-50 text-rose-700 border-rose-200/90"
                        : "bg-sky-50 text-sky-700 border-sky-200/90"
                    }`}
                  >
                    {kw}
                  </span>
                );
              })}
              {extraKeywords > 0 && (
                <span className="shrink-0 px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[10.5px] font-bold text-slate-500">
                  +{extraKeywords}
                </span>
              )}
            </>
          ) : (
            <span className="text-[11px] text-slate-400">Analiză semantică finalizată</span>
          )}
        </div>

        {/* 5. Reply / Pending Slot (fills remaining space uniformly) */}
        <div className="mt-3 flex-1 min-h-[82px] flex">
          {r.admin_reply ? (
            <div className="w-full rounded-xl border border-indigo-200/70 bg-indigo-50/45 p-3 flex items-start gap-2.5 overflow-hidden">
              <div className="w-7 h-7 rounded-lg bg-[#0d2c5c] text-white font-extrabold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                HR
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-0.5">
                  <span className="text-[11.5px] font-extrabold text-[#0d2c5c] truncate">Hotel Radu · Răspuns oficial</span>
                  {r.admin_replied_at && <span className="text-[10px] font-semibold text-indigo-400 tabular-nums shrink-0">{dateFmt(r.admin_replied_at)}</span>}
                </div>
                <p className="text-[12px] text-slate-600 leading-relaxed line-clamp-2" title={r.admin_reply}>
                  {r.admin_reply}
                </p>
              </div>
            </div>
          ) : (
            <div className="w-full rounded-xl border border-dashed border-indigo-200/90 bg-slate-50/75 px-3.5 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-200/80 text-indigo-600 flex items-center justify-center shrink-0">
                  <Clock size={14} />
                </span>
                <div className="min-w-0">
                  <p className="text-[12px] font-bold text-slate-700 truncate">Fără răspuns oficial încă</p>
                  <p className="text-[11px] text-slate-400 truncate">Răspunde rapid folosind șabloanele predefinite</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 6. Action Footer (always bottom-aligned) */}
        <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onReply(r)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-[11.5px] font-extrabold transition cursor-pointer ${
              r.admin_reply
                ? "border border-indigo-200/80 bg-indigo-50 text-[#0d2c5c] hover:bg-indigo-100/70"
                : "bg-[#0d2c5c] text-white hover:bg-[#133b78] shadow-xs"
            }`}
          >
            <MessageSquareReply size={13} />
            {r.admin_reply ? "Editează răspunsul" : "Răspunde oficial"}
          </button>

          <div className="flex items-center gap-1.5">
            <button type="button" onClick={() => onToggleVisible(r)} title={r.is_visible ? "Ascunde de pe site" : "Afișează pe site"} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-[11.5px] font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition cursor-pointer">
              {r.is_visible ? <EyeOff size={13} /> : <Eye size={13} />}
              {r.is_visible ? "Ascunde" : "Afișează"}
            </button>
            <button type="button" onClick={() => onDelete(r)} title="Șterge recenzia" className="w-8 h-8 rounded-xl border border-slate-200 bg-white text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 inline-flex items-center justify-center transition cursor-pointer">
              <Trash2 size={13} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
