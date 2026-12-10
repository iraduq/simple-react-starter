import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Clock, Check, ArrowRight, Sparkles } from "lucide-react";
import { type ResortFacilityItem } from "../../types/resortFacilities";

interface ResortFacilityRowProps {
  facility: ResortFacilityItem;
  index: number;
  isSelected?: boolean;
}

export default function ResortFacilityRow({
  facility,
  index,
  isSelected = false,
}: ResortFacilityRowProps) {
  const reversed = index % 2 === 1;
  const Icon = facility.icon;
  const num = String(index + 1).padStart(2, "0");

  return (
    <motion.article
      id={`facility-${facility.slug}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={`group scroll-mt-28 grid grid-cols-1 lg:grid-cols-12 rounded-[26px] sm:rounded-[28px] border bg-white transition-all duration-300 overflow-hidden ${
        isSelected
          ? "border-[#0284c7] ring-2 ring-sky-500/20 shadow-[0_24px_60px_-22px_rgba(2,132,199,0.22)]"
          : "border-slate-200/85 shadow-[0_16px_44px_-24px_rgba(8,28,59,0.14)] hover:border-sky-300 hover:shadow-[0_24px_56px_-22px_rgba(2,132,199,0.2)]"
      }`}
    >
      {/* Photo Showcase Side */}
      <div
        className={`lg:col-span-6 p-3 sm:p-4 flex ${reversed ? "lg:order-2" : ""}`}
      >
        <div className="relative min-h-[240px] sm:min-h-[360px] lg:min-h-full w-full overflow-hidden rounded-[20px] sm:rounded-[22px] bg-slate-100">
          <img
            src={facility.image}
            alt={facility.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081c3b]/55 via-transparent to-[#081c3b]/20" />

          {/* Top-left facility badge */}
          <div className="absolute top-3.5 left-3.5 sm:top-4 sm:left-4 inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-white/95 backdrop-blur-md px-3 sm:px-3.5 py-1.5 text-[10.5px] sm:text-[11px] font-bold tracking-[0.1em] sm:tracking-[0.12em] uppercase text-[#132f57] shadow-sm whitespace-nowrap">
            <span className="text-[#0284c7] tabular-nums">{num}</span>
            <span className="opacity-30">·</span>
            <Icon size={12.5} className="text-[#0284c7]" />
            <span>{facility.title}</span>
          </div>

          {/* Bottom-left schedule pill */}
          <div className="absolute bottom-3.5 left-3.5 right-3.5 sm:bottom-4 sm:left-4 sm:right-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#081c3b]/85 backdrop-blur-md border border-white/15 px-3 sm:px-3.5 py-1.5 sm:py-2 text-[11.5px] sm:text-[12px] font-semibold text-white shadow-sm">
              <Clock size={13} className="text-[#38bdf8] shrink-0" />
              <span>{facility.schedule}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Editorial Details Side */}
      <div
        className={`lg:col-span-6 p-5 sm:p-8 lg:p-10 flex flex-col justify-between gap-5 sm:gap-6 ${
          reversed ? "lg:order-1" : ""
        }`}
      >
        <div>
          <div className="inline-flex items-center gap-2.5 mb-2.5 sm:mb-3">
            <span className="h-px w-6 sm:w-7 bg-[#0284c7] shrink-0" />
            <span className="text-[10.5px] sm:text-[11px] font-bold tracking-[0.16em] sm:tracking-[0.2em] uppercase text-[#0369a1]">
              {facility.eyebrow}
            </span>
          </div>

          <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(1.45rem,2.6vw,2.2rem)] font-extrabold leading-[1.15] tracking-[-0.025em] text-[#132f57] mb-3 m-0">
            {facility.title}
          </h2>

          {/* Access badge */}
          <div className="mb-4 sm:mb-5">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50 border border-sky-200/80 px-3 py-1.5 text-[11.5px] sm:text-[12px] font-semibold text-[#0369a1]">
              <Sparkles size={12.5} className="text-[#0284c7] shrink-0" />
              <span>{facility.accessLabel}</span>
            </span>
          </div>

          <p className="text-[14px] sm:text-[14.5px] leading-[1.7] text-slate-600 mb-5 sm:mb-6 m-0">
            {facility.summary}
          </p>

          {/* Highlights checklist */}
          <ul className="space-y-2.5 m-0 p-0 list-none">
            {facility.highlights.map((h) => (
              <li
                key={h}
                className="flex items-start gap-2.5 sm:gap-3 text-[13px] sm:text-[14px] text-slate-700 leading-relaxed"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-lg bg-sky-50 border border-sky-200/80 text-[#0284c7]">
                  <Check size={12} strokeWidth={2.5} />
                </span>
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Footer CTA */}
        <div className="pt-4 sm:pt-5 border-t border-slate-100">
          <Link
            to={facility.ctaLink}
            className="group/btn w-full sm:w-auto min-h-[48px] sm:min-h-0 inline-flex items-center justify-center gap-2.5 text-white text-[12.5px] tracking-[0.05em] uppercase font-bold py-3.5 px-6 rounded-2xl transition-all duration-200 hover:brightness-110 active:scale-[0.98] shadow-[0_12px_26px_-10px_rgba(2,132,199,0.5)] no-underline"
            style={{
              background:
                "linear-gradient(135deg, #0b2247 0%, #15407d 56%, #0284c7 100%)",
            }}
          >
            <span>{facility.ctaLabel}</span>
            <ArrowRight
              size={15}
              className="text-sky-200 transition-transform duration-200 group-hover/btn:translate-x-0.5"
            />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
