import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, Images, X } from "lucide-react";
import { MOTION_CONFIG } from "../../../lib/motionConfig";

interface RoomGalleryProps {
  images: string[];
  title: string;
}

const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

export default function RoomGallery({ images, title }: RoomGalleryProps) {
  const prefersReducedMotion = useReducedMotion();
  const smoothEnabled = MOTION_CONFIG.smoothLightbox && !prefersReducedMotion;

  const [failedUrls, setFailedUrls] = useState<Set<string>>(new Set());
  const [activeMobileIdx, setActiveMobileIdx] = useState(0);
  const [mobileDir, setMobileDir] = useState<1 | -1>(1);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [lightboxDir, setLightboxDir] = useState<1 | -1>(1);

  const validImages = useMemo(
    () => images.filter((url) => url && !failedUrls.has(url)),
    [images, failedUrls],
  );

  const safeMobileIdx =
    validImages.length > 0
      ? Math.min(activeMobileIdx, validImages.length - 1)
      : 0;

  useEffect(() => {
    if (lightboxIdx === null || validImages.length === 0) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      else if (e.key === "ArrowRight") {
        setLightboxDir(1);
        setLightboxIdx((c) => (c === null ? null : (c + 1) % validImages.length));
      } else if (e.key === "ArrowLeft") {
        setLightboxDir(-1);
        setLightboxIdx((c) =>
          c === null ? null : (c - 1 + validImages.length) % validImages.length,
        );
      }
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

  const openAt = (idx: number) => {
    setLightboxDir(1);
    setLightboxIdx(idx);
  };
  const close = () => setLightboxIdx(null);

  const jumpLightbox = (targetIdx: number) => {
    setLightboxIdx((cur) => {
      if (cur !== null && targetIdx !== cur) {
        setLightboxDir(targetIdx > cur ? 1 : -1);
      }
      return targetIdx;
    });
  };

  const stepLightbox = (delta: 1 | -1) => {
    setLightboxDir(delta);
    setLightboxIdx((cur) =>
      cur === null
        ? null
        : (cur + delta + validImages.length) % validImages.length,
    );
  };

  const stepMobile = (delta: 1 | -1) => {
    setMobileDir(delta);
    setActiveMobileIdx(
      (cur) => (cur + delta + validImages.length) % validImages.length,
    );
  };

  const jumpMobile = (idx: number) => {
    setMobileDir(idx >= safeMobileIdx ? 1 : -1);
    setActiveMobileIdx(idx);
  };

  const handleDragStep = (
    info: PanInfo,
    onStep: (delta: 1 | -1) => void,
  ) => {
    if (validImages.length <= 1) return;
    if (info.offset.x < -55 || info.velocity.x < -340) {
      onStep(1);
    } else if (info.offset.x > 55 || info.velocity.x > 340) {
      onStep(-1);
    }
  };

  const currentMobileSrc = validImages[safeMobileIdx] ?? validImages[0];

  return (
    <>
      {/* ── MOBILE (< sm): SMOOTH SWIPEABLE HERO CAROUSEL + COMPACT THUMBNAIL STRIP ── */}
      <div className="sm:hidden">
        <div
          onClick={() => openAt(safeMobileIdx)}
          className="relative h-[245px] w-full overflow-hidden rounded-[22px] bg-slate-100 border border-slate-200/80 shadow-[0_16px_40px_-20px_rgba(8,28,59,0.22)] cursor-pointer"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.img
              key={currentMobileSrc + safeMobileIdx}
              src={currentMobileSrc}
              alt={`${title} – imagine ${safeMobileIdx + 1}`}
              onError={() => markFailed(currentMobileSrc)}
              drag={smoothEnabled && validImages.length > 1 ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.18}
              onDragEnd={(_, info) => handleDragStep(info, stepMobile)}
              initial={
                smoothEnabled
                  ? { opacity: 0.35, x: mobileDir * 44, scale: 1.03 }
                  : false
              }
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={
                smoothEnabled
                  ? { opacity: 0.25, x: -mobileDir * 44 }
                  : undefined
              }
              transition={{ duration: 0.36, ease: EASE_SMOOTH }}
              className="h-full w-full object-cover select-none"
            />
          </AnimatePresence>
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
                className="absolute left-2.5 top-1/2 -translate-y-1/2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#081c3b] shadow-md border-none cursor-pointer transition-transform active:scale-95"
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
                className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#081c3b] shadow-md border-none cursor-pointer transition-transform active:scale-95"
              >
                <ChevronRight size={17} />
              </button>
            </>
          )}

          <div className="absolute bottom-3 left-3 right-3 z-10 flex items-center justify-between gap-2">
            {validImages.length > 1 ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#081c3b]/75 backdrop-blur-md px-3 py-1 text-[11px] font-bold text-white tabular-nums">
                <Images size={12} className="text-[#7dd3fc]" />
                {safeMobileIdx + 1} / {validImages.length}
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
              const active = idx === safeMobileIdx;
              return (
                <button
                  key={src + idx}
                  type="button"
                  onClick={() => jumpMobile(idx)}
                  aria-label={`Alege imaginea ${idx + 1}`}
                  className={`relative h-[52px] w-[72px] shrink-0 overflow-hidden rounded-xl bg-slate-100 border-2 p-0 cursor-pointer transition-all duration-200 ${
                    active
                      ? "border-[#0284c7] ring-2 ring-sky-500/20 scale-[1.02]"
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

      {/* ── DESKTOP / TABLET (sm+): COMPACT LUXURY BENTO GRID (FITS ABOVE THE FOLD) ── */}
      <div className="hidden sm:block">
        <div className="rounded-[24px] border border-[#dce8f5] bg-white p-2.5 shadow-[0_18px_44px_-24px_rgba(8,28,59,0.18)]">
          {validImages.length === 1 ? (
            <div
              onClick={() => openAt(0)}
              className="group relative h-[280px] lg:h-[320px] w-full overflow-hidden rounded-[18px] bg-slate-100 cursor-pointer"
            >
              <img
                src={validImages[0]}
                alt={`${title} – imagine 1`}
                onError={() => markFailed(validImages[0])}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081c3b]/35 via-transparent to-transparent" />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openAt(0);
                }}
                className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1.5 text-[11.5px] font-bold text-[#0f2950] shadow-md hover:bg-white transition cursor-pointer border-none"
              >
                <Expand size={13} className="text-[#0284c7]" />
                <span>Mărește fotografia</span>
              </button>
            </div>
          ) : validImages.length === 2 ? (
            <div className="grid grid-cols-[1.45fr_1fr] gap-2.5 h-[270px] lg:h-[310px]">
              {validImages.map((src, idx) => (
                <div
                  key={src + idx}
                  onClick={() => openAt(idx)}
                  className="group relative h-full w-full overflow-hidden rounded-[18px] bg-slate-100 cursor-pointer"
                >
                  <img
                    src={src}
                    alt={`${title} – imagine ${idx + 1}`}
                    onError={() => markFailed(src)}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081c3b]/35 via-transparent to-transparent" />
                  {idx === 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openAt(0);
                      }}
                      className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1.5 text-[11.5px] font-bold text-[#0f2950] shadow-md hover:bg-white transition cursor-pointer border-none"
                    >
                      <Images size={13} className="text-[#0284c7]" />
                      <span>Vezi galeria (2)</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-[1.5fr_1fr] gap-2.5 h-[290px] lg:h-[330px]">
              <div
                onClick={() => openAt(0)}
                className="group relative h-full w-full overflow-hidden rounded-[18px] bg-slate-100 cursor-pointer"
              >
                <img
                  src={validImages[0]}
                  alt={`${title} – imagine 1`}
                  onError={() => markFailed(validImages[0])}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081c3b]/35 via-transparent to-transparent" />
              </div>

              <div className="grid grid-rows-2 gap-2.5 h-full">
                {validImages.slice(1, 3).map((src, i) => {
                  const realIdx = i + 1;
                  const isLastTile = i === 1;
                  const extraCount = validImages.length - 3;
                  return (
                    <div
                      key={src + realIdx}
                      onClick={() => openAt(realIdx)}
                      className="group relative h-full w-full overflow-hidden rounded-[16px] bg-slate-100 cursor-pointer"
                    >
                      <img
                        src={src}
                        alt={`${title} – imagine ${realIdx + 1}`}
                        loading="lazy"
                        onError={() => markFailed(src)}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081c3b]/35 via-transparent to-transparent" />
                      {isLastTile && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openAt(extraCount > 0 ? 2 : 0);
                          }}
                          className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-[#0f2950] shadow-md hover:bg-white transition cursor-pointer border-none"
                        >
                          <Images size={12.5} className="text-[#0284c7]" />
                          <span>
                            {extraCount > 0
                              ? `+${extraCount} fotografii`
                              : `Vezi galeria (${validImages.length})`}
                          </span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── FULLSCREEN SMOOTH LIGHTBOX (portaled to document.body) ── */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {lightboxIdx !== null && validImages[lightboxIdx] && (
              <motion.div
                data-lenis-prevent
                onClick={close}
                initial={smoothEnabled ? { opacity: 0 } : false}
                animate={{ opacity: 1 }}
                exit={smoothEnabled ? { opacity: 0 } : undefined}
                transition={{ duration: 0.28, ease: "easeOut" }}
                className="fixed inset-0 z-[9999] bg-[#061226]/95 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8"
              >
                <button
                  type="button"
                  onClick={close}
                  aria-label="Închide galeria"
                  className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition cursor-pointer border border-white/25"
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
                      className="absolute left-3 sm:left-8 top-1/2 -translate-y-1/2 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition cursor-pointer border border-white/25 active:scale-95"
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
                      className="absolute right-3 sm:right-8 top-1/2 -translate-y-1/2 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition cursor-pointer border border-white/25 active:scale-95"
                    >
                      <ChevronRight size={22} />
                    </button>
                  </>
                )}

                <div
                  onClick={(e) => e.stopPropagation()}
                  className="relative flex w-full max-w-5xl flex-col items-center gap-4"
                >
                  <div className="relative flex w-full items-center justify-center overflow-hidden min-h-[40vh] max-h-[74vh]">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.img
                        key={validImages[lightboxIdx] + lightboxIdx}
                        src={validImages[lightboxIdx]}
                        alt={`${title} – ${lightboxIdx + 1}`}
                        drag={smoothEnabled && validImages.length > 1 ? "x" : false}
                        dragConstraints={{ left: 0, right: 0 }}
                        dragElastic={0.2}
                        onDragEnd={(_, info) => handleDragStep(info, stepLightbox)}
                        initial={
                          smoothEnabled
                            ? { opacity: 0, x: lightboxDir * 48, scale: 0.97 }
                            : false
                        }
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={
                          smoothEnabled
                            ? { opacity: 0, x: -lightboxDir * 48, scale: 0.97 }
                            : undefined
                        }
                        transition={{ duration: 0.3, ease: EASE_SMOOTH }}
                        className="max-h-[72vh] max-w-full rounded-2xl object-contain shadow-2xl select-none cursor-grab active:cursor-grabbing"
                      />
                    </AnimatePresence>
                  </div>

                  {validImages.length > 1 && (
                    <div className="flex flex-col items-center gap-2.5 max-w-full">
                      <span className="rounded-full bg-white/15 px-3.5 py-1 text-[12px] font-bold text-white tabular-nums">
                        {lightboxIdx + 1} / {validImages.length}
                      </span>

                      <div className="flex items-center gap-2 overflow-x-auto max-w-[90vw] px-2 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {validImages.map((src, idx) => {
                          const isCurrent = idx === lightboxIdx;
                          return (
                            <button
                              key={src + idx}
                              type="button"
                              onClick={() => jumpLightbox(idx)}
                              aria-label={`Deschide fotografia ${idx + 1}`}
                              className={`h-11 w-16 shrink-0 overflow-hidden rounded-lg border-2 p-0 cursor-pointer transition-all duration-200 ${
                                isCurrent
                                  ? "border-sky-400 opacity-100 scale-105"
                                  : "border-transparent opacity-45 hover:opacity-85"
                              }`}
                            >
                              <img
                                src={src}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
