import { useState } from "react";
import {
  ArrowRight,
  BedDouble,
  ChevronDown,
  ChevronUp,
  Images,
  Maximize2,
  Minus,
  Plus,
  Sparkles,
  Users,
} from "lucide-react";
import { money } from "../../../lib/admin";
import {
  formatDateInput,
  formatRoDayShort,
  nextWeekendRange,
  type WalkInCatalogRoom,
  type WalkInRatePlan,
} from "./walkInTypes";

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
    { label: "Azi → Mâine", ci: formatDateInput(0), co: formatDateInput(1) },
    { label: "2 nopți", ci: formatDateInput(0), co: formatDateInput(2) },
    { label: "3 nopți", ci: formatDateInput(0), co: formatDateInput(3) },
    { label: "Weekend", ci: wk.checkIn, co: wk.checkOut },
    { label: "5 nopți", ci: formatDateInput(0), co: formatDateInput(5) },
  ];

  return (
    <div className="flex flex-col min-h-0 flex-1 overflow-hidden">
      {/* TOP SEARCH & FILTER BAR */}
      <div className="bg-[#f5f8fc] border-b border-slate-200/80 px-5 sm:px-7 py-4 space-y-3 shrink-0">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Date pickers */}
          <div className="flex items-center gap-1.5 rounded-xl bg-white border border-slate-200/90 px-2.5 py-1.5 shadow-2xs">
            <label className="flex flex-col">
              <span className="text-[9.5px] font-extrabold uppercase tracking-wider text-slate-400 px-1">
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
                className="bg-transparent px-1 text-[12.5px] font-extrabold text-[#081c3b] outline-none cursor-pointer"
              />
            </label>
            <span className="text-slate-300 font-bold">→</span>
            <label className="flex flex-col">
              <span className="text-[9.5px] font-extrabold uppercase tracking-wider text-slate-400 px-1">
                Check-out
              </span>
              <input
                type="date"
                value={checkOut}
                min={checkIn || undefined}
                onChange={(e) => onChangeDates(checkIn, e.target.value)}
                className="bg-transparent px-1 text-[12.5px] font-extrabold text-[#081c3b] outline-none cursor-pointer"
              />
            </label>
            <span className="ml-1 rounded-lg bg-[#eef6ff] border border-[#cce3f9] px-2 py-1 text-[11px] font-extrabold text-[#0284c7] tabular-nums">
              {nights} {nights === 1 ? "noapte" : "nopți"}
            </span>
          </div>

          {/* Guests steppers */}
          <div className="flex items-center gap-2 rounded-xl bg-white border border-slate-200/90 px-3 py-2 shadow-2xs">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-bold text-slate-500">Adulți</span>
              <button
                type="button"
                disabled={adults <= 1}
                onClick={() => onChangeAdults(Math.max(1, adults - 1))}
                className="flex h-6 w-6 items-center justify-center rounded-lg border border-slate-200 bg-[#f8fbff] text-[#081c3b] hover:border-[#0284c7] disabled:opacity-35 cursor-pointer"
              >
                <Minus size={11} />
              </button>
              <span className="w-4 text-center text-[12.5px] font-extrabold text-[#081c3b] tabular-nums">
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
              <span className="text-[11px] font-bold text-slate-500">Copii</span>
              <button
                type="button"
                disabled={childrenCount <= 0}
                onClick={() => onChangeChildren(Math.max(0, childrenCount - 1))}
                className="flex h-6 w-6 items-center justify-center rounded-lg border border-slate-200 bg-[#f8fbff] text-[#081c3b] hover:border-[#0284c7] disabled:opacity-35 cursor-pointer"
              >
                <Minus size={11} />
              </button>
              <span className="w-4 text-center text-[12.5px] font-extrabold text-[#081c3b] tabular-nums">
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

          {/* Rate Plan pills */}
          {ratePlans.length > 1 && (
            <div className="inline-flex items-center gap-1 rounded-xl bg-white border border-slate-200/90 p-1 shadow-2xs">
              {ratePlans.map((rp) => {
                const active = ratePlan === rp.code;
                return (
                  <button
                    key={rp.code}
                    type="button"
                    onClick={() => onChangeRatePlan(rp.code)}
                    className={`rounded-lg px-2.5 py-1.5 text-[11.5px] font-bold transition cursor-pointer ${
                      active
                        ? "bg-[#081c3b] text-white"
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

        {/* Quick Period Chips + Availability Counter */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 mr-1">
              Rapid:
            </span>
            {quickPresets.map((p) => {
              const active = checkIn === p.ci && checkOut === p.co;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => onChangeDates(p.ci, p.co)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                    active
                      ? "bg-[#0284c7] text-white"
                      : "bg-white border border-slate-200/80 text-slate-600 hover:border-[#0284c7] hover:text-[#081c3b]"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[12px] font-bold text-[#0f2950]">
              {loading
                ? "Se calculează tarifele reale..."
                : `${availableRoomsCount} din ${rooms.length} categorii disponibile · ${totalFreeUnits} ${totalFreeUnits === 1 ? "cameră liberă" : "camere libere"}`}
            </span>
            <button
              type="button"
              onClick={() => setOnlyAvailable((v) => !v)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-bold border transition cursor-pointer ${
                onlyAvailable
                  ? "border-[#0284c7] bg-[#eef6ff] text-[#0284c7]"
                  : "border-slate-200 bg-white text-slate-500 hover:text-[#081c3b]"
              }`}
            >
              {onlyAvailable ? "Doar disponibile ✓" : "Arată doar libere"}
            </button>
          </div>
        </div>
      </div>

      {/* VISUAL ROOM CARDS GRID */}
      <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 bg-white">
        {error && (
          <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] font-semibold text-rose-700">
            {error}
          </div>
        )}

        {loading && rooms.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="rounded-2xl border border-slate-200/80 overflow-hidden animate-pulse"
              >
                <div className="aspect-[16/9] bg-slate-100" />
                <div className="p-4 space-y-3">
                  <div className="h-5 w-2/3 rounded bg-slate-100" />
                  <div className="h-4 w-1/2 rounded bg-slate-100" />
                  <div className="h-10 w-full rounded-xl bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : visibleRooms.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-[#f8fbff] py-14 px-6 text-center">
            <BedDouble size={36} className="mx-auto text-slate-300" />
            <p className="mt-3 text-[15px] font-extrabold text-[#081c3b]">
              Nicio cameră disponibilă pentru criteriile selectate
            </p>
            <p className="mt-1 text-[13px] text-slate-500">
              Încearcă altă perioadă, ajustează numărul de oaspeți sau dezactivează filtrul „Doar disponibile”.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {visibleRooms.map((room) => {
              const cover = room.images[0];
              const isBreakdownOpen = expandedBreakdownId === room.id;
              const freeUnits = room.units.filter((u) => u.is_free);
              const totalPrice = room.pricing.total_price;
              const avgNight = room.pricing.avg_per_night;

              return (
                <div
                  key={room.id}
                  className={`group rounded-2xl border overflow-hidden flex flex-col transition-all ${
                    room.available
                      ? "border-slate-200/90 bg-white hover:border-[#0284c7]/60 hover:shadow-[0_16px_40px_-16px_rgba(8,28,59,0.18)]"
                      : "border-slate-200/70 bg-slate-50/60 opacity-80"
                  }`}
                >
                  {/* Photo Header */}
                  <div className="relative aspect-[16/9] bg-[#081c3b] overflow-hidden">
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

                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081c3b]/80 via-transparent to-[#081c3b]/35" />

                    {/* Top Left: Availability Badge */}
                    <div className="absolute left-3.5 top-3.5">
                      {room.available ? (
                        room.free_count === 1 ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-600/95 backdrop-blur-md px-3 py-1 text-[11px] font-extrabold text-white shadow-sm">
                            <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                            Ultima cameră liberă!
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600/92 backdrop-blur-md px-3 py-1 text-[11px] font-extrabold text-white shadow-sm">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-200" />
                            {room.free_count} camere libere
                          </span>
                        )
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/85 backdrop-blur-md px-3 py-1 text-[11px] font-bold text-slate-200">
                          {room.capacity_note || "Ocupată în perioada aleasă"}
                        </span>
                      )}
                    </div>

                    {/* Top Right: Client Presentation Button */}
                    <button
                      type="button"
                      onClick={() => onOpenShowcase(room)}
                      className="absolute right-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full bg-white/95 hover:bg-white px-3 py-1.5 text-[11px] font-extrabold text-[#081c3b] shadow-md transition cursor-pointer"
                    >
                      <Images size={12} className="text-[#0284c7]" />
                      <span>Prezintă clientului</span>
                      {room.images.length > 0 && (
                        <span className="rounded-full bg-[#eef6ff] px-1.5 py-0.2 text-[10px] font-extrabold text-[#0284c7]">
                          {room.images.length}
                        </span>
                      )}
                    </button>

                    {/* Bottom Left: Size & Capacity */}
                    <div className="absolute left-3.5 bottom-3 flex flex-wrap items-center gap-2 text-[11.5px] font-bold text-white/95">
                      {room.size_sqm && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#081c3b]/70 backdrop-blur-sm px-2 py-0.5">
                          <Maximize2 size={11} className="text-sky-300" /> {room.size_sqm} m²
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#081c3b]/70 backdrop-blur-sm px-2 py-0.5">
                        <Users size={11} className="text-sky-300" />
                        {room.max_guests_adults} adulți
                        {room.max_guests_children > 0 ? ` + ${room.max_guests_children} copii` : ""}
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3.5">
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-[16px] font-extrabold text-[#081c3b] leading-snug">
                          {room.title}
                        </h3>
                        {loading && (
                          <span className="shrink-0 text-[10.5px] font-bold text-[#0284c7]">
                            Actualizare...
                          </span>
                        )}
                      </div>

                      {/* Top Facilities */}
                      {room.facilities.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {room.facilities.slice(0, 4).map((f) => (
                            <span
                              key={f.id}
                              className="rounded-md bg-[#f1f6fc] px-2 py-0.5 text-[10.5px] font-semibold text-[#0f2950]"
                            >
                              {f.name}
                            </span>
                          ))}
                          {room.facilities.length > 4 && (
                            <button
                              type="button"
                              onClick={() => onOpenShowcase(room)}
                              className="rounded-md bg-slate-100 px-2 py-0.5 text-[10.5px] font-bold text-[#0284c7] hover:bg-[#eef6ff] cursor-pointer"
                            >
                              +{room.facilities.length - 4}
                            </button>
                          )}
                        </div>
                      )}

                      {/* Direct Free Room Units Chips */}
                      {room.available && freeUnits.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                          <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                            Libere:
                          </span>
                          {freeUnits.slice(0, 6).map((u) => (
                            <button
                              key={u.id}
                              type="button"
                              onClick={() => onPickRoom(room, u.id)}
                              title={`Selectează direct Camera ${u.unit_number}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-200/90 bg-emerald-50/70 hover:bg-[#081c3b] hover:border-[#081c3b] hover:text-white px-2 py-0.5 text-[11px] font-extrabold text-emerald-800 transition cursor-pointer"
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                              Cam. {u.unit_number}
                            </button>
                          ))}
                          {freeUnits.length > 6 && (
                            <span className="text-[11px] font-bold text-slate-400">
                              +{freeUnits.length - 6}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* REAL FULL-PERIOD PRICING BLOCK */}
                    <div className="rounded-xl bg-[#f5f8fc] border border-slate-200/80 p-3 space-y-2">
                      <div className="flex items-end justify-between gap-2">
                        <div>
                          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Total real ({nights} {nights === 1 ? "noapte" : "nopți"} · TVA inclus)
                          </span>
                          <div className="flex items-baseline gap-2 mt-0.5">
                            <span className="text-[21px] font-black text-[#081c3b] tabular-nums leading-none">
                              {money(totalPrice)}
                            </span>
                            <span className="text-[11.5px] font-semibold text-slate-500 tabular-nums">
                              ~{money(avgNight)}/noapte
                            </span>
                          </div>
                        </div>

                        {room.pricing.nightly_breakdown.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedBreakdownId(isBreakdownOpen ? null : room.id)
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200/90 px-2 py-1 text-[11px] font-bold text-[#0f2950] hover:border-[#0284c7] cursor-pointer"
                          >
                            <span>Pe nopți</span>
                            {isBreakdownOpen ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                          </button>
                        )}
                      </div>

                      {/* Expandable Nightly Breakdown */}
                      {isBreakdownOpen && (
                        <div className="pt-2 border-t border-slate-200/80 flex flex-wrap gap-1.5">
                          {room.pricing.nightly_breakdown.map((nb) => (
                            <span
                              key={nb.date}
                              className="inline-flex items-center gap-1 rounded-md bg-white border border-slate-200/80 px-2 py-0.5 text-[10.5px] font-semibold text-[#0f2950] tabular-nums"
                            >
                              <span className="text-slate-400">{formatRoDayShort(nb.date)}</span>
                              <strong>{money(nb.price_per_night)}</strong>
                            </span>
                          ))}
                          <span className="w-full text-[10px] text-slate-400">
                            Subtotal {money(room.pricing.subtotal)} + TVA {money(room.pricing.taxes)} ={" "}
                            <strong className="text-[#081c3b]">{money(totalPrice)}</strong>
                          </span>
                        </div>
                      )}

                      {/* Other Rate Plans Quick Strip */}
                      {ratePlans.length > 1 && (
                        <div className="pt-1.5 border-t border-slate-200/60 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-slate-500">
                          {ratePlans.map((rp) => {
                            const perNight = room.pricing.plan_per_night?.[rp.code];
                            const val = room.pricing.plan_totals[rp.code];
                            if (val == null) return null;
                            const isCur = rp.code === ratePlan;
                            return (
                              <span
                                key={rp.code}
                                className={isCur ? "font-extrabold text-[#0284c7]" : ""}
                              >
                                {rp.name}: {perNight != null ? `${money(perNight)}/n` : money(val)} ({money(val)})
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Action Row */}
                    <div className="flex items-center gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={() => onOpenShowcase(room)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[12px] font-bold text-[#0f2950] hover:border-[#0284c7] hover:bg-[#f5faff] transition cursor-pointer"
                      >
                        <Sparkles size={13} className="text-[#0284c7]" />
                        <span>Detalii &amp; Poze</span>
                      </button>
                      <button
                        type="button"
                        disabled={!room.available}
                        onClick={() => onPickRoom(room)}
                        className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#081c3b] to-[#0284c7] px-4 py-2.5 text-[12.5px] font-extrabold text-white shadow-sm hover:opacity-95 transition disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <span>
                          {room.available ? "Selectează & Rezervă" : "Indisponibilă"}
                        </span>
                        {room.available && <ArrowRight size={14} />}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
