import { type RefObject } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { BedDouble, Crown, UtensilsCrossed } from "lucide-react";
import WaveDivider from "../WaveDivider";
import HeroAccentUnderline from "../delight/HeroAccentUnderline";

interface PlacesHeroProps {
  videoRef?: RefObject<HTMLVideoElement | null>;
}

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const, delay },
  }),
};

export default function PlacesHero(_props: PlacesHeroProps) {
  const reduced = useReducedMotion();
  void _props;

  return (
    <section className="relative bg-[#081c3b] overflow-hidden pt-28 sm:pt-36 pb-28 sm:pb-36 z-10">
      {/* Dedicated Mediterranean seaside dining terrace backdrop */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <motion.img
          src="https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1800&q=85"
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
            "radial-gradient(680px 340px at 50% 30%, rgba(56,189,248,0.16), transparent 72%)",
        }}
      />

      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 text-center">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.04}
          className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full border border-sky-200/20 bg-white/[0.08] mb-5"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#38bdf8] shrink-0" />
          <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.15em] sm:tracking-[0.22em] uppercase text-sky-100 whitespace-nowrap">
            Restaurante & Atracții · Eforie Nord
          </span>
        </motion.div>

        <motion.h1
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.12}
          className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2.2rem,4.8vw,4rem)] font-extrabold text-white leading-[1.08] tracking-[-0.035em] max-w-[820px] mx-auto mb-4 m-0"
        >
          Locațiile noastre &amp;{" "}
          <HeroAccentUnderline delay={0.4}>Room Service live</HeroAccentUnderline>
        </motion.h1>

        <motion.p
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.2}
          className="max-w-[610px] mx-auto text-[15px] sm:text-[16.5px] text-sky-100/80 leading-[1.7] font-normal"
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
          className="mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-2.5 text-[12px] font-medium text-sky-100/80"
        >
          <span className="inline-flex items-center gap-1.5">
            <UtensilsCrossed size={13.5} className="text-[#38bdf8]" /> Meniu digital actualizat live
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BedDouble size={13.5} className="text-[#38bdf8]" /> Livrare direct în cameră
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Crown size={13.5} className="text-[#38bdf8]" /> Reduceri automate VIP
          </span>
        </motion.div>
      </div>

      {/* Fluid 3-layer wave transition into White */}
      <WaveDivider to="white" variant="a" />
    </section>
  );
}
