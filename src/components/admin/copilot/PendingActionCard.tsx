import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Info,
  Loader2,
  RotateCcw,
  Shield,
  XCircle,
} from "lucide-react";
import { apiFetch } from "../../../lib/api";
import { emitSyncMutation } from "../../../lib/broadcastSync";
import {
  formatCopilotActionError,
  pendingActionTitle,
  type CopilotActionConfirmResponse,
  type PendingCopilotAction,
} from "./copilotMeta";

export interface PendingActionCardProps {
  action: PendingCopilotAction;
  expiresAtMs: number;
  onConfirmed?: (token: string, updated: CopilotActionConfirmResponse) => void;
  onCancelled?: (token: string) => void;
  onExpired?: (token: string) => void;
  onRetryQuestion?: () => void;
}

type CardPhase = "pending" | "confirming" | "cancelling" | "confirmed" | "cancelled" | "expired" | "error";

function formatCountdown(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function computeRemainingSeconds(expiresAtMs: number): number {
  return Math.max(0, Math.ceil((expiresAtMs - Date.now()) / 1000));
}

function emitLivePanelSync(kind: PendingCopilotAction["kind"]) {
  if (kind === "price_decision") {
    emitSyncMutation(["pricing", "rooms", "analytics", "audit"], {
      path: "/api/revenue/proposals",
      action: "POST",
    });
    return;
  }
  if (kind === "recovery_resolve") {
    emitSyncMutation(["all", "audit", "analytics"], {
      path: "/api/recovery/cases",
      action: "POST",
    });
    return;
  }
  if (kind === "payment_reminder") {
    emitSyncMutation(["bookings", "audit"], {
      path: "/bookings",
      action: "POST",
    });
    return;
  }
  emitSyncMutation(["all", "audit"], {
    path: "/staff-copilot/actions",
    action: "POST",
  });
}

export default function PendingActionCard({
  action,
  expiresAtMs,
  onConfirmed,
  onCancelled,
  onExpired,
  onRetryQuestion,
}: PendingActionCardProps) {
  const initialRemaining = computeRemainingSeconds(expiresAtMs);
  const initialPhase: CardPhase =
    action.status === "confirmed"
      ? "confirmed"
      : action.status === "cancelled"
        ? "cancelled"
        : action.status === "expired" || initialRemaining <= 0
          ? "expired"
          : "pending";

  const [phase, setPhase] = useState<CardPhase>(initialPhase);
  const [remainingSec, setRemainingSec] = useState<number>(initialRemaining);
  const [resultText, setResultText] = useState<string>(action.result ?? "");
  const [errorText, setErrorText] = useState<string>("");
  const [canRetry, setCanRetry] = useState<boolean>(false);

  const inFlightRef = useRef(false);
  const expiredNotifiedRef = useRef(initialPhase === "expired");

  useEffect(() => {
    if (phase !== "pending") return;

    const tick = () => {
      const left = computeRemainingSeconds(expiresAtMs);
      setRemainingSec(left);
      if (left <= 0) {
        setPhase("expired");
        if (!expiredNotifiedRef.current) {
          expiredNotifiedRef.current = true;
          onExpired?.(action.token);
        }
      }
    };

    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [phase, expiresAtMs, action.token, onExpired]);

  const title = pendingActionTitle(action.kind);
  const isBusy = phase === "confirming" || phase === "cancelling";
  const isActionable = phase === "pending" && remainingSec > 0;

  const handleConfirm = async () => {
    if (inFlightRef.current || phase !== "pending") return;

    // Nu trimite niciodată confirmarea după expirare.
    const left = computeRemainingSeconds(expiresAtMs);
    if (left <= 0) {
      setRemainingSec(0);
      setPhase("expired");
      if (!expiredNotifiedRef.current) {
        expiredNotifiedRef.current = true;
        onExpired?.(action.token);
      }
      return;
    }

    inFlightRef.current = true;
    setPhase("confirming");
    setErrorText("");
    setCanRetry(false);

    try {
      const res = await apiFetch<CopilotActionConfirmResponse>(
        `/staff-copilot/actions/${encodeURIComponent(action.token)}/confirm`,
        { method: "POST" },
      );
      setResultText(res.result || "Acțiunea a fost executată cu succes.");
      setPhase("confirmed");
      emitLivePanelSync(action.kind);
      onConfirmed?.(action.token, res);
    } catch (err: unknown) {
      const info = formatCopilotActionError(err);
      setErrorText(info.message);
      setCanRetry(info.canRetry);
      setPhase("error");
    } finally {
      inFlightRef.current = false;
    }
  };

  const handleCancel = async () => {
    if (inFlightRef.current || phase !== "pending") return;

    inFlightRef.current = true;
    setPhase("cancelling");
    setErrorText("");

    try {
      await apiFetch<PendingCopilotAction>(
        `/staff-copilot/actions/${encodeURIComponent(action.token)}/cancel`,
        { method: "POST" },
      );
      setPhase("cancelled");
      onCancelled?.(action.token);
    } catch (err: unknown) {
      const info = formatCopilotActionError(err);
      setErrorText(info.message);
      setCanRetry(info.canRetry);
      setPhase("error");
    } finally {
      inFlightRef.current = false;
    }
  };

  const containerStyle =
    phase === "confirmed"
      ? "border-emerald-200/95 bg-gradient-to-br from-emerald-50/90 to-white"
      : phase === "error"
        ? "border-amber-300/95 bg-gradient-to-br from-amber-50/95 to-white"
        : phase === "cancelled"
          ? "border-slate-200/90 bg-slate-50/90 opacity-75"
          : phase === "expired"
            ? "border-slate-200/95 bg-slate-100/85 opacity-85"
            : "border-sky-200/95 bg-gradient-to-br from-[#f4faff] via-white to-[#eef6ff] shadow-[0_10px_28px_-18px_rgba(15,41,80,0.28)]";

  return (
    <div
      role="group"
      aria-label="Acțiune în așteptare"
      className={`w-full min-w-0 rounded-2xl border p-4 transition-all duration-200 ${containerStyle}`}
    >
      {/* Header row */}
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
              phase === "confirmed"
                ? "border-emerald-200 bg-emerald-100/80 text-emerald-700"
                : phase === "error"
                  ? "border-amber-200 bg-amber-100/85 text-amber-700"
                  : phase === "cancelled" || phase === "expired"
                    ? "border-slate-200 bg-slate-200/70 text-slate-500"
                    : "border-sky-200 bg-sky-100/75 text-[#0369a1]"
            }`}
            aria-hidden="true"
          >
            {phase === "confirmed" ? (
              <CheckCircle2 size={18} />
            ) : phase === "error" ? (
              <AlertTriangle size={18} />
            ) : phase === "cancelled" ? (
              <XCircle size={18} />
            ) : (
              <Shield size={18} />
            )}
          </span>
          <div className="min-w-0">
            <span className="block text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
              Acțiune în așteptare
            </span>
            <h4 className="m-0 text-[14.5px] font-bold text-[#0f2950] leading-snug break-words">
              {title}
            </h4>
          </div>
        </div>

        {/* Status / countdown pill */}
        {(phase === "pending" || isBusy) && (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-bold tabular-nums shrink-0 ${
              remainingSec <= 60
                ? "border-amber-200 bg-amber-50 text-amber-700"
                : "border-sky-200/90 bg-white text-[#0369a1]"
            }`}
          >
            <Clock size={12} aria-hidden="true" />
            <span>expiră în {formatCountdown(remainingSec)}</span>
          </span>
        )}
        {phase === "confirmed" && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-100/80 px-2.5 py-1 text-[11.5px] font-bold text-emerald-800 shrink-0">
            <Check size={12} aria-hidden="true" />
            <span>Confirmat</span>
          </span>
        )}
        {phase === "cancelled" && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-200/75 px-2.5 py-1 text-[11.5px] font-bold text-slate-600 shrink-0">
            <span>Anulat</span>
          </span>
        )}
        {phase === "expired" && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-300/80 bg-slate-200/80 px-2.5 py-1 text-[11.5px] font-bold text-slate-600 shrink-0">
            <Clock size={12} aria-hidden="true" />
            <span>Expirat</span>
          </span>
        )}
      </div>

      {/* Preview text */}
      <p
        className={`mt-3 mb-0 rounded-xl border px-3.5 py-2.5 text-[13.5px] leading-relaxed break-words ${
          phase === "cancelled" || phase === "expired"
            ? "border-slate-200/80 bg-white/60 text-slate-500"
            : "border-slate-200/80 bg-white text-slate-700"
        }`}
      >
        {action.preview}
      </p>

      {/* Pending notice + action buttons */}
      {(phase === "pending" || isBusy) && (
        <div className="mt-3 space-y-3">
          <div className="flex items-center gap-2 rounded-xl border border-sky-200/70 bg-sky-50/75 px-3 py-2 text-[12px] font-semibold text-[#0369a1]">
            <Info size={14} className="shrink-0" aria-hidden="true" />
            <span>Nimic nu s-a executat încă</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 w-full">
            <button
              type="button"
              disabled={!isActionable || isBusy}
              aria-label={`Confirmă acțiunea: ${title}`}
              onClick={() => void handleConfirm()}
              className="inline-flex w-full sm:w-auto sm:flex-1 items-center justify-center gap-2 rounded-xl border-none bg-gradient-to-r from-[#0f2950] via-[#13386e] to-[#0284c7] px-4 py-2.5 text-[13.5px] font-bold text-white shadow-[0_10px_22px_-10px_rgba(2,132,199,0.65)] hover:from-[#13386e] hover:to-[#0ea5e9] transition cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
            >
              {phase === "confirming" ? (
                <>
                  <Loader2 size={15} className="animate-spin" aria-hidden="true" />
                  <span>Se confirmă…</span>
                </>
              ) : (
                <>
                  <Check size={15} aria-hidden="true" />
                  <span>Confirmă</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={!isActionable || isBusy}
              aria-label={`Anulează acțiunea: ${title}`}
              onClick={() => void handleCancel()}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-slate-200/95 bg-white px-4 py-2.5 text-[13.5px] font-semibold text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-[#0f2950] transition cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
            >
              {phase === "cancelling" ? (
                <>
                  <Loader2 size={15} className="animate-spin" aria-hidden="true" />
                  <span>Se anulează…</span>
                </>
              ) : (
                <span>Anulează</span>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Confirmed result */}
      {phase === "confirmed" && (
        <div
          role="status"
          aria-live="polite"
          className="mt-3 flex items-start gap-2 rounded-xl border border-emerald-200/80 bg-emerald-100/60 px-3.5 py-2.5 text-[13px] font-semibold text-emerald-900 break-words"
        >
          <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" />
          <span>{resultText || "Acțiunea a fost confirmată și aplicată."}</span>
        </div>
      )}

      {/* Error state (409 / 410 / 403 / 404) */}
      {phase === "error" && (
        <div className="mt-3 space-y-2.5">
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-amber-300/85 bg-amber-100/70 px-3.5 py-2.5 text-[13px] font-semibold text-amber-950 break-words"
          >
            <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-700" aria-hidden="true" />
            <span>{errorText}</span>
          </div>
          {canRetry && onRetryQuestion && (
            <button
              type="button"
              aria-label={`Cere din nou: ${title}`}
              onClick={onRetryQuestion}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-amber-300 bg-white px-4 py-2 text-[13px] font-bold text-amber-900 hover:bg-amber-50 transition cursor-pointer"
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Cere din nou</span>
            </button>
          )}
        </div>
      )}

      {/* Cancelled state */}
      {phase === "cancelled" && (
        <p
          role="status"
          aria-live="polite"
          className="mt-2.5 mb-0 text-[12.5px] font-semibold text-slate-500"
        >
          Anulat — nu s-a efectuat nicio modificare.
        </p>
      )}

      {/* Expired state */}
      {phase === "expired" && (
        <p
          role="status"
          aria-live="polite"
          className="mt-2.5 mb-0 text-[12.5px] font-semibold text-slate-500"
        >
          Expirat — propunerea nu mai poate fi confirmată.
        </p>
      )}
    </div>
  );
}
