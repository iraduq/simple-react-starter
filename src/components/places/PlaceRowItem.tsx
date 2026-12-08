import { motion } from "framer-motion";
import { ArrowRight, BedDouble, UtensilsCrossed } from "lucide-react";
import type { Place } from "../../types/places";
import { placeDescription, placeImage } from "../../services/placesService";
import { getCategoryMeta } from "../../types/placesCategory";

interface PlaceRowItemProps {
  place: Place;
  index: number;
  itemsCount: number;
  onOpen: (p: Place) => void;
}

export default function PlaceRowItem({
  place,
  index,
  itemsCount,
  onOpen,
}: PlaceRowItemProps) {
  const m = getCategoryMeta(place.category);
  const Icon = m.icon;

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: Math.min(index * 0.05, 0.2) }}
      className="group relative grid grid-cols-1 lg:grid-cols-12 rounded-[28px] border border-slate-200/90 bg-white/95 backdrop-blur-sm shadow-[0_18px_48px_-24px_rgba(19,52,102,0.15)] hover:border-[#c69a3f]/75 hover:shadow-[0_28px_64px_-24px_rgba(19,52,102,0.22)] transition-all duration-300 overflow-hidden"
    >
      {/* Subtle warm golden accent sheen in corner */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-20 w-52 h-52 rounded-full bg-[#e2be70]/[0.09] blur-3xl transition-opacity duration-500 group-hover:opacity-100 opacity-60"
      />

      {/* Left visual showcase */}
      <div
        onClick={() => onOpen(place)}
        className="relative lg:col-span-5 p-3 sm:p-4 flex cursor-pointer"
      >
        <div className="relative min-h-[240px] sm:min-h-[280px] lg:min-h-full w-full overflow-hidden rounded-[22px] bg-slate-100">
          <img
            src={placeImage(place) || m.fallback}
            alt={place.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#081c3b]/55 via-transparent to-[#081c3b]/15" />

          {/* Category pill */}
          <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-md px-3.5 py-1.5 text-[11px] font-bold tracking-[0.08em] uppercase text-[#132f57] shadow-sm">
            <Icon size={12.5} className="text-[#9c7624]" />
            <span>{m.label}</span>
          </div>

          {/* Optional place badge */}
          {place.badge && (
            <span className="absolute bottom-4 left-4 rounded-xl bg-[#081c3b]/85 backdrop-blur-md border border-white/15 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.08em] uppercase text-[#e2be70] shadow-sm">
              {place.badge}
            </span>
          )}
        </div>
      </div>

      {/* Right details & CTA */}
      <div className="relative z-10 lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
        <div>
          <div className="flex items-center justify-between gap-3 mb-2.5">
            <span className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] uppercase text-[#9c7624]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#c69a3f]" />
              {String(index + 1).padStart(2, "0")} · Hotel Radu Mamaia
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Meniu live
            </span>
          </div>

          <h3
            onClick={() => onOpen(place)}
            className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(1.45rem,2.4vw,1.95rem)] font-bold leading-[1.15] tracking-[-0.025em] text-[#132f57] group-hover:text-[#1b4685] transition-colors cursor-pointer mb-3 m-0"
          >
            {place.title}
          </h3>

          <p className="text-[14.5px] text-slate-600 leading-[1.75] max-w-2xl mb-5 m-0">
            {placeDescription(place) ||
              "Experimentează servicii de înaltă clasă, ingrediente proaspete și livrare direct în camera ta activă pe toată durata sejurului."}
          </p>

          {/* Feature tags */}
          {m.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {m.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center px-3 py-1 rounded-lg bg-[#f8f6f1] border border-[#e7dfd0] text-[12px] font-semibold text-[#081c3b]/85"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Footer row: stats + button */}
        <div className="pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] font-semibold text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <UtensilsCrossed size={14} className="text-[#9c7624]" />
              <span className="tabular-nums">
                {itemsCount > 0 ? `${itemsCount} preparate în meniu` : "Meniu digital"}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BedDouble size={14} className="text-[#9c7624]" />
              <span>Room service în cameră</span>
            </span>
          </div>

          <button
            type="button"
            onClick={() => onOpen(place)}
            className="inline-flex items-center gap-2.5 bg-[#133466] hover:bg-[#1b4685] text-white text-[12.5px] tracking-[0.06em] uppercase font-semibold py-3 px-6 rounded-xl transition-all duration-200 shadow-[0_12px_26px_-10px_rgba(19,52,102,0.4)] cursor-pointer shrink-0"
          >
            <span>Deschide meniul</span>
            <ArrowRight
              size={15}
              className="text-[#e2be70] transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
