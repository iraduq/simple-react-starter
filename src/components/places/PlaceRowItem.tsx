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
  const catLower = (place.category || "").toLowerCase();
  const isSpaOrBeach =
    ["spa", "plaja", "plajă", "beach", "wellness"].includes(catLower) ||
    /spa|wellness|plaj|beach/i.test(place.title || "");
  const isBar = catLower === "bar";
  const itemsLabel =
    itemsCount > 0
      ? isSpaOrBeach
        ? `${itemsCount} ${itemsCount === 1 ? "serviciu disponibil" : "servicii disponibile"}`
        : isBar
          ? `${itemsCount} ${itemsCount === 1 ? "băutură" : "băuturi"} în meniu`
          : `${itemsCount} ${itemsCount === 1 ? "preparat" : "preparate"} în meniu`
      : isSpaOrBeach
        ? "Catalog servicii"
        : "Meniu digital";

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: Math.min(index * 0.05, 0.2) }}
      className="group relative grid grid-cols-1 lg:grid-cols-12 rounded-[28px] border border-slate-200/90 bg-white shadow-[0_16px_46px_-24px_rgba(15,41,80,0.16)] hover:border-sky-300 hover:shadow-[0_26px_64px_-24px_rgba(2,132,199,0.22)] transition-all duration-300 overflow-hidden"
    >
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
          <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.08em] uppercase text-[#132f57] shadow-sm">
            <Icon size={12.5} className="text-[#0284c7]" />
            <span>{m.label}</span>
          </div>

          {/* Mandatory place badge */}
          <span className="absolute bottom-4 left-4 rounded-xl bg-[#081c3b]/88 border border-white/15 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.06em] uppercase text-sky-200 shadow-sm">
            {place.badge?.trim() || `${m.label} · Hotel Radu`}
          </span>
        </div>
      </div>

      {/* Right details & CTA */}
      <div className="relative z-10 lg:col-span-7 p-5 sm:p-8 flex flex-col justify-between gap-5 sm:gap-6">
        <div>
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <span className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-bold tracking-[0.14em] sm:tracking-[0.2em] uppercase text-[#0369a1] min-w-0">
              <span className="h-px w-4 sm:w-5 bg-[#0284c7] shrink-0" />
              <span className="truncate">
                {String(index + 1).padStart(2, "0")} ·{" "}
                <span className="hidden sm:inline">Hotel Radu </span>Eforie Nord
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 text-[10.5px] sm:text-[11px] font-bold text-emerald-700 whitespace-nowrap shrink-0">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
              <span>Meniu live</span>
            </span>
          </div>

          <h3
            onClick={() => onOpen(place)}
            className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(1.35rem,2.4vw,1.95rem)] font-extrabold leading-[1.15] tracking-[-0.025em] text-[#132f57] group-hover:text-[#0284c7] transition-colors cursor-pointer mb-2.5 sm:mb-3 m-0 break-words"
          >
            {place.title}
          </h3>

          <p className="text-[14px] sm:text-[14.5px] text-slate-600 leading-[1.7] max-w-2xl mb-4 sm:mb-5 m-0 break-words">
            {placeDescription(place) ||
              "Experimentează servicii de înaltă clasă, ingrediente proaspete și livrare direct în camera ta activă pe toată durata sejurului."}
          </p>

          {/* Feature tags */}
          {m.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {m.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center px-2.5 sm:px-3 py-1 rounded-lg bg-sky-50/85 border border-sky-200/75 text-[11.5px] sm:text-[12px] font-semibold text-[#132f57] whitespace-nowrap"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Footer row: stats + full-width mobile CTA */}
        <div className="pt-4 sm:pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5 sm:gap-4">
          <div className="flex flex-wrap items-center gap-x-4 sm:gap-x-5 gap-y-1.5 text-[12px] sm:text-[12.5px] font-semibold text-slate-600">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <UtensilsCrossed size={14} className="text-[#0284c7] shrink-0" />
              <span className="tabular-nums">{itemsLabel}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <BedDouble size={14} className="text-[#0284c7] shrink-0" />
              <span>Room service în cameră</span>
            </span>
          </div>

          <button
            type="button"
            onClick={() => onOpen(place)}
            className="w-full sm:w-auto min-h-[48px] sm:min-h-0 inline-flex items-center justify-center gap-2.5 text-white text-[12.5px] tracking-[0.04em] font-bold py-3 px-6 rounded-2xl transition-all duration-200 hover:brightness-110 active:scale-[0.98] shadow-[0_12px_26px_-10px_rgba(2,132,199,0.5)] cursor-pointer shrink-0 border-none"
            style={{
              background:
                "linear-gradient(135deg, #0b2247 0%, #15407d 56%, #0284c7 100%)",
            }}
          >
            <span>Deschide meniul</span>
            <ArrowRight
              size={15}
              className="text-sky-200 transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
