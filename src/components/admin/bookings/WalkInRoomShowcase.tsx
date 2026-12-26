import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BedDouble,
  Check,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { money } from "../../../lib/admin";
import {
  formatRoDayShort,
  formatRoShortDate,
  type WalkInCatalogRoom,
  type WalkInRatePlan,
} from "./walkInTypes";

export default function WalkInRoomShowcase({
  room,
  checkIn,
  checkOut,
  nights,
  ratePlan,
  ratePlans,
  onSelectRatePlan,
  onChooseRoom,
  onClose,
}: {
  room: WalkInCatalogRoom | null;
  checkIn: string;
  checkOut: string;
  nights: number;
  ratePlan: string;
  ratePlans: WalkInRatePlan[];
  onSelectRatePlan: (code: string) => void;
  onChooseRoom: (room: WalkInCatalogRoom) => void;
  onClose: () => void;
}) {
  const reducedMotion = useReducedMotion();
  const [photoIdx, setPhotoIdx] = useState(0);

  const images = room?.images ?? [];
  const safeIdx = images.length > 0 ? Math.min(photoIdx, images.length - 1) : 0;

  useEffect(() => {
    if (!room) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      } else if (e.key === "ArrowRight" && images.length > 1) {
        setPhotoIdx((i) => (i + 1) % images.length);
      } else if (e.key === "ArrowLeft" && images.length > 1) {
        setPhotoIdx((i) => (i - 1 + images.length) % images.length);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [room, images.length, onClose]);

  const activeTotal = room
    ? room.pricing.plan_totals[ratePlan] ?? room.pricing.total_price
    : 0;

  return (
    <AnimatePresence>
      {room && (
        <motion.div
          key={`showcase-${room.id}`}
          initial={reducedMotion ? undefined : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[140] flex items-center justify-center bg-[#041024]/88 backdrop-blur-lg p-3 sm:p-6"
        >
          <motion.div
            initial={reducedMotion ? undefined : { opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, scale: 0.97, y: 10 }}
            transition={{ type: "spring", stiffness: 360, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[1160px] max-h-[92vh] overflow-hidden rounded-[28px] bg-white shadow-[0_36px_100px_-20px_rgba(0,0,0,0.75)] ring-1 ring-white/20 grid grid-cols-1 lg:grid-cols-12"
          >
            {/* LEFT — PHOTO STAGE (GUEST PRESENTATION) */}
            <div className="lg:col-span-7 bg-[#081c3b] flex flex-col justify-between relative min-h-[280px] sm:min-h-[380px]">
              {/* Top Guest Brand Bar */}
              <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-5 py-4 bg-gradient-to-b from-[#081c3b]/80 to-transparent">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-md border border-white/20 px-3 py-1 text-[11px] font-bold tracking-[0.14em] uppercase text-white">
                  <Sparkles size={12} className="text-sky-300" /> Hotel Radu · Prezentare cameră
                </span>
                {images.length > 0 && (
                  <span className="rounded-full bg-[#081c3b]/75 backdrop-blur-md border border-white/15 px-3 py-1 text-[11.5px] font-bold text-white tabular-nums">
                    {safeIdx + 1} / {images.length}
                  </span>
                )}
              </div>

              {/* Main Image */}
              <div className="relative flex-1 flex items-center justify-center overflow-hidden bg-[#081c3b]">
                {images.length > 0 ? (
                  <img
                    src={images[safeIdx].image_url}
                    alt={images[safeIdx].alt_text || room.title}
                    className="h-full w-full max-h-[68vh] object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center gap-3 py-24 text-sky-200/70">
                    <BedDouble size={48} strokeWidth={1.5} />
                    <span className="text-sm font-semibold">
                      Nu există fotografii încărcate pentru această cameră
                    </span>
                  </div>
                )}

                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Fotografia anterioară"
                      onClick={() => setPhotoIdx((i) => (i - 1 + images.length) % images.length)}
                      className="absolute left-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-[#081c3b]/70 hover:bg-[#081c3b] text-white backdrop-blur-md border border-white/20 transition cursor-pointer"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <button
                      type="button"
                      aria-label="Fotografia următoare"
                      onClick={() => setPhotoIdx((i) => (i + 1) % images.length)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-[#081c3b]/70 hover:bg-[#081c3b] text-white backdrop-blur-md border border-white/20 transition cursor-pointer"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </>
                )}
              </div>

              {/* Thumbnails Strip */}
              {images.length > 1 && (
                <div className="bg-[#06152e] px-4 py-3 flex items-center gap-2 overflow-x-auto border-t border-white/10">
                  {images.map((img, idx) => (
                    <button
                      key={img.id || idx}
                      type="button"
                      onClick={() => setPhotoIdx(idx)}
                      className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-xl transition cursor-pointer ${
                        idx === safeIdx
                          ? "ring-2 ring-[#38bdf8] opacity-100"
                          : "opacity-55 hover:opacity-90"
                      }`}
                    >
                      <img
                        src={img.image_url}
                        alt={img.alt_text || room.title}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* RIGHT — CLEAN GUEST INFO & FULL-STAY OFFER */}
            <div className="lg:col-span-5 bg-white flex flex-col max-h-[92vh] overflow-y-auto">
              <div className="p-6 sm:p-7 space-y-5 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      {room.size_sqm && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#eef6ff] px-2.5 py-0.5 text-[11px] font-bold text-[#0f2950]">
                          <Maximize2 size={11} className="text-[#0284c7]" /> {room.size_sqm} m²
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                        <Users size={11} className="text-[#0284c7]" />
                        Max {room.max_guests_adults} {room.max_guests_adults === 1 ? "adult" : "adulți"}
                        {room.max_guests_children > 0
                          ? ` + ${room.max_guests_children} ${room.max_guests_children === 1 ? "copil" : "copii"}`
                          : ""}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-[22px] font-extrabold tracking-tight text-[#081c3b] leading-tight">
                      {room.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Închide prezentarea"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-[#081c3b] transition cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </div>

                {room.description && (
                  <p className="text-[13.5px] leading-relaxed text-slate-600">
                    {room.description}
                  </p>
                )}

                {/* Facilities */}
                {room.facilities.length > 0 && (
                  <div>
                    <span className="block text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-slate-400 mb-2">
                      Dotări și facilități incluse
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {room.facilities.map((f) => (
                        <span
                          key={f.id}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-[#f8fbff] px-2.5 py-1 text-[11.5px] font-semibold text-[#0f2950]"
                        >
                          <Check size={11} className="text-[#0284c7]" />
                          {f.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Rate Plans Offer for Full Stay */}
                <div className="rounded-2xl border border-[#cce3f9] bg-[#f5faff] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#0f2950]">
                      Ofertă sejur ({nights} {nights === 1 ? "noapte" : "nopți"})
                    </span>
                    <span className="text-[11.5px] font-bold text-[#0284c7]">
                      {formatRoShortDate(checkIn)} → {formatRoShortDate(checkOut)}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {ratePlans.map((rp) => {
                      const planTotal = room.pricing.plan_totals[rp.code];
                      if (planTotal == null) return null;
                      const perNight =
                        room.pricing.plan_per_night?.[rp.code] ??
                        Math.round(planTotal / 1.19 / Math.max(1, nights));
                      const active = ratePlan === rp.code;
                      return (
                        <button
                          key={rp.code}
                          type="button"
                          onClick={() => onSelectRatePlan(rp.code)}
                          className={`w-full flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition cursor-pointer ${
                            active
                              ? "border-[#0284c7] bg-white ring-2 ring-[#0284c7]/15"
                              : "border-slate-200/80 bg-white/70 hover:border-sky-300"
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <p className="text-[13px] font-extrabold text-[#081c3b]">
                                {rp.name}
                              </p>
                              {rp.badge && (
                                <span className="rounded-md bg-[#eef6ff] border border-[#cce3f9] px-1.5 py-0.5 text-[10px] font-extrabold text-[#0284c7]">
                                  {rp.badge}
                                </span>
                              )}
                            </div>
                            {rp.description && (
                              <p className="text-[11px] text-slate-500 mt-0.5">{rp.description}</p>
                            )}
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-[14.5px] font-black text-[#081c3b] tabular-nums">
                              {money(perNight)}
                              <span className="text-[10.5px] font-semibold text-slate-400"> /noapte</span>
                            </p>
                            <p className="text-[11px] font-bold text-[#0284c7] tabular-nums">
                              Total {money(planTotal)} (TVA incl.)
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Per-night breakdown */}
                  {room.pricing.nightly_breakdown.length > 0 && (
                    <div className="pt-2 border-t border-sky-200/60">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                        Tarif pe fiecare noapte (fără TVA · totalul de sus include TVA)
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {room.pricing.nightly_breakdown.map((n) => (
                          <span
                            key={n.date}
                            className="inline-flex items-center gap-1 rounded-md bg-white border border-slate-200/80 px-2 py-0.5 text-[11px] font-semibold text-[#0f2950] tabular-nums"
                          >
                            <span className="text-slate-400">{formatRoDayShort(n.date)}:</span>
                            <strong>{money(n.price_per_night)}</strong>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Sticky Footer */}
              <div className="border-t border-slate-100 bg-white px-6 sm:px-7 py-4 flex items-center justify-between gap-3">
                <div>
                  <span className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                    Total perioadă
                  </span>
                  <span className="text-[22px] font-black text-[#081c3b] tabular-nums">
                    {money(activeTotal)}
                  </span>
                </div>
                {room.available ? (
                  <button
                    type="button"
                    onClick={() => {
                      onChooseRoom(room);
                      onClose();
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#081c3b] to-[#0284c7] px-5 py-3 text-[13px] font-extrabold text-white shadow-md hover:opacity-95 transition cursor-pointer"
                  >
                    <span>Alege această cameră</span>
                    <ArrowRight size={15} />
                  </button>
                ) : (
                  <span className="rounded-xl bg-slate-100 px-4 py-2.5 text-[12px] font-bold text-slate-500">
                    {room.capacity_note || "Indisponibilă în această perioadă"}
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
