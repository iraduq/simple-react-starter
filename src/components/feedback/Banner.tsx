import { motion, useReducedMotion } from "framer-motion";
import { X, type LucideIcon } from "lucide-react";
import {
  getFeedbackPalette,
  type FeedbackAction,
  type FeedbackVariant,
} from "./tokens";

export interface BannerProps {
  variant?: FeedbackVariant;
  title: string;
  message: string;
  icon?: LucideIcon;
  action?: FeedbackAction;
  secondaryAction?: FeedbackAction;
  onDismiss?: () => void;
  dark?: boolean;
  className?: string;
}

/** Inline page/form banner with a strong left semantic stripe */
export function Banner({
  variant = "info",
  title,
  message,
  icon,
  action,
  secondaryAction,
  onDismiss,
  dark = false,
  className = "",
}: BannerProps) {
  const reducedMotion = useReducedMotion();
  const palette = getFeedbackPalette(variant, dark);
  const Icon = icon ?? palette.icon;
  const isUrgent = variant === "error";

  return (
    <motion.div
      role={isUrgent || variant === "warning" ? "alert" : "status"}
      aria-live={isUrgent ? "assertive" : "polite"}
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reducedMotion ? 0.1 : 0.2, ease: [0.22, 1, 0.36, 1] }}
      className={`relative overflow-hidden rounded-xl border shadow-[0_6px_20px_-14px_rgba(15,41,80,0.16)] ${palette.card} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 w-1 ${palette.accentBar}`}
      />

      <div className="flex items-start gap-3 py-3.5 pl-4 pr-3.5">
        <span
          aria-hidden="true"
          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${palette.iconBox}`}
        >
          <Icon size={16} strokeWidth={2.1} />
        </span>

        <div className="min-w-0 flex-1">
          <p className={`text-[13.5px] font-bold leading-snug m-0 ${palette.title}`}>
            {title}
          </p>
          <p className={`mt-0.5 text-[12.5px] leading-relaxed m-0 ${palette.text}`}>
            {message}
          </p>

          {(action || secondaryAction) && (
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              {action && (
                <button
                  type="button"
                  onClick={action.onClick}
                  className={`rounded-xl px-3 py-1.5 text-[12px] font-bold transition-all cursor-pointer border-none focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 ${palette.primaryBtn}`}
                >
                  {action.label}
                </button>
              )}
              {secondaryAction && (
                <button
                  type="button"
                  onClick={secondaryAction.onClick}
                  className={`rounded-xl border px-3 py-1.5 text-[12px] font-semibold transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 ${palette.secondaryBtn}`}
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
            aria-label="Închide bannerul"
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors cursor-pointer bg-transparent border-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284c7] ${palette.closeBtn}`}
          >
            <X size={15} />
          </button>
        )}
      </div>
    </motion.div>
  );
}
