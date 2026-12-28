import { useState } from "react";
import {
  ArrowDown,
  Bath,
  BedDouble,
  Car,
  Check,
  Clock,
  Coffee,
  KeyRound,
  Maximize2,
  ShieldCheck,
  Snowflake,
  Star,
  Sun,
  Tv,
  Users,
  Waves,
  Wifi,
  Wind,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { RoomDetail as RoomDetailType } from "../../../types/rooms";
import RoomReviewsSection from "../../../components/RoomReviewsSection";

interface RoomInfoProps {
  room: RoomDetailType;
  roomId: string;
}

function getFacilityIcon(name: string): LucideIcon {
  const n = name.toLowerCase();
  if (n.includes("wi-fi") || n.includes("wifi") || n.includes("internet")) return Wifi;
  if (n.includes("aer") || n.includes("clima") || n.includes("ac")) return Snowflake;
  if (n.includes("baie") || n.includes("duș") || n.includes("dus") || n.includes("jacuzzi") || n.includes("cadă")) return Bath;
  if (n.includes("tv") || n.includes("televizor") || n.includes("smart")) return Tv;
  if (n.includes("balcon") || n.includes("terasă") || n.includes("terasa") || n.includes("soare")) return Sun;
  if (n.includes("mare") || n.includes("plajă") || n.includes("plaja") || n.includes("piscin")) return Waves;
  if (n.includes("cafea") || n.includes("espresso") || n.includes("minibar") || n.includes("mic dejun")) return Coffee;
  if (n.includes("parcare") || n.includes("auto")) return Car;
  if (n.includes("pat") || n.includes("lenjerie")) return BedDouble;
  if (n.includes("uscător") || n.includes("uscator")) return Wind;
  return Check;
}

export default function RoomInfo({ room, roomId }: RoomInfoProps) {
  const [moreFacilitiesOpen, setMoreFacilitiesOpen] = useState(false);
  const guestsText = `${room.max_guests_adults} ${
    room.max_guests_adults === 1 ? "adult" : "adulți"
  }${
    room.max_guests_children
      ? ` + ${room.max_guests_children} ${
          room.max_guests_children === 1 ? "copil" : "copii"
        }`
      : ""
  }`;

  // Deduplicate identical facility names and drop generic "Internet" if Wi-Fi is already present
  const normalizedList = (room.facilities ?? []).filter((f, idx, arr) => {
    const norm = (f.name || "").trim().toLowerCase();
    return norm && arr.findIndex((x) => (x.name || "").trim().toLowerCase() === norm) === idx;
  });
  const hasWifi = normalizedList.some((f) => {
    const n = (f.name || "").toLowerCase();
    return n.includes("wi-fi") || n.includes("wifi");
  });
  const uniqueFacilities = normalizedList.filter((f) => {
    const n = (f.name || "").trim().toLowerCase();
    return !(hasWifi && n === "internet");
  });

  const specs = [
    {
      Icon: Users,
      kicker: "Capacitate",
      value: guestsText,
      sub: "Confort optim",
    },
    {
      Icon: Maximize2,
      kicker: "Suprafață",
      value: room.size_sqm ? `${room.size_sqm} m²` : "Spațioasă",
      sub: "Lumină naturală",
    },
    {
      Icon: KeyRound,
      kicker: "Acces cameră",
      value: "Smart PIN",
      sub: "Fără chei fizice",
    },
  ];

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* ── EDITORIAL OVERVIEW CARD ── */}
      <article className="relative rounded-[26px] border border-slate-200/85 bg-white shadow-[0_22px_54px_-28px_rgba(8,28,59,0.2)]">
        {/* Top coastal hairline accent */}
        <div
          aria-hidden="true"
          className="h-1 w-full rounded-t-[26px] bg-gradient-to-r from-[#081c3b] via-[#0284c7] to-[#38bdf8]"
        />

        <div className="p-5 sm:p-8 lg:p-9">
          {/* Header Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2.5">
              <span className="h-px w-7 bg-[#0284c7]" />
              <span className="text-[12.5px] font-bold tracking-[0.02em] text-[#0284c7]">
                Despre cameră
              </span>
            </div>

            <a
              href="#recenzii"
              className="group inline-flex items-center gap-1.5 rounded-full border border-[#cce3f9] bg-[#eef6ff] px-3.5 py-1.5 text-[11.5px] font-bold text-[#0f2950] hover:border-[#0284c7] hover:bg-[#081c3b] hover:text-white transition-all no-underline whitespace-nowrap shrink-0"
            >
              <Star
                size={12.5}
                className="fill-[#0284c7] text-[#0284c7] group-hover:fill-[#38bdf8] group-hover:text-[#38bdf8] transition-colors"
              />
              <span>Recenzii oaspeți</span>
              <ArrowDown size={12} className="opacity-70 group-hover:translate-y-0.5 transition-transform" />
            </a>
          </div>

          {/* Editorial Lead Description */}
          <p className="mt-4 text-[15px] sm:text-[16.5px] font-medium leading-[1.75] text-[#1e3a5f] break-words m-0">
            {room.description ||
              "Cameră luminoasă și liniștită la Hotel Radu Eforie Nord, gândită pentru odihnă autentică la malul mării, cu acces digital prin cod PIN și facilități moderne."}
          </p>

          {/* Architectural 3-Column Spec Strip */}
          <div className="mt-6 rounded-2xl border border-[#dceaf8] bg-gradient-to-br from-[#f8fbff] via-white to-[#eef6ff]/70 p-1.5">
            <div className="grid grid-cols-3 divide-x divide-[#dceaf8]">
              {specs.map(({ Icon, kicker, value, sub }) => (
                <div
                  key={kicker}
                  className="flex flex-col sm:flex-row items-center sm:items-center text-center sm:text-left gap-2.5 sm:gap-3.5 px-2.5 sm:px-4 py-3 sm:py-3.5"
                >
                  <span className="grid h-10 w-10 sm:h-11 sm:w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#081c3b] to-[#133466] text-[#38bdf8] shadow-[0_8px_18px_-8px_rgba(8,28,59,0.55)]">
                    <Icon size={17} strokeWidth={2} />
                  </span>
                  <div className="min-w-0 w-full">
                    <span className="block text-[11px] font-semibold text-slate-400">
                      {kicker}
                    </span>
                    <span className="block truncate text-[13px] sm:text-[15px] font-extrabold text-[#081c3b] mt-0.5 leading-tight">
                      {value}
                    </span>
                    <span className="hidden sm:block text-[11px] font-medium text-slate-500 mt-0.5">
                      {sub}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Facilities — 3 visible + hoverable "+ încă X" popover */}
          {uniqueFacilities.length > 0 && (
            <div className="mt-7 pt-6 border-t border-slate-100">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2 className="text-[14px] font-bold text-[#0f2950] m-0">
                  Facilități și dotări incluse
                </h2>
                <span className="text-[11px] font-semibold text-slate-400">
                  {uniqueFacilities.length} {uniqueFacilities.length === 1 ? "dotare" : "dotări"}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {uniqueFacilities.slice(0, 3).map((f) => {
                  const FacIcon = getFacilityIcon(f.name || "");
                  return (
                    <div
                      key={String(f.id)}
                      className="group inline-flex items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-[#f9fcff] hover:border-[#bae6fd] hover:bg-[#eef6ff]/70 px-3.5 py-2.5 transition-colors"
                    >
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-xl bg-white border border-[#dceaf8] text-[#0284c7] shadow-2xs group-hover:bg-[#0284c7] group-hover:text-white group-hover:border-[#0284c7] transition-colors">
                        <FacIcon size={14} strokeWidth={2.2} />
                      </span>
                      <span className="text-[13px] font-bold text-[#0f2950] whitespace-nowrap">
                        {f.name}
                      </span>
                    </div>
                  );
                })}

                {uniqueFacilities.length > 3 && (
                  <div
                    className="relative"
                    onMouseEnter={() => setMoreFacilitiesOpen(true)}
                    onMouseLeave={() => setMoreFacilitiesOpen(false)}
                  >
                    <button
                      type="button"
                      onClick={() => setMoreFacilitiesOpen((v) => !v)}
                      aria-expanded={moreFacilitiesOpen}
                      className="inline-flex h-[46px] items-center gap-2 rounded-2xl border border-[#bfd7f0] bg-[#eef6ff] px-4 text-[13px] font-extrabold text-[#0369a1] hover:border-[#081c3b] hover:bg-[#081c3b] hover:text-white transition-all cursor-pointer"
                    >
                      <span>+ încă {uniqueFacilities.length - 3}</span>
                    </button>

                    {moreFacilitiesOpen && (
                      <div className="absolute left-0 sm:left-auto sm:right-0 bottom-[calc(100%+10px)] z-50 w-[min(90vw,460px)] rounded-2xl border border-[#cde0f3] bg-white p-4 shadow-[0_24px_60px_-16px_rgba(8,28,59,0.28)]">
                        <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[#edf3fa]">
                          <span className="text-[12px] font-extrabold text-[#081c3b]">
                            Toate dotările incluse ({uniqueFacilities.length})
                          </span>
                          <span className="text-[11px] font-semibold text-[#0284c7]">
                            +{uniqueFacilities.length - 3} extra
                          </span>
                        </div>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1 list-none p-0 m-0">
                          {uniqueFacilities.slice(3).map((f) => {
                            const FacIcon = getFacilityIcon(f.name || "");
                            return (
                              <li
                                key={String(f.id)}
                                className="flex items-center gap-2 rounded-xl border border-[#e6eff8] bg-[#f8fbff] px-2.5 py-2 min-w-0"
                              >
                                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-white border border-[#dceaf8] text-[#0284c7]">
                                  <FacIcon size={12.5} strokeWidth={2.2} />
                                </span>
                                <span className="truncate text-[12px] font-semibold text-[#0f2950]">
                                  {f.name}
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Integrated Coastal Navy Stay-Essentials Band */}
        <div className="relative rounded-b-[26px] bg-gradient-to-r from-[#081c3b] via-[#0f2950] to-[#133466] px-5 sm:px-8 lg:px-9 py-5 text-white">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-0 sm:divide-x sm:divide-white/12">
            <div className="flex items-center gap-3 sm:pr-5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 border border-white/15 text-[#38bdf8]">
                <Clock size={16} />
              </span>
              <div className="min-w-0">
                <p className="text-[12.5px] font-extrabold text-white leading-tight m-0">
                  Check-in și check-out
                </p>
                <p className="text-[11.5px] text-sky-200/80 mt-0.5 m-0">
                  Sosire 14:00 · Plecare 11:00
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 sm:px-5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 border border-white/15 text-[#38bdf8]">
                <Wifi size={16} />
              </span>
              <div className="min-w-0">
                <p className="text-[12.5px] font-extrabold text-white leading-tight m-0">
                  Wi-Fi 5G și QR rapid
                </p>
                <p className="text-[11.5px] text-sky-200/80 mt-0.5 m-0">
                  Inclus în toată proprietatea
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 sm:pl-5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 border border-white/15 text-[#38bdf8]">
                <ShieldCheck size={16} />
              </span>
              <div className="min-w-0">
                <p className="text-[12.5px] font-extrabold text-white leading-tight m-0">
                  Self Check-in digital
                </p>
                <p className="text-[11.5px] text-sky-200/80 mt-0.5 m-0">
                  Cod PIN activ în ziua sosirii
                </p>
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* ── VERIFIED GUEST REVIEWS ── */}
      <div id="recenzii" className="scroll-mt-24">
        <RoomReviewsSection roomId={String(roomId)} />
      </div>
    </div>
  );
}
