import { type RefObject } from "react";
import { motion } from "framer-motion";
import { Clock, MapPin, PhoneCall } from "lucide-react";
import WaveDivider from "../WaveDivider";

interface ContactHeroProps {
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

export default function ContactHero({ videoRef }: ContactHeroProps) {
  return (
    <section className="relative bg-[#081c3b] overflow-hidden pt-28 sm:pt-36 pb-28 sm:pb-36 z-10">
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
          className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-sky-200/20 bg-white/[0.08] mb-5"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#38bdf8]" />
          <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-sky-100">
            Contact · Hotel Radu Eforie Nord
          </span>
        </motion.div>

        <motion.h1
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.12}
          className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2.2rem,4.8vw,4rem)] font-extrabold text-white leading-[1.06] tracking-[-0.035em] max-w-[780px] mx-auto mb-4 m-0"
        >
          Hai să vorbim despre{" "}
          <span className="bg-gradient-to-r from-[#7dd3fc] via-[#38bdf8] to-white bg-clip-text text-transparent">
            sejurul tău
          </span>
        </motion.h1>

        <motion.p
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.2}
          className="max-w-[590px] mx-auto text-[15px] sm:text-[16.5px] text-sky-100/80 leading-[1.7] font-normal"
        >
          Fie că ai o întrebare despre disponibilitate, dorești recomandări
          locale sau pregătești un moment special la mare, echipa noastră îți
          răspunde cu drag.
        </motion.p>

        {/* Subtle reassurance strip */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.28}
          className="mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-2.5 text-[12px] font-medium text-sky-100/80"
        >
          <span className="inline-flex items-center gap-1.5">
            <Clock size={13.5} className="text-[#38bdf8]" /> Răspuns în sub 24h
          </span>
          <span className="inline-flex items-center gap-1.5">
            <PhoneCall size={13.5} className="text-[#38bdf8]" /> Recepție 24/7
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin size={13.5} className="text-[#38bdf8]" /> Eforie Nord · 150 m de plajă
          </span>
        </motion.div>
      </div>

      {/* Fluid 3-layer wave transition into White */}
      <WaveDivider to="white" variant="a" />
    </section>
  );
}
