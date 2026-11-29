import React, { useEffect, useState } from "react";
import {
  Globe,
  RefreshCw,
  Zap,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Copy,
  ExternalLink,
  DollarSign,
  TrendingUp,
  Building2,
  Calendar,
  Layers,
  Sparkles,
  ShieldCheck,
  Check,
} from "lucide-react";
import { apiFetch } from "../../lib/api";
import { useToast } from "../Toast";
import {
  SectionHeader,
  Card,
  Badge,
  Button,
  PrimaryButton,
  GhostButton,
  inputCls,
} from "./ui";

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

interface SimulatedBookingResult {
  booking_id: string;
  booking_code: string;
  channel: string;
  external_reference: string;
  room_title: string;
  unit_number: string;
  guest_name: string;
  check_in: string;
  check_out: string;
  nights: number;
  total_price: number;
  status: string;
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
  const [loading, setLoading] = useState(false);
  const [syncingAll, setSyncingAll] = useState(false);

  // Simulation Form State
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
  const [lastSimulated, setLastSimulated] = useState<SimulatedBookingResult | null>(null);

  const loadData = async () => {
    setLoading(true);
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
      toast(err?.message || "Eroare la încărcarea datelor Channel Manager.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSyncNow = async () => {
    setSyncingAll(true);
    try {
      await apiFetch("/admin/channel-manager/sync-now", { method: "POST" });
      toast("Sincronizare live completă cu Booking.com, Airbnb și Expedia efectuată!", "success");
      await loadData();
    } catch (err: any) {
      toast(err?.message || "Eroare la sincronizare.", "error");
    } finally {
      setSyncingAll(false);
    }
  };

  const simNights = (() => {
    if (!checkIn || !checkOut) return 0;
    const diff = Math.round(
      (new Date(checkOut + "T00:00:00").getTime() - new Date(checkIn + "T00:00:00").getTime()) /
        86400000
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
      const result = await apiFetch<SimulatedBookingResult>(
        "/admin/channel-manager/simulate-booking",
        {
          method: "POST",
          body: JSON.stringify({
            channel: selectedChannel,
            room_id: selectedRoomId || undefined,
            guest_name: guestName || undefined,
            check_in: checkIn,
            check_out: checkOut,
            guests_adults: guestsAdults,
          }),
        }
      );
      setLastSimulated(result);
      toast(
        `Rezervarea ${result.channel.toUpperCase()} #${result.booking_code} (${result.external_reference}) a fost injectată în PMS Tape Chart!`,
        "success"
      );
      await loadData();
    } catch (err: any) {
      toast(err?.message || "Eroare la simularea rezervării.", "error");
    } finally {
      setSimulating(false);
    }
  };

  const copyIcal = (url?: string | null) => {
    if (!url) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
      toast("Link-ul feed-ului iCal a fost copiat în clipboard!", "success");
    }
  };

  const getChannelStyle = (channelName: string) => {
    switch (channelName) {
      case "booking.com":
        return {
          name: "Booking.com",
          badgeBg: "bg-[#003580] text-white",
          border: "border-[#003580]/30 hover:border-[#003580]",
          iconBg: "bg-[#003580]",
          accentColor: "#003580",
          tag: "OTA #1 Global",
        };
      case "airbnb":
        return {
          name: "Airbnb",
          badgeBg: "bg-[#FF385C] text-white",
          border: "border-[#FF385C]/30 hover:border-[#FF385C]",
          iconBg: "bg-[#FF385C]",
          accentColor: "#FF385C",
          tag: "Vacanțe și apartamente",
        };
      case "expedia":
      default:
        return {
          name: "Expedia Partner",
          badgeBg: "bg-[#002244] text-[#ffc600]",
          border: "border-[#ffc600]/40 hover:border-[#ffc600]",
          iconBg: "bg-[#002244]",
          accentColor: "#002244",
          tag: "Segment internațional",
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* ── HEADER ── */}
      <SectionHeader
        eyebrow="Distribuție externă și disponibilitate"
        title="Sincronizare channel manager (Booking.com și Airbnb)"
        description="Sincronizare bidirecțională de tarife și disponibilitate. Simulează primirea unei rezervări externe în timp real pentru a vedea blocarea automată a camerei în PMS."
        actions={
          <PrimaryButton
            onClick={handleSyncNow}
            disabled={syncingAll}
          >
            <RefreshCw size={13} className={syncingAll ? "animate-spin" : ""} />
            <span>{syncingAll ? "Se sincronizează..." : "Sincronizează canalele acum"}</span>
          </PrimaryButton>
        }
      />

      {/* ── CANALE OTA ACTIVE CARDS ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {channels.map((c) => {
          const style = getChannelStyle(c.channel_name);
          return (
            <Card
              key={c.id}
              className="p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.14em] ${style.badgeBg}`}
                    >
                      {style.name}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#6b7c99]">
                      {style.tag}
                    </span>
                  </div>
                  <Badge tone="green">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#1f6b45] animate-pulse inline-block mr-1" />
                    Conectat
                  </Badge>
                </div>

                <div className="space-y-2.5 mt-3">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="text-[#4f6280]">Comision OTA:</span>
                    <span className="font-semibold text-[#0d2c5c]">{c.commission_rate}%</span>
                  </div>
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="text-[#4f6280]">Adaos tarifar (Markup):</span>
                    <span className="font-semibold text-[#1f6b45]">+{c.rate_markup_percent}%</span>
                  </div>
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="text-[#4f6280]">Rezervări preluate:</span>
                    <span className="font-semibold text-[#0d2c5c]">{c.total_bookings_imported}</span>
                  </div>
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="text-[#4f6280]">Venit brut importat:</span>
                    <span className="font-bold text-[#c69a3f]">
                      {c.total_revenue_imported.toLocaleString("ro-RO")} RON
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3.5 border-t border-[#eef2f7] flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#6b7c99] truncate max-w-[170px]">
                  Sincronizare iCal live
                </span>
                <button
                  type="button"
                  onClick={() => copyIcal(c.ical_export_url)}
                  className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#c69a3f] hover:underline cursor-pointer"
                >
                  <Copy size={12} />
                  <span>Copiază link iCal</span>
                </button>
              </div>
            </Card>
          );
        })}
      </div>

      {/* ── SIMULATOR SINCRONIZARE REZERVARE EXTERNĂ (PE ALB, LAYOUT SPLIT MODERN) ── */}
      <div className="rounded-3xl bg-white border border-[#e1e8f0] shadow-[0_12px_36px_rgba(13,44,92,0.06)] overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Stânga (5 col): Descriere, Selector Canale Card-Style & Garanții */}
          <div className="lg:col-span-5 p-7 sm:p-8 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#eef2f7] bg-[radial-gradient(120%_100%_at_0%_0%,rgba(198,154,63,0.07),transparent_65%)]">
            <div>
              <h3 className="font-['Outfit',sans-serif] text-[24px] sm:text-[27px] font-bold text-[#0d2c5c] leading-tight">
                Simulare rezervare din canale externe
              </h3>

              <p className="mt-2.5 text-[13.5px] text-[#4f6280] leading-relaxed">
                Testează fără un cont comercial activ pe Booking/Airbnb cum primește sistemul o rezervare externă: alocă automat prima unitate fizică liberă, aplică adaosul canalului și actualizează instant diagrama de ocupare.
              </p>

              {/* Selector canal modernizat sub formă de carduri interactive */}
              <div className="mt-6">
                <div className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#6b7c99] mb-2.5">
                  Canal extern selectat pentru simulare
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    {
                      key: "booking.com",
                      label: "Booking.com",
                      meta: "+15% adaos",
                      dot: "bg-[#003580]",
                      active: "border-[#0d2c5c] bg-[#0d2c5c] text-white shadow-sm",
                      activeMeta: "text-white/75",
                    },
                    {
                      key: "airbnb",
                      label: "Airbnb",
                      meta: "+18% adaos",
                      dot: "bg-[#FF385C]",
                      active: "border-[#8c2f39] bg-[#8c2f39] text-white shadow-sm",
                      activeMeta: "text-white/75",
                    },
                    {
                      key: "expedia",
                      label: "Expedia",
                      meta: "+18% adaos",
                      dot: "bg-[#c69a3f]",
                      active: "border-[#c69a3f] bg-[#fdf8ec] text-[#0d2c5c] shadow-sm",
                      activeMeta: "text-[#8a6420]",
                    },
                  ].map((btn) => {
                    const isSel = selectedChannel === btn.key;
                    return (
                      <button
                        key={btn.key}
                        type="button"
                        onClick={() => setSelectedChannel(btn.key)}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                          isSel
                            ? btn.active
                            : "border-[#e1e8f0] bg-white hover:border-[#0d2c5c]/40 text-[#0d2c5c]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span className={`w-2 h-2 rounded-full ${isSel && btn.key !== "expedia" ? "bg-[#e6b85c]" : btn.dot}`} />
                          {isSel && <Check size={12} className={btn.key === "expedia" ? "text-[#8a6420]" : "text-[#e6b85c]"} />}
                        </div>
                        <div className="text-[12px] font-bold truncate">{btn.label}</div>
                        <div className={`text-[10.5px] font-medium mt-0.5 ${isSel ? btn.activeMeta : "text-[#6b7c99]"}`}>
                          {btn.meta}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Micro-caracteristici tehnice la baza coloanei stângi */}
            <div className="mt-6 pt-5 border-t border-[#eef2f7] grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="flex items-center gap-2 text-[11.5px] font-semibold text-[#2a3b52]">
                <span className="w-2 h-2 rounded-full bg-[#1f6b45] animate-pulse shrink-0" />
                <span>Alocare fără suprapuneri</span>
              </div>
              <div className="flex items-center gap-2 text-[11.5px] font-semibold text-[#2a3b52]">
                <Sparkles size={13} className="text-[#c69a3f] shrink-0" />
                <span>Sincronizare WebSocket live</span>
              </div>
            </div>
          </div>

          {/* Dreapta (7 col): Configurator Parametri Rezervare pe Fundal Alb */}
          <div className="lg:col-span-7 p-7 sm:p-8 bg-white flex flex-col justify-between space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#eef2f7]">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-xl bg-[#fdf8ec] border border-[#c69a3f]/30 text-[#0d2c5c] flex items-center justify-center">
                  <Zap size={15} className="text-[#c69a3f]" />
                </span>
                <div>
                  <span className="text-[13px] font-bold text-[#0d2c5c] uppercase tracking-[0.12em] block leading-none">
                    Parametri rezervare
                  </span>
                  <span className="text-[11.5px] text-[#6b7c99]">
                    Configurează detaliile rezervării externe simulate
                  </span>
                </div>
              </div>
              <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#8a6420] bg-[#fdf8ec] border border-[#c69a3f]/30 px-3 py-1 rounded-full">
                {simNights > 0 ? `${simNights} ${simNights === 1 ? "noapte" : "nopți"}` : "OTA Sandbox"}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#6b7c99] mb-1.5">
                  Cameră țintă
                </label>
                <select
                  value={selectedRoomId}
                  onChange={(e) => setSelectedRoomId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#dce4f0] text-[#0d2c5c] text-[13.5px] font-semibold outline-none focus:border-[#c69a3f] focus:ring-2 focus:ring-[#c69a3f]/15 transition"
                >
                  <option value="">Alocare automată (prima cameră liberă)</option>
                  {parity.map((r) => (
                    <option key={r.room_id} value={r.room_id}>
                      {r.room_title} ({r.direct_price} RON/noapte)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#6b7c99] mb-1.5">
                  Oaspete de test
                </label>
                <select
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#dce4f0] text-[#0d2c5c] text-[13.5px] font-semibold outline-none focus:border-[#c69a3f] focus:ring-2 focus:ring-[#c69a3f]/15 transition"
                >
                  <option value="Hans Müller (Germania)">🇩🇪 Hans Müller (Germania)</option>
                  <option value="Sophie Laurent (Franța)">🇫🇷 Sophie Laurent (Franța)</option>
                  <option value="John Smith (Marea Britanie)">🇬🇧 John Smith (Marea Britanie)</option>
                  <option value="Matteo Rossi (Italia)">🇮🇹 Matteo Rossi (Italia)</option>
                  <option value="Alexander Lindqvist (Suedia)">🇸🇪 Alexander Lindqvist (Suedia)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#6b7c99] mb-1.5">
                  Check-in
                </label>
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCheckIn(val);
                    if (val && (!checkOut || checkOut <= val)) {
                      const next = new Date(val + "T00:00:00");
                      next.setDate(next.getDate() + 1);
                      setCheckOut(next.toISOString().slice(0, 10));
                    }
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#dce4f0] text-[#0d2c5c] text-[13.5px] font-semibold outline-none focus:border-[#c69a3f] focus:ring-2 focus:ring-[#c69a3f]/15 transition"
                />
              </div>

              <div>
                <label className="block text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#6b7c99] mb-1.5">
                  Check-out
                </label>
                <input
                  type="date"
                  value={checkOut}
                  min={checkIn || undefined}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#dce4f0] text-[#0d2c5c] text-[13.5px] font-semibold outline-none focus:border-[#c69a3f] focus:ring-2 focus:ring-[#c69a3f]/15 transition"
                />
              </div>

              <div>
                <label className="block text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#6b7c99] mb-1.5">
                  Oaspeți
                </label>
                <select
                  value={guestsAdults}
                  onChange={(e) => setGuestsAdults(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#dce4f0] text-[#0d2c5c] text-[13.5px] font-semibold outline-none focus:border-[#c69a3f] focus:ring-2 focus:ring-[#c69a3f]/15 transition"
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? "adult" : "adulți"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-1">
              <button
                type="button"
                disabled={simulating}
                onClick={handleSimulate}
                className="w-full h-12 rounded-2xl bg-[#0d2c5c] hover:bg-[#123a72] text-white font-bold text-[11.5px] uppercase tracking-[0.15em] flex items-center justify-center gap-2.5 shadow-[0_8px_24px_rgba(13,44,92,0.16)] transition active:scale-[0.99] disabled:opacity-50 cursor-pointer group"
              >
                <span>
                  {simulating
                    ? "Se generează rezervarea..."
                    : `Trimite rezervare de test (${selectedChannel.toUpperCase()})`}
                </span>
                <ArrowRight size={15} className="text-[#c69a3f] group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>

        {/* FEEDBACK REZERVAT LIVE PREVIEW */}
        {lastSimulated && (
          <div className="px-7 py-4 border-t border-[#eef2f7] bg-[#f8fafd] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#e6f2ea] text-[#1f6b45] flex items-center justify-center shrink-0">
                <Check size={20} />
              </div>
              <div>
                <p className="font-bold text-[14px] text-[#0d2c5c]">
                  Rezervare confirmată: #{lastSimulated.booking_code} (Ref. {lastSimulated.external_reference})
                </p>
                <p className="text-[13px] text-[#4f6280] mt-0.5">
                  {lastSimulated.guest_name} · {lastSimulated.room_title} (Camera {lastSimulated.unit_number}) · {lastSimulated.nights} nopți · {lastSimulated.total_price} RON
                </p>
              </div>
            </div>

            {onNavigateToTapeChart && (
              <button
                type="button"
                onClick={onNavigateToTapeChart}
                className="px-4 py-2 rounded-full bg-[#0d2c5c] text-white text-[10px] font-semibold uppercase tracking-[0.14em] hover:bg-[#123a72] transition shrink-0 flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <span>Deschide diagrama de ocupare</span>
                <ArrowRight size={13} className="text-[#c69a3f]" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── TABEL PARITATE TARIFARĂ (RATE PARITY MATRIX) ── */}
      <Card className="p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h3 className="font-['Outfit',sans-serif] text-[18px] font-semibold text-[#0d2c5c]">
              Matrice de paritate tarifară (Direct vs. OTA)
            </h3>
          </div>
          <Badge tone="green">
            <ShieldCheck size={13} className="text-[#1f6b45] inline-block mr-1" />
            <span>Garanția celui mai bun tarif</span>
          </Badge>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#e1e8f0] text-[10px] font-bold uppercase tracking-[0.18em] text-[#6b7c99]">
                <th className="py-3 px-3.5">Cameră / suită</th>
                <th className="py-3 px-3.5 text-[#0d2c5c]">Tarif direct (Hotel Radu)</th>
                <th className="py-3 px-3.5 text-[#003580]">Booking.com (+15%)</th>
                <th className="py-3 px-3.5 text-[#FF385C]">Airbnb (+18%)</th>
                <th className="py-3 px-3.5 text-[#002244]">Expedia (+18%)</th>
                <th className="py-3 px-3.5 text-right text-[#1f6b45]">Economie rezervare directă</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f7] text-[13px]">
              {parity.map((row) => (
                <tr key={row.room_id} className="hover:bg-[#f8fafd] transition-colors">
                  <td className="py-3.5 px-3.5">
                    <p className="font-medium text-[13px] text-[#0d2c5c]">
                      {row.room_title}
                    </p>
                    <span className="text-[11px] font-normal text-[#4f6280]">Capacitate: {row.capacity} pers.</span>
                  </td>
                  <td className="py-3.5 px-3.5">
                    <Badge tone="green">
                      {row.direct_price} RON
                    </Badge>
                  </td>
                  <td className="py-3.5 px-3.5 font-medium text-[#003580]">
                    {row.booking_price} RON
                  </td>
                  <td className="py-3.5 px-3.5 font-medium text-[#FF385C]">
                    {row.airbnb_price} RON
                  </td>
                  <td className="py-3.5 px-3.5 font-medium text-[#002244]">
                    {row.expedia_price} RON
                  </td>
                  <td className="py-3.5 px-3.5 text-right">
                    <Badge tone="green">
                      -{row.direct_savings} RON / noapte
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* ── JURNAL ACTIVITATE SINCRONIZARE LIVE ── */}
      <Card className="p-6">
        <h3 className="font-['Outfit',sans-serif] text-[18px] font-semibold text-[#0d2c5c] mb-4">
          Jurnal de sincronizare și activitate channel manager ({logs.length})
        </h3>
        <div className="space-y-2 max-h-72 overflow-y-auto">
          {logs.map((log) => (
            <div
              key={log.id}
              className="p-3 rounded-xl bg-[#f8fafd] border border-[#e1e8f0] flex items-center justify-between gap-3 text-[13px]"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#1f6b45]"></span>
                <span className="font-bold text-[#0d2c5c] uppercase text-[10px] tracking-[0.18em]">
                  [{log.channel_name}]
                </span>
                <span className="text-[#2a3b52] font-normal">{log.details}</span>
              </div>
              <span className="text-[11px] text-[#6b7c99] shrink-0">
                {log.created_at ? new Date(log.created_at).toLocaleTimeString("ro-RO") : "Acum"}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
