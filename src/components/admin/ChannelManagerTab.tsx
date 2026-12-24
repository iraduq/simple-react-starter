import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, Clock, Copy, ShieldCheck } from "lucide-react";
import { apiFetch } from "../../lib/api";
import { useToast } from "../Toast";
import { useAdminLiveSync } from "../../context/AdminLiveSyncContext";
import { SectionHeader, Card, Badge } from "./ui";
import { OtaChannelLogo } from "./channel-manager/OtaBrandLogos";
import OtaWebhookSimulator, {
  type SimulatedBookingInfo,
} from "./channel-manager/OtaWebhookSimulator";

interface ChannelData {
  id: number;
  channel_name: string;
  display_name: string;
  status: string;
  commission_rate: number;
  rate_markup_percent: number;
  ical_export_url?: string | null;
  ical_import_url?: string | null;
  last_sync_at?: string | null;
  total_bookings_imported: number;
  total_revenue_imported: number;
}

interface ParityRow {
  room_id: string;
  room_title: string;
  capacity: number;
  direct_price: number;
  booking_price: number;
  booking_markup: number;
  airbnb_price: number;
  airbnb_markup: number;
  expedia_price: number;
  expedia_markup: number;
  direct_savings: number;
}

interface SyncLog {
  id: number;
  channel_name: string;
  event_type: string;
  details: string;
  status: string;
  created_at?: string | null;
}

// Mesajele din jurnal vin de la server cu „Booking.com” sau „&”; le normalizăm curat pentru interfață.
const shortOtaName = (text: string) =>
  text.replace(/(booking)\.com/gi, "$1").replace(/\s*&\s*/g, " și ");

function formatChannelLabel(channelName: string): string {
  const norm = channelName.toLowerCase();
  if (norm.includes("booking")) return "Booking";
  if (norm.includes("airbnb")) return "Airbnb";
  if (norm.includes("expedia")) return "Expedia";
  return shortOtaName(channelName);
}

function formatEventKind(eventType?: string, details?: string): string {
  const ev = (eventType || "").toLowerCase();
  const det = (details || "").toLowerCase();
  if (ev.includes("booking") || det.includes("rezervare")) return "Rezervare importată";
  if (ev.includes("sync") || ev.includes("push") || det.includes("tarife")) return "Sincronizare tarife";
  return "Activitate canal";
}

export default function ChannelManagerTab({
  onNavigateToTapeChart,
}: {
  onNavigateToTapeChart?: () => void;
}) {
  const { toast } = useToast();
  const [channels, setChannels] = useState<ChannelData[]>([]);
  const [parity, setParity] = useState<ParityRow[]>([]);
  const [logs, setLogs] = useState<SyncLog[]>([]);
  const [, setLoading] = useState(false);

  const [selectedChannel, setSelectedChannel] = useState<string>("booking.com");
  const [selectedRoomId, setSelectedRoomId] = useState<string>("");
  const [guestName, setGuestName] = useState<string>("Hans Müller (Germania)");
  const [checkIn, setCheckIn] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [checkOut, setCheckOut] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().slice(0, 10);
  });
  const [guestsAdults, setGuestsAdults] = useState<number>(2);
  const [simulating, setSimulating] = useState(false);
  const [lastSimulated, setLastSimulated] = useState<SimulatedBookingInfo | null>(null);
  const [logChannelFilter, setLogChannelFilter] = useState<string>("all");
  const [showAllLogs, setShowAllLogs] = useState(false);

  const filteredLogs = useMemo(() => {
    if (logChannelFilter === "all") return logs;
    return logs.filter((l) => l.channel_name.toLowerCase().includes(logChannelFilter));
  }, [logs, logChannelFilter]);

  const visibleLogs = showAllLogs ? filteredLogs : filteredLogs.slice(0, 6);

  const loadData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [chData, parData, logData] = await Promise.all([
        apiFetch<ChannelData[]>("/admin/channel-manager/channels"),
        apiFetch<ParityRow[]>("/admin/channel-manager/parity"),
        apiFetch<SyncLog[]>("/admin/channel-manager/logs"),
      ]);
      setChannels(Array.isArray(chData) ? chData : []);
      setParity(Array.isArray(parData) ? parData : []);
      setLogs(Array.isArray(logData) ? logData : []);
    } catch (err: any) {
      if (!silent) toast(err?.message || "Eroare la încărcarea datelor Channel Manager.", "error");
    } finally {
      if (!silent) setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useAdminLiveSync({
    topic: "all",
    onSync: () => void loadData(true),
  });

  const simNights = (() => {
    if (!checkIn || !checkOut) return 0;
    const diff = Math.round(
      (new Date(checkOut + "T00:00:00").getTime() - new Date(checkIn + "T00:00:00").getTime()) /
        86400000,
    );
    return diff > 0 ? diff : 0;
  })();

  const handleSimulate = async () => {
    if (!checkIn || !checkOut || simNights <= 0) {
      toast("Selectează o perioadă validă (Check-out trebuie să fie după Check-in).", "error");
      return;
    }
    setSimulating(true);
    try {
      const result = await apiFetch<SimulatedBookingInfo>(
        "/admin/channel-manager/simulate-booking",
        {
          method: "POST",
          body: JSON.stringify({
            channel: selectedChannel,
            room_id: selectedRoomId || null,
            guest_name: guestName,
            check_in: checkIn,
            check_out: checkOut,
            guests_adults: guestsAdults,
          }),
        },
      );
      setLastSimulated(result);
      toast(
        `Rezervare OTA importată: #${result.booking_code} (${result.room_title} - Camera ${result.unit_number})!`,
        "success",
      );
      await loadData();
    } catch (err: any) {
      toast(err?.message || "Nu s-a putut simula rezervarea (verifică disponibilitatea).", "error");
    } finally {
      setSimulating(false);
    }
  };

  const copyIcal = (url?: string | null) => {
    if (!url || !navigator.clipboard) return;
    navigator.clipboard.writeText(url);
    toast("Link-ul feed-ului iCal a fost copiat în clipboard!", "success");
  };

  const getChannelName = (channelName: string) => {
    if (channelName === "booking.com") return { name: "Booking", tag: "OTA #1 Global" };
    if (channelName === "airbnb") return { name: "Airbnb", tag: "Vacanțe și apartamente" };
    return { name: "Expedia Partner", tag: "Segment Internațional" };
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Sincronizare channel manager (Booking și Airbnb)"
        description="Sincronizare bidirecțională de tarife și disponibilitate. Simulează primirea unei rezervări externe în timp real pentru a vedea blocarea automată a camerei în PMS."
      />

      {/* ── CANALE OTA ACTIVE CARDS CU LOGO-URI OFICIALE ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {channels.map((c) => {
          const info = getChannelName(c.channel_name);
          const barCls =
            c.channel_name === "booking.com"
              ? "from-[#003580] to-blue-500"
              : c.channel_name === "airbnb"
                ? "from-[#FF385C] to-rose-500"
                : "from-[#0d2c5c] to-sky-500";
          return (
            <Card key={c.id} className="relative overflow-hidden border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div className={`h-1 w-full bg-gradient-to-r ${barCls}`} />
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-3">
                      <OtaChannelLogo channel={c.channel_name} size={38} />
                      <div>
                        <div className="!font-['Plus_Jakarta_Sans',sans-serif] text-[15px] font-extrabold text-slate-900 leading-tight">
                          {info.name}
                        </div>
                        <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                          {info.tag}
                        </span>
                      </div>
                    </div>
                    <Badge tone="green">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block mr-1" />
                      Conectat
                    </Badge>
                  </div>

                  <div className="space-y-2.5 mt-3 text-[13px]">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Comision OTA:</span>
                      <span className="font-bold text-slate-900">{c.commission_rate}%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Adaos tarifar (Markup):</span>
                      <span className="font-bold text-indigo-600">+{c.rate_markup_percent}%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Rezervări preluate:</span>
                      <span className="font-bold text-slate-900 tabular-nums">{c.total_bookings_imported}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Venit brut importat:</span>
                      <span className="!font-['Plus_Jakarta_Sans',sans-serif] font-extrabold text-emerald-700 tabular-nums">
                        {c.total_revenue_imported.toLocaleString("ro-RO")} RON
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                    Sincronizare iCal
                  </span>
                  <button
                    type="button"
                    onClick={() => copyIcal(c.ical_export_url)}
                    className="inline-flex items-center gap-1.5 text-[11px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                  >
                    <Copy size={12} />
                    <span>Copiază link iCal</span>
                  </button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* ── SIMULATOR WEBHOOK OTA MODERNIZAT ── */}
      <OtaWebhookSimulator
        selectedChannel={selectedChannel}
        setSelectedChannel={setSelectedChannel}
        selectedRoomId={selectedRoomId}
        setSelectedRoomId={setSelectedRoomId}
        guestName={guestName}
        setGuestName={setGuestName}
        checkIn={checkIn}
        setCheckIn={setCheckIn}
        checkOut={checkOut}
        setCheckOut={setCheckOut}
        guestsAdults={guestsAdults}
        setGuestsAdults={setGuestsAdults}
        simNights={simNights}
        simulating={simulating}
        onSimulate={handleSimulate}
        parity={parity}
        lastSimulated={lastSimulated}
        onNavigateToTapeChart={onNavigateToTapeChart}
      />

      {/* ── TABEL PARITATE TARIFARĂ (RATE PARITY MATRIX) ── */}
      <Card className="p-4 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-extrabold text-slate-900">
            Matrice de paritate tarifară (Direct vs. OTA)
          </h3>
          <Badge tone="green">
            <ShieldCheck size={13} className="text-[#1f6b45] inline-block mr-1" />
            <span>Garanția celui mai bun tarif</span>
          </Badge>
        </div>

        {/* Pe telefon tabelul are prea multe coloane, așa că fiecare cameră devine un card. */}
        <ul className="md:hidden space-y-3">
          {parity.map((row) => (
            <li key={row.room_id} className="rounded-xl border border-slate-200/80 p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-bold text-[13px] text-slate-900 break-words">{row.room_title}</p>
                  <span className="text-[11px] text-slate-500">Capacitate: {row.capacity} pers.</span>
                </div>
                <div className="shrink-0 text-right">
                  <span className="block text-[9.5px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">Tarif direct</span>
                  <Badge tone="green">{row.direct_price} RON</Badge>
                </div>
              </div>
              <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
                {[
                  { channel: "booking.com", label: "Booking (+15%)", price: row.booking_price, color: "text-[#003580]" },
                  { channel: "airbnb", label: "Airbnb (+18%)", price: row.airbnb_price, color: "text-[#FF385C]" },
                  { channel: "expedia", label: "Expedia (+18%)", price: row.expedia_price, color: "text-[#0A1931]" },
                ].map((ota) => (
                  <div key={ota.channel} className="rounded-lg bg-slate-50/70 border border-slate-200/70 px-1 py-2 flex flex-col items-center gap-1">
                    <OtaChannelLogo channel={ota.channel} size={18} />
                    <dt className="text-[9.5px] font-bold text-slate-500">{ota.label}</dt>
                    <dd className={`text-[12px] font-bold ${ota.color}`}>{ota.price} RON</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-500">Economie rezervare directă</span>
                <span className="text-[12px] font-extrabold text-emerald-700 tabular-nums">-{row.direct_savings} RON / noapte</span>
              </div>
            </li>
          ))}
        </ul>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-3.5">Cameră / suită</th>
                <th className="py-3 px-3.5 text-slate-900">Tarif direct (Hotel Radu)</th>
                <th className="py-3 px-3.5 text-[#003580]">
                  <span className="inline-flex items-center gap-1.5">
                    <OtaChannelLogo channel="booking.com" size={18} /> Booking (+15%)
                  </span>
                </th>
                <th className="py-3 px-3.5 text-[#FF385C]">
                  <span className="inline-flex items-center gap-1.5">
                    <OtaChannelLogo channel="airbnb" size={18} /> Airbnb (+18%)
                  </span>
                </th>
                <th className="py-3 px-3.5 text-[#0A1931]">
                  <span className="inline-flex items-center gap-1.5">
                    <OtaChannelLogo channel="expedia" size={18} /> Expedia (+18%)
                  </span>
                </th>
                <th className="py-3 px-3.5 text-right text-emerald-700">Economie rezervare directă</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13px]">
              {parity.map((row) => (
                <tr key={row.room_id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-3.5">
                    <p className="font-bold text-slate-900">{row.room_title}</p>
                    <span className="text-[11px] text-slate-500">Capacitate: {row.capacity} pers.</span>
                  </td>
                  <td className="py-3.5 px-3.5">
                    <Badge tone="green">{row.direct_price} RON</Badge>
                  </td>
                  <td className="py-3.5 px-3.5 font-bold text-[#003580]">{row.booking_price} RON</td>
                  <td className="py-3.5 px-3.5 font-bold text-[#FF385C]">{row.airbnb_price} RON</td>
                  <td className="py-3.5 px-3.5 font-bold text-[#0A1931]">{row.expedia_price} RON</td>
                  <td className="py-3.5 px-3.5 text-right">
                    <Badge tone="green">-{row.direct_savings} RON / noapte</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* ── JURNAL ACTIVITATE SINCRONIZARE LIVE ── */}
      <Card className="p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200/85 bg-slate-50 text-slate-700">
              <Activity size={16} />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] m-0 text-[16px] font-bold text-[#133466] leading-tight">
                  Jurnal de sincronizare și activitate
                </h3>
                <span className="rounded-full border border-slate-200/90 bg-slate-50 px-2 py-0.5 text-[11px] font-bold text-slate-600 tabular-nums">
                  {filteredLogs.length}
                </span>
              </div>
              <p className="m-0 mt-0.5 text-[12px] text-slate-400">
                Sincronizări automate de tarife, disponibilitate și rezervări importate
              </p>
            </div>
          </div>

          {/* Minimal monochrome channel filter */}
          <div className="inline-flex items-center gap-0.5 rounded-xl border border-slate-200/80 bg-slate-50 p-1 shrink-0 self-start sm:self-center">
            {(
              [
                { id: "all", label: "Toate" },
                { id: "booking", label: "Booking" },
                { id: "airbnb", label: "Airbnb" },
                { id: "expedia", label: "Expedia" },
              ] as const
            ).map((opt) => {
              const active = logChannelFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setLogChannelFilter(opt.id);
                    setShowAllLogs(false);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-[11.5px] font-semibold border-none transition cursor-pointer ${
                    active
                      ? "bg-white text-slate-900 shadow-2xs ring-1 ring-slate-200/90"
                      : "bg-transparent text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {visibleLogs.length === 0 ? (
          <div className="py-10 text-center text-[13px] text-slate-400">
            Nicio înregistrare de sincronizare pentru canalul selectat.
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-slate-200/80 bg-white overflow-hidden divide-y divide-slate-100">
            {visibleLogs.map((log) => {
              const dt = log.created_at ? new Date(log.created_at) : null;
              const timeStr =
                dt && !Number.isNaN(dt.getTime())
                  ? dt.toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
                  : "Acum";
              const dateStr =
                dt && !Number.isNaN(dt.getTime())
                  ? dt.toLocaleDateString("ro-RO", { day: "2-digit", month: "short" })
                  : "";
              const eventLabel = formatEventKind(log.event_type, log.details);
              const cleanedDetails = shortOtaName(log.details || "");

              return (
                <div
                  key={log.id}
                  className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                      <OtaChannelLogo channel={log.channel_name} size={20} />
                    </span>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[12.5px] font-bold text-[#133466]">
                          {formatChannelLabel(log.channel_name)}
                        </span>
                        <span className="rounded-md border border-slate-200/80 bg-slate-50 px-1.5 py-0.5 text-[10.5px] font-medium text-slate-500">
                          {eventLabel}
                        </span>
                      </div>
                      <p className="m-0 mt-0.5 text-[13px] text-slate-600 leading-snug break-words">
                        {cleanedDetails}
                      </p>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-1 shrink-0 pl-12 sm:pl-3">
                    <span className="inline-flex items-center gap-1 font-mono text-[12px] font-semibold text-slate-600 tabular-nums">
                      <Clock size={11} className="text-slate-400" />
                      {timeStr}
                    </span>
                    {dateStr && (
                      <span className="text-[11px] text-slate-400 tabular-nums">{dateStr}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {filteredLogs.length > 6 && (
          <div className="mt-3 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAllLogs((v) => !v)}
              className="rounded-xl border border-slate-200/90 bg-white px-4 py-1.5 text-[12px] font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition cursor-pointer"
            >
              {showAllLogs
                ? "Restrânge lista"
                : `Arată toate înregistrările (${filteredLogs.length})`}
            </button>
          </div>
        )}
      </Card>
    </div>
  );
}
