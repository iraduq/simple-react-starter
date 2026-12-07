import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Waves,
  Utensils,
  Dumbbell,
  Car,
  Wifi,
  Clock,
  ArrowRight,
  Sparkles,
} from "lucide-react";

const AMENITIES = [
  {
    icon: Waves,
    title: "Plajă privată & Piscină",
    desc: "Acces rapid la plaja cu nisip fin (150 m) și piscină exterioară cu zonă lounge pentru relaxare.",
    highlight: "Inclus pentru oaspeți",
  },
  {
    icon: Utensils,
    title: "Restaurant & Mic Dejun",
    desc: "Mic dejun proaspăt în fiecare dimineață și meniu à la carte cu preparate mediteraneene și pește local.",
    highlight: "07:30 – 22:30",
  },
  {
    icon: Dumbbell,
    title: "Fitness & Spa Wellness",
    desc: "Sală de fitness modern echipată, saună finlandeză și zonă liniștită dedicată recuperării.",
    highlight: "Acces zilnic",
  },
  {
    icon: Car,
    title: "Parcare privată 24/7",
    desc: "Parcare proprie monitorizată video, cu acces controlat pentru liniștea completă pe durata sejurului.",
    highlight: "Supravegheată video",
  },
  {
    icon: Wifi,
    title: "Wi-Fi High-Speed & Smart TV",
    desc: "Conexiune rapidă prin fibră optică în toate camerele și zonele comune, ideală și pentru workation.",
    highlight: "Fibră optică",
  },
  {
    icon: Clock,
    title: "Recepție & Concierge 24/7",
    desc: "Echipa noastră și asistentul digital Esy sunt mereu disponibili pentru solicitări, transferuri sau sfaturi locale.",
    highlight: "Non-stop",
  },
];

export default function Features() {
  return (
    <section
      id="descopera-facilitati"
      className="bg-white py-20 lg:py-28 px-4 sm:px-6 lg:px-10"
    >
      <div className="max-w-[1280px] mx-auto">
        {/* ── HEADER ── */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div className="max-w-[580px]">
            <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#c69a3f] mb-3">
              Tot ce ai nevoie · Hotel Radu
            </p>
            <h2 className="font-['Cormorant_Garamond',serif] text-[clamp(2.2rem,4.2vw,3.4rem)] font-normal text-[#0d2c5c] leading-[1.08] tracking-[-0.01em] m-0">
              Facilități gândite în <em className="italic text-[#c69a3f]">detaliu</em>
            </h2>
            <p className="mt-3 text-[15px] text-slate-500 leading-relaxed m-0">
              De la primele ore pe plajă până la cina la apus, totul este pregătit ca să te bucuri de vacanță fără griji.
            </p>
          </div>

          <Link
            to="/facilitati"
            className="group inline-flex items-center gap-2 self-start lg:self-auto rounded-xl border border-slate-200 bg-white px-5 py-3 text-[13px] font-bold text-[#0d2c5c] transition-all hover:border-[#0d2c5c] hover:bg-[#0d2c5c] hover:text-white no-underline"
          >
            <Sparkles size={14} className="text-[#c69a3f]" />
            <span>Explorează toate facilitățile</span>
            <ArrowRight
              size={14}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        {/* ── 6-CARD ARCHITECTURAL GRID ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
          {AMENITIES.map(({ icon: Icon, title, desc, highlight }, idx) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: idx * 0.05 }}
              className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-7 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c69a3f]/50 hover:shadow-[0_18px_44px_-22px_rgba(13,44,92,0.16)]"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f8f6f1] border border-[#e7dfd0] text-[#0d2c5c] transition-colors duration-300 group-hover:bg-[#0d2c5c] group-hover:border-[#0d2c5c] group-hover:text-[#e2be70]">
                    <Icon size={21} strokeWidth={1.75} />
                  </span>
                  <span className="rounded-lg bg-slate-50 border border-slate-200/80 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                    {highlight}
                  </span>
                </div>

                <h3 className="font-['Cormorant_Garamond',serif] text-[24px] font-semibold text-[#0d2c5c] leading-snug m-0">
                  {title}
                </h3>
                <p className="mt-2.5 text-[14px] leading-relaxed text-slate-500 m-0">
                  {desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
