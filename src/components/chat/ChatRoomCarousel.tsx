import { memo, useRef, useState } from "react";
import {
  ArrowUpRight,
  BedDouble,
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  Scale,
  Users,
} from "lucide-react";
import { API_URL } from "../../lib/config";
import {
  type ChatRoomCard,
  type CurrencyCode,
  formatChatMoney,
} from "./chatTypes";

const API_BASE = API_URL.replace(/\/$/, "");

function absUrl(u?: string) {
  if (!u) return undefined;
  let resolved = /^(https?:|data:|blob:)/.test(u)
    ? u
    : `${API_BASE}${u.startsWith("/") ? "" : "/"}${u}`;
  if (resolved.includes("images.unsplash.com") && !resolved.includes("fm=webp")) {
    resolved += `${resolved.includes("?") ? "&" : "?"}fm=webp`;
  }
  return resolved;
}

function roomImage(r: ChatRoomCard) {
  const first = r.images?.[0];
  const fromArr =
    typeof first === "string" ? first : first?.image_url || first?.url;
  return absUrl(r.image_url || r.image || r.thumbnail || fromArr);
}

const ChatRoomCarousel = memo(function ChatRoomCarousel({
  rooms,
  currency,
  compareIds,
  onToggleCompare,
  onStartBooking,
}: {
  rooms: ChatRoomCard[];
  currency: CurrencyCode;
  compareIds: string[];
  onToggleCompare: (room: ChatRoomCard) => void;
  onStartBooking: (room: ChatRoomCard) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);

  if (!rooms.length) return null;
  if (rooms.length === 1) {
    return (
      <ChatRoomCardItem
        room={rooms[0]}
        currency={currency}
        isCompared={compareIds.includes(String(rooms[0].room_id ?? rooms[0].id ?? ""))}
        onToggleCompare={() => onToggleCompare(rooms[0])}
        onStartBooking={() => onStartBooking(rooms[0])}
        showCompare={false}
      />
    );
  }

  const safeIdx = Math.min(idx, rooms.length - 1);

  const scrollToSlide = (target: number) => {
    const clamped = (target + rooms.length) % rooms.length;
    setIdx(clamped);
    const el = trackRef.current;
    if (!el) return;
    const slide = el.children[clamped] as HTMLElement | undefined;
    if (slide) {
      el.scrollTo({ left: slide.offsetLeft, behavior: "smooth" });
    }
  };

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el || !el.clientWidth) return;
    const slideWidth =
      (el.children[0] as HTMLElement | undefined)?.offsetWidth || el.clientWidth;
    if (slideWidth <= 0) return;
    const nextIdx = Math.round(el.scrollLeft / (slideWidth + 10));
    if (nextIdx >= 0 && nextIdx < rooms.length && nextIdx !== idx) {
      setIdx(nextIdx);
    }
  };

  return (
    <div className="w-full max-w-full min-w-0 overflow-hidden">
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="flex w-full min-w-0 gap-2.5 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {rooms.map((room, i) => {
          const rid = String(room.room_id ?? room.id ?? i);
          return (
            <div key={rid} className="snap-center shrink-0 w-full min-w-0">
              <ChatRoomCardItem
                room={room}
                currency={currency}
                isCompared={compareIds.includes(rid)}
                onToggleCompare={() => onToggleCompare(room)}
                onStartBooking={() => onStartBooking(room)}
                showCompare={rooms.length >= 2}
              />
            </div>
          );
        })}
      </div>

      {/* Controls: ChevronLeft · Dots · ChevronRight */}
      <div className="mt-2 flex items-center justify-between gap-2 px-0.5">
        <button
          type="button"
          onClick={() => scrollToSlide(safeIdx - 1)}
          aria-label="Camera anterioară"
          className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0f2950] transition-all hover:border-[#0284c7] hover:text-[#0284c7] active:scale-95 cursor-pointer"
        >
          <ChevronLeft size={15} />
        </button>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            {rooms.map((r, i) => {
              const active = i === safeIdx;
              return (
                <button
                  key={r.room_id ?? r.id ?? i}
                  type="button"
                  onClick={() => scrollToSlide(i)}
                  aria-label={`Vezi camera ${i + 1}`}
                  className={`h-1.5 rounded-full border-none p-0 transition-all duration-200 cursor-pointer ${
                    active
                      ? "w-5 bg-[#0f2950]"
                      : "w-1.5 bg-slate-300 hover:bg-sky-400"
                  }`}
                />
              );
            })}
          </div>
          <span className="text-[11px] font-semibold text-slate-400 tabular-nums">
            {safeIdx + 1} / {rooms.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => scrollToSlide(safeIdx + 1)}
          aria-label="Camera următoare"
          className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0f2950] text-white transition-all hover:bg-[#0284c7] active:scale-95 cursor-pointer border-none"
        >
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
});

export default ChatRoomCarousel;

function cleanBadgeText(badge: string): string {
  return badge
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]|\u{FE0F}|\u{200D}/gu, "")
    .trim();
}

function formatShortStayRange(checkIn?: string | null, checkOut?: string | null): string | null {
  if (!checkIn || !checkOut) return null;
  try {
    const ci = new Date(`${checkIn}T00:00:00`);
    const co = new Date(`${checkOut}T00:00:00`);
    if (Number.isNaN(ci.getTime()) || Number.isNaN(co.getTime())) return null;
    const fmt = (d: Date) =>
      d.toLocaleDateString("ro-RO", { day: "numeric", month: "short" });
    return `${fmt(ci)} – ${fmt(co)}`;
  } catch {
    return null;
  }
}

function ChatRoomCardItem({
  room,
  currency,
  isCompared,
  onToggleCompare,
  onStartBooking,
  showCompare,
}: {
  room: ChatRoomCard;
  currency: CurrencyCode;
  isCompared: boolean;
  onToggleCompare: () => void;
  onStartBooking: () => void;
  showCompare: boolean;
}) {
  const [broken, setBroken] = useState(false);
  const title = room.title || room.name || "Cameră";
  const img = roomImage(room);
  const perNight = room.price_per_night ?? room.base_price;
  const nights = room.nights ?? 1;
  const total =
    room.total_price ??
    room.total_estimate ??
    room.estimated_total ??
    (perNight && nights > 1 ? perNight * nights : undefined);
  const showTotalRow = total != null && nights > 1;
  const stayRange = formatShortStayRange(room.check_in, room.check_out);
  const guests = room.max_guests ?? room.capacity;
  const badges = (room.badges || []).map(cleanBadgeText).filter(Boolean).slice(0, 2);
  const realUrgency = room.units_left === 1;

  return (
    <div className="group w-full max-w-full min-w-0 overflow-hidden rounded-[20px] bg-white border border-slate-200/80 shadow-[0_10px_28px_-16px_rgba(8,28,59,0.22)] transition-shadow hover:shadow-[0_14px_32px_-14px_rgba(8,28,59,0.28)]">
      <div className="relative h-[164px] w-full overflow-hidden bg-slate-100">
        {img && !broken ? (
          <img
            src={img}
            alt={title}
            onError={() => setBroken(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="grid h-full place-items-center bg-gradient-to-br from-[#0f2950] to-[#0284c7] text-white/75">
            <BedDouble size={32} />
          </div>
        )}

        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081c3b]/85 via-[#081c3b]/20 to-transparent"
        />

        {perNight != null && (
          <span
            className="absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11.5px] font-extrabold shadow-xs tabular-nums"
            style={{ background: "rgba(255,255,255,0.96)", color: "#0f2950" }}
          >
            {formatChatMoney(perNight, currency)}
            <span className="font-medium text-slate-500"> / noapte</span>
          </span>
        )}

        <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2">
          <p
            className="text-[15px] font-bold leading-snug text-white drop-shadow-xs truncate"
            style={{ fontFamily: "var(--font-body)" }}
          >
            {title}
          </p>
          {guests != null && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#081c3b]/75 px-2 py-0.5 text-[10.5px] font-semibold text-white">
              <Users size={10.5} /> {guests} oaspeți
            </span>
          )}
        </div>
      </div>

      <div className="space-y-2.5 p-3.5">
        {(badges.length > 0 || realUrgency || !showTotalRow || stayRange) && (
          <div className="flex flex-wrap items-center gap-1.5">
            {stayRange && (
              <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#0f2950]">
                {stayRange}
              </span>
            )}
            {badges.map((b) => (
              <span
                key={b}
                className="inline-flex items-center rounded-full bg-sky-50 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#0f2950]"
              >
                {b}
              </span>
            ))}
            {!showTotalRow && (
              <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                TVA inclus
              </span>
            )}
            {realUrgency && (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10.5px] font-semibold text-rose-700">
                <Flame size={10.5} />
                Ultima disponibilă
              </span>
            )}
          </div>
        )}

        {room.why_recommended && (
          <p className="text-[12px] leading-relaxed text-slate-500">
            {room.why_recommended}
          </p>
        )}

        {showTotalRow && (
          <div className="flex items-baseline justify-between gap-2 border-t border-slate-100 pt-2">
            <span className="text-[11.5px] font-medium text-slate-500">
              Total · {nights} nopți <span className="text-slate-400">(TVA inclus)</span>
            </span>
            <span className="text-[14.5px] font-extrabold text-[#0f2950] tabular-nums">
              {formatChatMoney(total, currency)}
            </span>
          </div>
        )}

        <div className="flex items-center gap-2 pt-0.5">
          <button
            type="button"
            onClick={onStartBooking}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 px-3 text-[12.5px] font-bold text-white transition-all hover:brightness-110 active:scale-[0.98] shadow-[0_8px_20px_-10px_rgba(8,28,59,0.5)] cursor-pointer border-none"
            style={{
              background:
                "linear-gradient(135deg, #0b2247 0%, #15407d 58%, #0284c7 100%)",
            }}
          >
            <span>Rezervă acum</span>
            <ArrowUpRight size={14} className="text-sky-200" />
          </button>

          {showCompare && (
            <button
              type="button"
              onClick={onToggleCompare}
              aria-pressed={isCompared}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-[11.5px] font-semibold transition-colors cursor-pointer border ${
                isCompared
                  ? "border-sky-300 bg-sky-50 text-[#0369a1]"
                  : "border-slate-200 bg-slate-50/70 text-slate-600 hover:border-sky-200 hover:bg-sky-50/60 hover:text-[#0f2950]"
              }`}
            >
              {isCompared ? <Check size={13} /> : <Scale size={13} />}
              <span>{isCompared ? "Selectat" : "Compară"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
