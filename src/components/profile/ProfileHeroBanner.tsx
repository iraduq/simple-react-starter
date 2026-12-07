import { Link } from "react-router-dom";
import { CalendarCheck, Crown, Sparkles } from "lucide-react";

interface ProfileHeroBannerProps {
  firstName?: string;
  vipTier?: string;
  points?: number;
}

export default function ProfileHeroBanner({
  firstName = "Oaspete",
  vipTier = "Bronze",
  points = 0,
}: ProfileHeroBannerProps) {
  return (
    <section className="relative w-full overflow-hidden bg-[#091f42] pt-28 sm:pt-32 pb-20 sm:pb-24">
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        className="absolute inset-0 h-full w-full object-cover saturate-[0.65] opacity-35"
      >
        <source src="/hero-bg.mp4" type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-gradient-to-b from-[#061630]/85 via-[#091f42]/75 to-[#091f42]" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 right-10 w-[440px] h-[260px] rounded-full bg-[#c69a3f]/12 blur-[110px]"
      />

      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.22em] uppercase text-[#e2be70] mb-2.5 m-0">
              <span className="h-1.5 w-1.5 rounded-full bg-[#e2be70]" />
              Contul tău · Hotel Radu Mamaia
            </p>
            <h1 className="font-['Cormorant_Garamond',serif] text-[clamp(2.2rem,4.5vw,3.5rem)] font-normal text-white leading-[1.06] tracking-[-0.01em] m-0">
              Bine ai revenit,{" "}
              <em className="italic text-[#e2be70]">{firstName}</em>
            </h1>
            <p className="mt-2.5 text-[14.5px] text-white/75 font-light max-w-[540px] m-0">
              Gestionează rezervările, cheia digitală Smart Lock, nota camerei
              și beneficiile tale din Hotel Radu Privilege Club.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-3 rounded-xl border border-white/15 bg-white/[0.08] backdrop-blur-md px-4 py-2.5 text-white">
              <Crown size={16} className="text-[#e2be70] shrink-0" />
              <div className="leading-tight">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-white/60">
                  Statut VIP
                </span>
                <span className="text-[13px] font-bold text-white">
                  {vipTier} ·{" "}
                  <span className="text-[#e2be70] tabular-nums">
                    {points.toLocaleString("ro-RO")} pct
                  </span>
                </span>
              </div>
            </div>

            <Link
              to="/camere"
              className="inline-flex items-center gap-2 rounded-xl bg-[#c69a3f] px-5 py-3 text-[12.5px] font-bold tracking-wide text-[#091f42] transition-colors hover:bg-[#d8ad52] shadow-sm no-underline"
            >
              <CalendarCheck size={15} />
              <span>Rezervă sejur</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Subtle gold hairline */}
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#c69a3f]/40 to-transparent" />
      <span className="sr-only">
        <Sparkles size={12} />
      </span>
    </section>
  );
}
