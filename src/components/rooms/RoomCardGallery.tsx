import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { FALLBACK_IMG } from "../../types/roomsPage";

export default function RoomCardGallery({
  images,
  alt,
  badge,
  category,
  flip,
  indexLabel,
  rating,
  to,
}: {
  images: string[];
  alt: string;
  badge?: string;
  category?: string;
  flip?: boolean;
  indexLabel?: string;
  rating?: number | null;
  to: string;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const safeImages = images.length > 0 ? images : [FALLBACK_IMG];
  const mainImg = safeImages[activeIdx] || FALLBACK_IMG;
  const thumbs = safeImages.slice(0, 4);
  const extra = safeImages.length - thumbs.length;

  const step = (delta: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveIdx((cur) => (cur + delta + safeImages.length) % safeImages.length);
  };

  const thumbCols =
    thumbs.length === 2
      ? "grid-cols-2"
      : thumbs.length === 3
        ? "grid-cols-3"
        : "grid-cols-4";

  return (
    <div className="relative flex flex-col gap-2.5">
      {/* Crisp coastal gallery photo frame */}
      <div className="relative h-[270px] sm:h-[330px] md:h-[375px] overflow-hidden rounded-[22px] bg-slate-100 ring-1 ring-slate-200/80 shadow-[0_16px_40px_-20px_rgba(15,41,80,0.24)] group/gallery">
        <Link
          to={to}
          aria-label={`Vezi detalii ${alt}`}
          className="block h-full w-full"
        >
          <img
            key={mainImg + activeIdx}
            src={mainImg}
            alt={`${alt} – imagine ${activeIdx + 1}`}
            loading="lazy"
            decoding="async"
            onError={(e) =>
              ((e.currentTarget as HTMLImageElement).src = FALLBACK_IMG)
            }
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover/gallery:scale-[1.04]"
          />
        </Link>

        {/* Gentle vignette for crisp badge legibility */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081c3b]/35 via-transparent to-[#081c3b]/25" />

        {/* Top badges — matches Home FeaturedRooms */}
        <div className="pointer-events-none absolute top-4 left-4 right-4 z-10 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[10.5px] font-bold tracking-[0.12em] uppercase text-[#132f57] shadow-sm">
            {indexLabel && <span className="text-[#0284c7] tabular-nums">{indexLabel}</span>}
            {indexLabel && (badge || category) && <span className="opacity-30">·</span>}
            <span>{badge || category}</span>
          </span>

          {rating != null && rating > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#081c3b]/85 border border-white/15 px-2.5 py-1 text-[11px] font-bold text-white tabular-nums shadow-sm">
              <Star size={11} className="fill-sky-300 text-sky-300" />
              {rating.toFixed(1)}
            </span>
          )}
        </div>

        {/* Interactive Prev/Next arrows */}
        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => step(-1, e)}
              aria-label="Imaginea anterioară"
              className="absolute left-3.5 top-1/2 -translate-y-1/2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/92 text-[#081c3b] shadow-md opacity-95 sm:opacity-0 sm:group-hover/gallery:opacity-100 transition-opacity hover:bg-white hover:text-[#0284c7] cursor-pointer border-none"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={(e) => step(1, e)}
              aria-label="Imaginea următoare"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/92 text-[#081c3b] shadow-md opacity-95 sm:opacity-0 sm:group-hover/gallery:opacity-100 transition-opacity hover:bg-white hover:text-[#0284c7] cursor-pointer border-none"
            >
              <ChevronRight size={16} />
            </button>

            <span
              className={`pointer-events-none absolute bottom-3.5 z-10 rounded-full bg-[#081c3b]/80 border border-white/15 px-2.5 py-0.5 text-[10.5px] font-bold tracking-wider text-white tabular-nums ${
                flip ? "right-4" : "left-4"
              }`}
            >
              {activeIdx + 1} / {safeImages.length}
            </span>
          </>
        )}
      </div>

      {/* Dynamic Thumbnails (exact count, zero empty columns) */}
      {safeImages.length > 1 && (
        <div className={`grid ${thumbCols} gap-2 px-0.5`}>
          {thumbs.map((src, idx) => {
            const isActive = activeIdx === idx;
            const isLast = idx === thumbs.length - 1 && extra > 0;
            return (
              <button
                type="button"
                key={src + idx}
                onClick={() => setActiveIdx(idx)}
                aria-label={`Imaginea ${idx + 1} din ${safeImages.length}`}
                className={`relative h-[60px] sm:h-[68px] rounded-xl overflow-hidden transition-all duration-200 cursor-pointer p-0 border-2 ${
                  isActive
                    ? "border-[#0284c7] shadow-xs"
                    : "border-transparent opacity-65 hover:opacity-100"
                }`}
              >
                <img
                  src={src}
                  alt={`${alt} – miniatură ${idx + 1}`}
                  loading="lazy"
                  decoding="async"
                  onError={(e) =>
                    ((e.currentTarget as HTMLImageElement).src = FALLBACK_IMG)
                  }
                  className="w-full h-full object-cover"
                />
                {isLast && (
                  <span className="absolute inset-0 flex items-center justify-center bg-[#081c3b]/75 text-[12.5px] font-bold text-white">
                    +{extra}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
