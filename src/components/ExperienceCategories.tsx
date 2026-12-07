import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const EXPERIENCES = [
  {
    num: "01",
    title: "Plajă privată & Marea Neagră",
    subtitle: "La doar 150 de metri de hotel — nisip fin, șezlonguri dedicate și briza liniștită a dimineții.",
    tag: "Plajă",
    to: "/facilitati",
    img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=85",
    span: "lg:col-span-7 lg:row-span-2 min-h-[340px] lg:min-h-[520px]",
  },
  {
    num: "02",
    title: "Gastronomie & Room Service",
    subtitle: "Preparate mediteraneene, pește proaspăt și comenzi digitale livrate direct în cameră.",
    tag: "Restaurant",
    to: "/places",
    img: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1000&q=85",
    span: "lg:col-span-5 min-h-[250px]",
  },
  {
    num: "03",
    title: "Piscină & Spa Wellness",
    subtitle: "Piscină exterioară încălzită, zonă lounge și spațiu de relaxare pentru seri tihnite.",
    tag: "Relaxare",
    to: "/facilitati",
    img: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1000&q=85",
    span: "lg:col-span-5 min-h-[250px]",
  },
  {
    num: "04",
    title: "Apusuri de neuitat în Mamaia",
    subtitle: "Terase liniștite cu vedere spre mare și cocktailuri artizanale la apus.",
    tag: "Atmosferă",
    to: "/places",
    img: "https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?auto=format&fit=crop&w=1100&q=85",
    span: "lg:col-span-6 min-h-[270px]",
  },
  {
    num: "05",
    title: "Locații & Experiențe pe Litoral",
    subtitle: "Recomandări alese din apropiere: sporturi nautice, promenadă și restaurante locale.",
    tag: "Explorează",
    to: "/places",
    img: "https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=1100&q=85",
    span: "lg:col-span-6 min-h-[270px]",
  },
];

export default function ExperienceCategories() {
  return (
    <section
      id="descopera"
      className="relative bg-[#f8f6f1] py-20 lg:py-28 px-4 sm:px-6 lg:px-10 border-y border-slate-200/70"
    >
      <div className="max-w-[1280px] mx-auto">
        {/* ── HEADER ── */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-[560px]">
            <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#c69a3f] mb-3">
              Descoperă · Mamaia
            </p>
            <h2 className="font-['Cormorant_Garamond',serif] text-[clamp(2.2rem,4.2vw,3.4rem)] font-normal text-[#0d2c5c] leading-[1.08] tracking-[-0.01em] m-0">
              Experiențe care te <em className="italic text-[#c69a3f]">inspiră</em>
            </h2>
          </div>
          <p className="max-w-[420px] text-[15px] text-slate-600 leading-relaxed m-0">
            Fiecare zi la Hotel Radu îmbină ritmul relaxat al mării cu
            gastronomia atent pregătită și spațiile de odihnă aflate la câțiva
            pași de cameră.
          </p>
        </div>

        {/* ── EDITORIAL ARCHITECTURAL GRID ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
          {EXPERIENCES.map((item, idx) => (
            <motion.div
              key={item.num}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, delay: idx * 0.06 }}
              className={item.span}
            >
              <Link
                to={item.to}
                className="group relative flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl bg-[#0d2c5c] p-6 sm:p-7 shadow-[0_14px_38px_-18px_rgba(13,44,92,0.32)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_24px_54px_-18px_rgba(13,44,92,0.45)] no-underline"
              >
                <img
                  src={item.img}
                  alt={item.title}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071834]/90 via-[#071834]/35 to-[#071834]/15 transition-opacity duration-500 group-hover:from-[#071834]/95" />

                {/* Top row: tag + arrow */}
                <div className="relative z-10 flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 rounded-lg bg-white/15 backdrop-blur-md border border-white/20 px-3 py-1 text-[11px] font-bold tracking-[0.14em] uppercase text-white">
                    <span className="text-[#e2be70]">{item.num}</span>
                    <span className="opacity-40">·</span>
                    <span>{item.tag}</span>
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 backdrop-blur-md border border-white/20 text-white transition-all duration-300 group-hover:bg-white group-hover:text-[#0d2c5c]">
                    <ArrowUpRight size={16} />
                  </span>
                </div>

                {/* Bottom row: title & description */}
                <div className="relative z-10 mt-16 max-w-[460px]">
                  <h3 className="font-['Cormorant_Garamond',serif] text-[clamp(1.6rem,2.4vw,2.2rem)] font-medium text-white leading-[1.12] m-0">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-white/80 font-light m-0">
                    {item.subtitle}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
