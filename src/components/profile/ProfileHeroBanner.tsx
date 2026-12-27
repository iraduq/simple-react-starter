import { motion, useReducedMotion } from "framer-motion";
import { Camera } from "lucide-react";
import WaveDivider from "../WaveDivider";
import HeroAccentUnderline from "../delight/HeroAccentUnderline";
import { getInitials } from "../../types/profile";

interface ProfileHeroBannerProps {
  firstName: string;
  fullName: string;
  email: string;
  avatarUrl?: string | null;
  vipTier?: string;
  points?: number;
  multiplier?: number;
  staysCount?: number;
  balanceDue?: number | null;
  onAvatarClick?: () => void;
}

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const, delay },
  }),
};

function fmtBalance(amount: number): string {
  return `${amount.toLocaleString("ro-RO", {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })} RON`;
}

export default function ProfileHeroBanner({
  firstName,
  fullName,
  email,
  avatarUrl,
  vipTier = "Bronze",
  points = 0,
  multiplier = 1,
  staysCount = 0,
  balanceDue = null,
  onAvatarClick,
}: ProfileHeroBannerProps) {
  const reduced = useReducedMotion();
  const resolvedBalance = typeof balanceDue === "number" ? balanceDue : 0;
  const hasDebt = resolvedBalance > 0;

  return (
    <section className="relative overflow-hidden bg-[#081c3b] pt-24 pb-20 sm:pt-30 sm:pb-26 lg:pt-32 lg:pb-28 z-10">
      {/* Exact Hotel Radu coastal shoreline backdrop */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <motion.img
          src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1800&q=85"
          alt=""
          aria-hidden="true"
          animate={reduced ? undefined : { scale: [1.02, 1.06, 1.02] }}
          transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
          className="h-full w-full object-cover saturate-[0.72] opacity-38"
        />
        <div className="absolute inset-0 bg-[#081c3b]/62 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#061630]/88 via-[#081c3b]/64 to-[#081c3b]/96" />
      </div>

      {/* Subtle luminous coastal azure radial halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            "radial-gradient(660px 340px at 50% 28%, rgba(56,189,248,0.2), transparent 72%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1180px] px-4 text-center sm:px-6 lg:px-10">
        {/* Eyebrow pill matching ContactHero / RoomsHero */}
        <motion.div
          variants={fadeUp}
          initial={reduced ? false : "hidden"}
          animate="visible"
          custom={0.04}
          className="mb-4 inline-flex items-center gap-2 rounded-full border border-sky-200/25 bg-white/[0.09] px-4 py-1.5 backdrop-blur-sm"
        >
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#38bdf8]" />
          <span className="text-[11px] font-semibold tracking-[0.04em] text-sky-100">
            Contul meu · Privilège {vipTier} ({multiplier}×)
          </span>
        </motion.div>

        {/* Centered tactile avatar medallion */}
        <motion.div
          variants={fadeUp}
          initial={reduced ? false : "hidden"}
          animate="visible"
          custom={0.08}
          className="mx-auto mb-4 flex justify-center"
        >
          <div className="relative">
            <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[#38bdf8] via-[#0284c7] to-[#133466] p-[2.5px] shadow-[0_16px_38px_-10px_rgba(56,189,248,0.45)] sm:h-22 sm:w-22">
              <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#0a2146] text-[24px] font-bold tracking-tight text-white ring-2 ring-[#081c3b]">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={fullName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  getInitials(fullName)
                )}
              </div>
            </div>
            {onAvatarClick && (
              <button
                type="button"
                onClick={onAvatarClick}
                title="Schimbă fotografia de profil"
                className="absolute right-0 bottom-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-[#081c3b] bg-[#0284c7] text-white shadow-md transition hover:bg-[#38bdf8] hover:text-[#081c3b]"
              >
                <Camera className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </motion.div>

        {/* Signature centered headline with HeroAccentUnderline */}
        <motion.h1
          variants={fadeUp}
          initial={reduced ? false : "hidden"}
          animate="visible"
          custom={0.12}
          className="m-0 mx-auto max-w-[820px] text-[clamp(1.9rem,4.6vw,3.3rem)] font-extrabold leading-[1.08] tracking-[-0.035em] text-white"
        >
          Bine ai revenit,{" "}
          <HeroAccentUnderline delay={0.35}>{firstName}</HeroAccentUnderline>
        </motion.h1>

        <motion.p
          variants={fadeUp}
          initial={reduced ? false : "hidden"}
          animate="visible"
          custom={0.18}
          className="m-0 mx-auto mt-3 max-w-[540px] text-[14px] leading-[1.65] text-sky-100/90 sm:text-[15.5px]"
        >
          {email} · Tot ce ține de sejururile tale la Eforie Nord, punctele VIP și
          siguranța contului.
        </motion.p>

        {/* Crisp glass status trio (pure facts, zero redirect buttons) */}
        <motion.div
          variants={fadeUp}
          initial={reduced ? false : "hidden"}
          animate="visible"
          custom={0.22}
          className="mx-auto mt-6 inline-grid grid-cols-3 divide-x divide-white/15 rounded-2xl border border-white/18 bg-white/[0.08] backdrop-blur-md"
        >
          <div className="px-5 py-3 sm:px-7">
            <span className="block text-[11px] font-medium text-sky-200/90">
              Sejururi
            </span>
            <span className="mt-0.5 block text-[18px] font-bold text-white tabular-nums sm:text-[21px]">
              {staysCount}
            </span>
          </div>
          <div className="px-5 py-3 sm:px-7">
            <span className="block text-[11px] font-medium text-sky-200/90">
              Puncte VIP
            </span>
            <span className="mt-0.5 block text-[18px] font-bold text-sky-300 tabular-nums sm:text-[21px]">
              {points.toLocaleString("ro-RO")}
            </span>
          </div>
          <div className="px-5 py-3 sm:px-7">
            <span className="block text-[11px] font-medium text-sky-200/90">
              Sold cont
            </span>
            <span
              className={`mt-0.5 block whitespace-nowrap text-[18px] font-bold tabular-nums sm:text-[21px] ${
                hasDebt ? "text-rose-200" : "text-emerald-300"
              }`}
            >
              {fmtBalance(resolvedBalance)}
            </span>
          </div>
        </motion.div>
      </div>

      <WaveDivider to="white" variant="a" goldAccent={false} />
    </section>
  );
}
