import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, Sparkles } from "lucide-react";
import WaveDivider from "./WaveDivider";

interface FacilityArtwork {
  num: string;
  title: string;
  tag: string;
  desc: string;
  img: string;
  shapeClass?: string;
  clipPath?: string;
  haloClass?: string;
}

const FACILITIES: FacilityArtwork[] = [
  {
    num: "01",
    title: "Plajă privată & Piscină",
    tag: "Inclus · 150 m",
    desc: "Piscină exterioară cu zonă lounge și acces rapid la plaja cu nisip fin și șezlonguri dedicate.",
    img: "https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=1000&q=85",
    // Grand Mediterranean Arch
    shapeClass: "rounded-t-[150px] rounded-b-[20px]",
    haloClass: "rounded-t-[154px] rounded-b-[24px]",
  },
  {
    num: "02",
    title: "Restaurant Gourmet",
    tag: "07:30 – 22:30",
    desc: "Mic dejun proaspăt dimineața și bucătărie mediteraneană cu pește local și room service live.",
    img: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=85",
    // Sculpted Organic Coastal Pebble
    shapeClass: "rounded-[52%_48%_58%_42%/44%_56%_44%_56%]",
    haloClass: "rounded-[52%_48%_58%_42%/44%_56%_44%_56%]",
  },
  {
    num: "03",
    title: "Fitness & Spa Wellness",
    tag: "Acces zilnic",
    desc: "Sală modern echipată, saună finlandeză și zonă de relaxare gândită pentru echilibru și tihnă.",
    img: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1000&q=85",
    // Sculpted Diagonal Botanical Leaf
    shapeClass: "rounded-tl-[115px] rounded-br-[115px] rounded-tr-[18px] rounded-bl-[18px]",
    haloClass: "rounded-tl-[118px] rounded-br-[118px] rounded-tr-[20px] rounded-bl-[20px]",
  },
  {
    num: "04",
    title: "Evenimente & Terasă",
    tag: "La cerere",
    desc: "Spațiu rafinat pentru cine private, aniversări și întâlniri corporate într-un decor memorabil.",
    img: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1000&q=85",
    // Architectural Gallery Chamfered Cut
    clipPath: "polygon(12% 0%, 100% 0%, 100% 85%, 88% 100%, 0% 100%, 0% 15%)",
  },
  {
    num: "05",
    title: "Parcare privată 24/7",
    tag: "Supravegheată",
    desc: "Parcare proprie securizată video cu acces controlat pentru liniște totală pe durata vacanței.",
    img: "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=1000&q=85",
    // Sculpted Stadium Pill
    shapeClass: "rounded-full",
    haloClass: "rounded-full",
  },
  {
    num: "06",
    title: "Concierge & Wi-Fi Rapid",
    tag: "Non-stop · Fibră",
    desc: "Recepție 24/7, asistent digital AI Esy și internet de mare viteză în toate camerele și terasele.",
    img: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=85",
    // Inverted Coastal Arch
    shapeClass: "rounded-b-[150px] rounded-t-[20px]",
    haloClass: "rounded-b-[154px] rounded-t-[24px]",
  },
];

export default function Features() {
  return (
    <section
      id="descopera-facilitati"
      className="relative bg-white pt-16 sm:pt-24 pb-32 lg:pb-44 px-4 sm:px-6 lg:px-10 overflow-hidden"
    >
      {/* Delicate ambient studio tint */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 left-[-10%] w-[520px] h-[520px] rounded-full bg-[#c69a3f]/[0.06] blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-32 right-[-10%] w-[520px] h-[520px] rounded-full bg-[#081c3b]/[0.04] blur-[130px]"
      />

      <div className="relative z-10 max-w-[1280px] mx-auto">
        {/* ── ARTISTIC EDITORIAL HEADER (CLEAN UPRIGHT TYPOGRAPHY) ── */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16">
          <div className="max-w-[600px]">
            <div className="inline-flex items-center gap-3 mb-4">
              <span className="h-px w-8 bg-[#c69a3f]" />
              <span className="text-[11px] font-bold tracking-[0.24em] uppercase text-[#9c7624]">
                Tot ce ai nevoie · Hotel Radu
              </span>
            </div>
            <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2rem,4vw,3.15rem)] font-extrabold text-[#081c3b] leading-[1.08] tracking-[-0.03em] m-0">
              Facilități gândite în{" "}
              <span className="text-[#c69a3f]">fiecare detaliu</span>
            </h2>
            <p className="mt-3.5 text-[15px] text-slate-500 leading-relaxed max-w-[500px] m-0">
              De la primele ore pe plajă și piscina în aer liber până la cina
              gourmet și spațiile de wellness, fiecare experiență este creată
              pentru confortul tău.
            </p>
          </div>

          <Link
            to="/facilitati"
            className="group inline-flex items-center gap-2.5 self-start lg:self-auto rounded-full border border-[#081c3b]/15 bg-[#f8f6f1] px-5 py-3 text-[12.5px] font-bold text-[#081c3b] transition-all duration-200 hover:bg-[#081c3b] hover:text-white hover:border-[#081c3b] no-underline"
          >
            <Sparkles size={14} className="text-[#c69a3f]" />
            <span>Explorează toate facilitățile</span>
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#c69a3f]/20 text-[#9c7624] transition-colors group-hover:bg-[#c69a3f] group-hover:text-[#081c3b]">
              <ArrowUpRight size={12.5} />
            </span>
          </Link>
        </div>

        {/* ── 6 ARTISTIC PHOTO SILHOUETTE GALLERY CARDS ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 lg:gap-x-10 gap-y-12 lg:gap-y-14">
          {FACILITIES.map((item, idx) => (
            <motion.div
              key={item.num}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, delay: idx * 0.06 }}
            >
              <Link
                to="/facilitati"
                className="group flex flex-col no-underline"
              >
                {/* Sculpted Artistic Photo Frame */}
                <div className="relative mb-6">
                  {item.haloClass && (
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute -inset-2 border border-[#c69a3f]/28 transition-all duration-500 group-hover:border-[#c69a3f]/65 group-hover:scale-[1.015] ${item.haloClass}`}
                    />
                  )}

                  <div
                    style={item.clipPath ? { clipPath: item.clipPath } : undefined}
                    className={`relative h-[240px] sm:h-[255px] w-full overflow-hidden bg-[#081c3b] shadow-[0_22px_50px_-20px_rgba(8,28,59,0.32)] transition-all duration-500 group-hover:-translate-y-1.5 group-hover:shadow-[0_30px_60px_-20px_rgba(8,28,59,0.42)] ${item.shapeClass || ""}`}
                  >
                    <img
                      src={item.img}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-108"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#081c3b]/45 via-transparent to-[#081c3b]/10" />

                    {/* Clean floating index pill */}
                    <span className="absolute bottom-4 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full bg-white/92 backdrop-blur-md px-3.5 py-1 text-[10.5px] font-bold tracking-[0.16em] uppercase text-[#081c3b] shadow-sm whitespace-nowrap">
                      <span className="text-[#c69a3f]">{item.num}</span>
                      <span className="opacity-30">·</span>
                      <span>{item.tag}</span>
                    </span>
                  </div>
                </div>

                {/* Refined Modern Typography Underneath */}
                <div className="px-1.5">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[20px] font-extrabold text-[#081c3b] tracking-[-0.02em] leading-snug transition-colors group-hover:text-[#184480] m-0">
                      {item.title}
                    </h3>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-400 transition-all duration-300 group-hover:border-[#081c3b] group-hover:bg-[#081c3b] group-hover:text-[#e2be70]">
                      <ArrowUpRight size={14} />
                    </span>
                  </div>

                  <p className="mt-2 text-[14px] leading-[1.65] text-slate-500 font-normal m-0">
                    {item.desc}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ── FLUID WAVE TRANSITION INTO DARK COASTAL NAVY ── */}
      <WaveDivider to="dark" variant="a" />
    </section>
  );
}
