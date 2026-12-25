import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  BellOff,
  Check,
  CheckCircle2,
  ChefHat,
  Copy,
  Download,
  KeyRound,
  Loader2,
  LockOpen,
  Minus,
  Plus,
  QrCode,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  UtensilsCrossed,
  Wifi,
  Wrench,
} from "lucide-react";
import { apiFetch } from "../lib/api";
import { downloadBookingInvoicePdf } from "../lib/admin";
import { humanizeError } from "../lib/errorMessages";
import { useToast } from "../components/Toast";

interface PortalMenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  prep_min: number;
}

interface PortalTicket {
  code: string;
  title: string;
  category: string;
  priority: string;
  status: string;
  created_at: string | null;
}

interface PortalOrder {
  order_code: string;
  status: string;
  total_amount: number;
  items: { name: string; quantity: number; price: number }[];
  created_at: string | null;
}

interface DemoRoomOption {
  unit_number: string;
  room_title: string;
  floor: number;
  clean_status: string;
}

interface GuestPortalSession {
  unit_id: string;
  unit_number: string;
  floor: number;
  room_title: string;
  room_state: "alert" | "cleaning" | "occupied" | "free";
  clean_status: string;
  housekeeping_mode: "clean_now" | "dnd" | "normal";
  booking_code: string | null;
  guest_name: string;
  check_in: string | null;
  check_out: string | null;
  access_pin: string;
  wifi: {
    ssid: string;
    password: string;
    security: string;
    qr_payload: string;
  };
  open_tickets: PortalTicket[];
  recent_orders: PortalOrder[];
  menu: PortalMenuItem[];
  is_staff_demo: boolean;
  demo_rooms: DemoRoomOption[];
}

type IssueCategory = "ac" | "plumbing" | "electrical" | "tv_wifi" | "housekeeping" | "noise" | "other";

const ISSUE_PRESETS: { category: IssueCategory; title: string; subtitle: string }[] = [
  { category: "ac", title: "Nu merge aerul condiționat", subtitle: "Climatizare · urgent" },
  { category: "plumbing", title: "Nu am apă caldă sau presiune slabă", subtitle: "Instalații baie" },
  { category: "noise", title: "Zgomot deranjant din vecinătate", subtitle: "Confort & recepție" },
  { category: "tv_wifi", title: "Probleme conexiune Wi-Fi sau TV", subtitle: "Tehnic IT" },
  { category: "housekeeping", title: "Am nevoie de prosoape sau perne extra", subtitle: "Housekeeping" },
];

const ORDER_STATUS_LABEL: Record<string, { label: string; cls: string }> = {
  new: { label: "Trimisă la bucătărie", cls: "bg-[#eef6ff] border-[#cce3f9] text-[#0369a1]" },
  preparing: { label: "În preparare", cls: "bg-sky-50 border-sky-200 text-[#0284c7]" },
  delivering: { label: "În livrare spre cameră", cls: "bg-emerald-50 border-emerald-200 text-emerald-700" },
  delivered: { label: "Livrată", cls: "bg-slate-100 border-slate-200 text-slate-600" },
};

function fmtDateRo(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return d.toLocaleDateString("ro-RO", { day: "2-digit", month: "short" });
}

export default function GuestStayPortal() {
  const { bookingCode } = useParams<{ bookingCode?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const unitParam = searchParams.get("unit") || undefined;
  const { toast } = useToast();

  const [session, setSession] = useState<GuestPortalSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Smart lock & Wi-Fi state
  const [unlocking, setUnlocking] = useState(false);
  const [doorOpen, setDoorOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showWifiQr, setShowWifiQr] = useState(false);

  // Housekeeping state
  const [hkBusy, setHkBusy] = useState<string | null>(null);

  // Issue reporter state
  const [selectedPreset, setSelectedPreset] = useState<number>(0);
  const [issueNote, setIssueNote] = useState("");
  const [issueBusy, setIssueBusy] = useState(false);
  const [lastReportedCode, setLastReportedCode] = useState<string | null>(null);

  // Quick room service cart
  const [cart, setCart] = useState<Record<string, number>>({});
  const [orderNotes, setOrderNotes] = useState("");
  const [orderBusy, setOrderBusy] = useState(false);

  // PDF download
  const [pdfBusy, setPdfBusy] = useState(false);

  const buildQuery = useCallback(() => {
    const params = new URLSearchParams();
    if (bookingCode) params.set("booking_code", bookingCode);
    if (unitParam) params.set("unit", unitParam);
    const qs = params.toString();
    return `/api/guest-portal/session${qs ? `?${qs}` : ""}`;
  }, [bookingCode, unitParam]);

  const loadSession = useCallback(
    async (silent = false) => {
      if (!silent) {
        setLoading(true);
        setLoadError(null);
      }
      try {
        const data = await apiFetch<GuestPortalSession>(buildQuery());
        setSession(data);
        setLoadError(null);
      } catch (err: unknown) {
        if (!silent) setLoadError(humanizeError(err, "booking").message);
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [buildQuery],
  );

  useEffect(() => {
    let active = true;
    apiFetch<GuestPortalSession>(buildQuery())
      .then((data) => {
        if (!active) return;
        setSession(data);
        setLoadError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setLoadError(humanizeError(err, "booking").message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [buildQuery]);

  const copyText = (key: string, value: string, label: string) => {
    void navigator.clipboard.writeText(value);
    setCopiedKey(key);
    toast(`${label} a fost copiat.`, "success");
    window.setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleUnlock = async () => {
    if (!session || unlocking) return;
    setUnlocking(true);
    try {
      const res = await apiFetch<{ unlocked: boolean; message: string }>("/api/guest-portal/unlock", {
        method: "POST",
        body: JSON.stringify({
          booking_code: session.booking_code,
          unit_number: session.unit_number,
          pin: session.access_pin,
        }),
      });
      setDoorOpen(true);
      toast(res.message, "success", { title: `Camera ${session.unit_number} deblocată` });
      window.setTimeout(() => setDoorOpen(false), 4500);
    } catch (err: unknown) {
      toast(humanizeError(err, "booking").message, "error");
    } finally {
      setUnlocking(false);
    }
  };

  const handleHousekeeping = async (mode: "clean_now" | "dnd" | "clear") => {
    if (!session || hkBusy) return;
    setHkBusy(mode);
    try {
      const res = await apiFetch<{
        ok: boolean;
        clean_status: string;
        housekeeping_mode: "clean_now" | "dnd" | "normal";
        message: string;
      }>("/api/guest-portal/housekeeping", {
        method: "POST",
        body: JSON.stringify({
          booking_code: session.booking_code,
          unit_number: session.unit_number,
          mode,
        }),
      });
      setSession((prev) =>
        prev
          ? {
              ...prev,
              clean_status: res.clean_status,
              housekeeping_mode: res.housekeeping_mode,
              room_state:
                res.clean_status === "dirty"
                  ? "cleaning"
                  : prev.open_tickets.length > 0
                    ? "alert"
                    : "occupied",
            }
          : prev,
      );
      toast(res.message, "success", { title: "Actualizat live pe Harta 3D" });
    } catch (err: unknown) {
      toast(humanizeError(err, "booking").message, "error");
    } finally {
      setHkBusy(null);
    }
  };

  const handleReportIssue = async () => {
    if (!session || issueBusy) return;
    const preset = ISSUE_PRESETS[selectedPreset] || ISSUE_PRESETS[0];
    setIssueBusy(true);
    try {
      const res = await apiFetch<{
        ok: boolean;
        ticket_code: string;
        recovery_case_id: number | null;
        message: string;
      }>("/api/guest-portal/report-issue", {
        method: "POST",
        body: JSON.stringify({
          booking_code: session.booking_code,
          unit_number: session.unit_number,
          category: preset.category,
          title: preset.title,
          description: issueNote.trim() || preset.title,
        }),
      });
      setLastReportedCode(res.ticket_code);
      setIssueNote("");
      toast(res.message, "warning", { title: `Alertă #${res.ticket_code} trimisă` });
      await loadSession(true);
    } catch (err: unknown) {
      toast(humanizeError(err, "booking").message, "error");
    } finally {
      setIssueBusy(false);
    }
  };

  const cartEntries = useMemo(() => {
    if (!session) return [];
    return session.menu
      .map((item) => ({ item, qty: cart[item.id] || 0 }))
      .filter((entry) => entry.qty > 0);
  }, [session, cart]);

  const cartTotal = useMemo(
    () => cartEntries.reduce((sum, e) => sum + e.item.price * e.qty, 0),
    [cartEntries],
  );

  const adjustQty = (id: string, delta: number) => {
    setCart((prev) => {
      const next = Math.max(0, Math.min(10, (prev[id] || 0) + delta));
      if (next === 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const handleSendOrder = async () => {
    if (!session || cartEntries.length === 0 || orderBusy) return;
    setOrderBusy(true);
    try {
      const res = await apiFetch<{
        ok: boolean;
        order_code: string;
        total_amount: number;
        message: string;
      }>("/api/guest-portal/quick-order", {
        method: "POST",
        body: JSON.stringify({
          booking_code: session.booking_code,
          unit_number: session.unit_number,
          items: cartEntries.map(({ item, qty }) => ({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: qty,
          })),
          notes: orderNotes.trim(),
        }),
      });
      setCart({});
      setOrderNotes("");
      toast(res.message, "success", { title: `Comandă #${res.order_code} în KDS` });
      await loadSession(true);
    } catch (err: unknown) {
      toast(humanizeError(err, "booking").message, "error");
    } finally {
      setOrderBusy(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!session?.booking_code || pdfBusy) return;
    setPdfBusy(true);
    try {
      await downloadBookingInvoicePdf(session.booking_code, session.booking_code);
      toast("Voucherul și factura PDF au fost descărcate.", "success");
    } catch (err: unknown) {
      toast(humanizeError(err, "payment").message, "error");
    } finally {
      setPdfBusy(false);
    }
  };

  const wifiQrUrl = useMemo(() => {
    if (!session) return "";
    return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&color=0f2950&bgcolor=ffffff&data=${encodeURIComponent(session.wifi.qr_payload)}`;
  }, [session]);

  return (
    <div className="min-h-screen bg-[#f5f8fc] pb-16 text-[#0f2950]">
      {/* Compact Mobile Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#dce6f2] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[540px] items-center justify-between gap-2 px-4 py-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#dce6f2] bg-[#f8fbff] px-3 py-1.5 text-[12px] font-bold text-[#133466] no-underline hover:border-[#0284c7]"
          >
            <ArrowLeft size={14} className="text-[#0284c7]" />
            <span>Hotel Radu</span>
          </Link>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Portal live cameră
          </span>

          <button
            type="button"
            onClick={() => void loadSession()}
            aria-label="Reîmprospătează portalul camerei"
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#dce6f2] bg-white text-[#133466] hover:border-[#0284c7] cursor-pointer"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[540px] px-4 pt-4 space-y-4">
        {loading && !session ? (
          <div className="space-y-4" role="status" aria-live="polite">
            <div className="h-44 rounded-3xl bg-white border border-[#dce6f2] animate-pulse" />
            <div className="h-36 rounded-3xl bg-white border border-[#dce6f2] animate-pulse" />
            <div className="h-44 rounded-3xl bg-white border border-[#dce6f2] animate-pulse" />
          </div>
        ) : loadError || !session ? (
          <div role="alert" className="rounded-3xl border border-[#dce6f2] bg-white p-7 text-center shadow-sm">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              <AlertTriangle size={22} />
            </div>
            <h1 className="m-0 text-[18px] font-extrabold text-[#133466]">
              Nu am putut deschide portalul camerei
            </h1>
            <p className="mt-2 mb-5 text-[13px] text-slate-500">
              {loadError || "Verifică codul de rezervare sau scanează din nou codul QR din cameră."}
            </p>
            <button
              type="button"
              onClick={() => void loadSession()}
              className="inline-flex items-center gap-2 rounded-xl border-none bg-[#0f2950] px-5 py-2.5 text-[13px] font-bold text-white cursor-pointer"
            >
              <RefreshCw size={14} />
              Încearcă din nou
            </button>
          </div>
        ) : (
          <>
            {/* ── HERO CARD: CAMERA & SEJUR ── */}
            <section
              className="relative overflow-hidden rounded-[26px] p-5 sm:p-6 text-white shadow-[0_20px_48px_-24px_rgba(15,41,80,0.55)]"
              style={{
                background:
                  "radial-gradient(280px 160px at 94% 0%, rgba(56,189,248,0.28), transparent 72%), linear-gradient(140deg, #081c3b 0%, #12386e 60%, #0284c7 100%)",
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/30 bg-white/10 px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-sky-100">
                    <Sparkles size={11} className="text-sky-300" />
                    Etaj {session.floor} · Eforie Nord
                  </span>
                  <h1 className="m-0 mt-2.5 text-[28px] font-extrabold tracking-tight leading-none text-white">
                    Camera {session.unit_number}
                  </h1>
                  <p className="m-0 mt-1 text-[13.5px] font-medium text-sky-100/90">
                    {session.room_title}
                  </p>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold shrink-0 ${
                    session.room_state === "alert"
                      ? "border-rose-300/50 bg-rose-500/25 text-rose-100"
                      : session.room_state === "cleaning"
                        ? "border-amber-300/50 bg-amber-500/25 text-amber-100"
                        : "border-sky-300/40 bg-white/15 text-white"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      session.room_state === "alert"
                        ? "bg-rose-400 animate-ping"
                        : session.room_state === "cleaning"
                          ? "bg-amber-300"
                          : "bg-emerald-400"
                    }`}
                  />
                  {session.room_state === "alert"
                    ? "Alertă activă"
                    : session.room_state === "cleaning"
                      ? "Curățenie solicitată"
                      : session.housekeeping_mode === "dnd"
                        ? "Nu deranjați"
                        : "Confort activ"}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-[12px]">
                <div>
                  <span className="text-sky-200/80">Bun venit, </span>
                  <strong className="text-white">{session.guest_name}</strong>
                </div>
                {session.check_in && session.check_out && (
                  <span className="font-semibold text-sky-100 tabular-nums">
                    {fmtDateRo(session.check_in)} – {fmtDateRo(session.check_out)}
                  </span>
                )}
              </div>

              {/* Staff demo quick room switcher */}
              {session.is_staff_demo && session.demo_rooms.length > 1 && (
                <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-white/15 bg-[#081c3b]/45 px-3 py-2 text-[11.5px]">
                  <span className="font-semibold text-sky-200">Mod demo · schimbă camera:</span>
                  <select
                    aria-label="Alege camera pentru demonstrație"
                    value={session.unit_number}
                    onChange={(e) => {
                      const next = new URLSearchParams(searchParams);
                      next.set("unit", e.target.value);
                      setSearchParams(next);
                    }}
                    className="rounded-lg border border-sky-300/30 bg-[#0f2950] px-2.5 py-1 text-[12px] font-bold text-white outline-none cursor-pointer"
                  >
                    {session.demo_rooms.map((r) => (
                      <option key={r.unit_number} value={r.unit_number}>
                        Cam. {r.unit_number} ({r.room_title})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {session.booking_code && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={pdfBusy}
                    onClick={() => void handleDownloadPdf()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/15 px-3 py-1.5 text-[11.5px] font-bold text-white hover:bg-white/25 transition cursor-pointer disabled:opacity-60"
                  >
                    {pdfBusy ? <Loader2 size={13} className="animate-spin" /> : <Download size={13} />}
                    <span>Voucher & Factură PDF</span>
                  </button>
                  <Link
                    to={`/checkin/${encodeURIComponent(session.booking_code)}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-transparent px-3 py-1.5 text-[11.5px] font-semibold text-sky-100 hover:bg-white/10 no-underline"
                  >
                    <ShieldCheck size={13} />
                    <span>Self Check-in #{session.booking_code}</span>
                  </Link>
                </div>
              )}
            </section>

            {/* ── CARD 1: CHEIE DIGITALĂ + PIN + WI-FI ── */}
            <section className="rounded-[24px] border border-[#dce6f2] bg-white p-5 shadow-[0_10px_28px_-22px_rgba(15,41,80,0.2)] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#0284c7]">
                    Acces inteligent & Conectivitate
                  </span>
                  <h2 className="m-0 mt-0.5 text-[16.5px] font-extrabold text-[#133466]">
                    Cheie digitală, PIN și Wi-Fi
                  </h2>
                </div>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eef6ff] text-[#0284c7]">
                  <KeyRound size={18} />
                </span>
              </div>

              {/* One-Tap Smart Lock Unlock */}
              <button
                type="button"
                disabled={unlocking}
                onClick={() => void handleUnlock()}
                className={`w-full flex items-center justify-between gap-3 rounded-2xl border-none px-4 py-3.5 text-left transition cursor-pointer ${
                  doorOpen
                    ? "bg-emerald-600 text-white shadow-[0_12px_26px_-12px_rgba(5,150,105,0.65)]"
                    : "bg-gradient-to-r from-[#0f2950] via-[#13386e] to-[#0284c7] text-white shadow-[0_12px_26px_-12px_rgba(2,132,199,0.6)] hover:brightness-110"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15">
                    {unlocking ? (
                      <Loader2 size={20} className="animate-spin" />
                    ) : doorOpen ? (
                      <CheckCircle2 size={22} />
                    ) : (
                      <LockOpen size={20} />
                    )}
                  </span>
                  <div>
                    <div className="text-[14.5px] font-extrabold leading-tight">
                      {doorOpen
                        ? `Ușa camerei ${session.unit_number} este deschisă`
                        : `Deblochează ușa camerei ${session.unit_number}`}
                    </div>
                    <div className="text-[11.5px] text-sky-100/85 mt-0.5">
                      {doorOpen ? "Se încuie automat în câteva secunde" : "Smart Lock digital · activare dintr-un tap"}
                    </div>
                  </div>
                </div>
                <span className="rounded-xl bg-white/15 px-2.5 py-1 font-mono text-[13px] font-extrabold tracking-widest shrink-0">
                  {session.access_pin}
                </span>
              </button>

              {/* PIN + Wi-Fi Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#dce6f2] bg-[#f8fbff] px-3.5 py-3">
                  <div className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                      PIN tastatură ușă
                    </span>
                    <span className="font-mono text-[16px] font-extrabold tracking-[0.18em] text-[#133466]">
                      {session.access_pin}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText("pin", session.access_pin, "Codul PIN")}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#dce6f2] bg-white text-[#133466] hover:border-[#0284c7] cursor-pointer"
                    aria-label="Copiază codul PIN"
                  >
                    {copiedKey === "pin" ? <Check size={15} className="text-emerald-600" /> : <Copy size={15} />}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#dce6f2] bg-[#f8fbff] px-3.5 py-3">
                  <div className="min-w-0">
                    <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#0284c7]">
                      <Wifi size={11} />
                      {session.wifi.ssid}
                    </span>
                    <span className="font-mono text-[13px] font-bold text-[#133466] truncate block mt-0.5">
                      {session.wifi.password}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => copyText("wifi", session.wifi.password, "Parola Wi-Fi")}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#dce6f2] bg-white text-[#133466] hover:border-[#0284c7] cursor-pointer"
                      aria-label="Copiază parola Wi-Fi"
                    >
                      {copiedKey === "wifi" ? <Check size={15} className="text-emerald-600" /> : <Copy size={15} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowWifiQr((v) => !v)}
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border transition cursor-pointer ${
                        showWifiQr
                          ? "border-[#0284c7] bg-[#eef6ff] text-[#0284c7]"
                          : "border-[#dce6f2] bg-white text-[#133466] hover:border-[#0284c7]"
                      }`}
                      aria-label="Arată codul QR Wi-Fi"
                    >
                      <QrCode size={15} />
                    </button>
                  </div>
                </div>
              </div>

              {showWifiQr && wifiQrUrl && (
                <div className="rounded-2xl border border-[#cce3f9] bg-[#eef6ff]/60 p-4 text-center">
                  <img
                    src={wifiQrUrl}
                    alt={`Cod QR Wi-Fi ${session.wifi.ssid}`}
                    className="mx-auto h-36 w-36 rounded-xl border border-white bg-white p-2 shadow-xs"
                  />
                  <p className="m-0 mt-2 text-[11.5px] font-semibold text-[#0369a1]">
                    Scanează cu camera telefonului pentru conectare automată la {session.wifi.ssid}
                  </p>
                </div>
              )}
            </section>

            {/* ── CARD 2: COMUTATOR CURĂȚENIE / NU DERANJAȚI (LIVE PE 3D) ── */}
            <section className="rounded-[24px] border border-[#dce6f2] bg-white p-5 shadow-[0_10px_28px_-22px_rgba(15,41,80,0.2)] space-y-3.5">
              <div>
                <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#0284c7]">
                  Sincronizat live cu Harta 3D
                </span>
                <h2 className="m-0 mt-0.5 text-[16.5px] font-extrabold text-[#133466]">
                  Preferință curățenie cameră
                </h2>
                <p className="m-0 mt-1 text-[12.5px] text-slate-500">
                  Alege opțiunea dorită — recepția și menajerele văd schimbarea instant pe clădirea 3D.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={hkBusy !== null}
                  onClick={() => void handleHousekeeping("clean_now")}
                  className={`flex flex-col items-start gap-2 rounded-2xl border p-4 text-left transition cursor-pointer disabled:opacity-60 ${
                    session.housekeeping_mode === "clean_now"
                      ? "border-[#0284c7] bg-[#eef6ff] ring-2 ring-[#0284c7]/20"
                      : "border-[#dce6f2] bg-[#fafcff] hover:border-[#0284c7]/60"
                  }`}
                >
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                      session.housekeeping_mode === "clean_now"
                        ? "bg-[#0284c7] text-white"
                        : "bg-white border border-[#dce6f2] text-[#0284c7]"
                    }`}
                  >
                    {hkBusy === "clean_now" ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
                  </span>
                  <div>
                    <div className="text-[13.5px] font-extrabold text-[#133466]">
                      Solicită curățenie
                    </div>
                    <div className="text-[11.5px] text-slate-500 mt-0.5">
                      Anunță echipa acum
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  disabled={hkBusy !== null}
                  onClick={() => void handleHousekeeping("dnd")}
                  className={`flex flex-col items-start gap-2 rounded-2xl border p-4 text-left transition cursor-pointer disabled:opacity-60 ${
                    session.housekeeping_mode === "dnd"
                      ? "border-[#0f2950] bg-[#0f2950] text-white shadow-md"
                      : "border-[#dce6f2] bg-[#fafcff] hover:border-[#0f2950]/50"
                  }`}
                >
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                      session.housekeeping_mode === "dnd"
                        ? "bg-white/15 text-sky-200"
                        : "bg-white border border-[#dce6f2] text-[#133466]"
                    }`}
                  >
                    {hkBusy === "dnd" ? <Loader2 size={18} className="animate-spin" /> : <BellOff size={18} />}
                  </span>
                  <div>
                    <div
                      className={`text-[13.5px] font-extrabold ${
                        session.housekeeping_mode === "dnd" ? "text-white" : "text-[#133466]"
                      }`}
                    >
                      Nu deranjați
                    </div>
                    <div
                      className={`text-[11.5px] mt-0.5 ${
                        session.housekeeping_mode === "dnd" ? "text-sky-100/80" : "text-slate-500"
                      }`}
                    >
                      Mod odihnă activ
                    </div>
                  </div>
                </button>
              </div>
            </section>

            {/* ── CARD 3: RAPORTARE PROBLEMĂ RAPIDĂ (APRINDE ROȘU PE HARTA 3D) ── */}
            <section className="rounded-[24px] border border-[#dce6f2] bg-white p-5 shadow-[0_10px_28px_-22px_rgba(15,41,80,0.2)] space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-rose-600">
                    Intervenție rapidă · SLA 30 min
                  </span>
                  <h2 className="m-0 mt-0.5 text-[16.5px] font-extrabold text-[#133466]">
                    Semnalează o problemă în cameră
                  </h2>
                </div>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                  <Wrench size={17} />
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {ISSUE_PRESETS.map((preset, idx) => {
                  const active = selectedPreset === idx;
                  return (
                    <button
                      key={preset.title}
                      type="button"
                      onClick={() => setSelectedPreset(idx)}
                      className={`rounded-xl border px-3 py-2 text-left text-[12px] font-semibold transition cursor-pointer ${
                        active
                          ? "border-rose-300 bg-rose-50 text-rose-800"
                          : "border-[#dce6f2] bg-[#f8fbff] text-[#133466] hover:border-[#0284c7]"
                      }`}
                    >
                      {preset.title}
                    </button>
                  );
                })}
              </div>

              <textarea
                rows={2}
                value={issueNote}
                onChange={(e) => setIssueNote(e.target.value)}
                placeholder="Detalii opționale pentru echipa tehnică (ex: se aude zgomot, nu scade sub 26°C)..."
                className="w-full rounded-xl border border-[#dce6f2] bg-[#fafcff] px-3.5 py-2.5 text-[13px] text-[#133466] placeholder:text-slate-400 outline-none focus:border-[#0284c7] focus:bg-white"
              />

              <button
                type="button"
                disabled={issueBusy}
                onClick={() => void handleReportIssue()}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border-none bg-rose-600 px-4 py-3 text-[13px] font-bold text-white shadow-[0_10px_22px_-12px_rgba(225,29,72,0.75)] hover:bg-rose-700 transition cursor-pointer disabled:opacity-60"
              >
                {issueBusy ? <Loader2 size={15} className="animate-spin" /> : <AlertTriangle size={15} />}
                <span>Trimite alertă urgentă la recepție</span>
              </button>

              {(lastReportedCode || session.open_tickets.length > 0) && (
                <div className="space-y-2 pt-1">
                  <span className="block text-[10.5px] font-bold uppercase tracking-[0.12em] text-slate-400">
                    Sesizări active în camera {session.unit_number}
                  </span>
                  {session.open_tickets.map((t) => (
                    <div
                      key={t.code}
                      className="flex items-center justify-between gap-2 rounded-xl border border-rose-200/80 bg-rose-50/70 px-3 py-2 text-[12px]"
                    >
                      <div className="min-w-0">
                        <span className="font-mono font-bold text-rose-700 mr-1.5">#{t.code}</span>
                        <span className="font-semibold text-[#133466]">{t.title}</span>
                      </div>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[10.5px] font-bold text-rose-700 border border-rose-200 shrink-0">
                        Urgent
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* ── CARD 4: COMANDĂ RAPIDĂ ROOM SERVICE (LIVE KDS) ── */}
            <section className="rounded-[24px] border border-[#dce6f2] bg-white p-5 shadow-[0_10px_28px_-22px_rgba(15,41,80,0.2)] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#0284c7]">
                    Direct în bucătăria KDS
                  </span>
                  <h2 className="m-0 mt-0.5 text-[16.5px] font-extrabold text-[#133466]">
                    Comandă rapidă Room Service
                  </h2>
                </div>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eef6ff] text-[#0284c7]">
                  <UtensilsCrossed size={17} />
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {session.menu.slice(0, 6).map((item) => {
                  const qty = cart[item.id] || 0;
                  return (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between gap-2 rounded-2xl border p-3 transition ${
                        qty > 0
                          ? "border-[#0284c7] bg-[#eef6ff]/65"
                          : "border-[#dce6f2] bg-[#fafcff]"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-[13px] font-bold text-[#133466] leading-snug">
                          {item.name}
                        </div>
                        <div className="mt-0.5 text-[12px] font-extrabold text-[#0284c7] tabular-nums">
                          {item.price.toFixed(0)} RON
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {qty > 0 && (
                          <>
                            <button
                              type="button"
                              onClick={() => adjustQty(item.id, -1)}
                              aria-label={`Scade cantitatea pentru ${item.name}`}
                              className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#dce6f2] bg-white text-[#133466] cursor-pointer"
                            >
                              <Minus size={13} />
                            </button>
                            <span className="min-w-[18px] text-center text-[13px] font-extrabold text-[#133466] tabular-nums">
                              {qty}
                            </span>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => adjustQty(item.id, 1)}
                          aria-label={`Adaugă ${item.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border-none bg-[#0f2950] text-white hover:bg-[#0284c7] transition cursor-pointer"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {cartEntries.length > 0 && (
                <div className="rounded-2xl border border-[#cce3f9] bg-[#f4f9ff] p-3.5 space-y-2.5">
                  <input
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    placeholder="Preferințe livrare (ex: fără gheață, 2 cești)..."
                    className="w-full rounded-xl border border-[#dce6f2] bg-white px-3 py-2 text-[12.5px] text-[#133466] placeholder:text-slate-400 outline-none focus:border-[#0284c7]"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="block text-[10.5px] font-bold uppercase tracking-[0.12em] text-slate-500">
                        Total pe contul camerei
                      </span>
                      <span className="text-[18px] font-extrabold text-[#133466] tabular-nums">
                        {cartTotal.toFixed(0)} RON
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={orderBusy}
                      onClick={() => void handleSendOrder()}
                      className="inline-flex items-center gap-2 rounded-xl border-none bg-[#0f2950] px-4 py-2.5 text-[12.5px] font-bold text-white hover:bg-[#0284c7] transition cursor-pointer disabled:opacity-60"
                    >
                      {orderBusy ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                      <span>Trimite la bucătărie</span>
                    </button>
                  </div>
                </div>
              )}

              {session.recent_orders.length > 0 && (
                <div className="space-y-2 pt-1">
                  <span className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.12em] text-slate-400">
                    <ChefHat size={12} className="text-[#0284c7]" />
                    Comenzile tale active
                  </span>
                  {session.recent_orders.map((ord) => {
                    const st = ORDER_STATUS_LABEL[ord.status] || ORDER_STATUS_LABEL.new;
                    return (
                      <div
                        key={ord.order_code}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#edf3fa] bg-[#fafcff] px-3 py-2 text-[12px]"
                      >
                        <div className="min-w-0">
                          <span className="font-mono font-bold text-[#133466] mr-1.5">
                            #{ord.order_code}
                          </span>
                          <span className="font-semibold text-slate-500 tabular-nums">
                            {ord.total_amount.toFixed(0)} RON
                          </span>
                        </div>
                        <span className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${st.cls}`}>
                          {st.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
