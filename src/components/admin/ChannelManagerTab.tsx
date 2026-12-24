import React, { useCallback, useEffect, useState } from "react";
import { Copy, ShieldCheck } from "lucide-react";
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

// Mesajele din jurnal vin de la server cu „Booking.com”; în interfață afișăm doar „Booking”.
const shortOtaName = (text: string) => text.replace(/(booking)\.com/gi, "$1");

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
      <Card className="p-4 sm:p-6">
        <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-extrabold text-slate-900 mb-4">
          Jurnal de sincronizare și activitate channel manager ({logs.length})
        </h3>
        <div className="space-y-2 max-h-96 sm:max-h-72 overflow-y-auto">
          {logs.map((log) => (
            <div
              key={log.id}
              className="p-3 rounded-xl bg-slate-50/70 border border-slate-200/70 flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-3 gap-y-1.5 text-[13px]"
            >
              {/* Pe telefon: platforma și ora sus, mesajul dedesubt pe toată lățimea. */}
              <div className="contents sm:flex sm:items-center sm:gap-2.5">
                <div className="flex items-center gap-2.5">
                  <OtaChannelLogo channel={log.channel_name} size={22} />
                  <span className="font-extrabold text-slate-900 uppercase text-[10px] tracking-wider">
                    [{shortOtaName(log.channel_name)}]
                  </span>
                </div>
                <span className="order-last w-full sm:order-none sm:w-auto break-words text-slate-700">{shortOtaName(log.details)}</span>
              </div>
              <span className="text-[11px] text-slate-400 shrink-0 tabular-nums">
                {log.created_at ? new Date(log.created_at).toLocaleTimeString("ro-RO") : "Acum"}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
