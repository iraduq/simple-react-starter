import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { FALLBACK_IMG } from "../../types/roomsPage";

export default function RoomCardGallery({
  images,
  alt,
  badge,
  flip,
  indexLabel,
}: {
  images: string[];
  alt: string;
  badge?: string;
  flip?: boolean;
  indexLabel?: string;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const safeImages = images.length > 0 ? images : [FALLBACK_IMG];
  const mainImg = safeImages[activeIdx] || FALLBACK_IMG;
  const thumbs = safeImages.slice(0, 4);
  const extra = safeImages.length - thumbs.length;

  const shapeCls = flip
    ? "rounded-tr-[84px] rounded-bl-[84px] rounded-tl-[20px] rounded-br-[20px]"
    : "rounded-tl-[84px] rounded-br-[84px] rounded-tr-[20px] rounded-bl-[20px]";

  const step = (delta: number) => {
    setActiveIdx((cur) => (cur + delta + safeImages.length) % safeImages.length);
  };

  return (
    <div className="relative flex flex-col gap-3.5">
      {/* Main sculpted photo frame + fine gold halo */}
      <div className="relative">
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-1.5 border border-[#c69a3f]/30 hidden sm:block ${shapeCls}`}
        />

        <div
          className={`relative h-[280px] sm:h-[340px] md:h-[400px] overflow-hidden group bg-[#081c3b] shadow-[0_22px_50px_-20px_rgba(8,28,59,0.32)] ${shapeCls}`}
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={mainImg + activeIdx}
              src={mainImg}
              alt={`${alt} – imagine ${activeIdx + 1}`}
              loading="lazy"
              onError={(e) =>
                ((e.currentTarget as HTMLImageElement).src = FALLBACK_IMG)
              }
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
            />
          </AnimatePresence>

          <div className="absolute inset-0 bg-gradient-to-t from-[#081c3b]/45 via-transparent to-[#081c3b]/15 pointer-events-none" />

          {/* Top badges */}
          <div
            className={`absolute top-5 z-10 flex items-center gap-2 ${
              flip ? "left-5" : "right-5"
            }`}
          >
            {indexLabel && (
              <span className="rounded-full bg-[#081c3b]/75 backdrop-blur-md border border-white/15 px-3 py-1 text-[10.5px] font-bold tracking-[0.16em] text-[#e2be70] tabular-nums">
                {indexLabel}
              </span>
            )}
            {badge && (
              <span className="rounded-full bg-white/95 backdrop-blur-md px-3.5 py-1 text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-[#081c3b] shadow-sm">
                {badge}
              </span>
            )}
          </div>

          {/* Interactive Prev/Next arrows */}
          {safeImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Imaginea anterioară"
                className="absolute left-3.5 top-1/2 -translate-y-1/2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 backdrop-blur-md text-[#081c3b] shadow-md opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-all hover:bg-white cursor-pointer border-none"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Imaginea următoare"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 backdrop-blur-md text-[#081c3b] shadow-md opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-all hover:bg-white cursor-pointer border-none"
              >
                <ChevronRight size={16} />
              </button>

              <span
                className={`absolute bottom-5 z-10 rounded-full bg-[#081c3b]/75 backdrop-blur-md border border-white/15 px-3 py-1 text-[11px] font-bold tracking-wider text-white tabular-nums ${
                  flip ? "right-6" : "left-6"
                }`}
              >
                {activeIdx + 1} / {safeImages.length}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Interactive Thumbnails */}
      {safeImages.length > 1 && (
        <div className="grid grid-cols-4 gap-2.5 px-0.5">
          {thumbs.map((src, idx) => {
            const isActive = activeIdx === idx;
            const isLast = idx === thumbs.length - 1 && extra > 0;
            return (
              <button
                type="button"
                key={src + idx}
                onClick={() => setActiveIdx(idx)}
                className={`relative h-[64px] sm:h-[72px] rounded-xl overflow-hidden transition-all duration-200 cursor-pointer p-0 border-2 ${
                  isActive
                    ? "border-[#c69a3f] shadow-sm scale-[1.02]"
                    : "border-transparent opacity-65 hover:opacity-100"
                }`}
              >
                <img
                  src={src}
                  alt={`${alt} – miniatură ${idx + 1}`}
                  loading="lazy"
                  onError={(e) =>
                    ((e.currentTarget as HTMLImageElement).src = FALLBACK_IMG)
                  }
                  className="w-full h-full object-cover"
                />
                {isLast && (
                  <span className="absolute inset-0 flex items-center justify-center bg-[#081c3b]/75 text-[13px] font-bold text-white backdrop-blur-[2px]">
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
