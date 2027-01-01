import { useState } from "react";
import {
  ArrowRight,
  BedDouble,
  Calendar,
  ChevronDown,
  ChevronUp,
  Images,
  Maximize2,
  Minus,
  Plus,
  Users,
} from "lucide-react";
import { money } from "../../../lib/admin";
import { VAT_LABEL } from "../../../lib/vat";
import {
  formatDateInput,
  formatRoDayShort,
  nextWeekendRange,
  resolvePlanPricing,
  type WalkInCatalogRoom,
  type WalkInRatePlan,
} from "./walkInTypes";

function dedupeFacilities(facilities: WalkInCatalogRoom["facilities"]) {
  const unique = facilities.filter((f, idx, arr) => {
    const n = (f.name || "").trim().toLowerCase();
    return n && arr.findIndex((x) => (x.name || "").trim().toLowerCase() === n) === idx;
  });
  const hasWifi = unique.some((f) => {
    const n = (f.name || "").toLowerCase();
    return n.includes("wi-fi") || n.includes("wifi");
  });
  return unique.filter((f) => !(hasWifi && (f.name || "").trim().toLowerCase() === "internet"));
}

export default function WalkInRoomPickerStep({
  checkIn,
  checkOut,
  nights,
  adults,
  childrenCount,
  ratePlan,
  ratePlans,
  rooms,
  loading,
  error,
  onChangeDates,
  onChangeAdults,
  onChangeChildren,
  onChangeRatePlan,
  onOpenShowcase,
  onPickRoom,
}: {
  checkIn: string;
  checkOut: string;
  nights: number;
  adults: number;
  childrenCount: number;
  ratePlan: string;
  ratePlans: WalkInRatePlan[];
  rooms: WalkInCatalogRoom[];
  loading: boolean;
  error: string | null;
  onChangeDates: (ci: string, co: string) => void;
  onChangeAdults: (n: number) => void;
  onChangeChildren: (n: number) => void;
  onChangeRatePlan: (code: string) => void;
  onOpenShowcase: (room: WalkInCatalogRoom) => void;
  onPickRoom: (room: WalkInCatalogRoom, unitId?: string) => void;
}) {
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [expandedBreakdownId, setExpandedBreakdownId] = useState<string | null>(null);

  const availableRoomsCount = rooms.filter((r) => r.available).length;
  const totalFreeUnits = rooms.reduce((acc, r) => acc + (r.available ? r.free_count : 0), 0);
  const visibleRooms = onlyAvailable ? rooms.filter((r) => r.available) : rooms;

  const wk = nextWeekendRange();
  const quickPresets = [
    { label: "Azi → mâine", ci: formatDateInput(0), co: formatDateInput(1) },
    { label: "2 nopți", ci: formatDateInput(0), co: formatDateInput(2) },
    { label: "3 nopți", ci: formatDateInput(0), co: formatDateInput(3) },
    { label: "Weekend", ci: wk.checkIn, co: wk.checkOut },
    { label: "5 nopți", ci: formatDateInput(0), co: formatDateInput(5) },
  ];

  return (
    <div className="flex flex-col min-h-0 flex-1 overflow-hidden">
      {/* SLEEK UNIFIED SEARCH & FILTER BAR */}
      <div className="bg-[#f7fafe] border-b border-slate-200/75 px-5 sm:px-7 py-4 space-y-3 shrink-0">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Unified Period Pill */}
          <div className="flex items-center gap-2 rounded-2xl bg-white border border-slate-200/90 px-3.5 py-2 shadow-[0_2px_10px_-6px_rgba(8,28,59,0.12)]">
            <Calendar size={15} className="text-[#0284c7] shrink-0 hidden sm:block" />
            <label className="flex flex-col">
              <span className="text-[10.5px] font-semibold text-slate-400 leading-none">
                Check-in
              </span>
              <input
                type="date"
                value={checkIn}
                onChange={(e) => {
                  const nextCi = e.target.value;
                  let nextCo = checkOut;
                  if (nextCi && (!nextCo || nextCi >= nextCo)) {
                    const d = new Date(`${nextCi}T12:00:00Z`);
                    d.setDate(d.getDate() + 1);
                    nextCo = d.toISOString().slice(0, 10);
                  }
                  onChangeDates(nextCi, nextCo);
                }}
                className="bg-transparent mt-0.5 text-[13px] font-bold text-[#081c3b] outline-none cursor-pointer"
              />
            </label>
            <span className="text-slate-300 font-semibold">→</span>
            <label className="flex flex-col">
              <span className="text-[10.5px] font-semibold text-slate-400 leading-none">
                Check-out
              </span>
              <input
                type="date"
                value={checkOut}
                min={checkIn || undefined}
                onChange={(e) => onChangeDates(checkIn, e.target.value)}
                className="bg-transparent mt-0.5 text-[13px] font-bold text-[#081c3b] outline-none cursor-pointer"
              />
            </label>
            <span className="ml-1 rounded-xl bg-[#eef6ff] px-2.5 py-1 text-[11.5px] font-bold text-[#0284c7] tabular-nums">
              {nights} {nights === 1 ? "noapte" : "nopți"}
            </span>
          </div>

          {/* Guests Steppers Pill */}
          <div className="flex items-center gap-3 rounded-2xl bg-white border border-slate-200/90 px-3.5 py-2.5 shadow-[0_2px_10px_-6px_rgba(8,28,59,0.12)]">
            <div className="flex items-center gap-1.5">
              <span className="text-[12px] font-semibold text-slate-500">Adulți</span>
              <button
                type="button"
                disabled={adults <= 1}
                onClick={() => onChangeAdults(Math.max(1, adults - 1))}
                className="flex h-6 w-6 items-center justify-center rounded-lg border border-slate-200 bg-[#f8fbff] text-[#081c3b] hover:border-[#0284c7] disabled:opacity-35 cursor-pointer"
              >
                <Minus size={11} />
              </button>
              <span className="w-4 text-center text-[13px] font-bold text-[#081c3b] tabular-nums">
                {adults}
              </span>
              <button
                type="button"
                disabled={adults >= 10}
                onClick={() => onChangeAdults(Math.min(10, adults + 1))}
                className="flex h-6 w-6 items-center justify-center rounded-lg border border-slate-200 bg-[#f8fbff] text-[#081c3b] hover:border-[#0284c7] disabled:opacity-35 cursor-pointer"
              >
                <Plus size={11} />
              </button>
            </div>
            <div className="h-4 w-px bg-slate-200" />
            <div className="flex items-center gap-1.5">
              <span className="text-[12px] font-semibold text-slate-500">Copii</span>
              <button
                type="button"
                disabled={childrenCount <= 0}
                onClick={() => onChangeChildren(Math.max(0, childrenCount - 1))}
                className="flex h-6 w-6 items-center justify-center rounded-lg border border-slate-200 bg-[#f8fbff] text-[#081c3b] hover:border-[#0284c7] disabled:opacity-35 cursor-pointer"
              >
                <Minus size={11} />
              </button>
              <span className="w-4 text-center text-[13px] font-bold text-[#081c3b] tabular-nums">
                {childrenCount}
              </span>
              <button
                type="button"
                disabled={childrenCount >= 8}
                onClick={() => onChangeChildren(Math.min(8, childrenCount + 1))}
                className="flex h-6 w-6 items-center justify-center rounded-lg border border-slate-200 bg-[#f8fbff] text-[#081c3b] hover:border-[#0284c7] disabled:opacity-35 cursor-pointer"
              >
                <Plus size={11} />
              </button>
            </div>
          </div>

          {/* Instant 0ms Rate Plan Switcher */}
          {ratePlans.length > 1 && (
            <div className="inline-flex items-center gap-1 rounded-2xl bg-white border border-slate-200/90 p-1 shadow-[0_2px_10px_-6px_rgba(8,28,59,0.12)]">
              {ratePlans.map((rp) => {
                const active = ratePlan === rp.code;
                return (
                  <button
                    key={rp.code}
                    type="button"
                    onClick={() => onChangeRatePlan(rp.code)}
                    className={`rounded-xl px-3 py-1.5 text-[12px] font-bold transition cursor-pointer ${
                      active
                        ? "bg-[#081c3b] text-white shadow-xs"
                        : "text-slate-600 hover:bg-[#eef6ff] hover:text-[#081c3b]"
                    }`}
                  >
                    {rp.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Period Chips + Availability Summary */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[12px] font-medium text-slate-400 mr-0.5">
              Perioade rapide:
            </span>
            {quickPresets.map((p) => {
              const active = checkIn === p.ci && checkOut === p.co;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => onChangeDates(p.ci, p.co)}
                  className={`rounded-full px-3 py-1 text-[11.5px] font-semibold transition cursor-pointer ${
                    active
                      ? "bg-[#0284c7] text-white shadow-2xs"
                      : "bg-white border border-slate-200/80 text-slate-600 hover:border-[#0284c7] hover:text-[#081c3b]"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[12.5px] font-semibold text-[#0f2950]">
              {loading
                ? "Se actualizează tarifele dinamice..."
                : `${availableRoomsCount} din ${rooms.length} categorii disponibile · ${totalFreeUnits} ${totalFreeUnits === 1 ? "cameră liberă" : "camere libere"}`}
            </span>
            <button
              type="button"
              onClick={() => setOnlyAvailable((v) => !v)}
              className={`rounded-full px-3 py-1 text-[11.5px] font-semibold border transition cursor-pointer ${
                onlyAvailable
                  ? "border-[#0284c7] bg-[#eef6ff] text-[#0284c7]"
                  : "border-slate-200 bg-white text-slate-500 hover:text-[#081c3b]"
              }`}
            >
              {onlyAvailable ? "Doar libere ✓" : "Arată doar libere"}
            </button>
          </div>
        </div>
      </div>

      {/* EDITORIAL ROOM CARDS GRID */}
      <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 bg-white">
        {error && (
          <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] font-semibold text-rose-700">
            {error}
          </div>
        )}

        {loading && rooms.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="rounded-3xl border border-slate-200/80 overflow-hidden animate-pulse"
              >
                <div className="aspect-[16/10] bg-slate-100" />
                <div className="p-5 space-y-3">
                  <div className="h-5 w-1/2 rounded-lg bg-slate-100" />
                  <div className="h-4 w-2/3 rounded-lg bg-slate-100" />
                  <div className="h-11 w-full rounded-xl bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : visibleRooms.length === 0 ? (
          <div className="rounded-3xl border border-slate-200/80 bg-[#f8fbff] py-14 px-6 text-center">
            <BedDouble size={36} className="mx-auto text-slate-300" />
            <p className="mt-3 text-[15px] font-bold text-[#081c3b]">
              Nicio cameră disponibilă pentru perioada aleasă
            </p>
            <p className="mt-1 text-[13px] text-slate-500">
              Încearcă altă perioadă, ajustează numărul de oaspeți sau dezactivează filtrul „Doar libere”.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {visibleRooms.map((room) => {
              const cover = room.images[0];
              const isBreakdownOpen = expandedBreakdownId === room.id;
              const freeUnits = room.units.filter((u) => u.is_free);
              const cleanFacilities = dedupeFacilities(room.facilities);
              const activePricing = resolvePlanPricing(room.pricing, ratePlan);

              return (
                <article
                  key={room.id}
                  className={`group rounded-[24px] border overflow-hidden flex flex-col transition-all duration-200 ${
                    room.available
                      ? "border-slate-200/85 bg-white hover:border-[#bae6fd] hover:shadow-[0_20px_48px_-22px_rgba(8,28,59,0.2)]"
                      : "border-slate-200/70 bg-slate-50/60 opacity-75"
                  }`}
                >
                  {/* Clean Photo Stage */}
                  <div className="relative aspect-[16/10] bg-[#081c3b] overflow-hidden">
                    {cover ? (
                      <img
                        src={cover.image_url}
                        alt={cover.alt_text || room.title}
                        loading="lazy"
                        className={`h-full w-full object-cover transition-transform duration-500 ${
                          room.available ? "group-hover:scale-[1.03]" : "grayscale-[35%]"
                        }`}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#081c3b] to-[#133466] text-sky-200/50">
                        <BedDouble size={40} strokeWidth={1.5} />
                      </div>
                    )}

                    <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#081c3b]/45 to-transparent" />

                    {/* Top Left: Availability Glass Pill */}
                    <div className="absolute left-3.5 top-3.5">
                      {room.available ? (
                        room.free_count === 1 ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-600/90 backdrop-blur-md px-3 py-1 text-[11.5px] font-bold text-white shadow-sm">
                            <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                            Ultima cameră liberă
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600/90 backdrop-blur-md px-3 py-1 text-[11.5px] font-bold text-white shadow-sm">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-200" />
                            {room.free_count} camere libere
                          </span>
                        )
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/80 backdrop-blur-md px-3 py-1 text-[11.5px] font-semibold text-slate-100">
                          {room.capacity_note || "Ocupată în perioada aleasă"}
                        </span>
                      )}
                    </div>

                    {/* Top Right: Client Showcase Pill */}
                    <button
                      type="button"
                      onClick={() => onOpenShowcase(room)}
                      className="absolute right-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full bg-white/95 hover:bg-white px-3 py-1.5 text-[11.5px] font-bold text-[#081c3b] shadow-md transition cursor-pointer"
                    >
                      <Images size={13} className="text-[#0284c7]" />
                      <span>Prezintă clientului</span>
                      {room.images.length > 0 && (
                        <span className="rounded-full bg-[#eef6ff] px-1.5 text-[10.5px] font-bold text-[#0284c7]">
                          {room.images.length}
                        </span>
                      )}
                    </button>
                  </div>

                  {/* Card Body — Clean & Airy */}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-[17.5px] font-extrabold tracking-[-0.01em] text-[#081c3b] leading-snug">
                            {room.title}
                          </h3>
                          {loading && (
                            <span className="shrink-0 text-[11px] font-semibold text-[#0284c7]">
                              Se calculează...
                            </span>
                          )}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-3 text-[12px] font-medium text-slate-500">
                          {room.size_sqm && (
                            <span className="inline-flex items-center gap-1">
                              <Maximize2 size={12} className="text-[#0284c7]" />
                              {room.size_sqm} m²
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1">
                            <Users size={12} className="text-[#0284c7]" />
                            Maxim {room.max_guests_adults}{" "}
                            {room.max_guests_adults === 1 ? "adult" : "adulți"}
                            {room.max_guests_children > 0
                              ? ` și ${room.max_guests_children} ${room.max_guests_children === 1 ? "copil" : "copii"}`
                              : ""}
                          </span>
                        </div>
                      </div>

                      {/* Clean Facility Pills */}
                      {cleanFacilities.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {cleanFacilities.slice(0, 4).map((f) => (
                            <span
                              key={f.id}
                              className="rounded-lg bg-[#f3f8fe] px-2.5 py-1 text-[11.5px] font-medium text-[#133466]"
                            >
                              {f.name}
                            </span>
                          ))}
                          {cleanFacilities.length > 4 && (
                            <button
                              type="button"
                              onClick={() => onOpenShowcase(room)}
                              className="rounded-lg bg-[#eef6ff] px-2 py-1 text-[11.5px] font-semibold text-[#0284c7] hover:bg-sky-100 cursor-pointer"
                            >
                              +{cleanFacilities.length - 4}
                            </button>
                          )}
                        </div>
                      )}

                      {/* Direct Free Room Units */}
                      {room.available && freeUnits.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11.5px] font-medium text-slate-400">
                            Camere libere:
                          </span>
                          {freeUnits.slice(0, 6).map((u) => (
                            <button
                              key={u.id}
                              type="button"
                              onClick={() => onPickRoom(room, u.id)}
                              title={`Selectează direct camera ${u.unit_number}`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200/80 bg-emerald-50/60 hover:bg-[#081c3b] hover:border-[#081c3b] hover:text-white px-2.5 py-0.5 text-[11.5px] font-bold text-emerald-800 transition cursor-pointer"
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                              Cam. {u.unit_number}
                            </button>
                          ))}
                          {freeUnits.length > 6 && (
                            <span className="text-[11.5px] font-semibold text-slate-400">
                              +{freeUnits.length - 6}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Clean Hairline Price & Action Footer */}
                    <div className="pt-3.5 border-t border-slate-100 space-y-3">
                      <div className="flex items-end justify-between gap-3">
                        <div>
                          <div className="flex items-baseline gap-2 tabular-nums">
                            <span className="text-[23px] font-black tracking-tight text-[#081c3b] leading-none">
                              {money(activePricing.total)}
                            </span>
                            <span className="text-[12px] font-semibold text-slate-500">
                              {money(activePricing.perNight)} / noapte
                            </span>
                          </div>
                          <div className="mt-1 flex items-center gap-2 text-[11.5px] text-slate-400">
                            <span>
                              Total pentru {nights} {nights === 1 ? "noapte" : "nopți"} cu TVA
                            </span>
                            {activePricing.breakdown.length > 0 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedBreakdownId(isBreakdownOpen ? null : room.id)
                                }
                                className="inline-flex items-center gap-0.5 font-semibold text-[#0284c7] hover:underline cursor-pointer"
                              >
                                <span>Pe nopți</span>
                                {isBreakdownOpen ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onOpenShowcase(room)}
                            className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-[12px] font-bold text-[#0f2950] hover:border-[#0284c7] hover:bg-[#f5faff] transition cursor-pointer"
                          >
                            Galerie
                          </button>
                          <button
                            type="button"
                            disabled={!room.available}
                            onClick={() => onPickRoom(room)}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#081c3b] to-[#0284c7] px-4 py-2.5 text-[12.5px] font-bold text-white shadow-sm hover:opacity-95 transition disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <span>{room.available ? "Alege camera" : "Indisponibilă"}</span>
                            {room.available && <ArrowRight size={14} />}
                          </button>
                        </div>
                      </div>

                      {/* Expandable Nightly Breakdown + Other Rate Plans */}
                      {isBreakdownOpen && (
                        <div className="rounded-xl bg-[#f7fafe] border border-slate-200/70 p-3 space-y-2">
                          <div className="flex flex-wrap gap-1.5">
                            {activePricing.breakdown.map((nb) => (
                              <span
                                key={nb.date}
                                className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200/80 px-2 py-0.5 text-[11px] font-semibold text-[#0f2950] tabular-nums"
                              >
                                <span className="text-slate-400">{formatRoDayShort(nb.date)}</span>
                                <strong>{money(nb.price_per_night)}</strong>
                              </span>
                            ))}
                          </div>
                          <p className="text-[11px] text-slate-500 m-0 tabular-nums">
                            Subtotal {money(activePricing.subtotal)} + {VAT_LABEL} ({money(activePricing.taxes)}) ={" "}
                            <strong className="text-[#081c3b]">{money(activePricing.total)}</strong>
                          </p>
                          {ratePlans.length > 1 && (
                            <div className="pt-1.5 border-t border-slate-200/60 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-500 tabular-nums">
                              {ratePlans.map((rp) => {
                                const p = resolvePlanPricing(room.pricing, rp.code);
                                return (
                                  <button
                                    key={rp.code}
                                    type="button"
                                    onClick={() => onChangeRatePlan(rp.code)}
                                    className={`cursor-pointer hover:text-[#0284c7] ${
                                      rp.code === ratePlan ? "font-bold text-[#0284c7]" : ""
                                    }`}
                                  >
                                    {rp.name}: {money(p.perNight)}/n ({money(p.total)})
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
