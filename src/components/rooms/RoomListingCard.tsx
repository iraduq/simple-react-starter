import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Star, Users, Maximize2, ArrowRight, MessageSquarePlus } from "lucide-react";
import type { DisplayRoom } from "../../types/roomsPage";
import { amenityIcon } from "../../types/roomsPage";
import RoomCardGallery from "./RoomCardGallery";

interface RoomListingCardProps {
  room: DisplayRoom;
  index: number;
  searched: boolean;
  nights: number;
  bookingQuery: string;
  reviewsSummary: Record<string, { average: number; count: number }>;
  onOpenReviews: (room: DisplayRoom) => void;
  onOpenFeedback: (room: DisplayRoom) => void;
}

function formatRoundedRon(amount: number): string {
  const rounded = Math.round(Number(amount) || 0);
  if (rounded <= 0) return "La cerere";
  return `${rounded.toLocaleString("ro-RO")} lei`;
}

export default function RoomListingCard({
  room,
  index,
  searched,
  nights,
  bookingQuery,
  reviewsSummary,
  onOpenReviews,
  onOpenFeedback,
}: RoomListingCardProps) {
  const total = searched ? (room.total ?? room.price * nights) : null;
  const flip = index % 2 === 1;
  const idxLabel = String(index + 1).padStart(2, "0");
  const rev = reviewsSummary[String(room.id)];

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="group relative rounded-[28px] bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-[0_20px_54px_-24px_rgba(19,52,102,0.15)] hover:border-[#c69a3f]/65 hover:shadow-[0_30px_70px_-24px_rgba(19,52,102,0.22)] transition-all duration-300 p-5 sm:p-7 lg:p-8 overflow-hidden"
    >
      {/* Subtle warm golden accent sheen in corner */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-20 ${
          flip ? "-left-20" : "-right-20"
        } w-56 h-56 rounded-full bg-[#e2be70]/[0.09] blur-3xl transition-opacity duration-500 group-hover:opacity-100 opacity-60`}
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
        {/* Sculpted Gallery */}
        <div className={`lg:col-span-7 ${flip ? "lg:order-2" : ""}`}>
          <RoomCardGallery
            images={room.images}
            alt={room.title}
            badge={room.badge}
            flip={flip}
            indexLabel={idxLabel}
          />
        </div>

        {/* Details & Price Dock */}
        <div className={`lg:col-span-5 flex flex-col justify-between h-full ${flip ? "lg:order-1" : ""}`}>
          <div>
            {/* Top Meta Row */}
            <div className="flex items-center justify-between gap-3 mb-3">
              <span className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] uppercase text-[#9c7624]">
                <span className="h-px w-6 bg-[#c69a3f]" />
                {room.category}
              </span>

              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-3 py-1 rounded-full">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Disponibilă
              </span>
            </div>

            {/* Room Title */}
            <Link to={`/camere/${room.id}${bookingQuery}`} className="no-underline">
              <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[24px] sm:text-[27px] font-bold leading-[1.15] tracking-[-0.025em] text-[#132f57] hover:text-[#1b4685] transition-colors mb-3 m-0">
                {room.title}
              </h3>
            </Link>

            {/* Reviews & Add Review */}
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <button
                type="button"
                onClick={() => onOpenReviews(room)}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#f8f6f1] hover:bg-[#f2ece0] border border-[#e7dfd0] text-[#081c3b] text-[12px] font-bold transition cursor-pointer"
                title="Vezi toate recenziile"
              >
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Star size={12.5} className="fill-[#c69a3f] text-[#c69a3f]" />
                  {rev?.average ? rev.average.toFixed(1) : "4.9"}
                </span>
                <span className="text-slate-300">·</span>
                <span className="text-slate-600 font-semibold">
                  {rev?.count ?? 3}{" "}
                  {(rev?.count ?? 3) === 1 ? "recenzie" : "recenzii"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onOpenFeedback(room)}
                className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-slate-500 hover:text-[#081c3b] transition cursor-pointer bg-transparent border-none p-0"
              >
                <MessageSquarePlus size={13.5} className="text-[#c69a3f]" />
                <span>Lasă o recenzie</span>
              </button>
            </div>

            {/* Description */}
            {room.description && (
              <p className="text-[14px] leading-[1.7] text-slate-500 mb-5 line-clamp-3 m-0">
                {room.description}
              </p>
            )}

            {/* Capacity & Size Tiles */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#f8f6f1] border border-[#e7dfd0]">
                <span className="w-9 h-9 rounded-xl bg-white border border-[#e7dfd0] flex items-center justify-center text-[#9c7624] shrink-0 shadow-2xs">
                  <Users size={15.5} />
                </span>
                <div>
                  <span className="block text-[10px] uppercase font-bold tracking-wider text-slate-400">
                    Capacitate
                  </span>
                  <span className="text-[13px] font-bold text-[#132f57]">
                    Max {room.guests} oaspeți
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#f8f6f1] border border-[#e7dfd0]">
                <span className="w-9 h-9 rounded-xl bg-white border border-[#e7dfd0] flex items-center justify-center text-[#9c7624] shrink-0 shadow-2xs">
                  <Maximize2 size={14.5} />
                </span>
                <div>
                  <span className="block text-[10px] uppercase font-bold tracking-wider text-slate-400">
                    Suprafață
                  </span>
                  <span className="text-[13px] font-bold text-[#132f57]">
                    {room.size}
                  </span>
                </div>
              </div>
            </div>

            {/* Amenities */}
            {room.amenities.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-6">
                {room.amenities.slice(0, 4).map((a: string) => {
                  const Icon = amenityIcon(a);
                  return (
                    <span
                      key={a}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-slate-50 px-3 py-1 text-[11.5px] font-semibold text-slate-600"
                    >
                      <Icon size={12.5} className="text-[#c69a3f]" />
                      {a}
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {/* Vibrant Coastal Price & Booking Dock */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#133466] via-[#173f7a] to-[#0f2b54] p-5 shadow-[0_18px_38px_-14px_rgba(19,52,102,0.45)] border border-[#2a5aa0]/40">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-10 w-36 h-36 rounded-full bg-[#e2be70]/15 blur-2xl"
            />
            <div className="relative z-10 flex items-center justify-between gap-4 flex-wrap">
              <div>
                <span className="block text-[10px] font-bold tracking-[0.18em] uppercase text-[#e2be70] mb-1">
                  {total != null
                    ? `Total ${nights} ${nights === 1 ? "noapte" : "nopți"}`
                    : "Tarif de la"}
                </span>
                <div className="flex items-baseline gap-1.5">
                  <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[25px] font-bold tracking-tight text-white tabular-nums leading-none">
                    {total != null
                      ? formatRoundedRon(total)
                      : formatRoundedRon(room.price)}
                  </span>
                  <span className="text-[11.5px] font-medium text-white/70">
                    {total != null
                      ? `(${formatRoundedRon(room.price)}/noapte)`
                      : "/ noapte"}
                  </span>
                </div>
              </div>

              <Link
                to={`/camere/${room.id}${bookingQuery}`}
                className="group/btn inline-flex items-center gap-2 rounded-xl bg-[#e2be70] px-5 py-3 text-[12.5px] font-bold tracking-wide text-[#0d274d] transition-all hover:bg-[#ecd08e] shadow-sm no-underline shrink-0"
              >
                <span>Rezervă camera</span>
                <ArrowRight
                  size={14.5}
                  className="transition-transform group-hover/btn:translate-x-0.5"
                />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
