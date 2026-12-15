import { motion, useReducedMotion } from "framer-motion";
import { AlertCircle } from "lucide-react";

export interface FieldErrorProps {
  id?: string;
  message: string;
  hint?: string;
  dark?: boolean;
  className?: string;
}

/** Inline validation message shown directly underneath a form input */
export function FieldError({
  id,
  message,
  hint,
  dark = false,
  className = "",
}: FieldErrorProps) {
  const reducedMotion = useReducedMotion();

  if (!message) return null;

  return (
    <motion.div
      id={id}
      role="alert"
      aria-live="polite"
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reducedMotion ? 0.08 : 0.16 }}
      className={`mt-1.5 flex items-start gap-1.5 text-[12px] leading-snug ${
        dark ? "text-rose-300" : "text-rose-700"
      } ${className}`}
    >
      <AlertCircle
        size={14}
        strokeWidth={2.2}
        aria-hidden="true"
        className="mt-0.5 shrink-0"
      />
      <div className="min-w-0">
        <span className="font-semibold">{message}</span>
        {hint && (
          <span
            className={`block mt-0.5 text-[11.5px] font-normal ${
              dark ? "text-rose-200/80" : "text-rose-600/85"
            }`}
          >
            {hint}
          </span>
        )}
      </div>
    </motion.div>
  );
}

export interface FieldErrorPreviewProps {
  label: string;
  inputValue: string;
  placeholder?: string;
  errorMessage: string;
  errorHint?: string;
  dark?: boolean;
}

/** Convenience visual wrapper showing FieldError directly underneath an invalid input */
export function FieldErrorPreview({
  label,
  inputValue,
  placeholder,
  errorMessage,
  errorHint,
  dark = false,
}: FieldErrorPreviewProps) {
  const inputId = `preview-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const errorId = `${inputId}-error`;

  return (
    <div className="w-full">
      <label
        htmlFor={inputId}
        className={`block text-[11px] font-bold uppercase tracking-wider mb-1.5 ${
          dark ? "text-slate-300" : "text-slate-600"
        }`}
      >
        {label}
      </label>
      <input
        id={inputId}
        type="text"
        readOnly
        value={inputValue}
        placeholder={placeholder}
        aria-invalid="true"
        aria-describedby={errorId}
        className={`w-full rounded-xl border px-3.5 py-2.5 text-[13.5px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-rose-500/30 ${
          dark
            ? "bg-rose-950/35 border-rose-500/55 text-white placeholder:text-slate-400"
            : "bg-rose-50/40 border-rose-300 text-[#0f2950] placeholder:text-slate-400"
        }`}
      />
      <FieldError
        id={errorId}
        message={errorMessage}
        hint={errorHint}
        dark={dark}
      />
    </div>
  );
}
