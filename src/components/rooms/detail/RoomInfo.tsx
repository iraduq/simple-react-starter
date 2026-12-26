import {
  Check,
  Clock,
  KeyRound,
  Maximize2,
  ShieldCheck,
  Star,
  Users,
  Wifi,
} from "lucide-react";
import type { RoomDetail as RoomDetailType } from "../../../types/rooms";
import RoomReviewsSection from "../../../components/RoomReviewsSection";
import SmartLockPreviewCard from "../../../components/delight/SmartLockPreviewCard";

interface RoomInfoProps {
  room: RoomDetailType;
  roomId: string;
}

export default function RoomInfo({ room, roomId }: RoomInfoProps) {
  const guestsText = `${room.max_guests_adults} ${
    room.max_guests_adults === 1 ? "adult" : "adulți"
  }${
    room.max_guests_children
      ? ` + ${room.max_guests_children} ${
          room.max_guests_children === 1 ? "copil" : "copii"
        }`
      : ""
  }`;

  // Deduplicate redundant labels (e.g. Wi-Fi + Internet if same/duplicate name)
  const uniqueFacilities = (room.facilities ?? []).filter((f, idx, arr) => {
    const norm = (f.name || "").trim().toLowerCase();
    return norm && arr.findIndex((x) => (x.name || "").trim().toLowerCase() === norm) === idx;
  });

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* ── OVERVIEW CARD ── */}
      <div className="rounded-[24px] sm:rounded-[26px] border border-slate-200/85 bg-white p-5 sm:p-8 shadow-[0_14px_40px_-24px_rgba(15,41,80,0.14)]">
        <div className="flex items-center justify-between gap-2.5 mb-3.5 sm:mb-4">
          <div className="inline-flex items-center gap-2">
            <span className="h-px w-6 sm:w-7 bg-[#0284c7]" />
            <span className="text-[10.5px] sm:text-[11px] font-bold uppercase tracking-[0.18em] sm:tracking-[0.2em] text-[#0369a1]">
              Despre cameră
            </span>
          </div>

          <a
            href="#recenzii"
            className="inline-flex items-center gap-1.5 rounded-full border border-sky-200/80 bg-sky-50/80 px-3 py-1 text-[11.5px] sm:text-[12px] font-bold text-[#0f2950] hover:border-[#0284c7] hover:bg-sky-100/70 transition-colors no-underline whitespace-nowrap shrink-0"
          >
            <Star size={12.5} className="fill-[#0284c7] text-[#0284c7]" />
            <span>Recenzii ↓</span>
          </a>
        </div>

        <p className="text-[14px] sm:text-[15px] leading-[1.72] text-slate-600 break-words m-0">
          {room.description ||
            "Cameră luminoasă și liniștită la Hotel Radu Eforie Nord, gândită pentru odihnă autentică la malul mării, cu acces digital prin cod PIN și facilități moderne."}
        </p>

        {/* Key specs tiles — compact 3-column grid on mobile & desktop */}
        <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
          {[
            {
              Icon: Users,
              kicker: "Capacitate",
              value: guestsText,
            },
            {
              Icon: Maximize2,
              kicker: "Suprafață",
              value: room.size_sqm ? `${room.size_sqm} m²` : "Spațioasă",
            },
            {
              Icon: KeyRound,
              kicker: "Acces",
              value: "Smart PIN",
            },
          ].map(({ Icon, kicker, value }) => (
            <div
              key={kicker}
              className="flex flex-col sm:flex-row items-center sm:items-center text-center sm:text-left gap-2 sm:gap-3 rounded-2xl border border-sky-100 bg-sky-50/55 px-2.5 sm:px-4 py-3 sm:py-3.5"
            >
              <span className="grid h-9 w-9 sm:h-10 sm:w-10 shrink-0 place-items-center rounded-xl bg-white border border-sky-200/80 text-[#0284c7] shadow-2xs">
                <Icon size={15} />
              </span>
              <div className="min-w-0 w-full">
                <span className="block text-[9.5px] sm:text-[10px] font-bold uppercase tracking-[0.1em] sm:tracking-[0.14em] text-slate-400">
                  {kicker}
                </span>
                <span className="block truncate text-[12px] sm:text-[13.5px] font-bold text-[#0f2950] mt-0.5">
                  {value}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Facilities — crisp 2-column grid on mobile & desktop */}
        {uniqueFacilities.length > 0 && (
          <div className="mt-6 pt-5 border-t border-slate-100">
            <h2 className="text-[12px] sm:text-[13px] font-extrabold uppercase tracking-[0.14em] text-[#0f2950] mb-3 m-0">
              Facilități incluse
            </h2>
            <ul className="grid grid-cols-2 gap-2 sm:gap-2.5 list-none p-0 m-0">
              {uniqueFacilities.map((f) => (
                <li
                  key={String(f.id)}
                  className="flex items-center gap-2 rounded-xl border border-slate-100 bg-[#f8fbff] px-3 py-2.5 text-[12px] sm:text-[13px] font-semibold text-[#0f2950] min-w-0"
                >
                  <span className="grid h-4.5 w-4.5 shrink-0 place-items-center rounded-full bg-sky-100 text-[#0284c7]">
                    <Check size={10.5} strokeWidth={3} />
                  </span>
                  <span className="truncate">{f.name}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Included Stay Highlights */}
        <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-3 text-[12.5px]">
          <div className="flex items-start gap-2.5">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-sky-50 border border-sky-100 text-[#0284c7]">
              <Clock size={14} />
            </span>
            <div>
              <p className="font-bold text-[#0f2950] text-[12.5px] m-0">
                Check-in & Check-out
              </p>
              <p className="text-slate-500 text-[11.5px] mt-0.5 m-0">
                Sosire 14:00 · Plecare 11:00
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-sky-50 border border-sky-100 text-[#0284c7]">
              <Wifi size={14} />
            </span>
            <div>
              <p className="font-bold text-[#0f2950] text-[12.5px] m-0">
                Wi-Fi 5G & QR rapid
              </p>
              <p className="text-slate-500 text-[11.5px] mt-0.5 m-0">
                Inclus în toată proprietatea
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-sky-50 border border-sky-100 text-[#0284c7]">
              <ShieldCheck size={14} />
            </span>
            <div>
              <p className="font-bold text-[#0f2950] text-[12.5px] m-0">
                Self Check-in digital
              </p>
              <p className="text-slate-500 text-[11.5px] mt-0.5 m-0">
                Cod PIN livrat direct pe email
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── INTERACTIVE SMART LOCK PIN PREVIEW ── */}
      <SmartLockPreviewCard />

      {/* ── VERIFIED GUEST REVIEWS (single clean card, no double-nesting) ── */}
      <div id="recenzii" className="scroll-mt-24">
        <RoomReviewsSection roomId={String(roomId)} />
      </div>
    </div>
  );
}
