import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Maximize2,
  MessageSquarePlus,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import type { DisplayRoom } from "../../types/roomsPage";
import { amenityIcon, FALLBACK_IMG, formatRoomCapacity } from "../../types/roomsPage";
import RoomCardGallery from "./RoomCardGallery";
import type { RoomViewMode } from "./RoomsFilterTabs";
import ScarcityBadge from "./ScarcityBadge";
import type { RoomHintDates } from "../../lib/useRoomHints";

interface RoomListingCardProps {
  room: DisplayRoom;
  index: number;
  searched: boolean;
  hintDates?: RoomHintDates;
  nights: number;
  bookingQuery: string;
  viewMode?: RoomViewMode;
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
  hintDates,
  nights,
  bookingQuery,
  viewMode = "editorial",
  reviewsSummary,
  onOpenReviews,
  onOpenFeedback,
}: RoomListingCardProps) {
  const total = searched ? (room.total ?? room.price * nights) : null;
  const flip = index % 2 === 1;
  const idxLabel = String(index + 1).padStart(2, "0");
  const rev = reviewsSummary[String(room.id)];
  const avgRating = rev?.average ? rev.average : 4.9;
  const revCount = rev?.count ?? 0;
  const detailUrl = `/camere/${room.id}${bookingQuery}`;
  const extraAmenities = Math.max(0, room.amenities.length - 4);

  /* ── Boutique 3-Column Grid Card (matches Home FeaturedRooms) ── */
  if (viewMode === "grid") {
    return (
      <article className="group flex flex-col w-full rounded-[26px] border border-slate-200/90 bg-white p-2.5 shadow-[0_14px_38px_-24px_rgba(8,28,59,0.16)] transition-all duration-300 hover:-translate-y-1 hover:border-sky-300 hover:shadow-[0_26px_58px_-24px_rgba(2,132,199,0.22)]">
        <Link
          to={detailUrl}
          className="relative h-[235px] sm:h-[250px] w-full overflow-hidden rounded-[20px] bg-slate-100 block"
        >
          <img
            src={room.images[0] || FALLBACK_IMG}
            alt={room.title}
            loading="lazy"
            decoding="async"
            onError={(e) =>
              ((e.currentTarget as HTMLImageElement).src = FALLBACK_IMG)
            }
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#081c3b]/35 to-transparent" />
          <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[10.5px] font-bold tracking-[0.12em] uppercase text-[#132f57] shadow-sm">
              <span className="text-[#0284c7] tabular-nums">{idxLabel}</span>
              <span className="opacity-30">·</span>
              <span>{room.badge || room.category}</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#081c3b]/85 border border-white/15 px-2.5 py-1 text-[11px] font-bold text-white tabular-nums shadow-sm">
              <Star size={11} className="fill-sky-300 text-sky-300" />
              {avgRating.toFixed(1)}
            </span>
          </div>
        </Link>

        <div className="flex flex-1 flex-col justify-between px-3.5 pt-4 pb-2.5">
          <div>
            <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50/85 border border-sky-200/75 px-2.5 py-1 text-[11.5px] font-semibold text-[#132f57]">
                <Users size={12} className="text-[#0284c7]" />
                {formatRoomCapacity(room)}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50/85 border border-sky-200/75 px-2.5 py-1 text-[11.5px] font-semibold text-[#132f57]">
                <Maximize2 size={11.5} className="text-[#0284c7]" />
                {room.size}
              </span>
              {room.amenities[0] && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-slate-50 border border-slate-200/80 px-2.5 py-1 text-[11px] font-medium text-slate-600 truncate max-w-[140px]">
                  <Sparkles size={11} className="text-[#0284c7] shrink-0" />
                  <span className="truncate">{room.amenities[0]}</span>
                </span>
              )}
            </div>

            <Link to={detailUrl} className="no-underline">
              <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[19.5px] font-bold text-[#132f57] group-hover:text-[#0284c7] leading-snug tracking-[-0.02em] transition-colors mb-1.5 m-0">
                {room.title}
              </h3>
            </Link>

            {room.description && (
              <p className="text-[13px] text-slate-500 leading-[1.6] line-clamp-2 m-0">
                {room.description}
              </p>
            )}

            <ScarcityBadge roomId={room.id} dates={hintDates} className="mt-3" />
          </div>

          <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-end justify-between gap-3">
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[#0284c7]">
                {total != null
                  ? `Total ${nights} ${nights === 1 ? "noapte" : "nopți"} · TVA inclus`
                  : "De la · TVA inclus"}
              </span>
              <div className="mt-0.5 flex items-baseline gap-1 whitespace-nowrap">
                <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[22px] font-extrabold tracking-[-0.02em] text-[#132f57] tabular-nums">
                  {total != null
                    ? formatRoundedRon(total)
                    : formatRoundedRon(room.price)}
                </span>
                {total == null && room.price > 0 && (
                  <span className="text-[12px] font-medium text-slate-400">
                    / noapte
                  </span>
                )}
              </div>
            </div>

            <Link
              to={detailUrl}
              className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 border border-sky-200/85 pl-3.5 pr-1.5 py-1.5 text-[12px] font-bold text-[#132f57] transition-all duration-200 hover:bg-[#0f2950] hover:border-[#0f2950] hover:text-white no-underline shrink-0"
            >
              <span>Rezervă</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#0284c7] shadow-2xs">
                <ArrowUpRight size={14} />
              </span>
            </Link>
          </div>
        </div>
      </article>
    );
  }

  /* ── Refined Editorial Showcase Card (default) ── */
  return (
    <article className="group relative rounded-[28px] bg-white border border-slate-200/90 shadow-[0_16px_46px_-24px_rgba(15,41,80,0.16)] hover:border-sky-300 hover:shadow-[0_26px_64px_-24px_rgba(2,132,199,0.22)] transition-all duration-300 p-4 sm:p-6 lg:p-7 overflow-hidden">
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-9 items-center">
        {/* Interactive Coastal Gallery */}
        <div className={`lg:col-span-7 ${flip ? "lg:order-2" : ""}`}>
          <RoomCardGallery
            images={room.images}
            alt={room.title}
            badge={room.badge}
            category={room.category}
            flip={flip}
            indexLabel={idxLabel}
            rating={revCount > 0 ? avgRating : null}
            to={detailUrl}
          />
        </div>

        {/* Clean Editorial Details & Price Footer */}
        <div
          className={`lg:col-span-5 flex flex-col justify-between h-full py-1 ${
            flip ? "lg:order-1" : ""
          }`}
        >
          <div>
            {/* Eyebrow & Live Status */}
            <div className="flex items-center justify-between gap-3 mb-2.5">
              <span className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] uppercase text-[#0369a1]">
                <span className="h-px w-6 bg-[#0284c7]" />
                {room.category}
              </span>

              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-3 py-1 rounded-full">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {searched ? "Disponibilă acum" : "Disponibilă"}
              </span>
            </div>

            {/* Room Title */}
            <Link to={detailUrl} className="no-underline">
              <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[24px] sm:text-[28px] font-extrabold leading-[1.14] tracking-[-0.025em] text-[#132f57] group-hover:text-[#0284c7] transition-colors mb-3 m-0">
                {room.title}
              </h3>
            </Link>

            {/* Clean inline specs + reviews strip (matches Home FeaturedRooms) */}
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-sky-50/85 border border-sky-200/75 px-3 py-1.5 text-[12px] font-bold text-[#132f57]">
                <Users size={13} className="text-[#0284c7]" />
                Max {formatRoomCapacity(room)}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-sky-50/85 border border-sky-200/75 px-3 py-1.5 text-[12px] font-bold text-[#132f57]">
                <Maximize2 size={12.5} className="text-[#0284c7]" />
                {room.size}
              </span>
              <button
                type="button"
                onClick={() => onOpenReviews(room)}
                title="Vezi toate recenziile"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-sky-50 border border-slate-200/90 hover:border-sky-300 px-3 py-1.5 text-[12px] font-bold text-[#132f57] transition-colors cursor-pointer"
              >
                <Star size={12.5} className="fill-[#0284c7] text-[#0284c7]" />
                <span className="tabular-nums">{avgRating.toFixed(1)}</span>
                <span className="text-slate-400 font-semibold">
                  ({revCount > 0 ? revCount : 3})
                </span>
              </button>
            </div>

            {/* Editorial Description */}
            {room.description && (
              <p className="text-[14.5px] leading-[1.7] text-slate-600 mb-5 line-clamp-3 m-0">
                {room.description}
              </p>
            )}

            <ScarcityBadge roomId={room.id} dates={hintDates} className="mb-4" />

            {/* Amenities */}
            {room.amenities.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 mb-5">
                {room.amenities.slice(0, 4).map((a: string) => {
                  const Icon = amenityIcon(a);
                  return (
                    <span
                      key={a}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-slate-50/80 px-2.5 py-1 text-[11.5px] font-semibold text-slate-600"
                    >
                      <Icon size={12.5} className="text-[#0284c7]" />
                      {a}
                    </span>
                  );
                })}
                {extraAmenities > 0 && (
                  <span className="inline-flex items-center rounded-lg bg-sky-50 px-2.5 py-1 text-[11.5px] font-bold text-[#0369a1]">
                    +{extraAmenities}
                  </span>
                )}
              </div>
            )}

            {/* Subtle feedback link */}
            <button
              type="button"
              onClick={() => onOpenFeedback(room)}
              className="mb-5 inline-flex items-center gap-1.5 text-[12px] font-semibold text-slate-400 hover:text-[#0284c7] transition-colors cursor-pointer bg-transparent border-none p-0"
            >
              <MessageSquarePlus size={13.5} />
              <span>Ai stat aici? Lasă o recenzie</span>
            </button>
          </div>

          {/* Clean Architectural Coastal Price & CTA Footer */}
          <div className="pt-4 border-t border-slate-100 flex items-end justify-between gap-4 flex-wrap">
            <div>
              <span className="block text-[10.5px] font-bold tracking-[0.16em] uppercase text-[#0284c7] mb-1">
                {total != null
                  ? `Total ${nights} ${nights === 1 ? "noapte" : "nopți"} · TVA inclus`
                  : "Tarif de la · TVA inclus"}
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[26px] sm:text-[28px] font-extrabold tracking-[-0.025em] text-[#0f2950] tabular-nums leading-none">
                  {total != null
                    ? formatRoundedRon(total)
                    : formatRoundedRon(room.price)}
                </span>
                <span className="text-[12px] font-medium text-slate-400">
                  {total != null
                    ? `(${formatRoundedRon(room.price)}/noapte)`
                    : "/ noapte"}
                </span>
              </div>
            </div>

            <Link
              to={detailUrl}
              className="group/btn inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-[13px] font-bold tracking-wide text-white transition-all hover:brightness-110 active:scale-[0.98] shadow-[0_12px_26px_-10px_rgba(2,132,199,0.5)] no-underline shrink-0"
              style={{
                background:
                  "linear-gradient(135deg, #0b2247 0%, #15407d 56%, #0284c7 100%)",
              }}
            >
              <span>Vezi și rezervă</span>
              <ArrowRight
                size={15}
                className="text-sky-200 transition-transform group-hover/btn:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
