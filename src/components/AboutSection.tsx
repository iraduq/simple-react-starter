import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, KeyRound, UtensilsCrossed, Sparkles, Award } from "lucide-react";
import WaveDivider from "./WaveDivider";

const STATS = [
  { value: "2,400+", label: "Oaspeți găzduiți" },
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
    <section className="relative bg-[#081c3b] pt-14 sm:pt-20 pb-32 lg:pb-44 px-4 sm:px-6 lg:px-10 overflow-hidden text-white">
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
              className="pointer-events-none absolute inset-0 translate-x-3.5 translate-y-3.5 rounded-t-[210px] rounded-b-[28px] border border-[#c69a3f]/35 hidden sm:block"
            />

            {/* Main Mediterranean Arch Photo */}
            <div className="relative aspect-[4/5] w-full rounded-t-[210px] rounded-b-[28px] overflow-hidden border border-white/15 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.65)]">
              <img
                src="https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?auto=compress&cs=tinysrgb&w=900&h=1120&fit=crop"
                alt="Interior Hotel Radu Mamaia"
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-1000 hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#081c3b]/80 via-transparent to-transparent" />

              <div className="absolute bottom-5 left-5 right-5 rounded-2xl bg-[#081c3b]/80 backdrop-blur-md border border-white/15 p-4 flex items-center justify-between gap-4">
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#e2be70]">
                    Hotel Radu · Mamaia
                  </span>
                  <span className="block text-[13.5px] font-semibold text-white mt-0.5">
                    Confort boutique & tehnologie modernă
                  </span>
                </div>
                <span className="shrink-0 rounded-full bg-[#c69a3f]/20 border border-[#c69a3f]/40 px-3 py-1 text-[12px] font-bold text-[#e2be70]">
                  ★ 4.9
                </span>
              </div>
            </div>

            {/* Overlapping Sculpted Diagonal Leaf Inset Photo */}
            <div className="hidden sm:block absolute -top-5 -right-5 w-40 h-44 rounded-tl-[56px] rounded-br-[56px] rounded-tr-[16px] rounded-bl-[16px] overflow-hidden border-4 border-[#081c3b] shadow-2xl ring-1 ring-[#c69a3f]/35">
              <img
                src="https://images.pexels.com/photos/1005456/pexels-photo-1005456.jpeg?auto=compress&cs=tinysrgb&w=500&h=550&fit=crop"
                alt="Apus pe litoralul Mării Negre"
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
            <p className="inline-flex items-center gap-2.5 text-[11px] font-bold tracking-[0.22em] uppercase text-[#e2be70] mb-3 m-0">
              <span className="w-7 h-px bg-[#e2be70]/70" />
              Povestea noastră
            </p>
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

            {/* 4 Smart-Hotel Pillars */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {DIGITAL_PILLARS.map(({ icon: Icon, title, desc }) => (
                <div
                  key={title}
                  className="rounded-tl-[26px] rounded-br-[26px] rounded-tr-[12px] rounded-bl-[12px] border border-white/10 bg-white/[0.04] p-4.5 transition-colors hover:border-[#c69a3f]/40 hover:bg-white/[0.07]"
                >
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#c69a3f]/15 border border-[#c69a3f]/30 text-[#e2be70]">
                      <Icon size={18} />
                    </span>
                    <div>
                      <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[14px] font-bold text-white m-0">
                        {title}
                      </h3>
                      <p className="mt-1 text-[12.5px] leading-relaxed text-white/65 m-0">
                        {desc}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Clean Stats Strip */}
            <div className="mt-8 pt-7 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-5">
              {STATS.map(({ value, label }) => (
                <div key={label}>
                  <span className="block !font-['Plus_Jakarta_Sans',sans-serif] text-[28px] font-extrabold text-white leading-none tracking-tight tabular-nums">
                    {value}
                  </span>
                  <span className="block mt-1.5 text-[11px] font-medium text-white/60">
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
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/[0.06] px-6 py-3.5 text-[13px] font-semibold text-white transition-colors hover:bg-white/12 no-underline"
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
