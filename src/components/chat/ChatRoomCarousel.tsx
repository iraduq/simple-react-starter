import { useRef, useState } from "react";
import {
  ArrowUpRight,
  BedDouble,
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  Scale,
  Sparkles,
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

export default function ChatRoomCarousel({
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
                counter={`${i + 1} / ${rooms.length}`}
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
          className="flex h-8 w-8 items-center justify-center rounded-full border border-sky-200/90 bg-white text-[#0f2950] shadow-2xs transition-all hover:border-[#0284c7] hover:bg-sky-50 hover:text-[#0284c7] active:scale-95 cursor-pointer"
        >
          <ChevronLeft size={16} />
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
                      ? "w-5 bg-[#0284c7]"
                      : "w-1.5 bg-slate-300 hover:bg-sky-400"
                  }`}
                />
              );
            })}
          </div>
          <span className="text-[11px] font-bold text-slate-400 tabular-nums">
            {safeIdx + 1}/{rooms.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => scrollToSlide(safeIdx + 1)}
          aria-label="Camera următoare"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-r from-[#0f2950] to-[#0284c7] text-white shadow-xs transition-all hover:from-[#133466] hover:to-[#0ea5e9] active:scale-95 cursor-pointer border-none"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

function ChatRoomCardItem({
  room,
  currency,
  counter,
  isCompared,
  onToggleCompare,
  onStartBooking,
  showCompare,
}: {
  room: ChatRoomCard;
  currency: CurrencyCode;
  counter?: string;
  isCompared: boolean;
  onToggleCompare: () => void;
  onStartBooking: () => void;
  showCompare: boolean;
}) {
  const [broken, setBroken] = useState(false);
  const title = room.title || room.name || "Cameră";
  const img = roomImage(room);
  const perNight = room.price_per_night ?? room.base_price;
  const total =
    room.total_price ??
    room.total_estimate ??
    room.estimated_total ??
    (perNight && room.nights ? perNight * room.nights : undefined);
  const guests = room.max_guests ?? room.capacity;
  const badges = room.badges?.length ? room.badges : [];
  const realUrgency = room.units_left === 1;

  return (
    <div className="group w-full max-w-full min-w-0 overflow-hidden rounded-[18px] bg-white border border-sky-100/90 shadow-[0_12px_26px_-14px_rgba(15,41,80,0.22)] transition-all hover:shadow-[0_16px_32px_-14px_rgba(15,41,80,0.3)]">
      <div className="relative h-[155px] w-full overflow-hidden bg-slate-100">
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
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081c3b]/88 via-[#081c3b]/28 to-transparent"
        />

        {perNight != null && (
          <span
            className="absolute left-2.5 top-2.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold backdrop-blur-md shadow-sm tabular-nums"
            style={{ background: "rgba(255,255,255,0.94)", color: "#0f2950" }}
          >
            {formatChatMoney(perNight, currency)}{" "}
            <span className="font-semibold text-slate-500">/ noapte</span>
          </span>
        )}

        {counter && (
          <span className="absolute right-2.5 top-2.5 rounded-full bg-[#081c3b]/70 border border-white/15 px-2.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-md tabular-nums">
            {counter}
          </span>
        )}

        <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2">
          <p
            className="text-[14.5px] font-extrabold leading-snug text-white drop-shadow-xs"
            style={{ fontFamily: "var(--font-body)" }}
          >
            {title}
          </p>
          {guests != null && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/25 bg-white/18 px-2 py-0.5 text-[10.5px] font-bold text-white backdrop-blur-md">
              <Users size={10.5} /> {guests} oaspeți
            </span>
          )}
        </div>
      </div>

      <div className="space-y-2.5 p-3.5">
        {/* Badges (🌊 Vedere la mare, 👨‍👩‍👧 Familie, ⭐ Recomandat) + Real Scarcity */}
        {(badges.length > 0 || realUrgency) && (
          <div className="flex flex-wrap gap-1.5">
            {badges.map((b) => (
              <span
                key={b}
                className="inline-flex items-center rounded-full border border-sky-200/80 bg-sky-50/85 px-2 py-0.5 text-[10.5px] font-bold text-[#0f2950]"
              >
                {b}
              </span>
            ))}
            {realUrgency && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10.5px] font-bold text-amber-800">
                <Flame size={10.5} className="text-amber-600" />
                Mai e 1 cameră la acest preț
              </span>
            )}
          </div>
        )}

        {/* AI "De ce ți-o recomand" */}
        {room.why_recommended && (
          <div className="flex items-start gap-1.5 rounded-xl bg-slate-50/90 border border-slate-100 px-2.5 py-2 text-[11.5px] leading-snug text-slate-600">
            <Sparkles size={12.5} className="mt-0.5 shrink-0 text-[#0284c7]" />
            <span>{room.why_recommended}</span>
          </div>
        )}

        {/* Total cu TVA inclus */}
        {total != null && (
          <div className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 bg-sky-50/70 border border-sky-100/90">
            <div className="flex flex-col">
              <span className="text-[11.5px] font-semibold text-slate-600">
                Total estimat
                {room.nights
                  ? ` · ${room.nights} ${room.nights === 1 ? "noapte" : "nopți"}`
                  : ""}
              </span>
              <span className="text-[10px] font-medium text-slate-400">
                TVA inclus
              </span>
            </div>
            <span className="text-[15px] font-extrabold text-[#0f2950] tabular-nums">
              {formatChatMoney(total, currency)}
            </span>
          </div>
        )}

        {/* Primary Rezervă acum + Compară */}
        <div className="flex items-center gap-2 pt-0.5">
          <button
            type="button"
            onClick={onStartBooking}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 px-3 text-[12.5px] font-bold text-white transition-all hover:brightness-110 hover:-translate-y-0.5 active:scale-[0.98] shadow-[0_12px_24px_-10px_rgba(2,132,199,0.58)] cursor-pointer border-none"
            style={{
              background:
                "linear-gradient(135deg, #0f2950 0%, #15407d 52%, #0284c7 100%)",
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
              className={`inline-flex items-center justify-center gap-1 rounded-xl px-3 py-2.5 text-[11.5px] font-bold transition-all cursor-pointer border ${
                isCompared
                  ? "border-[#0284c7] bg-sky-50 text-[#0369a1]"
                  : "border-slate-200 bg-white text-slate-600 hover:border-sky-300 hover:text-[#0f2950]"
              }`}
            >
              {isCompared ? <Check size={13} /> : <Scale size={13} />}
              <span>{isCompared ? "Adăugat" : "Compară"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
