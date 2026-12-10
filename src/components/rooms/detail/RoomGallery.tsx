import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Expand, Images, X } from "lucide-react";

interface RoomGalleryProps {
  images: string[];
  title: string;
}

export default function RoomGallery({ images, title }: RoomGalleryProps) {
  const [failedUrls, setFailedUrls] = useState<Set<string>>(new Set());
  const [activeMobileIdx, setActiveMobileIdx] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const validImages = useMemo(
    () => images.filter((url) => url && !failedUrls.has(url)),
    [images, failedUrls],
  );

  useEffect(() => {
    setFailedUrls(new Set());
    setActiveMobileIdx(0);
  }, [images]);

  useEffect(() => {
    if (activeMobileIdx >= validImages.length && validImages.length > 0) {
      setActiveMobileIdx(0);
    }
  }, [activeMobileIdx, validImages.length]);

  useEffect(() => {
    if (lightboxIdx === null || validImages.length === 0) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      else if (e.key === "ArrowRight")
        setLightboxIdx((c) => (c === null ? null : (c + 1) % validImages.length));
      else if (e.key === "ArrowLeft")
        setLightboxIdx((c) =>
          c === null ? null : (c - 1 + validImages.length) % validImages.length,
        );
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxIdx, validImages.length]);

  const markFailed = (url: string) => {
    setFailedUrls((prev) => {
      if (prev.has(url)) return prev;
      const next = new Set(prev);
      next.add(url);
      return next;
    });
  };

  if (validImages.length === 0) return null;

  const openAt = (idx: number) => setLightboxIdx(idx);
  const close = () => setLightboxIdx(null);
  const stepLightbox = (delta: number) =>
    setLightboxIdx((cur) =>
      cur === null
        ? null
        : (cur + delta + validImages.length) % validImages.length,
    );

  const stepMobile = (delta: number) =>
    setActiveMobileIdx(
      (cur) => (cur + delta + validImages.length) % validImages.length,
    );

  const currentMobileSrc = validImages[activeMobileIdx] ?? validImages[0];

  return (
    <>
      {/* ── MOBILE (< sm): CLEAN SINGLE HERO CAROUSEL + COMPACT THUMBNAIL STRIP ── */}
      <div className="sm:hidden">
        <div
          onClick={() => openAt(activeMobileIdx)}
          className="relative h-[245px] w-full overflow-hidden rounded-[22px] bg-slate-100 border border-slate-200/80 shadow-[0_16px_40px_-20px_rgba(8,28,59,0.22)] cursor-pointer"
        >
          <img
            src={currentMobileSrc}
            alt={`${title} – imagine ${activeMobileIdx + 1}`}
            onError={() => markFailed(currentMobileSrc)}
            className="h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081c3b]/45 via-transparent to-transparent" />

          {validImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  stepMobile(-1);
                }}
                aria-label="Fotografia anterioară"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#081c3b] shadow-md border-none cursor-pointer active:scale-95"
              >
                <ChevronLeft size={17} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  stepMobile(1);
                }}
                aria-label="Fotografia următoare"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#081c3b] shadow-md border-none cursor-pointer active:scale-95"
              >
                <ChevronRight size={17} />
              </button>
            </>
          )}

          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
            {validImages.length > 1 ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#081c3b]/75 backdrop-blur-md px-3 py-1 text-[11px] font-bold text-white tabular-nums">
                <Images size={12} className="text-[#7dd3fc]" />
                {activeMobileIdx + 1} / {validImages.length}
              </span>
            ) : (
              <span />
            )}

            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-[#0f2950] shadow-sm">
              <Expand size={12} className="text-[#0284c7]" />
              <span>Mărește</span>
            </span>
          </div>
        </div>

        {validImages.length > 1 && (
          <div className="mt-2.5 flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {validImages.map((src, idx) => {
              const active = idx === activeMobileIdx;
              return (
                <button
                  key={src + idx}
                  type="button"
                  onClick={() => setActiveMobileIdx(idx)}
                  aria-label={`Alege imaginea ${idx + 1}`}
                  className={`relative h-[52px] w-[72px] shrink-0 overflow-hidden rounded-xl bg-slate-100 border-2 p-0 cursor-pointer transition-all ${
                    active
                      ? "border-[#0284c7] ring-2 ring-sky-500/20"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src={src}
                    alt=""
                    loading="lazy"
                    onError={() => markFailed(src)}
                    className="h-full w-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ── DESKTOP / TABLET (sm+): BENTO / EDITORIAL SHOWCASE ── */}
      <div className="hidden sm:block">
        {validImages.length === 1 ? (
          <div
            onClick={() => openAt(0)}
            className="group relative h-[430px] lg:h-[490px] w-full overflow-hidden rounded-[26px] bg-slate-100 shadow-[0_22px_54px_-22px_rgba(8,28,59,0.26)] cursor-pointer border border-slate-200/80"
          >
            <img
              src={validImages[0]}
              alt={title}
              onError={() => markFailed(validImages[0])}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#081c3b]/35 via-transparent to-transparent pointer-events-none" />
            <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-4 py-2 text-[12px] font-bold text-[#0f2950] shadow-md transition group-hover:bg-white">
              <Expand size={13.5} className="text-[#0284c7]" />
              <span>Mărește fotografia</span>
            </span>
          </div>
        ) : validImages.length === 2 ? (
          <div className="relative grid grid-cols-2 gap-3.5">
            {validImages.slice(0, 2).map((src, idx) => (
              <div
                key={src + idx}
                onClick={() => openAt(idx)}
                className="group relative h-[410px] w-full overflow-hidden rounded-[24px] bg-slate-100 shadow-[0_18px_44px_-22px_rgba(8,28,59,0.22)] cursor-pointer border border-slate-200/80"
              >
                <img
                  src={src}
                  alt={`${title} – imagine ${idx + 1}`}
                  loading={idx === 0 ? "eager" : "lazy"}
                  onError={() => markFailed(src)}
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
              <span>Vezi galeria ({validImages.length})</span>
            </button>
          </div>
        ) : (
          <div className="relative grid grid-cols-3 gap-3.5">
            <div
              onClick={() => openAt(0)}
              className="group relative h-[440px] col-span-2 w-full overflow-hidden rounded-[26px] bg-slate-100 shadow-[0_20px_50px_-22px_rgba(8,28,59,0.24)] cursor-pointer border border-slate-200/80"
            >
              <img
                src={validImages[0]}
                alt={title}
                onError={() => markFailed(validImages[0])}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081c3b]/30 via-transparent to-transparent" />
            </div>
            <div className="grid grid-cols-1 gap-3.5">
              {validImages.slice(1, 3).map((src, i) => {
                const actualIdx = i + 1;
                const isLastWithMore = i === 1 && validImages.length > 3;
                return (
                  <div
                    key={src + actualIdx}
                    onClick={() => openAt(actualIdx)}
                    className="group relative h-[213px] w-full overflow-hidden rounded-[22px] bg-slate-100 shadow-sm cursor-pointer border border-slate-200/80"
                  >
                    <img
                      src={src}
                      alt={`${title} – imagine ${actualIdx + 1}`}
                      loading="lazy"
                      onError={() => markFailed(src)}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                    />
                    {isLastWithMore && (
                      <div className="absolute inset-0 bg-[#081c3b]/55 flex items-center justify-center">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-4 py-2 text-[12px] font-extrabold text-[#0f2950] shadow-md">
                          <Images size={13.5} className="text-[#0284c7]" />
                          +{validImages.length - 3} fotografii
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
              className="inline-flex absolute bottom-4 left-4 items-center gap-1.5 rounded-full bg-white/95 px-4 py-2 text-[12px] font-bold text-[#0f2950] shadow-md hover:bg-white transition cursor-pointer border-none"
            >
              <Images size={14} className="text-[#0284c7]" />
              <span>Toate fotografiile ({validImages.length})</span>
            </button>
          </div>
        )}
      </div>

      {/* ── FULLSCREEN LIGHTBOX (portaled to document.body to escape section z-10 stacking context) ── */}
      {lightboxIdx !== null &&
        validImages[lightboxIdx] &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            onClick={close}
            className="fixed inset-0 z-[9999] bg-[#061226]/95 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          >
            <button
              type="button"
              onClick={close}
              aria-label="Închide galeria"
              className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition cursor-pointer border border-white/25"
            >
              <X size={20} />
            </button>

            {validImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    stepLightbox(-1);
                  }}
                  aria-label="Imaginea anterioară"
                  className="absolute left-3 sm:left-8 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition cursor-pointer border border-white/25"
                >
                  <ChevronLeft size={22} />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    stepLightbox(1);
                  }}
                  aria-label="Imaginea următoare"
                  className="absolute right-3 sm:right-8 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition cursor-pointer border border-white/25"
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
                src={validImages[lightboxIdx]}
                alt={`${title} – ${lightboxIdx + 1}`}
                className="max-h-[78vh] max-w-full rounded-2xl object-contain shadow-2xl"
              />
              {validImages.length > 1 && (
                <span className="rounded-full bg-white/15 px-3.5 py-1 text-[12px] font-bold text-white tabular-nums">
                  {lightboxIdx + 1} / {validImages.length}
                </span>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
