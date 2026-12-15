import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertTriangle, ShieldCheck, X, type LucideIcon } from "lucide-react";

export type ConfirmTone = "destructive" | "standard";

export interface ConfirmDialogProps {
  open: boolean;
  tone?: ConfirmTone;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  confirmDisabled?: boolean;
  icon?: LucideIcon;
  extraContent?: ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
  /** Renders the exact dialog card inline inside a preview surface instead of a portal overlay */
  inlinePreview?: boolean;
  dark?: boolean;
}

export function ConfirmDialog({
  open,
  tone = "standard",
  title,
  description,
  confirmLabel,
  cancelLabel = "Renunț",
  confirmDisabled = false,
  icon,
  extraContent,
  onConfirm,
  onCancel,
  inlinePreview = false,
  dark = false,
}: ConfirmDialogProps) {
  const reducedMotion = useReducedMotion();
  const titleId = useId();
  const descId = useId();
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open || inlinePreview) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    cancelBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, inlinePreview, onCancel]);

  const isDestructive = tone === "destructive";
  const Icon = icon ?? (isDestructive ? AlertTriangle : ShieldCheck);

  const cardSurface = dark
    ? "bg-[#0d1f3c] border-sky-300/20 text-white"
    : "bg-white border-slate-200/90 text-[#0f2950]";

  const iconBox = isDestructive
    ? dark
      ? "bg-rose-500/15 text-rose-300 border-rose-400/35"
      : "bg-rose-50 text-rose-600 border-rose-200"
    : dark
      ? "bg-sky-400/15 text-sky-300 border-sky-400/30"
      : "bg-sky-50 text-[#0284c7] border-sky-200";

  const confirmBtnCls = isDestructive
    ? "bg-rose-600 text-white hover:bg-rose-700 focus-visible:ring-rose-500 shadow-[0_10px_22px_-10px_rgba(225,29,72,0.55)]"
    : "bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] text-white hover:brightness-110 focus-visible:ring-[#0284c7] shadow-[0_10px_22px_-10px_rgba(2,132,199,0.55)]";

  const cancelBtnCls = dark
    ? "border-slate-600 bg-white/5 text-slate-200 hover:bg-white/10 focus-visible:ring-sky-300"
    : "border-slate-200 bg-white text-slate-700 hover:border-sky-300 hover:bg-slate-50 focus-visible:ring-[#0284c7]";

  const dialogCard = (
    <div
      role="dialog"
      aria-modal={inlinePreview ? undefined : true}
      aria-labelledby={titleId}
      aria-describedby={descId}
      className={`w-full overflow-hidden rounded-2xl border shadow-[0_24px_60px_-20px_rgba(8,28,59,0.38)] ${cardSurface}`}
    >
      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5 min-w-0">
            <span
              aria-hidden="true"
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${iconBox}`}
            >
              <Icon size={20} strokeWidth={2.1} />
            </span>
            <div className="min-w-0">
              <h3
                id={titleId}
                className={`text-[16px] font-extrabold leading-snug tracking-tight m-0 ${
                  dark ? "text-white" : "text-[#0f2950]"
                }`}
              >
                {title}
              </h3>
              <p
                id={descId}
                className={`mt-1.5 text-[13px] leading-relaxed m-0 ${
                  dark ? "text-slate-300" : "text-slate-600"
                }`}
              >
                {description}
              </p>
            </div>
          </div>

          {!inlinePreview && (
            <button
              type="button"
              onClick={onCancel}
              aria-label="Închide fereastra"
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-none bg-transparent transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284c7] ${
                dark
                  ? "text-slate-400 hover:text-white hover:bg-white/10"
                  : "text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              }`}
            >
              <X size={16} />
            </button>
          )}
        </div>

        {extraContent && <div className="mt-4">{extraContent}</div>}
      </div>

      <div
        className={`flex flex-col-reverse sm:flex-row sm:justify-end gap-2 border-t px-5 py-3.5 sm:px-6 ${
          dark
            ? "border-white/10 bg-white/[0.03]"
            : "border-slate-100 bg-[#f5f8fc]/85"
        }`}
      >
        <button
          ref={cancelBtnRef}
          type="button"
          onClick={onCancel}
          className={`w-full sm:w-auto rounded-xl border px-4 py-2.5 text-[12.5px] font-bold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 ${cancelBtnCls}`}
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          disabled={confirmDisabled}
          onClick={onConfirm}
          className={`w-full sm:w-auto rounded-xl border-none px-4 py-2.5 text-[12.5px] font-bold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 ${confirmBtnCls}`}
        >
          {confirmLabel}
        </button>
      </div>
    </div>
  );

  if (inlinePreview) {
    return open ? dialogCard : null;
  }

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.1 : 0.18 }}
          onClick={onCancel}
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-[#081c3b]/65 backdrop-blur-sm p-4"
        >
          <motion.div
            initial={
              reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 10 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }
            }
            transition={{
              duration: reducedMotion ? 0.1 : 0.2,
              ease: [0.22, 1, 0.36, 1],
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md"
          >
            {dialogCard}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
