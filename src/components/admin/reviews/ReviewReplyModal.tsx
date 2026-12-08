import React from "react";
import { MessageSquareReply, Star } from "lucide-react";
import { Field, GhostButton, Modal, PrimaryButton, Textarea } from "../ui";
import {
  formatScore,
  REPLY_TEMPLATES,
  type AdminReviewItem,
} from "./reviewTypes";
import ReviewAiAssist from "./ReviewAiAssist";

export default function ReviewReplyModal({
  target,
  replyText,
  saving,
  onChangeText,
  onClose,
  onSave,
}: {
  target: AdminReviewItem | null;
  replyText: string;
  saving: boolean;
  onChangeText: (value: string) => void;
  onClose: () => void;
  onSave: () => void;
}) {
  return (
    <Modal
      open={Boolean(target)}
      onClose={onClose}
      width="max-w-2xl"
      title={target?.admin_reply ? "Editează răspunsul oficial" : "Răspuns oficial Hotel Radu"}
      subtitle={
        target
          ? `Pentru ${target.guest_name} · Sejur #${(target.booking_code || "confirmat").replace(/^#/, "")}`
          : ""
      }
      footer={
        <>
          <GhostButton onClick={onClose}>Anulează</GhostButton>
          <PrimaryButton disabled={saving || !replyText.trim()} onClick={onSave}>
            <MessageSquareReply size={13} />
            <span>{saving ? "Se publică..." : "Publică răspunsul"}</span>
          </PrimaryButton>
        </>
      }
    >
      {target && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-sky-200/80 bg-sky-50/55 p-4">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#0369a1]">
                Recenzia oaspetelui
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white border border-sky-200/80 px-2.5 py-0.5 text-[12px] font-extrabold text-[#0f2950]">
                <Star size={12} className="fill-[#0284c7] text-[#0284c7]" />
                {formatScore(target.rating_overall)}
              </span>
            </div>
            <p className="text-[13px] text-slate-700 leading-relaxed line-clamp-4 m-0">{target.comment}</p>
          </div>

          <div>
            <span className="block text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
              Șabloane rapide
            </span>
            <div className="flex flex-wrap gap-1.5">
              {REPLY_TEMPLATES.map((t) => (
                <button
                  key={t.label}
                  type="button"
                  onClick={() => onChangeText(t.text(target.guest_name.split(" ")[0] || target.guest_name))}
                  className={`px-3 py-1 rounded-full border text-[11px] font-bold transition cursor-pointer ${t.cls}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <ReviewAiAssist key={target.id} reviewId={target.id} onSuggest={onChangeText} />

          <Field label="Mesajul tău (va fi afișat public sub recenzie)">
            <Textarea
              rows={5}
              value={replyText}
              onChange={(e) => onChangeText(e.target.value)}
              placeholder="Vă mulțumim din suflet pentru vizită și pentru cuvintele frumoase! Vă așteptăm cu drag și la următorul sejur la Hotel Radu..."
            />
          </Field>

          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-400">Semnat automat: Conducerea Hotel Radu</span>
            <span className={`tabular-nums font-bold ${replyText.length > 800 ? "text-rose-600" : "text-slate-400"}`}>
              {replyText.length} caractere
            </span>
          </div>

          {replyText.trim() && (
            <div>
              <span className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Previzualizare răspuns public
              </span>
              <div className="rounded-2xl border border-sky-200/80 bg-sky-50/55 p-4 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0f2950] to-[#0284c7] text-white font-bold text-[11px] flex items-center justify-center shrink-0 shadow-xs">
                  HR
                </div>
                <div className="min-w-0">
                  <span className="block text-[12.5px] font-extrabold text-[#0f2950] mb-1">
                    Răspuns oficial · Hotel Radu
                  </span>
                  <p className="text-[12.5px] text-slate-700 leading-relaxed whitespace-pre-line m-0">{replyText}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
