import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import LottieScenesSection from "../components/lottie/showcase/LottieScenesSection";

export default function LottieShowcase() {
  return (
    <div className="min-h-screen bg-white text-[#0d2c5c] pt-28 sm:pt-32 pb-24 font-['Plus_Jakarta_Sans',sans-serif]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="pb-8 border-b border-[#e1e8f0] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.22em] text-[#c69a3f]">
              <span className="h-px w-8 bg-[#c69a3f]" />
              Animații Lottie
            </p>
            <h1 className="mt-3 font-['Cormorant_Garamond',serif] text-[40px] sm:text-[52px] leading-[1.05] text-[#0d2c5c]">
              Animații pentru <span className="italic text-[#c69a3f]">Hotel Radu</span>
            </h1>
            <p className="mt-3 max-w-2xl text-[14.5px] leading-relaxed text-[#64748b]">
              Scene mari pentru comandă, rezervare și check-in, plus un set de iconițe. Toate sunt desenate doar în
              bleumarin, auriu și crem, ca restul site-ului.
            </p>
          </div>
          <Link
            to="/comanda/ORD-7783"
            className="self-start lg:self-auto inline-flex items-center gap-1.5 rounded-full border border-[#e1e8f0] bg-white hover:border-[#0d2c5c] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#0d2c5c] no-underline transition"
          >
            Pagina de comandă
            <ArrowUpRight size={14} className="text-[#c69a3f]" />
          </Link>
        </header>

        <LottieScenesSection />
      </div>
    </div>
  );
}
