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

      {/* ── SIMULATOR SINCRONIZARE REZERVARE EXTERNĂ ── */}
      <div className="p-7 sm:p-9 rounded-3xl bg-gradient-to-br from-[#f8fafd] via-[#f0f4f9] to-[#fcf6e8] border border-[#d8e2ee] shadow-[0_12px_36px_rgba(13,44,92,0.06)] relative overflow-hidden">
        {/* Accent Bar & Decorative Ambient Glows */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#0d2c5c] via-[#c69a3f] to-[#e6b85c]" />
        <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#0d2c5c]/5 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-[#c69a3f]/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          {/* Stânga: Context, titlu, badges & canale */}
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white text-[#8a6420] border border-[#c69a3f]/40 text-[10px] font-bold uppercase tracking-[0.2em] shadow-xs mb-3.5">
              <Globe size={13} className="text-[#c69a3f]" />
              <span>Simulator Webhook &amp; Sincronizare OTA</span>
            </div>

            <h3 className="font-['Outfit',sans-serif] text-[26px] sm:text-[30px] font-bold text-[#0d2c5c] leading-tight">
              Simulare rezervare din canale externe
            </h3>
            
            <p className="mt-2.5 text-[13.5px] text-[#4f6280] leading-relaxed font-normal">
              Testează fără un cont comercial activ pe Booking/Airbnb cum primește sistemul o rezervare externă: alocă automat prima unitate fizică liberă (fără suprapuneri), aplică adaosul canalului și actualizează instant prin WebSocket diagrama de ocupare.
            </p>

            {/* Micro-caracteristici tehnice */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/85 border border-[#d8e2ee] text-[11px] font-medium text-[#2a3b52] shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-[#1f6b45] animate-pulse shrink-0" />
                <span>Alocare inteligentă fără suprapuneri</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/85 border border-[#d8e2ee] text-[11px] font-medium text-[#2a3b52] shadow-2xs">
                <Sparkles size={13} className="text-[#c69a3f] shrink-0" />
                <span>Actualizare live în diagrama de ocupare</span>
              </div>
            </div>

            {/* Selector canal cu branding discret */}
            <div className="mt-6">
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99] mb-2.5">
                Alege canalul extern pentru test:
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {[
                  {
                    key: "booking.com",
                    label: "Booking.com",
                    active: "bg-[#0d2c5c] text-white shadow-xs border-[#0d2c5c] ring-2 ring-[#0d2c5c]/20",
                    idle: "bg-white text-[#4f6280] border-[#d8e2ee] hover:border-[#0d2c5c] hover:text-[#0d2c5c]",
                  },
                  {
                    key: "airbnb",
                    label: "Airbnb",
                    active: "bg-[#8c2f39] text-white shadow-xs border-[#8c2f39] ring-2 ring-[#8c2f39]/20",
                    idle: "bg-white text-[#4f6280] border-[#d8e2ee] hover:border-[#8c2f39] hover:text-[#8c2f39]",
                  },
                  {
                    key: "expedia",
                    label: "Expedia",
                    active: "bg-[#f4e5c8] text-[#8a6420] border-[#c69a3f] shadow-xs ring-2 ring-[#c69a3f]/25",
                    idle: "bg-white text-[#4f6280] border-[#d8e2ee] hover:border-[#c69a3f] hover:text-[#8a6420]",
                  },
                ].map((btn) => (
                  <button
                    key={btn.key}
                    type="button"
                    onClick={() => setSelectedChannel(btn.key)}
                    className={`px-4 py-2 rounded-full text-[10.5px] font-semibold uppercase tracking-[0.14em] border transition cursor-pointer ${
                      selectedChannel === btn.key ? btn.active : btn.idle
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Dreapta: Formular configurare în sub-card alb distinct cu profunzime */}
          <div className="w-full lg:max-w-md bg-white p-6 rounded-2xl border border-[#d8e2ee] shadow-[0_10px_30px_rgba(13,44,92,0.08)] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#eef2f7]">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-[#f0f4f9] text-[#0d2c5c] flex items-center justify-center font-bold text-xs">
                  <Zap size={14} className="text-[#c69a3f]" />
                </span>
                <span className="text-[12px] font-bold text-[#0d2c5c] uppercase tracking-[0.14em]">
                  Parametri rezervare
                </span>
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8a6420] bg-[#fdf8ec] border border-[#c69a3f]/30 px-2.5 py-0.5 rounded-full">
                OTA Sandbox
              </span>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99] mb-1.5 ml-0.5">
                Cameră țintă
              </label>
              <select
                value={selectedRoomId}
                onChange={(e) => setSelectedRoomId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8fafd] border border-[#e1e8f0] text-[#0d2c5c] text-[13.5px] font-medium outline-none focus:border-[#c69a3f] focus:bg-white transition"
              >
                <option value="">Alocare automată (prima cameră liberă)</option>
                {parity.map((r) => (
                  <option key={r.room_id} value={r.room_id}>
                    {r.room_title} ({r.direct_price} RON/noapte)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99] mb-1.5 ml-0.5">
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
                  className="w-full px-3 py-2 rounded-xl bg-[#f8fafd] border border-[#e1e8f0] text-[#0d2c5c] text-[13.5px] font-medium outline-none focus:border-[#c69a3f] focus:bg-white transition"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99] mb-1.5 ml-0.5">
                  Check-out {simNights > 0 ? `(${simNights} ${simNights === 1 ? "noapte" : "nopți"})` : ""}
                </label>
                <input
                  type="date"
                  value={checkOut}
                  min={checkIn || undefined}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#f8fafd] border border-[#e1e8f0] text-[#0d2c5c] text-[13.5px] font-medium outline-none focus:border-[#c69a3f] focus:bg-white transition"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99] mb-1.5 ml-0.5">
                  Oaspete de test
                </label>
                <select
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8fafd] border border-[#e1e8f0] text-[#0d2c5c] text-[13.5px] font-medium outline-none focus:border-[#c69a3f] focus:bg-white transition"
                >
                  <option value="Hans Müller (Germania)">🇩🇪 Hans Müller (Germania)</option>
                  <option value="Sophie Laurent (Franța)">🇫🇷 Sophie Laurent (Franța)</option>
                  <option value="John Smith (Marea Britanie)">🇬🇧 John Smith (Marea Britanie)</option>
                  <option value="Matteo Rossi (Italia)">🇮🇹 Matteo Rossi (Italia)</option>
                  <option value="Alexander Lindqvist (Suedia)">🇸🇪 Alexander Lindqvist (Suedia)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99] mb-1.5 ml-0.5">
                  Oaspeți
                </label>
                <select
                  value={guestsAdults}
                  onChange={(e) => setGuestsAdults(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8fafd] border border-[#e1e8f0] text-[#0d2c5c] text-[13.5px] font-medium outline-none focus:border-[#c69a3f] focus:bg-white transition"
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? "adult" : "adulți"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="button"
              disabled={simulating}
              onClick={handleSimulate}
              className="w-full h-11 rounded-full bg-[#0d2c5c] hover:bg-[#123a72] text-white font-semibold text-[11px] uppercase tracking-[0.14em] flex items-center justify-center gap-2 shadow-md transition active:scale-[0.99] disabled:opacity-50 cursor-pointer group"
            >
              <span>
                {simulating
                  ? "Se generează rezervarea..."
                  : `Trimite rezervare de test (${selectedChannel.toUpperCase()})`}
              </span>
              <ArrowRight size={14} className="text-[#c69a3f] group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        {/* FEEDBACK REZERVAT LIVE PREVIEW */}
        {lastSimulated && (
          <div className="mt-7 pt-5 border-t border-[#d8e2ee] bg-white/90 backdrop-blur-xs p-4.5 rounded-2xl border border-[#e1e8f0] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
            <div className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#c69a3f] mb-1">
              Analiză de paritate și avantaj rezervare directă
            </div>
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
