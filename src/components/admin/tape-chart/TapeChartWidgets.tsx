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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">Unități fizice</span>
            <p className="mt-1 text-xl font-extrabold text-slate-900 tabular-nums">{unitCount} <span className="text-xs font-semibold text-slate-500">camere</span></p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-[#0d2c5c] flex items-center justify-center shrink-0"><DoorOpen size={18} /></div>
        </Card>

        <Card className="p-4 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">Sejururi în {monthLabel}</span>
            <p className="mt-1 text-xl font-extrabold text-[#003580] tabular-nums">{activeBookingsCount} <span className="text-xs font-semibold text-slate-500">rezervări</span></p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#e6f2ea] text-[#1f6b45] flex items-center justify-center shrink-0"><CalendarRange size={18} /></div>
        </Card>

        <Card className="p-4 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">Grad mediu ocupare</span>
            <div className="mt-1"><Badge tone="green">{avgOccupancy}% ocupat</Badge></div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#f4e5c8] text-[#8a6420] flex items-center justify-center shrink-0"><Sparkles size={18} /></div>
        </Card>

        <Card className="p-4 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">Venituri lună ({monthLabel})</span>
            <p className="mt-1 text-xl font-extrabold text-[#1f6b45] tabular-nums">{money(monthRevenue)}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-[#0d2c5c] flex items-center justify-center shrink-0"><BedDouble size={18} /></div>
        </Card>
      </div>

      <Card className="p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setRoomFilter("all")}
            className={`px-3.5 py-1.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider border transition cursor-pointer ${
              roomFilter === "all" ? "bg-[#e6f2ea] text-[#1f6b45] border-[#1f6b45]/25" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
            }`}
          >
            Toate tipurile de camere
          </button>
          {distinctRooms.map(([rId, rTitle]) => (
            <button
              key={rId}
              type="button"
              onClick={() => setRoomFilter(rId)}
              className={`px-3.5 py-1.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider border transition cursor-pointer ${
                roomFilter === rId ? "bg-[#e6f2ea] text-[#1f6b45] border-[#1f6b45]/25" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {rTitle}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="hidden xl:flex items-center gap-3 text-[11px] font-extrabold uppercase tracking-wider">
            <span className="inline-flex items-center gap-1.5 text-slate-800"><span className="w-2 h-2 rounded-full bg-[#1f6b45]" /> Direct (Hotel Radu)</span>
            <span className="inline-flex items-center gap-1.5 text-[#003580]"><OtaChannelLogo channel="booking.com" size={16} /> Booking.com</span>
            <span className="inline-flex items-center gap-1.5 text-[#FF385C]"><OtaChannelLogo channel="airbnb" size={16} /> Airbnb</span>
            <span className="inline-flex items-center gap-1.5 text-[#0A1931]"><OtaChannelLogo channel="expedia" size={16} /> Expedia</span>
          </div>
          <div className="w-64">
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
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-slate-50/70 p-4 rounded-2xl border border-slate-200/80">
        <div>
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Oaspete titular</div>
          <div className="font-bold text-sm text-slate-900 flex items-center gap-1.5 mt-1"><UserCheck className="w-4 h-4 text-[#0d2c5c]" />{getGuestDisplay(selectedBooking.booking)}</div>
        </div>
        <div>
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Status sejur</div>
          <div className="mt-1"><Badge tone={statusTone(selectedBooking.booking.status)}>{selectedBooking.booking.status}</Badge></div>
        </div>
        <div>
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Perioadă Check-in → Check-out</div>
          <div className="font-bold text-xs text-slate-800 mt-1">{dateFmt(selectedBooking.booking.check_in)} → {dateFmt(selectedBooking.booking.check_out)}</div>
        </div>
        <div>
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Total sejur</div>
          <div className="mt-1"><Badge tone="green">{money(selectedBooking.booking.total_price)}</Badge></div>
        </div>
        <div>
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Cod acces Smart Lock</div>
          <div className="font-mono font-bold text-xs text-slate-900 bg-white px-2.5 py-1 rounded-xl border border-slate-200 flex items-center gap-1.5 mt-1 w-fit"><KeyRound className="w-3.5 h-3.5 text-[#c69a3f]" />{selectedBooking.booking.access_pin || "La check-in online"}</div>
        </div>
        <div>
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Canal distribuție</div>
          <div className="flex items-center gap-2 mt-1">
            {ch !== "direct" && <OtaChannelLogo channel={ch} size={20} />}
            <span className={`text-xs font-bold ${ch === "booking.com" ? "text-[#003580]" : ch === "airbnb" ? "text-[#FF385C]" : "text-slate-900"}`}>{ch === "direct" ? "Direct (Hotel Radu)" : ch}</span>
          </div>
        </div>
      </div>
    </Modal>
  );
}
