import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import LottieScenesSection from "../components/lottie/showcase/LottieScenesSection";

export default function LottieShowcase() {
  return (
    <div className="min-h-screen bg-white text-[#2d1b4e] pt-28 sm:pt-32 pb-24 font-['Plus_Jakarta_Sans',sans-serif]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="pb-8 border-b border-[#e1e8f0] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.22em] text-[#ff5a5f]">
              <span className="h-px w-8 bg-[#ff5a5f]" />
              Animații Lottie · Loop Non-Stop
            </p>
            <h1 className="mt-3 font-['Cormorant_Garamond',serif] text-[40px] sm:text-[52px] leading-[1.05] text-[#2d1b4e]">
              Animații vioaie pentru <span className="italic text-[#ff5a5f]">Hotel Radu</span>
            </h1>
            <p className="mt-3 max-w-2xl text-[14.5px] leading-relaxed text-[#64748b]">
              Scene și iconițe în culori vii și pastelate (fără fundaluri albastre închise), calibrate pentru o
              mișcare lină în loop continuu și configurabile individual cu <code className="font-bold text-[#ff5a5f]">speed={`{3.5}`}</code>.
            </p>
          </div>
          <Link
            to="/comanda/ORD-7783"
            className="self-start lg:self-auto inline-flex items-center gap-1.5 rounded-full border border-[#fed7aa] bg-[#fff7ed] hover:border-[#ff5a5f] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#2d1b4e] no-underline transition"
          >
            Pagina de comandă
            <ArrowUpRight size={14} className="text-[#ff5a5f]" />
          </Link>
        </header>

        <LottieScenesSection />
      </div>
    </div>
  );
}
