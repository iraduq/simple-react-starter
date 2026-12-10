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
    <section className="relative bg-[#081c3b] overflow-hidden pt-24 sm:pt-36 pb-20 sm:pb-32 z-10 text-white">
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
          className="h-full w-full object-cover scale-[1.02] saturate-[0.74] opacity-55"
        >
          <source src="/hero-bg.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-[#081c3b]/55 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#061630]/85 via-[#081c3b]/55 to-[#081c3b]/95" />
      </div>

      {/* Subtle luminous coastal azure glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            "radial-gradient(680px 340px at 50% 30%, rgba(56,189,248,0.16), transparent 72%)",
        }}
      />

      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 text-center">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.04}
          className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full border border-sky-200/20 bg-white/[0.08] backdrop-blur-sm mb-4 sm:mb-5"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#38bdf8] shrink-0" />
          <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.15em] sm:tracking-[0.22em] uppercase text-sky-100 whitespace-nowrap">
            Experiența Completă · Eforie Nord
          </span>
        </motion.div>

        <motion.h1
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.12}
          className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2rem,7.2vw,4rem)] font-extrabold text-white leading-[1.06] tracking-[-0.035em] max-w-[820px] mx-auto mb-3.5 sm:mb-4 m-0"
        >
          Facilități &{" "}
          <span className="bg-gradient-to-r from-[#7dd3fc] via-[#38bdf8] to-white bg-clip-text text-transparent">
            Servicii Exclusive
          </span>
        </motion.h1>

        <motion.p
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.2}
          className="max-w-[630px] mx-auto text-[14px] sm:text-[16.5px] text-sky-100/80 leading-[1.7] font-normal"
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
          className="mt-6 sm:mt-8 flex flex-wrap items-center justify-center gap-x-6 sm:gap-x-7 gap-y-2 text-[11.5px] sm:text-[12px] font-medium text-sky-100/80"
        >
          <span className="inline-flex items-center gap-1.5">
            <Waves size={13.5} className="text-[#38bdf8]" /> Plajă privată & piscină 28°C
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Sparkles size={13.5} className="text-[#38bdf8]" /> Spa, saună & fitness incluse
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck size={13.5} className="text-[#38bdf8]" /> Parcare 24/7 cu stații EV
          </span>
        </motion.div>
      </div>

      {/* Fluid 3-layer coastal wave transition into White */}
      <WaveDivider to="white" variant="a" goldAccent={false} />
    </section>
  );
}
