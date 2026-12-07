import { type RefObject } from "react";
import { motion } from "framer-motion";
import { BedDouble, Crown, UtensilsCrossed } from "lucide-react";
import WaveDivider from "../WaveDivider";

interface PlacesHeroProps {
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

export default function PlacesHero({ videoRef }: PlacesHeroProps) {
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
            Restaurante & Atracții · Hotel Radu Mamaia
          </span>
        </motion.div>

        <motion.h1
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.12}
          className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2.2rem,4.8vw,4rem)] font-extrabold text-white leading-[1.06] tracking-[-0.035em] max-w-[820px] mx-auto mb-4 m-0"
        >
          Locațiile noastre &{" "}
          <span className="text-[#e2be70]">Room Service live</span>
        </motion.h1>

        <motion.p
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.2}
          className="max-w-[610px] mx-auto text-[15px] sm:text-[16.5px] text-white/80 leading-[1.7] font-light"
        >
          Descoperă restaurantele, barul și zona wellness Hotel Radu. Dacă ești
          cazat în prezent, poți comanda preparatele preferate direct în camera
          ta activă.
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
            <UtensilsCrossed size={13.5} className="text-[#e2be70]" /> Meniu digital actualizat live
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BedDouble size={13.5} className="text-[#e2be70]" /> Livrare direct în cameră
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Crown size={13.5} className="text-[#e2be70]" /> Reduceri automate VIP
          </span>
        </motion.div>
      </div>

      {/* Fluid 3-layer wave transition into White */}
      <WaveDivider to="white" variant="a" />
    </section>
  );
}
