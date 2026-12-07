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
      className="group grid grid-cols-1 lg:grid-cols-12 rounded-tl-[28px] rounded-br-[28px] rounded-tr-[16px] rounded-bl-[16px] border border-slate-200/85 bg-white shadow-[0_14px_40px_-22px_rgba(8,28,59,0.14)] hover:border-[#c69a3f]/75 hover:shadow-[0_24px_54px_-22px_rgba(8,28,59,0.2)] transition-all duration-300 overflow-hidden"
    >
      {/* Left visual showcase */}
      <div
        onClick={() => onOpen(place)}
        className="relative lg:col-span-5 min-h-[240px] sm:min-h-[290px] lg:min-h-[310px] overflow-hidden bg-[#081c3b] cursor-pointer"
      >
        <img
          src={placeImage(place) || m.fallback}
          alt={place.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#061630]/65 via-[#061630]/10 to-transparent" />

        {/* Category pill */}
        <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-[#081c3b]/85 backdrop-blur-md border border-white/15 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.08em] uppercase text-[#e2be70]">
          <Icon size={12.5} />
          <span>{m.label}</span>
        </div>

        {/* Optional place badge */}
        {place.badge && (
          <span className="absolute bottom-4 left-4 rounded-xl bg-white/95 backdrop-blur-md px-3.5 py-1.5 text-[11px] font-bold tracking-[0.08em] uppercase text-[#081c3b] shadow-sm">
            {place.badge}
          </span>
        )}
      </div>

      {/* Right details & CTA */}
      <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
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
            className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(1.45rem,2.4vw,1.95rem)] font-extrabold leading-[1.15] tracking-[-0.025em] text-[#081c3b] group-hover:text-[#143c7a] transition-colors cursor-pointer mb-3 m-0"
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
            className="inline-flex items-center gap-2.5 bg-[#081c3b] hover:bg-[#143c7a] text-white text-[12.5px] tracking-[0.06em] uppercase font-bold py-3 px-6 rounded-xl transition-all duration-200 shadow-[0_12px_26px_-10px_rgba(8,28,59,0.4)] cursor-pointer shrink-0"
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
