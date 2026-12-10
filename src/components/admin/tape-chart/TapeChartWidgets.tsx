import React from "react";
import { BedDouble, CalendarRange, DoorOpen, FileDown, KeyRound, Sparkles, UserCheck } from "lucide-react";
import { Badge, Card, GhostButton, Modal, PrimaryButton, SearchInput, statusTone } from "../ui";
import { OtaChannelLogo } from "../channel-manager/OtaBrandLogos";
import { dateFmt, money, type RoomBooking } from "../../../lib/admin";

export interface EnrichedUnitRow {
  unitId: string;
  unitNumber: string;
  unitStatus: string;
  roomId: string;
  roomTitle: string;
  bookings: RoomBooking[];
}

export function getGuestDisplay(b: RoomBooking): string {
  const full = [b.user?.first_name, b.user?.last_name].filter(Boolean).join(" ");
  return b.guest_name || full || b.user?.email || b.guest_email || "Oaspete Hotel Radu";
}

export function detectTapeChannel(b: RoomBooking): "booking.com" | "airbnb" | "expedia" | "direct" {
  const ch = String((b as any).channel || "").toLowerCase();
  const ref = String((b as any).external_reference || "").toUpperCase();
  if (ch.includes("booking") || ref.startsWith("BKG-")) return "booking.com";
  if (ch.includes("airbnb") || ref.startsWith("AIR-")) return "airbnb";
  if (ch.includes("expedia") || ref.startsWith("EXP-")) return "expedia";
  return "direct";
}

export function TapeChartKpiHeader(props: {
  unitCount: number;
  monthLabel: string;
  activeBookingsCount: number;
  avgOccupancy: number;
  monthRevenue: number;
  distinctRooms: Array<[string, string]>;
  roomFilter: string;
  setRoomFilter: (id: string) => void;
  search: string;
  setSearch: (q: string) => void;
}) {
  const { unitCount, monthLabel, activeBookingsCount, avgOccupancy, monthRevenue, distinctRooms, roomFilter, setRoomFilter, search, setSearch } = props;

  return (
    <div className="space-y-4 mb-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        <Card className="relative overflow-hidden border-slate-200/80 shadow-xs">
          <div className="h-1 w-full bg-gradient-to-r from-[#0d2c5c] to-blue-600" />
          <div className="p-3 sm:p-4 flex items-center justify-between gap-1.5 sm:gap-3">
            <div className="min-w-0">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 block">Unități fizice</span>
              <p className="mt-1 !font-['Plus_Jakarta_Sans',sans-serif] text-[17px] sm:text-[22px] font-extrabold text-[#0d2c5c] tabular-nums">{unitCount} <span className="text-xs font-semibold text-slate-400">camere</span></p>
            </div>
            <div className="w-7 h-7 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl [&>svg]:w-3.5 [&>svg]:h-3.5 sm:[&>svg]:w-[18px] sm:[&>svg]:h-[18px] bg-slate-100 border border-slate-200/80 text-[#0d2c5c] flex items-center justify-center shrink-0"><DoorOpen size={18} /></div>
          </div>
        </Card>

        <Card className="relative overflow-hidden border-slate-200/80 shadow-xs">
          <div className="h-1 w-full bg-gradient-to-r from-indigo-500 to-blue-500" />
          <div className="p-3 sm:p-4 flex items-center justify-between gap-1.5 sm:gap-3">
            <div className="min-w-0">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 block">Sejururi în {monthLabel}</span>
              <p className="mt-1 !font-['Plus_Jakarta_Sans',sans-serif] text-[17px] sm:text-[22px] font-extrabold text-indigo-700 tabular-nums">{activeBookingsCount} <span className="text-xs font-semibold text-slate-400">rezervări</span></p>
            </div>
            <div className="w-7 h-7 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl [&>svg]:w-3.5 [&>svg]:h-3.5 sm:[&>svg]:w-[18px] sm:[&>svg]:h-[18px] bg-indigo-50 border border-indigo-200/80 text-indigo-600 flex items-center justify-center shrink-0"><CalendarRange size={18} /></div>
          </div>
        </Card>

        <Card className="relative overflow-hidden border-slate-200/80 shadow-xs">
          <div className="h-1 w-full bg-gradient-to-r from-sky-500 to-cyan-500" />
          <div className="p-3 sm:p-4 flex items-center justify-between gap-1.5 sm:gap-3">
            <div className="min-w-0">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 block">Grad mediu ocupare</span>
              <p className="mt-1 !font-['Plus_Jakarta_Sans',sans-serif] text-[17px] sm:text-[22px] font-extrabold text-sky-700 tabular-nums">{avgOccupancy}% <span className="text-xs font-semibold text-slate-400">ocupat</span></p>
            </div>
            <div className="w-7 h-7 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl [&>svg]:w-3.5 [&>svg]:h-3.5 sm:[&>svg]:w-[18px] sm:[&>svg]:h-[18px] bg-sky-50 border border-sky-200/80 text-sky-600 flex items-center justify-center shrink-0"><Sparkles size={18} /></div>
          </div>
        </Card>

        <Card className="relative overflow-hidden border-slate-200/80 shadow-xs">
          <div className="h-1 w-full bg-gradient-to-r from-emerald-500 to-teal-500" />
          <div className="p-3 sm:p-4 flex items-center justify-between gap-1.5 sm:gap-3">
            <div className="min-w-0">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 block">Venituri ({monthLabel})</span>
              <p className="mt-1 !font-['Plus_Jakarta_Sans',sans-serif] text-[17px] sm:text-[22px] font-extrabold text-emerald-700 tabular-nums">{money(monthRevenue)}</p>
            </div>
            <div className="w-7 h-7 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl [&>svg]:w-3.5 [&>svg]:h-3.5 sm:[&>svg]:w-[18px] sm:[&>svg]:h-[18px] bg-emerald-50 border border-emerald-200/80 text-emerald-600 flex items-center justify-center shrink-0"><BedDouble size={18} /></div>
          </div>
        </Card>
      </div>

      <Card className="p-3 sm:p-4 border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3 sm:gap-4">
        {/* Pe telefon filtrele stau pe un singur rând care se trage stânga-dreapta. */}
        <div className="flex w-full sm:w-auto items-center gap-2 overflow-x-auto sm:flex-wrap sm:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>button]:shrink-0 [&>button]:whitespace-nowrap">
          <button
            type="button"
            onClick={() => setRoomFilter("all")}
            className={`px-3.5 py-1.5 rounded-xl text-[12px] font-bold border transition cursor-pointer ${
              roomFilter === "all" ? "bg-[#0d2c5c] text-white border-[#0d2c5c] shadow-xs" : "bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-900"
            }`}
          >
            Toate tipurile de camere
          </button>
          {distinctRooms.map(([rId, rTitle]) => (
            <button
              key={rId}
              type="button"
              onClick={() => setRoomFilter(rId)}
              className={`px-3.5 py-1.5 rounded-xl text-[12px] font-bold border transition cursor-pointer ${
                roomFilter === rId ? "bg-[#0d2c5c] text-white border-[#0d2c5c] shadow-xs" : "bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-900"
              }`}
            >
              {rTitle}
            </button>
          ))}
        </div>

        <div className="flex w-full sm:w-auto flex-wrap items-center gap-4">
          <div className="hidden xl:flex items-center gap-3 text-[11px] font-bold">
            <span className="inline-flex items-center gap-1.5 text-emerald-700"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Direct (Hotel Radu)</span>
            <span className="inline-flex items-center gap-1.5 text-[#003580]"><OtaChannelLogo channel="booking.com" size={16} /> Booking</span>
            <span className="inline-flex items-center gap-1.5 text-[#FF385C]"><OtaChannelLogo channel="airbnb" size={16} /> Airbnb</span>
            <span className="inline-flex items-center gap-1.5 text-slate-700"><OtaChannelLogo channel="expedia" size={16} /> Expedia</span>
          </div>
          <div className="w-full sm:w-64">
            <SearchInput value={search} onChange={setSearch} placeholder="Caută oaspete, #BK sau cameră..." />
          </div>
        </div>
      </Card>
    </div>
  );
}

export function TapeBookingDetailsModal(props: {
  selectedBooking: { booking: RoomBooking; roomTitle: string; unitNumber: string } | null;
  onClose: () => void;
  downloadingPdf: boolean;
  onDownloadPdf: () => void;
}) {
  const { selectedBooking, onClose, downloadingPdf, onDownloadPdf } = props;
  if (!selectedBooking) return null;
  const ch = detectTapeChannel(selectedBooking.booking);

  return (
    <Modal
      open={Boolean(selectedBooking)}
      onClose={onClose}
      title={`Rezervare ${selectedBooking.booking.booking_code || `#${selectedBooking.booking.id}`}`}
      subtitle={`${selectedBooking.unitNumber} • ${selectedBooking.roomTitle}`}
      footer={
        <>
          <GhostButton onClick={onClose}>Închide</GhostButton>
          <PrimaryButton disabled={downloadingPdf} onClick={onDownloadPdf}>
            <FileDown className="w-4 h-4" />
            {downloadingPdf ? "Se generează PDF..." : "Descarcă factură PDF"}
          </PrimaryButton>
        </>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-sky-50/55 p-4 rounded-2xl border border-sky-200/75">
        <div className="rounded-xl bg-white border border-slate-200/80 px-3.5 py-3">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Oaspete titular</div>
          <div className="font-bold text-[13.5px] text-[#0f2950] flex items-center gap-1.5 mt-1">
            <UserCheck className="w-4 h-4 text-[#0284c7] shrink-0" />
            <span className="truncate">{getGuestDisplay(selectedBooking.booking)}</span>
          </div>
        </div>
        <div className="rounded-xl bg-white border border-slate-200/80 px-3.5 py-3">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Status sejur</div>
          <div className="mt-1.5">
            <Badge tone={statusTone(selectedBooking.booking.status)}>{selectedBooking.booking.status}</Badge>
          </div>
        </div>
        <div className="rounded-xl bg-white border border-slate-200/80 px-3.5 py-3">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Perioadă Check-in → Check-out</div>
          <div className="font-bold text-[13px] text-[#0f2950] mt-1">
            {dateFmt(selectedBooking.booking.check_in)} → {dateFmt(selectedBooking.booking.check_out)}
          </div>
        </div>
        <div className="rounded-xl bg-white border border-slate-200/80 px-3.5 py-3">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total sejur</div>
          <div className="mt-1">
            <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200/80 px-3 py-0.5 text-[13px] font-extrabold text-emerald-700 tabular-nums">
              {money(selectedBooking.booking.total_price)}
            </span>
          </div>
        </div>
        <div className="rounded-xl bg-white border border-slate-200/80 px-3.5 py-3">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Cod acces Smart Lock</div>
          <div className="font-mono font-bold text-xs text-[#0f2950] bg-sky-50/70 px-2.5 py-1 rounded-lg border border-sky-200/80 flex items-center gap-1.5 mt-1.5 w-fit">
            <KeyRound className="w-3.5 h-3.5 text-[#0284c7]" />
            {selectedBooking.booking.access_pin || "La check-in online"}
          </div>
        </div>
        <div className="rounded-xl bg-white border border-slate-200/80 px-3.5 py-3">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Canal distribuție</div>
          <div className="flex items-center gap-2 mt-1.5">
            {ch !== "direct" && <OtaChannelLogo channel={ch} size={20} />}
            <span className={`text-xs font-bold ${ch === "booking.com" ? "text-[#003580]" : ch === "airbnb" ? "text-[#FF385C]" : "text-[#0f2950]"}`}>
              {ch === "direct" ? "Direct (Hotel Radu)" : ch === "booking.com" ? "Booking" : ch}
            </span>
          </div>
        </div>
      </div>
    </Modal>
  );
}
