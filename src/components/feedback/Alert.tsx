import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { X, type LucideIcon } from "lucide-react";
import {
  getFeedbackPalette,
  type FeedbackAction,
  type FeedbackVariant,
} from "./tokens";

export interface AlertProps {
  variant?: FeedbackVariant;
  title: string;
  message: string;
  badgeText?: string;
  icon?: LucideIcon;
  action?: FeedbackAction;
  secondaryAction?: FeedbackAction;
  onDismiss?: () => void;
  extra?: ReactNode;
  dark?: boolean;
  className?: string;
}

export function Alert({
  variant = "info",
  title,
  message,
  badgeText,
  icon,
  action,
  secondaryAction,
  onDismiss,
  extra,
  dark = false,
  className = "",
}: AlertProps) {
  const reducedMotion = useReducedMotion();
  const palette = getFeedbackPalette(variant, dark);
  const Icon = icon ?? palette.icon;
  const isAlertRole = variant === "error" || variant === "warning";

  return (
    <motion.div
      role={isAlertRole ? "alert" : "status"}
      aria-live={variant === "error" ? "assertive" : "polite"}
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reducedMotion ? 0.1 : 0.2, ease: [0.22, 1, 0.36, 1] }}
      className={`rounded-2xl border p-4 shadow-[0_8px_24px_-16px_rgba(15,41,80,0.18)] ${palette.card} ${className}`}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${palette.iconBox}`}
        >
          <Icon size={18} strokeWidth={2.1} />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className={`text-[14px] font-bold leading-snug m-0 ${palette.title}`}>
              {title}
            </h4>
            {badgeText && (
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10.5px] font-extrabold tracking-wide tabular-nums ${palette.badge}`}
              >
                {badgeText}
              </span>
            )}
          </div>

          <p className={`mt-1 text-[13px] leading-relaxed m-0 ${palette.text}`}>
            {message}
          </p>

          {extra && <div className="mt-2.5">{extra}</div>}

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
            aria-label="Închide mesajul"
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors cursor-pointer bg-transparent border-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284c7] ${palette.closeBtn}`}
          >
            <X size={15} />
          </button>
        )}
      </div>
    </motion.div>
  );
}
