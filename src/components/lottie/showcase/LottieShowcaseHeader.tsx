import { Link } from "react-router-dom";
import { Sparkles, RotateCcw, ArrowUpRight } from "lucide-react";

interface LottieShowcaseHeaderProps {
  onReplayAll: () => void;
}

export default function LottieShowcaseHeader({ onReplayAll }: LottieShowcaseHeaderProps) {
  return (
    <div className="pb-8 border-b border-[#e1e8f0] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
      <div>
        <div className="inline-flex items-center gap-2 rounded-full bg-[#fdf8ec] border border-[#c69a3f]/35 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#9c7624]">
          <Sparkles size={13} className="text-[#c69a3f]" />
          Animații Lottie
        </div>
        <h1 className="mt-3 font-['Outfit',sans-serif] text-[32px] sm:text-[42px] font-bold tracking-tight text-[#0d2c5c] leading-tight">
          Animații pentru site
        </h1>
        <p className="mt-2 max-w-2xl text-[14.5px] text-[#64748b] leading-relaxed">
          Toate sunt desenate în culorile site-ului și rulează la 60 FPS. Sus sunt scenele mari, pentru urmărirea
          comenzii, rezervare și check-in. Jos sunt iconițele mici. Fiecare card îți spune unde s-ar potrivi.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onReplayAll}
          className="inline-flex items-center gap-2 rounded-full bg-[#0d2c5c] hover:bg-[#163c78] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.15em] text-white transition cursor-pointer shadow-sm"
        >
          <RotateCcw size={14} className="text-[#c69a3f]" />
          Repornește tot
        </button>
        <Link
          to="/comanda/ORD-7783"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#e1e8f0] bg-white hover:border-[#0d2c5c] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#0d2c5c] no-underline transition"
        >
          Vezi pagina de comandă
          <ArrowUpRight size={14} className="text-[#c69a3f]" />
        </Link>
      </div>
    </div>
  );
}
