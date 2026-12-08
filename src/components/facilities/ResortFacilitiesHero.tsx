import { type RefObject } from "react";
import { motion } from "framer-motion";
import { ShieldCheck, Sparkles, Waves } from "lucide-react";
import WaveDivider from "../WaveDivider";

interface ResortFacilitiesHeroProps {
  videoRef: RefObject<HTMLVideoElement | null>;
}

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const, delay },
  }),
};

export default function ResortFacilitiesHero({
  videoRef,
}: ResortFacilitiesHeroProps) {
  return (
    <section className="relative bg-[#081c3b] overflow-hidden pt-28 sm:pt-36 pb-28 sm:pb-36 z-10 text-white">
      {/* Cinematic video backdrop */}
      <div className="absolute inset-0 z-0">
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="/hero-poster.jpg"
          className="h-full w-full object-cover scale-[1.02] saturate-[0.72] opacity-55"
        >
          <source src="/hero-bg.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-[#081c3b]/55 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#061630]/85 via-[#081c3b]/55 to-[#081c3b]/95" />
      </div>

      {/* Subtle warm radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[360px] rounded-full bg-[#c69a3f]/12 blur-[140px] z-[1]"
      />

      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 text-center">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.04}
          className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-white/15 bg-white/[0.08] backdrop-blur-md mb-5"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#e2be70]" />
          <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-white/90">
            Experiența Completă · Hotel Radu Mamaia
          </span>
        </motion.div>

        <motion.h1
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.12}
          className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2.2rem,4.8vw,4rem)] font-extrabold text-white leading-[1.06] tracking-[-0.035em] max-w-[820px] mx-auto mb-4 m-0"
        >
          Facilități &{" "}
          <span className="text-[#e2be70]">Servicii Exclusive</span>
        </motion.h1>

        <motion.p
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.2}
          className="max-w-[630px] mx-auto text-[15px] sm:text-[16.5px] text-white/80 leading-[1.7] font-light"
        >
          De la plaja privată și piscina infinity încălzită, până la centrul
          Spa, restaurantul mediteranean cu Room Service live și accesul digital
          Smart Lock.
        </motion.p>

        {/* Subtle reassurance strip */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.28}
          className="mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-2.5 text-[12px] font-medium text-white/75"
        >
          <span className="inline-flex items-center gap-1.5">
            <Waves size={13.5} className="text-[#e2be70]" /> Plajă privată & piscină 28°C
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Sparkles size={13.5} className="text-[#e2be70]" /> Spa, saună & fitness incluse
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck size={13.5} className="text-[#e2be70]" /> Parcare 24/7 cu stații EV
          </span>
        </motion.div>
      </div>

      {/* Fluid 3-layer wave transition into White */}
      <WaveDivider to="white" variant="a" />
    </section>
  );
}
