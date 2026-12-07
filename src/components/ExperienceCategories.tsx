import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import WaveDivider from "./WaveDivider";

const EXPERIENCES = [
  {
    num: "01",
    title: "Plajă privată & Marea Neagră",
    subtitle: "La doar 150 de metri de hotel — nisip fin, șezlonguri dedicate și briza liniștită a dimineții.",
    tag: "Plajă",
    to: "/facilitati",
    img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=85",
    span: "lg:col-span-5 lg:row-span-2 min-h-[380px] lg:min-h-[540px]",
    // Grand Mediterranean Arch
    shape: "rounded-t-[190px] rounded-b-[28px]",
    textAlign: "items-center text-center",
    tagTop: "justify-center",
  },
  {
    num: "02",
    title: "Gastronomie & Room Service",
    subtitle: "Preparate mediteraneene, pește proaspăt și comenzi digitale livrate direct în cameră.",
    tag: "Restaurant",
    to: "/places",
    img: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1000&q=85",
    span: "lg:col-span-7 min-h-[255px]",
    // Sculpted Diagonal Leaf
    shape: "rounded-tl-[76px] rounded-br-[76px] rounded-tr-[20px] rounded-bl-[20px]",
    textAlign: "items-start text-left",
    tagTop: "justify-between",
  },
  {
    num: "03",
    title: "Piscină & Spa Wellness",
    subtitle: "Piscină exterioară încălzită, zonă lounge și spațiu de relaxare pentru seri tihnite.",
    tag: "Relaxare",
    to: "/facilitati",
    img: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1000&q=85",
    span: "lg:col-span-7 min-h-[255px]",
    // Reverse Sculpted Curve
    shape: "rounded-tr-[76px] rounded-bl-[76px] rounded-tl-[20px] rounded-br-[20px]",
    textAlign: "items-start text-left",
    tagTop: "justify-between",
  },
  {
    num: "04",
    title: "Apusuri de neuitat în Mamaia",
    subtitle: "Terase liniștite cu vedere spre mare și cocktailuri artizanale la apus.",
    tag: "Atmosferă",
    to: "/places",
    img: "https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?auto=format&fit=crop&w=1100&q=85",
    span: "lg:col-span-6 min-h-[270px]",
    // Organic Coastal Pebble Cut
    shape: "rounded-tl-[88px] rounded-br-[88px] rounded-tr-[22px] rounded-bl-[22px]",
    textAlign: "items-start text-left",
    tagTop: "justify-between",
  },
  {
    num: "05",
    title: "Locații & Sporturi Nautice",
    subtitle: "Recomandări alese din apropiere: sporturi pe valuri, promenadă și restaurante locale.",
    tag: "Explorează",
    to: "/places",
    img: "https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=1100&q=85",
    span: "lg:col-span-6 min-h-[270px]",
    // Asymmetric Sculpted Arch
    shape: "rounded-tr-[88px] rounded-bl-[88px] rounded-tl-[22px] rounded-br-[22px]",
    textAlign: "items-start text-left",
    tagTop: "justify-between",
  },
];

export default function ExperienceCategories() {
  return (
    <section
      id="descopera"
      className="relative bg-[#081c3b] pt-14 sm:pt-20 pb-32 lg:pb-44 px-4 sm:px-6 lg:px-10 overflow-hidden text-white"
    >
      {/* Subtle twilight coastal ambient glow matching Hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/4 w-[620px] h-[420px] rounded-full bg-[#163f78]/30 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-24 right-0 w-[480px] h-[380px] rounded-full bg-[#c69a3f]/10 blur-[130px]"
      />

      <div className="relative z-10 max-w-[1280px] mx-auto">
        {/* ── HEADER ── */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="max-w-[560px]">
            <p className="inline-flex items-center gap-2.5 text-[11px] font-bold tracking-[0.22em] uppercase text-[#e2be70] mb-3 m-0">
              <span className="w-7 h-px bg-[#e2be70]/70" />
              Descoperă · Mamaia
            </p>
            <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2rem,4vw,3.15rem)] font-extrabold text-white leading-[1.08] tracking-[-0.03em] m-0">
              Experiențe care te <span className="text-[#e2be70]">inspiră</span>
            </h2>
          </div>
          <p className="max-w-[430px] text-[15px] text-white/75 leading-relaxed font-light m-0">
            Fiecare zi la Hotel Radu îmbină ritmul relaxat al mării cu
            gastronomia atent pregătită și spațiile de odihnă aflate la câțiva
            pași de cameră.
          </p>
        </div>

        {/* ── BESPOKE SCULPTED PHOTO GALLERY ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7">
          {EXPERIENCES.map((item, idx) => (
            <motion.div
              key={item.num}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.65, delay: idx * 0.06 }}
              className={`relative ${item.span}`}
            >
              {/* Subtle architectural gold outline halo */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute -inset-1 border border-[#c69a3f]/20 ${item.shape}`}
              />
              <Link
                to={item.to}
                className={`group relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0c2752] p-6 sm:p-8 shadow-[0_24px_60px_-20px_rgba(3,10,24,0.7)] transition-all duration-500 hover:-translate-y-1.5 border border-white/10 hover:border-[#c69a3f]/50 no-underline ${item.shape}`}
              >
                <img
                  src={item.img}
                  alt={item.title}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#06142c]/92 via-[#06142c]/35 to-[#06142c]/20 transition-opacity duration-500 group-hover:from-[#06142c]/96" />

                {/* Top bar */}
                <div className={`relative z-10 flex items-center gap-3 ${item.tagTop}`}>
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#081c3b]/65 backdrop-blur-md border border-white/20 px-3.5 py-1 text-[10.5px] font-bold tracking-[0.16em] uppercase text-white">
                    <span className="text-[#e2be70]">{item.num}</span>
                    <span className="opacity-40">·</span>
                    <span>{item.tag}</span>
                  </span>
                  {item.num !== "01" && (
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white transition-all duration-300 group-hover:bg-[#c69a3f] group-hover:border-[#c69a3f] group-hover:text-[#081c3b]">
                      <ArrowUpRight size={15} />
                    </span>
                  )}
                </div>

                {/* Bottom content */}
                <div className={`relative z-10 mt-14 flex flex-col ${item.textAlign}`}>
                  <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(1.45rem,2.1vw,1.95rem)] font-extrabold text-white leading-[1.15] tracking-[-0.02em] m-0 max-w-[440px]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-[13.5px] leading-relaxed text-white/80 font-light m-0 max-w-[420px]">
                    {item.subtitle}
                  </p>
                  {item.num === "01" && (
                    <span className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 px-4 py-2 text-[11.5px] font-bold tracking-wide text-white transition-all duration-300 group-hover:bg-[#c69a3f] group-hover:border-[#c69a3f] group-hover:text-[#081c3b]">
                      <span>Explorează experiența</span>
                      <ArrowUpRight size={14} />
                    </span>
                  )}
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ── FLUID WAVE TRANSITION INTO WHITE ── */}
      <WaveDivider to="white" variant="c" />
    </section>
  );
}
