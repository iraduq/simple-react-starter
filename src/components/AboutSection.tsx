import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, KeyRound, UtensilsCrossed, Sparkles, Award } from "lucide-react";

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
    <section className="relative bg-[#091f42] py-20 lg:py-28 px-4 sm:px-6 lg:px-10 overflow-hidden text-white">
      {/* Subtle architectural glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-0 w-[540px] h-[540px] rounded-full bg-[#1e4d8c]/25 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 w-[420px] h-[420px] rounded-full bg-[#c69a3f]/10 blur-[120px]"
      />

      <div className="relative z-10 max-w-[1280px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* ── LEFT: ARCHITECTURAL PHOTO COMPOSITION ── */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-5 relative"
          >
            <div className="relative aspect-[4/5] w-full rounded-2xl overflow-hidden border border-white/10 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.55)]">
              <img
                src="https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?auto=compress&cs=tinysrgb&w=900&h=1120&fit=crop"
                alt="Interior Hotel Radu Mamaia"
                loading="lazy"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#091f42]/75 via-transparent to-transparent" />

              {/* Bottom caption inside main photo */}
              <div className="absolute bottom-5 left-5 right-5 rounded-xl bg-[#091f42]/80 backdrop-blur-md border border-white/15 p-4 flex items-center justify-between gap-4">
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#e2be70]">
                    Hotel Radu · Mamaia
                  </span>
                  <span className="block text-[14px] font-semibold text-white mt-0.5">
                    Confort de boutique & tehnologie modernă
                  </span>
                </div>
                <span className="shrink-0 rounded-lg bg-[#c69a3f]/20 border border-[#c69a3f]/40 px-2.5 py-1 text-[12px] font-bold text-[#e2be70]">
                  ★ 4.9
                </span>
              </div>
            </div>

            {/* Clean inset photo on desktop */}
            <div className="hidden sm:block absolute -top-6 -right-6 w-40 h-44 rounded-2xl overflow-hidden border-4 border-[#091f42] shadow-2xl">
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
            <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#e2be70] mb-3">
              Povestea noastră
            </p>
            <h2 className="font-['Cormorant_Garamond',serif] text-[clamp(2.3rem,4.4vw,3.7rem)] font-normal text-white leading-[1.06] tracking-[-0.01em] m-0">
              Ospitalitate cu suflet,{" "}
              <em className="italic text-[#e2be70]">reimaginată</em> modern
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
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-4.5 transition-colors hover:border-[#c69a3f]/35 hover:bg-white/[0.06]"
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
                  <span className="block font-['Cormorant_Garamond',serif] text-[30px] font-semibold text-white leading-none tabular-nums">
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
                className="group inline-flex items-center gap-2.5 rounded-xl bg-[#c69a3f] px-6 py-3.5 text-[13px] font-bold tracking-wide text-[#091f42] transition-all duration-200 hover:bg-[#d8ad52] shadow-[0_12px_30px_-10px_rgba(198,154,63,0.45)] no-underline"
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
    </section>
  );
}
