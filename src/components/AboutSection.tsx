import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, KeyRound, UtensilsCrossed, Sparkles, Award, Star } from "lucide-react";
import WaveDivider from "./WaveDivider";

const STATS = [
  { value: "2.400+", label: "Oaspeți găzduiți" },
  { value: "12 ani", label: "Tradiție la mare" },
  { value: "98%", label: "Rata de satisfacție" },
  { value: "150 m", label: "Până la plajă" },
];

const DIGITAL_PILLARS = [
  {
    icon: KeyRound,
    title: "Acces Smart Lock prin PIN",
    desc: "Primești codul camerei înainte de sosire — intri direct, fără așteptare la recepție.",
  },
  {
    icon: UtensilsCrossed,
    title: "Room Service Live",
    desc: "Comanzi din meniul digital și urmărești pregătirea și livrarea în timp real.",
  },
  {
    icon: Sparkles,
    title: "Asistent AI Concierge 24/7",
    desc: "Recomandări instant pentru plaje, restaurante, prognoză și serviciile hotelului.",
  },
  {
    icon: Award,
    title: "Program VIP & Puncte",
    desc: "Acumulezi puncte la fiecare sejur rezervat direct, cu beneficii și upgrade-uri.",
  },
];

export default function AboutSection() {
  return (
    <section className="relative bg-[#081c3b] pt-16 sm:pt-24 pb-32 lg:pb-44 px-4 sm:px-6 lg:px-10 overflow-hidden text-white">
      {/* Subtle twilight coastal glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 w-[560px] h-[500px] rounded-full bg-[#163f78]/30 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-16 -left-24 w-[440px] h-[440px] rounded-full bg-[#c69a3f]/10 blur-[130px]"
      />

      <div className="relative z-10 max-w-[1280px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* ── LEFT: SCULPTED GRAND ARCH PHOTO COLLAGE ── */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-5 relative px-2 sm:px-6 lg:px-0"
          >
            {/* Offset architectural gold hairline arch */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 translate-x-3.5 translate-y-3.5 rounded-t-[210px] rounded-b-[28px] border-2 border-[#e2be70]/55 hidden sm:block"
            />

            {/* Main Mediterranean Arch Photo — crisp luminous white frame */}
            <div className="relative aspect-[4/5] w-full rounded-t-[210px] rounded-b-[28px] overflow-hidden border-[3px] border-white/85 shadow-[0_30px_70px_-16px_rgba(0,0,0,0.75),0_0_40px_-10px_rgba(255,255,255,0.16)]">
              <img
                src="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=85"
                alt="Suită luminoasă Hotel Radu Mamaia"
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-1000 hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#081c3b]/70 via-transparent to-transparent" />

              {/* Crisp Luminous Floating Signature Plaque */}
              <div className="absolute bottom-5 left-5 right-5 rounded-2xl bg-white/95 backdrop-blur-xl border border-white p-4 shadow-[0_20px_48px_-14px_rgba(4,12,28,0.65)] flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#c69a3f]" />
                    <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#9c7624]">
                      Hotel Radu · Mamaia 3★
                    </span>
                  </div>
                  <p className="mt-1 text-[14px] font-bold text-[#081c3b] tracking-[-0.015em] truncate m-0">
                    Confort boutique & tehnologie modernă
                  </p>
                </div>

                <div className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#081c3b] px-3 py-2 text-white shadow-xs">
                  <Star size={12.5} className="fill-[#e2be70] text-[#e2be70]" />
                  <span className="text-[13px] font-extrabold tabular-nums">4.9</span>
                </div>
              </div>
            </div>

            {/* Overlapping Sculpted Diagonal Leaf Resort Pool Inset — crisp white frame */}
            <div className="hidden sm:block absolute -top-5 -right-5 w-42 h-46 rounded-tl-[56px] rounded-br-[56px] rounded-tr-[16px] rounded-bl-[16px] overflow-hidden border-[3px] border-white/90 shadow-[0_24px_50px_-10px_rgba(0,0,0,0.75)] ring-4 ring-[#081c3b]">
              <img
                src="https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=700&q=85"
                alt="Piscină și atmosferă de seară la malul mării"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </motion.div>

          {/* ── RIGHT: STORY + DIGITAL LUXURY PILLARS ── */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-3 mb-4">
              <span className="h-px w-8 bg-[#e2be70]" />
              <span className="text-[11px] font-bold tracking-[0.24em] uppercase text-[#e2be70]">
                Povestea noastră
              </span>
            </div>

            <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2rem,4vw,3.15rem)] font-extrabold text-white leading-[1.08] tracking-[-0.03em] m-0">
              Ospitalitate cu suflet,{" "}
              <span className="text-[#e2be70]">reimaginată</span> modern
            </h2>

            <p className="mt-5 text-[15.5px] leading-[1.8] text-white/75 font-light max-w-[600px]">
              Am creat Hotel Radu cu o idee simplă: să te simți ca acasă, dar la
              câțiva pași de Marea Neagră. Astăzi îmbinăm căldura unei afaceri
              de familie cu experiențe digitale fluide — de la check-in online și
              acces prin cod PIN până la room service urmărit live.
            </p>

            {/* 4 Smart-Hotel Pillars — high-clarity glass cards */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {DIGITAL_PILLARS.map(({ icon: Icon, title, desc }) => (
                <div
                  key={title}
                  className="rounded-tl-[26px] rounded-br-[26px] rounded-tr-[12px] rounded-bl-[12px] border border-white/25 bg-white/[0.08] backdrop-blur-md p-5 shadow-[0_14px_34px_-14px_rgba(0,0,0,0.45)] transition-all duration-300 hover:border-[#e2be70]/75 hover:bg-white/[0.12]"
                >
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e2be70]/20 border border-[#e2be70]/55 text-[#f3d48b]">
                      <Icon size={18} />
                    </span>
                    <div>
                      <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[14.5px] font-bold text-white m-0">
                        {title}
                      </h3>
                      <p className="mt-1 text-[12.5px] leading-relaxed text-white/80 m-0">
                        {desc}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Clean Modern Stats Strip — crisp visible borders */}
            <div className="mt-8 pt-7 border-t border-white/20 grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              {STATS.map(({ value, label }) => (
                <div
                  key={label}
                  className="rounded-xl bg-white/[0.08] border border-white/25 border-t-2 border-t-[#e2be70]/75 px-4 py-3.5 shadow-sm"
                >
                  <span className="block !font-['Plus_Jakarta_Sans',sans-serif] text-[24px] sm:text-[26px] font-extrabold text-white leading-none tracking-[-0.02em] tabular-nums">
                    {value}
                  </span>
                  <span className="block mt-2 text-[11px] font-semibold tracking-wide text-[#f0cf80]">
                    {label}
                  </span>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/camere"
                className="group inline-flex items-center gap-2.5 rounded-xl bg-[#c69a3f] px-6 py-3.5 text-[13px] font-bold tracking-wide text-[#081c3b] transition-all duration-200 hover:bg-[#d8ad52] shadow-[0_12px_30px_-10px_rgba(198,154,63,0.45)] no-underline"
              >
                <span>Descoperă camerele</span>
                <ArrowRight
                  size={15}
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Link>
              <Link
                to="/facilitati"
                className="inline-flex items-center gap-2 rounded-xl border border-white/45 bg-white/[0.09] px-6 py-3.5 text-[13px] font-semibold text-white transition-colors hover:bg-white/18 hover:border-white/80 no-underline"
              >
                Vezi facilitățile resortului
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ── FLUID WAVE TRANSITION INTO WHITE ── */}
      <WaveDivider to="white" variant="b" />
    </section>
  );
}
