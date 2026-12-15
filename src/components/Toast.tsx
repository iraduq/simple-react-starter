import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Info,
  X,
} from "lucide-react";

export type ToastType = "success" | "error" | "warning" | "info";

export interface ToastAction {
  label: string;
  onClick?: () => void;
}

export interface ToastOptions {
  title?: string;
  duration?: number;
  persistent?: boolean;
  action?: ToastAction;
  secondaryAction?: ToastAction;
}

export interface ToastItem {
  id: number;
  type: ToastType;
  title?: string;
  message: string;
  duration: number;
  persistent: boolean;
  action?: ToastAction;
  secondaryAction?: ToastAction;
}

interface ToastContextValue {
  toast: (message: string, type?: ToastType, options?: ToastOptions) => number;
  dismiss: (id: number) => void;
  clearAll: () => void;
}

const DEFAULT_DURATION_MS = 4500;

const ToastContext = createContext<ToastContextValue | null>(null);

export const useToast = (): ToastContextValue => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
};

const ICONS: Record<ToastType, typeof CheckCircle2> = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
};

const LIGHT_TONES: Record<
  ToastType,
  {
    container: string;
    iconWrap: string;
    title: string;
    body: string;
    progress: string;
    actionPrimary: string;
    actionSecondary: string;
    closeBtn: string;
  }
> = {
  success: {
    container: "bg-white border-emerald-200/90 text-[#0f2950]",
    iconWrap: "bg-emerald-50 text-emerald-600 border-emerald-200/80",
    title: "text-[#0f2950]",
    body: "text-slate-600",
    progress: "bg-emerald-500",
    actionPrimary:
      "bg-emerald-600 text-white hover:bg-emerald-700 focus-visible:ring-emerald-500",
    actionSecondary:
      "border-emerald-200 text-emerald-800 hover:bg-emerald-50 focus-visible:ring-emerald-500",
    closeBtn: "text-slate-400 hover:text-slate-700 hover:bg-slate-100",
  },
  error: {
    container: "bg-white border-rose-200/90 text-[#0f2950]",
    iconWrap: "bg-rose-50 text-rose-600 border-rose-200/80",
    title: "text-[#0f2950]",
    body: "text-slate-600",
    progress: "bg-rose-500",
    actionPrimary:
      "bg-rose-600 text-white hover:bg-rose-700 focus-visible:ring-rose-500",
    actionSecondary:
      "border-rose-200 text-rose-800 hover:bg-rose-50 focus-visible:ring-rose-500",
    closeBtn: "text-slate-400 hover:text-slate-700 hover:bg-slate-100",
  },
  warning: {
    container: "bg-white border-amber-200/90 text-[#0f2950]",
    iconWrap: "bg-amber-50 text-amber-600 border-amber-200/80",
    title: "text-[#0f2950]",
    body: "text-slate-600",
    progress: "bg-amber-500",
    actionPrimary:
      "bg-amber-600 text-white hover:bg-amber-700 focus-visible:ring-amber-500",
    actionSecondary:
      "border-amber-200 text-amber-900 hover:bg-amber-50 focus-visible:ring-amber-500",
    closeBtn: "text-slate-400 hover:text-slate-700 hover:bg-slate-100",
  },
  info: {
    container: "bg-white border-sky-200/90 text-[#0f2950]",
    iconWrap: "bg-sky-50 text-[#0284c7] border-sky-200/80",
    title: "text-[#0f2950]",
    body: "text-slate-600",
    progress: "bg-[#0284c7]",
    actionPrimary:
      "bg-[#0f2950] text-white hover:bg-[#0284c7] focus-visible:ring-[#0284c7]",
    actionSecondary:
      "border-sky-200 text-[#0f2950] hover:bg-sky-50 focus-visible:ring-[#0284c7]",
    closeBtn: "text-slate-400 hover:text-slate-700 hover:bg-slate-100",
  },
};

const DARK_TONES: Record<
  ToastType,
  {
    container: string;
    iconWrap: string;
    title: string;
    body: string;
    progress: string;
    actionPrimary: string;
    actionSecondary: string;
    closeBtn: string;
  }
> = {
  success: {
    container: "bg-[#0d1f3c] border-emerald-500/35 text-white",
    iconWrap: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
    title: "text-white",
    body: "text-slate-300",
    progress: "bg-emerald-400",
    actionPrimary:
      "bg-emerald-500 text-slate-950 hover:bg-emerald-400 focus-visible:ring-emerald-400",
    actionSecondary:
      "border-emerald-400/35 text-emerald-200 hover:bg-emerald-500/15 focus-visible:ring-emerald-400",
    closeBtn: "text-slate-400 hover:text-white hover:bg-white/10",
  },
  error: {
    container: "bg-[#0d1f3c] border-rose-500/40 text-white",
    iconWrap: "bg-rose-500/15 text-rose-300 border-rose-400/30",
    title: "text-white",
    body: "text-slate-300",
    progress: "bg-rose-400",
    actionPrimary:
      "bg-rose-500 text-white hover:bg-rose-400 focus-visible:ring-rose-400",
    actionSecondary:
      "border-rose-400/35 text-rose-200 hover:bg-rose-500/15 focus-visible:ring-rose-400",
    closeBtn: "text-slate-400 hover:text-white hover:bg-white/10",
  },
  warning: {
    container: "bg-[#0d1f3c] border-amber-400/40 text-white",
    iconWrap: "bg-amber-400/15 text-amber-300 border-amber-400/30",
    title: "text-white",
    body: "text-slate-300",
    progress: "bg-amber-400",
    actionPrimary:
      "bg-amber-400 text-slate-950 hover:bg-amber-300 focus-visible:ring-amber-300",
    actionSecondary:
      "border-amber-400/35 text-amber-200 hover:bg-amber-400/15 focus-visible:ring-amber-300",
    closeBtn: "text-slate-400 hover:text-white hover:bg-white/10",
  },
  info: {
    container: "bg-[#0d1f3c] border-sky-400/35 text-white",
    iconWrap: "bg-sky-400/15 text-sky-300 border-sky-400/30",
    title: "text-white",
    body: "text-slate-300",
    progress: "bg-sky-400",
    actionPrimary:
      "bg-sky-400 text-[#081c3b] hover:bg-sky-300 focus-visible:ring-sky-300",
    actionSecondary:
      "border-sky-400/35 text-sky-200 hover:bg-sky-400/15 focus-visible:ring-sky-300",
    closeBtn: "text-slate-400 hover:text-white hover:bg-white/10",
  },
};

export interface ToastCardProps {
  type: ToastType;
  title?: string;
  message: string;
  persistent?: boolean;
  progressPercent?: number;
  action?: ToastAction;
  secondaryAction?: ToastAction;
  onClose?: () => void;
  dark?: boolean;
  className?: string;
}

/** Shared visual card used both by live ToastProvider and the /dev/alerte preview gallery */
export function ToastCard({
  type,
  title,
  message,
  persistent = false,
  progressPercent = 68,
  action,
  secondaryAction,
  onClose,
  dark = false,
  className = "",
}: ToastCardProps) {
  const Icon = ICONS[type];
  const palette = dark ? DARK_TONES[type] : LIGHT_TONES[type];
  const isUrgent = type === "error";

  return (
    <div
      role={isUrgent ? "alert" : "status"}
      aria-live={isUrgent ? "assertive" : "polite"}
      className={`relative overflow-hidden rounded-2xl border shadow-[0_14px_34px_-14px_rgba(15,41,80,0.24)] ${palette.container} ${className}`}
    >
      <div className="flex items-start gap-3 p-3.5 sm:p-4">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${palette.iconWrap}`}
          aria-hidden="true"
        >
          <Icon size={18} strokeWidth={2.1} />
        </span>

        <div className="min-w-0 flex-1 pt-0.5">
          {title && (
            <p className={`text-[13.5px] font-bold leading-snug m-0 ${palette.title}`}>
              {title}
            </p>
          )}
          <p
            className={`${title ? "mt-0.5 text-[12.5px]" : "text-[13px] font-medium"} leading-relaxed m-0 ${palette.body}`}
          >
            {message}
          </p>

          {(action || secondaryAction) && (
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              {action && (
                <button
                  type="button"
                  onClick={action.onClick}
                  className={`rounded-lg px-3 py-1.5 text-[11.5px] font-bold transition-colors cursor-pointer border-none focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 ${palette.actionPrimary}`}
                >
                  {action.label}
                </button>
              )}
              {secondaryAction && (
                <button
                  type="button"
                  onClick={secondaryAction.onClick}
                  className={`rounded-lg border bg-transparent px-3 py-1.5 text-[11.5px] font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 ${palette.actionSecondary}`}
                >
                  {secondaryAction.label}
                </button>
              )}
            </div>
          )}
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Închide notificarea"
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors cursor-pointer bg-transparent border-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284c7] ${palette.closeBtn}`}
          >
            <X size={15} />
          </button>
        )}
      </div>

      {!persistent && (
        <div
          aria-hidden="true"
          className={`h-[3px] w-full ${dark ? "bg-white/10" : "bg-slate-100"}`}
        >
          <div
            className={`h-full transition-[width] duration-75 ease-linear ${palette.progress}`}
            style={{ width: `${Math.max(0, Math.min(100, progressPercent))}%` }}
          />
        </div>
      )}
    </div>
  );
}

function LiveToastEntry({
  item,
  onDismiss,
}: {
  item: ToastItem;
  onDismiss: (id: number) => void;
}) {
  const reducedMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [remainingMs, setRemainingMs] = useState(item.duration);
  const lastTickRef = useRef<number | null>(null);

  useEffect(() => {
    if (item.persistent || paused) {
      lastTickRef.current = null;
      return;
    }

    lastTickRef.current = performance.now();
    const interval = window.setInterval(() => {
      const now = performance.now();
      const delta = lastTickRef.current !== null ? now - lastTickRef.current : 50;
      lastTickRef.current = now;
      setRemainingMs((prev) => {
        const next = prev - delta;
        if (next <= 0) {
          window.clearInterval(interval);
          onDismiss(item.id);
          return 0;
        }
        return next;
      });
    }, 50);

    return () => window.clearInterval(interval);
  }, [item.id, item.persistent, paused, onDismiss]);

  const progress = item.persistent
    ? 100
    : item.duration > 0
      ? (remainingMs / item.duration) * 100
      : 0;

  return (
    <motion.div
      layout
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 24, scale: 0.96 }}
      transition={{ duration: reducedMotion ? 0.12 : 0.22, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="pointer-events-auto w-full"
    >
      <ToastCard
        type={item.type}
        title={item.title}
        message={item.message}
        persistent={item.persistent}
        progressPercent={progress}
        action={
          item.action
            ? {
                label: item.action.label,
                onClick: () => {
                  item.action?.onClick?.();
                  onDismiss(item.id);
                },
              }
            : undefined
        }
        secondaryAction={
          item.secondaryAction
            ? {
                label: item.secondaryAction.label,
                onClick: () => {
                  item.secondaryAction?.onClick?.();
                  onDismiss(item.id);
                },
              }
            : undefined
        }
        onClose={() => onDismiss(item.id)}
      />
    </motion.div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setToasts([]);
  }, []);

  const toast = useCallback(
    (message: string, type: ToastType = "info", options?: ToastOptions): number => {
      const id = Date.now() + Math.random();
      const entry: ToastItem = {
        id,
        type,
        title: options?.title,
        message,
        duration: options?.duration ?? DEFAULT_DURATION_MS,
        persistent: Boolean(options?.persistent),
        action: options?.action,
        secondaryAction: options?.secondaryAction,
      };
      setToasts((prev) => [...prev.slice(-4), entry]);
      return id;
    },
    [],
  );

  return (
    <ToastContext.Provider value={{ toast, dismiss, clearAll }}>
      {children}
      <div
        aria-label="Notificări"
        className="pointer-events-none fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[9999] flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-[360px]"
      >
        <AnimatePresence initial={false}>
          {toasts.map((item) => (
            <LiveToastEntry key={item.id} item={item} onDismiss={dismiss} />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
