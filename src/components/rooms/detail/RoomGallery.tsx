import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, Images, X } from "lucide-react";

interface RoomGalleryProps {
  images: string[];
  title: string;
}

export default function RoomGallery({ images, title }: RoomGalleryProps) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      else if (e.key === "ArrowRight")
        setLightboxIdx((c) => (c === null ? null : (c + 1) % images.length));
      else if (e.key === "ArrowLeft")
        setLightboxIdx((c) =>
          c === null ? null : (c - 1 + images.length) % images.length,
        );
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, images.length]);

  if (images.length === 0) return null;

  const openAt = (idx: number) => setLightboxIdx(idx);
  const close = () => setLightboxIdx(null);
  const step = (delta: number) =>
    setLightboxIdx((cur) =>
      cur === null ? null : (cur + delta + images.length) % images.length,
    );

  return (
    <>
      {images.length === 1 ? (
        /* ── SINGLE PHOTO: FULL-WIDTH CINEMATIC SHOWCASE ── */
        <div
          onClick={() => openAt(0)}
          className="group relative h-[320px] sm:h-[430px] lg:h-[490px] w-full overflow-hidden rounded-[26px] bg-[#081c3b] shadow-[0_22px_54px_-22px_rgba(8,28,59,0.26)] cursor-pointer border border-slate-200/80"
        >
          <img
            src={images[0]}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#081c3b]/35 via-transparent to-transparent pointer-events-none" />
          <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-4 py-2 text-[12px] font-bold text-[#0f2950] shadow-md transition group-hover:bg-white">
            <Expand size={13.5} className="text-[#0284c7]" />
            <span>Mărește fotografia</span>
          </span>
        </div>
      ) : images.length === 2 ? (
        /* ── TWO PHOTOS: BALANCED 50/50 EDITORIAL SPLIT ── */
        <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {images.slice(0, 2).map((src, idx) => (
            <div
              key={src + idx}
              onClick={() => openAt(idx)}
              className="group relative h-[280px] sm:h-[410px] w-full overflow-hidden rounded-[24px] bg-[#081c3b] shadow-[0_18px_44px_-22px_rgba(8,28,59,0.22)] cursor-pointer border border-slate-200/80"
            >
              <img
                src={src}
                alt={`${title} – imagine ${idx + 1}`}
                loading={idx === 0 ? "eager" : "lazy"}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() => openAt(0)}
            className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-4 py-2 text-[12px] font-bold text-[#0f2950] shadow-md hover:bg-white cursor-pointer border-none"
          >
            <Images size={14} className="text-[#0284c7]" />
            <span>Vezi galeria ({images.length})</span>
          </button>
        </div>
      ) : (
        /* ── 3+ PHOTOS: ASYMMETRIC BENTO GALLERY ── */
        <div className="relative grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div
            onClick={() => openAt(0)}
            className="group relative h-[300px] sm:h-[440px] sm:col-span-2 w-full overflow-hidden rounded-[26px] bg-[#081c3b] shadow-[0_20px_50px_-22px_rgba(8,28,59,0.24)] cursor-pointer border border-slate-200/80"
          >
            <img
              src={images[0]}
              alt={title}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081c3b]/30 via-transparent to-transparent" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-1 gap-3.5">
            {images.slice(1, 3).map((src, i) => {
              const actualIdx = i + 1;
              const isLastWithMore = i === 1 && images.length > 3;
              return (
                <div
                  key={src + actualIdx}
                  onClick={() => openAt(actualIdx)}
                  className="group relative h-[155px] sm:h-[213px] w-full overflow-hidden rounded-[22px] bg-[#081c3b] shadow-sm cursor-pointer border border-slate-200/80"
                >
                  <img
                    src={src}
                    alt={`${title} – imagine ${actualIdx + 1}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                  />
                  {isLastWithMore && (
                    <div className="absolute inset-0 bg-[#081c3b]/55 flex items-center justify-center">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-4 py-2 text-[12px] font-extrabold text-[#0f2950] shadow-md">
                        <Images size={13.5} className="text-[#0284c7]" />
                        +{images.length - 3} fotografii
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => openAt(0)}
            className="hidden sm:inline-flex absolute bottom-4 left-4 items-center gap-1.5 rounded-full bg-white/95 px-4 py-2 text-[12px] font-bold text-[#0f2950] shadow-md hover:bg-white transition cursor-pointer border-none"
          >
            <Images size={14} className="text-[#0284c7]" />
            <span>Toate fotografiile ({images.length})</span>
          </button>
        </div>
      )}

      {/* ── FULLSCREEN LIGHTBOX ── */}
      {lightboxIdx !== null && (
        <div
          onClick={close}
          className="fixed inset-0 z-[200] bg-[#061226]/94 flex items-center justify-center p-4 sm:p-8"
        >
          <button
            type="button"
            onClick={close}
            aria-label="Închide galeria"
            className="absolute top-5 right-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition cursor-pointer border border-white/20"
          >
            <X size={20} />
          </button>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  step(-1);
                }}
                aria-label="Imaginea anterioară"
                className="absolute left-4 sm:left-8 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition cursor-pointer border border-white/20"
              >
                <ChevronLeft size={22} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  step(1);
                }}
                aria-label="Imaginea următoare"
                className="absolute right-4 sm:right-8 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition cursor-pointer border border-white/20"
              >
                <ChevronRight size={22} />
              </button>
            </>
          )}

          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-5xl max-h-[85vh] flex flex-col items-center gap-3"
          >
            <img
              src={images[lightboxIdx]}
              alt={`${title} – ${lightboxIdx + 1}`}
              className="max-h-[78vh] max-w-full rounded-2xl object-contain shadow-2xl"
            />
            {images.length > 1 && (
              <span className="rounded-full bg-white/15 px-3.5 py-1 text-[12px] font-bold text-white tabular-nums">
                {lightboxIdx + 1} / {images.length}
              </span>
            )}
          </div>
        </div>
      )}
    </>
  );
}
