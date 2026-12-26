import { useReducedMotion } from "framer-motion";
import {
  formatBooked24hLabel,
  useRoomHints,
  type RoomHintDates,
  type RoomUrgency,
} from "../../lib/useRoomHints";

export interface ScarcityPillProps {
  urgency: RoomUrgency | null | undefined;
  label: string | null | undefined;
  booked24h?: number | null;
  /** `"light"` pe carduri albe (implicit), `"dark"` pe bannere bleumarin */
  tone?: "light" | "dark";
  /** Dacă e `true`, arată și linia booked_24h independent când urgency === "ok" (folosit în SmartSearch) */
  allowBookedOnly?: boolean;
  className?: string;
}

export function ScarcityPill({
  urgency,
  label,
  booked24h,
  tone = "light",
  allowBookedOnly = false,
  className = "",
}: ScarcityPillProps) {
  const reduced = useReducedMotion();
  const showUrgency = urgency === "low" || urgency === "sold_out";
  const bookedCount = typeof booked24h === "number" && booked24h >= 1 ? booked24h : 0;

  if (!showUrgency && !(allowBookedOnly && bookedCount >= 1)) {
    return null;
  }

  const resolvedLabel =
    urgency === "sold_out"
      ? label || "Epuizat"
      : label || (urgency === "low" ? "Disponibilitate limitată" : null);

  const chipTone =
    urgency === "low"
      ? tone === "dark"
        ? "border-[#fca5a5]/35 bg-[#f87171]/18 text-[#fee2e2]"
        : "border-[#f3c5bf] bg-[#fff4f2] text-[#a93c34]"
      : tone === "dark"
        ? "border-white/20 bg-white/12 text-slate-200"
        : "border-slate-200 bg-slate-100 text-slate-600";

  const dotColor =
    urgency === "low"
      ? tone === "dark"
        ? "bg-[#fca5a5]"
        : "bg-[#d9534f]"
      : "bg-slate-400";

  const bookedTone = tone === "dark" ? "text-sky-100/80" : "text-slate-500";

  return (
    <div
      data-scarcity-badge={urgency ?? "info"}
      className={`flex flex-col items-start gap-1 ${className}`}
    >
      {showUrgency && resolvedLabel && (
        <span
          className={`inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold leading-tight ${chipTone}`}
        >
          <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
            {urgency === "low" && !reduced && (
              <span
                className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${dotColor}`}
              />
            )}
            <span className={`relative inline-flex h-2 w-2 rounded-full ${dotColor}`} />
          </span>
          <span className="truncate">{resolvedLabel}</span>
        </span>
      )}

      {bookedCount >= 1 && (
        <span className={`text-[11px] font-medium leading-snug ${bookedTone}`}>
          {formatBooked24hLabel(bookedCount)}
        </span>
      )}
    </div>
  );
}

interface ScarcityBadgeProps {
  roomId: string | number;
  dates?: RoomHintDates;
  tone?: "light" | "dark";
  className?: string;
}

/**
 * Afișează un indicator discret de disponibilitate („Mai sunt X camere libere” / „Epuizat”)
 * doar când backendul raportează urgency !== "ok".
 */
export default function ScarcityBadge({
  roomId,
  dates,
  tone = "light",
  className = "",
}: ScarcityBadgeProps) {
  const hintsByRoom = useRoomHints(dates);
  const hint = hintsByRoom[String(roomId)];

  if (!hint || hint.urgency === "ok") return null;

  return (
    <ScarcityPill
      urgency={hint.urgency}
      label={hint.label}
      booked24h={hint.booked_24h}
      tone={tone}
      className={className}
    />
  );
}
