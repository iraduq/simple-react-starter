import { type RefObject } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Clock, Mail, MapPin, PhoneCall } from "lucide-react";
import WaveDivider from "../WaveDivider";
import HeroAccentUnderline from "../delight/HeroAccentUnderline";

interface ContactHeroProps {
  videoRef?: RefObject<HTMLVideoElement | null>;
}

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const, delay },
  }),
};

export default function ContactHero(_props: ContactHeroProps) {
  const reduced = useReducedMotion();
  void _props;

  return (
    <section className="relative bg-[#081c3b] overflow-hidden pt-24 sm:pt-32 lg:pt-36 pb-20 sm:pb-28 lg:pb-32 z-10">
      {/* Dedicated calm Black Sea sunrise shoreline backdrop */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <motion.img
          src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1800&q=85"
          alt=""
          aria-hidden="true"
          animate={reduced ? undefined : { scale: [1.02, 1.07, 1.02] }}
          transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
          className="h-full w-full object-cover saturate-[0.76] opacity-45"
        />
        <div className="absolute inset-0 bg-[#081c3b]/58 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#061630]/85 via-[#081c3b]/58 to-[#081c3b]/95" />
      </div>

      {/* Subtle luminous coastal azure glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            "radial-gradient(640px 320px at 50% 28%, rgba(56,189,248,0.18), transparent 72%)",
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
          <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.16em] sm:tracking-[0.22em] uppercase text-sky-100">
            Contact · Eforie Nord
          </span>
        </motion.div>

        <motion.h1
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.1}
          className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(1.95rem,7.5vw,3.9rem)] font-extrabold text-white leading-[1.1] tracking-[-0.035em] max-w-[760px] mx-auto mb-3.5 sm:mb-4 m-0"
        >
          Hai să vorbim despre{" "}
          <HeroAccentUnderline delay={0.38}>sejurul tău</HeroAccentUnderline>
        </motion.h1>

        <motion.p
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.16}
          className="max-w-[340px] sm:max-w-[580px] mx-auto text-[14px] sm:text-[16px] text-sky-100/80 leading-[1.65] font-normal"
        >
          Întrebări despre disponibilitate, recomandări locale sau solicitări
          speciale la mare — echipa noastră îți răspunde cu drag.
        </motion.p>

        {/* Instant 1-tap quick-connect dock (mobile-first, sleek on desktop) */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.22}
          className="mt-6 sm:mt-7 grid grid-cols-3 sm:inline-flex items-stretch justify-center gap-2 sm:gap-3 max-w-[360px] sm:max-w-none mx-auto"
        >
          <a
            href="tel:+40721234567"
            className="group flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2.5 rounded-2xl bg-white/[0.11] hover:bg-white/[0.19] active:scale-[0.98] backdrop-blur-md border border-sky-200/20 hover:border-sky-300/45 px-2.5 sm:px-4.5 py-2.5 sm:py-2.5 text-white transition-all duration-200 no-underline"
          >
            <span className="w-8 h-8 sm:w-7 sm:h-7 rounded-xl bg-sky-400/20 border border-sky-300/30 flex items-center justify-center text-[#7dd3fc] group-hover:bg-[#38bdf8] group-hover:text-[#081c3b] transition-colors">
              <PhoneCall size={14.5} />
            </span>
            <span className="text-[11.5px] sm:text-[12.5px] font-bold tracking-[0.01em] whitespace-nowrap">
              Sună 24/7
            </span>
          </a>

          <a
            href="mailto:contact@hotelradu.ro"
            className="group flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2.5 rounded-2xl bg-white/[0.11] hover:bg-white/[0.19] active:scale-[0.98] backdrop-blur-md border border-sky-200/20 hover:border-sky-300/45 px-2.5 sm:px-4.5 py-2.5 sm:py-2.5 text-white transition-all duration-200 no-underline"
          >
            <span className="w-8 h-8 sm:w-7 sm:h-7 rounded-xl bg-sky-400/20 border border-sky-300/30 flex items-center justify-center text-[#7dd3fc] group-hover:bg-[#38bdf8] group-hover:text-[#081c3b] transition-colors">
              <Mail size={14.5} />
            </span>
            <span className="text-[11.5px] sm:text-[12.5px] font-bold tracking-[0.01em] whitespace-nowrap">
              Email
            </span>
          </a>

          <a
            href="https://www.google.com/maps/search/?api=1&query=44.2428,28.6227"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2.5 rounded-2xl bg-white/[0.11] hover:bg-white/[0.19] active:scale-[0.98] backdrop-blur-md border border-sky-200/20 hover:border-sky-300/45 px-2.5 sm:px-4.5 py-2.5 sm:py-2.5 text-white transition-all duration-200 no-underline"
          >
            <span className="w-8 h-8 sm:w-7 sm:h-7 rounded-xl bg-sky-400/20 border border-sky-300/30 flex items-center justify-center text-[#7dd3fc] group-hover:bg-[#38bdf8] group-hover:text-[#081c3b] transition-colors">
              <MapPin size={14.5} />
            </span>
            <span className="text-[11.5px] sm:text-[12.5px] font-bold tracking-[0.01em] whitespace-nowrap">
              Hartă
            </span>
          </a>
        </motion.div>

        {/* Compact single-line reassurance metadata */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.28}
          className="mt-4 sm:mt-6 flex flex-wrap items-center justify-center gap-x-4 sm:gap-x-6 gap-y-1.5 text-[11.5px] sm:text-[12px] font-medium text-sky-100/75"
        >
          <span className="inline-flex items-center gap-1.5">
            <Clock size={12.5} className="text-[#38bdf8]" /> Răspuns &lt; 24h
          </span>
          <span className="text-sky-300/35" aria-hidden="true">
            •
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin size={12.5} className="text-[#38bdf8]" /> 150 m de plajă
          </span>
          <span
            aria-hidden="true"
            className="hidden sm:inline-block ml-1 text-[20px] leading-none text-sky-200/90 -rotate-2"
            style={{ fontFamily: "'Caveat', cursive", fontWeight: 700 }}
          >
            · Cu drag, echipa Hotel Radu
          </span>
        </motion.div>
      </div>

      {/* Fluid 3-layer coastal wave transition into White */}
      <WaveDivider to="white" variant="a" goldAccent={false} />
    </section>
  );
}
