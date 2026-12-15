import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Clock,
  Inbox,
  Loader2,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  getFeedbackPalette,
  type FeedbackAction,
  type FeedbackVariant,
} from "./tokens";

export interface NoticeProps {
  variant?: FeedbackVariant;
  title: string;
  message: string;
  icon?: LucideIcon;
  badgeText?: string;
  /** Optional live countdown in seconds (e.g., 600 for 10-minute room hold) */
  countdownSeconds?: number;
  action?: FeedbackAction;
  secondaryAction?: FeedbackAction;
  onDismiss?: () => void;
  dark?: boolean;
  className?: string;
}

function formatTimer(totalSec: number): string {
  const safe = Math.max(0, totalSec);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

/** Persistent action-oriented notice (e.g. room hold timer, offline bar, update prompt, retry banner) */
export function Notice({
  variant = "info",
  title,
  message,
  icon,
  badgeText,
  countdownSeconds,
  action,
  secondaryAction,
  onDismiss,
  dark = false,
  className = "",
}: NoticeProps) {
  const reducedMotion = useReducedMotion();
  const palette = getFeedbackPalette(variant, dark);
  const Icon = icon ?? palette.icon;
  const [ticks, setTicks] = useState(0);

  useEffect(() => {
    if (typeof countdownSeconds !== "number" || countdownSeconds <= 0) return;
    const id = window.setInterval(() => {
      setTicks((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [countdownSeconds]);

  const remaining =
    typeof countdownSeconds === "number" && countdownSeconds > 0
      ? countdownSeconds - (ticks % countdownSeconds)
      : 0;

  const isUrgent = variant === "error" || variant === "warning";

  return (
    <motion.div
      role={isUrgent ? "alert" : "status"}
      aria-live={variant === "error" ? "assertive" : "polite"}
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reducedMotion ? 0.1 : 0.2, ease: [0.22, 1, 0.36, 1] }}
      className={`rounded-2xl border p-4 shadow-[0_10px_28px_-16px_rgba(15,41,80,0.2)] ${palette.card} ${className}`}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${palette.iconBox}`}
        >
          <Icon size={18} strokeWidth={2.1} />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className={`text-[14px] font-bold leading-snug m-0 ${palette.title}`}>
              {title}
            </h4>
            {typeof countdownSeconds === "number" && countdownSeconds > 0 ? (
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold tabular-nums ${palette.badge}`}
              >
                <Clock size={11.5} aria-hidden="true" />
                {formatTimer(remaining)}
              </span>
            ) : badgeText ? (
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10.5px] font-extrabold uppercase tracking-wider ${palette.badge}`}
              >
                {badgeText}
              </span>
            ) : null}
          </div>

          <p className={`mt-1 text-[12.5px] leading-relaxed m-0 ${palette.text}`}>
            {message}
          </p>

          {(action || secondaryAction) && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {action && (
                <button
                  type="button"
                  onClick={action.onClick}
                  className={`rounded-xl px-3.5 py-2 text-[12px] font-bold transition-all cursor-pointer border-none focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 ${palette.primaryBtn}`}
                >
                  {action.label}
                </button>
              )}
              {secondaryAction && (
                <button
                  type="button"
                  onClick={secondaryAction.onClick}
                  className={`rounded-xl border px-3.5 py-2 text-[12px] font-semibold transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 ${palette.secondaryBtn}`}
                >
                  {secondaryAction.label}
                </button>
              )}
            </div>
          )}
        </div>

        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Închide notificarea"
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors cursor-pointer bg-transparent border-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284c7] ${palette.closeBtn}`}
          >
            <X size={15} />
          </button>
        )}
      </div>
    </motion.div>
  );
}

export interface LoadingStateProps {
  title: string;
  message?: string;
  dark?: boolean;
  className?: string;
}

/** Tactile loading status card/strip (e.g. "Se verifică plata…") */
export function LoadingState({
  title,
  message,
  dark = false,
  className = "",
}: LoadingStateProps) {
  const reducedMotion = useReducedMotion();

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={`rounded-2xl border p-4 shadow-[0_8px_24px_-16px_rgba(15,41,80,0.16)] ${
        dark
          ? "bg-[#0d2140] border-sky-400/30 text-white"
          : "bg-[#f5f8fc] border-sky-200/90 text-[#0f2950]"
      } ${className}`}
    >
      <div className="flex items-center gap-3.5">
        <span
          aria-hidden="true"
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
            dark
              ? "bg-sky-400/15 border-sky-400/30 text-sky-300"
              : "bg-white border-sky-200 text-[#0284c7]"
          }`}
        >
          <Loader2
            size={19}
            className={reducedMotion ? "" : "animate-spin"}
          />
        </span>
        <div className="min-w-0 flex-1">
          <p
            className={`text-[14px] font-bold leading-snug m-0 ${
              dark ? "text-white" : "text-[#0f2950]"
            }`}
          >
            {title}
          </p>
          {message && (
            <p
              className={`mt-0.5 text-[12.5px] leading-relaxed m-0 ${
                dark ? "text-sky-100/75" : "text-slate-600"
              }`}
            >
              {message}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export interface EmptyStateProps {
  title: string;
  message: string;
  icon?: LucideIcon;
  action?: FeedbackAction;
  dark?: boolean;
  className?: string;
}

/** Tactile empty state card for lists, bookings, or search results */
export function EmptyState({
  title,
  message,
  icon: Icon = Inbox,
  action,
  dark = false,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      role="status"
      className={`rounded-2xl border border-dashed p-6 text-center ${
        dark
          ? "bg-[#0b1c36] border-sky-400/30 text-white"
          : "bg-[#f5f8fc]/90 border-sky-200 text-[#0f2950]"
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className={`mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border ${
          dark
            ? "bg-sky-400/15 border-sky-400/30 text-sky-300"
            : "bg-white border-sky-200 text-[#0284c7] shadow-2xs"
        }`}
      >
        <Icon size={22} strokeWidth={1.85} />
      </span>

      <h4
        className={`mt-3 text-[15px] font-extrabold leading-snug m-0 ${
          dark ? "text-white" : "text-[#0f2950]"
        }`}
      >
        {title}
      </h4>
      <p
        className={`mx-auto mt-1 max-w-sm text-[12.5px] leading-relaxed m-0 ${
          dark ? "text-slate-300" : "text-slate-600"
        }`}
      >
        {message}
      </p>

      {action && (
        <div className="mt-4">
          <button
            type="button"
            onClick={action.onClick}
            className="rounded-xl border-none bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] px-4 py-2 text-[12px] font-bold text-white shadow-[0_10px_22px_-10px_rgba(2,132,199,0.5)] hover:brightness-110 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284c7] focus-visible:ring-offset-1"
          >
            {action.label}
          </button>
        </div>
      )}
    </div>
  );
}
