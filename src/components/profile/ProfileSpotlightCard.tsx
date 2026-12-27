import { useRef, type HTMLAttributes, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";

interface ProfileSpotlightCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  tone?: "default" | "danger";
  innerClassName?: string;
  noPadding?: boolean;
  asSection?: boolean;
}

/**
 * Carcasă arhitecturală double-bezel cu spotlight reactiv la cursor (120fps prin CSS vars),
 * repere fine de colț și reflexie speculară în paleta Hotel Radu.
 */
export default function ProfileSpotlightCard({
  children,
  tone = "default",
  className = "",
  innerClassName = "",
  noPadding = false,
  asSection = false,
  ...rest
}: ProfileSpotlightCardProps) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--spot-x", `${Math.round(e.clientX - rect.left)}px`);
    ref.current.style.setProperty("--spot-y", `${Math.round(e.clientY - rect.top)}px`);
  };

  const outerTone =
    tone === "danger"
      ? "border-rose-200/90 bg-gradient-to-b from-rose-100/80 via-rose-50/40 to-rose-100/70 shadow-[0_26px_60px_-30px_rgba(225,29,72,0.18),0_2px_8px_rgba(225,29,72,0.05)]"
      : "border-[#c4daf1] bg-gradient-to-b from-[#e4effb] via-[#f1f7fd] to-[#dceaf8] shadow-[0_26px_64px_-30px_rgba(8,28,59,0.2),0_2px_8px_rgba(8,28,59,0.04)]";

  const innerBorder =
    tone === "danger" ? "border-rose-100/90" : "border-white";

  const spotColor =
    tone === "danger"
      ? "radial-gradient(460px circle at var(--spot-x, 50%) var(--spot-y, 0%), rgba(225, 29, 72, 0.06), transparent 70%)"
      : "radial-gradient(480px circle at var(--spot-x, 50%) var(--spot-y, 0%), rgba(2, 132, 199, 0.09), rgba(56, 189, 248, 0.03) 42%, transparent 72%)";

  const topLine =
    tone === "danger"
      ? "from-transparent via-rose-400/45 to-transparent"
      : "from-transparent via-[#0284c7]/45 to-transparent";

  const tickColor =
    tone === "danger" ? "border-rose-300/70" : "border-[#0284c7]/30";

  const content = (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      className={`group/spot relative rounded-[30px] border p-[3px] transition-shadow duration-300 ${outerTone} ${className}`}
      {...rest}
    >
      <div
        className={`relative flex h-full flex-col overflow-hidden rounded-[27px] border bg-white ${innerBorder} ${
          noPadding ? "" : "p-6 sm:p-7"
        } ${innerClassName}`}
      >
        {/* Top specular hairline */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-10 top-0 h-[1.5px] bg-gradient-to-r ${topLine}`}
        />

        {/* Cursor-reactive caustic spotlight */}
        {!reduced && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100"
            style={{ background: spotColor }}
          />
        )}

        {/* Delicate architectural corner drafting ticks */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute top-3.5 left-3.5 h-2 w-2 rounded-tl-[3px] border-t-[1.5px] border-l-[1.5px] transition-opacity opacity-55 group-hover/spot:opacity-100 ${tickColor}`}
        />
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute top-3.5 right-3.5 h-2 w-2 rounded-tr-[3px] border-t-[1.5px] border-r-[1.5px] transition-opacity opacity-55 group-hover/spot:opacity-100 ${tickColor}`}
        />
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-3.5 left-3.5 h-2 w-2 rounded-bl-[3px] border-b-[1.5px] border-l-[1.5px] transition-opacity opacity-55 group-hover/spot:opacity-100 ${tickColor}`}
        />
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute right-3.5 bottom-3.5 h-2 w-2 rounded-br-[3px] border-r-[1.5px] border-b-[1.5px] transition-opacity opacity-55 group-hover/spot:opacity-100 ${tickColor}`}
        />

        <div className="relative z-10 flex h-full flex-col">{children}</div>
      </div>
    </div>
  );

  if (asSection) {
    return <section className="h-full">{content}</section>;
  }
  return content;
}
