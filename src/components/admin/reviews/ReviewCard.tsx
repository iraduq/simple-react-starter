import React from "react";
import { BedDouble, CheckCircle2, Eye, EyeOff, MessageSquareReply, Sparkles, Star, Trash2 } from "lucide-react";
import { dateFmt } from "../../../lib/admin";
import { formatScore, getInitials, SENTIMENT_STYLE, type AdminReviewItem } from "./reviewTypes";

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
  const metrics = [
    { label: "Curățenie", value: r.rating_cleanliness },
    { label: "Confort", value: r.rating_comfort },
    { label: "Personal", value: r.rating_service },
    { label: "Restaurant", value: r.rating_restaurant ?? 5 },
  ];

  return (
    <article
      className={`group rounded-2xl border bg-white p-5 sm:p-6 flex flex-col justify-between transition-all duration-200 hover:border-slate-300 hover:shadow-[0_12px_30px_rgba(13,44,92,0.07)] ${
        r.is_visible ? "border-slate-200/80" : "border-dashed border-slate-300 bg-slate-50/50"
      }`}
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="relative shrink-0">
              <div className={`w-11 h-11 rounded-full border font-extrabold text-[13px] flex items-center justify-center ${sent.avatar}`}>
                {getInitials(r.guest_name)}
              </div>
              {r.is_verified && (
                <span title="Sejur verificat" className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#1f6b45] text-white ring-2 ring-white flex items-center justify-center">
                  <CheckCircle2 size={10} strokeWidth={3} />
                </span>
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[15px] font-extrabold text-slate-900 leading-tight truncate">
                  {r.guest_name}
                </h4>
                {bookingTag && (
                  <span className="rounded-md bg-slate-100 border border-slate-200/70 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600">
                    #{bookingTag}
                  </span>
                )}
                {!r.is_visible && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 border border-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                    <EyeOff size={10} /> Ascunsă
                  </span>
                )}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11.5px] text-slate-500">
                <BedDouble size={12} className="text-slate-400 shrink-0" />
                <span className="truncate max-w-[175px] font-medium text-slate-600">{cleanRoomTitle}</span>
                {r.unit_number && <span className="font-mono text-[11px] font-bold text-slate-700">· Cam. {r.unit_number}</span>}
                <span className="text-slate-300">•</span>
                <span>{dateFmt(r.created_at)}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5 shrink-0">
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 border border-amber-200/80 px-2.5 py-1">
              <Star size={13} className="fill-amber-400 text-amber-400" />
              <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[14px] font-extrabold text-amber-900 tabular-nums">
                {formatScore(r.rating_overall)}
              </span>
            </div>
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10.5px] font-bold ${sent.pill}`}>
              <SentIcon size={11} />
              {sent.label} · {Math.round((r.ai_confidence || sent.conf) * 100)}%
            </span>
          </div>
        </div>

        <div className={`pl-3.5 border-l-2 ${sent.accentBorder}`}>
          <p className="text-[13.5px] text-slate-700 leading-[1.65]">{r.comment}</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/70 rounded-xl bg-slate-50/90 border border-slate-100 py-2">
          {metrics.map((m) => (
            <div key={m.label} className="px-3 py-1 flex items-center justify-between sm:flex-col sm:items-center sm:justify-center gap-0.5">
              <span className="text-[10.5px] font-semibold text-slate-400">{m.label}</span>
              <span className="text-[13px] font-extrabold text-slate-900 tabular-nums">
                {formatScore(m.value)}<span className="text-[10px] font-semibold text-slate-400">/5</span>
              </span>
            </div>
          ))}
        </div>

        {r.ai_keywords && r.ai_keywords.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-slate-400 mr-0.5">
              <Sparkles size={11} className="text-[#c69a3f]" /> AI
            </span>
            {r.ai_keywords.map((kw, i) => {
              const bad = kw.toLowerCase().includes("atenție") || kw.toLowerCase().includes("reclam");
              return (
                <span key={i} className={`px-2.5 py-0.5 rounded-full border text-[11px] font-medium ${bad ? "bg-rose-50 text-rose-700 border-rose-200/80" : "bg-slate-50 text-slate-600 border-slate-200/80"}`}>
                  {kw}
                </span>
              );
            })}
          </div>
        )}

        {r.admin_reply ? (
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5 flex items-start gap-3">
            <div className="w-7 h-7 rounded-lg bg-[#0d2c5c] text-white font-extrabold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
              HR
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                <span className="text-[11.5px] font-extrabold text-[#0d2c5c]">Hotel Radu · Răspuns oficial</span>
                {r.admin_replied_at && <span className="text-[10.5px] font-medium text-slate-400 tabular-nums">{dateFmt(r.admin_replied_at)}</span>}
              </div>
              <p className="text-[12.5px] text-slate-600 leading-relaxed whitespace-pre-line">{r.admin_reply}</p>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-amber-200/90 bg-amber-50/40 px-3.5 py-2.5 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-[11.5px] font-semibold text-amber-800">
              <span className="w-2 h-2 rounded-full bg-[#c69a3f] animate-pulse" />
              Așteaptă răspuns oficial din partea echipei
            </span>
          </div>
        )}
      </div>

      <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onReply(r)}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-[11.5px] font-extrabold transition cursor-pointer ${
            r.admin_reply
              ? "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300"
              : "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100/70"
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
    </article>
  );
}
