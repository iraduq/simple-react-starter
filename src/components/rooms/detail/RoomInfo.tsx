import {
  Check,
  Clock,
  KeyRound,
  Maximize2,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Wifi,
} from "lucide-react";
import type { RoomDetail as RoomDetailType } from "../../../types/rooms";
import RoomReviewsSection from "../../../components/RoomReviewsSection";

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

  return (
    <div className="space-y-8">
      {/* ── OVERVIEW CARD ── */}
      <div className="rounded-[26px] border border-slate-200/85 bg-white p-6 sm:p-8 shadow-[0_14px_40px_-24px_rgba(15,41,80,0.14)]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="inline-flex items-center gap-2.5">
            <span className="h-px w-7 bg-[#0284c7]" />
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0369a1]">
              Despre cameră
            </span>
          </div>

          <a
            href="#recenzii"
            className="inline-flex items-center gap-1.5 rounded-full border border-sky-200/80 bg-sky-50/80 px-3.5 py-1 text-[12px] font-bold text-[#0f2950] hover:border-[#0284c7] hover:bg-sky-100/70 transition-colors no-underline"
          >
            <Star size={13} className="fill-[#0284c7] text-[#0284c7]" />
            <span>Recenzii verificate ↓</span>
          </a>
        </div>

        <p className="text-[15px] leading-[1.78] text-slate-600 break-words m-0">
          {room.description ||
            "Cameră luminoasă și liniștită la Hotel Radu Eforie Nord, gândită pentru odihnă autentică la malul mării, cu acces digital prin cod PIN și facilități moderne."}
        </p>

        {/* Key specs tiles */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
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
              kicker: "Acces cameră",
              value: "Smart Lock PIN",
            },
          ].map(({ Icon, kicker, value }) => (
            <div
              key={kicker}
              className="flex items-center gap-3.5 rounded-2xl border border-sky-100 bg-sky-50/55 px-4 py-3.5"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white border border-sky-200/80 text-[#0284c7] shadow-2xs">
                <Icon size={16} />
              </span>
              <div className="min-w-0">
                <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                  {kicker}
                </span>
                <span className="block truncate text-[13.5px] font-bold text-[#0f2950]">
                  {value}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Facilities */}
        {room.facilities && room.facilities.length > 0 && (
          <div className="mt-7 pt-6 border-t border-slate-100">
            <h2 className="text-[14px] font-extrabold uppercase tracking-[0.12em] text-[#0f2950] mb-3.5 m-0">
              Facilități incluse în cameră
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 list-none p-0 m-0">
              {room.facilities.map((f) => (
                <li
                  key={String(f.id)}
                  className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50/75 px-3.5 py-2.5 text-[13px] font-semibold text-[#0f2950]"
                >
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sky-100 text-[#0284c7]">
                    <Check size={11.5} strokeWidth={3} />
                  </span>
                  <span>{f.name}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Included Stay Highlights */}
        <div className="mt-7 pt-6 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-3 text-[12.5px]">
          <div className="flex items-start gap-2.5">
            <Clock size={15} className="mt-0.5 shrink-0 text-[#0284c7]" />
            <div>
              <p className="font-bold text-[#0f2950] m-0">Check-in & Check-out</p>
              <p className="text-slate-500 text-[11.5px] mt-0.5 m-0">
                Sosire de la 14:00 · Plecare până la 11:00
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Wifi size={15} className="mt-0.5 shrink-0 text-[#0284c7]" />
            <div>
              <p className="font-bold text-[#0f2950] m-0">Wi-Fi 5G & QR rapid</p>
              <p className="text-slate-500 text-[11.5px] mt-0.5 m-0">
                Conexiune rapidă inclusă în toată proprietatea
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <ShieldCheck size={15} className="mt-0.5 shrink-0 text-[#0284c7]" />
            <div>
              <p className="font-bold text-[#0f2950] m-0">Self Check-in digital</p>
              <p className="text-slate-500 text-[11.5px] mt-0.5 m-0">
                Primești codul PIN al camerei direct pe email
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── VERIFIED GUEST REVIEWS ── */}
      <div
        id="recenzii"
        className="scroll-mt-28 rounded-[26px] border border-slate-200/85 bg-white p-6 sm:p-8 shadow-[0_14px_40px_-24px_rgba(15,41,80,0.14)]"
      >
        <div className="inline-flex items-center gap-2 mb-1">
          <Sparkles size={13} className="text-[#0284c7]" />
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0369a1]">
            Feedback verificat
          </span>
        </div>
        <RoomReviewsSection roomId={String(roomId)} />
      </div>
    </div>
  );
}
