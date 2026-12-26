import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  BellOff,
  CalendarDays,
  Check,
  CheckCircle2,
  ChefHat,
  Copy,
  Download,
  KeyRound,
  Loader2,
  Lock,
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
import CoastalLightBackdrop from "../components/CoastalLightBackdrop";
import WaveDivider from "../components/WaveDivider";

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

interface GuestPortalSession {
  unit_id: string | null;
  unit_number: string | null;
  floor: number | null;
  room_title: string;
  room_state: "alert" | "cleaning" | "occupied" | "free";
  clean_status: string;
  housekeeping_mode: "clean_now" | "dnd" | "normal";
  booking_code: string | null;
  booking_status?: string | null;
  is_checked_in: boolean;
  stay_window?: "before" | "active" | "expired";
  checkin_available_today?: boolean;
  access_unavailable: boolean;
  guest_name: string;
  check_in: string | null;
  check_out: string | null;
  access_pin: string | null;
  wifi: {
    ssid: string;
    password: string;
    security: string;
    qr_payload: string;
  };
  open_tickets: PortalTicket[];
  recent_orders: PortalOrder[];
  menu: PortalMenuItem[];
}

type IssueCategory = "ac" | "plumbing" | "electrical" | "tv_wifi" | "housekeeping" | "noise" | "other";

const ISSUE_PRESETS: { category: IssueCategory; title: string; subtitle: string }[] = [
  { category: "ac", title: "Nu merge aerul condiționat", subtitle: "Climatizare · prioritate urgentă" },
  { category: "plumbing", title: "Lipsă apă caldă sau presiune slabă", subtitle: "Instalații sanitare" },
  { category: "noise", title: "Zgomot deranjant din vecinătate", subtitle: "Confort și recepție" },
  { category: "tv_wifi", title: "Probleme conexiune Wi-Fi sau TV", subtitle: "Suport tehnic IT" },
  { category: "housekeeping", title: "Prosoape sau perne suplimentare", subtitle: "Housekeeping" },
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
  return d.toLocaleDateString("ro-RO", { day: "2-digit", month: "short", year: "numeric" });
}

export default function GuestStayPortal() {
  const { bookingCode } = useParams<{ bookingCode?: string }>();
  const [searchParams] = useSearchParams();
  // Dacă există bookingCode în URL, ignorăm ?unit= ca să rămână blocat strict pe camera rezervării
  const unitParam = bookingCode ? undefined : (searchParams.get("unit") || undefined);
  const { toast } = useToast();

  const [session, setSession] = useState<GuestPortalSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [serviceTab, setServiceTab] = useState<"room_service" | "support">("room_service");

  const [unlocking, setUnlocking] = useState(false);
  const [doorOpen, setDoorOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showWifiQr, setShowWifiQr] = useState(false);

  const [hkBusy, setHkBusy] = useState<string | null>(null);

  const [selectedPreset, setSelectedPreset] = useState<number>(0);
  const [issueNote, setIssueNote] = useState("");
  const [issueBusy, setIssueBusy] = useState(false);

  const [cart, setCart] = useState<Record<string, number>>({});
  const [orderNotes, setOrderNotes] = useState("");
  const [orderBusy, setOrderBusy] = useState(false);

  const [pdfBusy, setPdfBusy] = useState(false);
  const reduced = useReducedMotion();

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
    if (!session || !session.access_pin || !session.unit_number || unlocking) return;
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
    if (!session || !session.unit_number || hkBusy) return;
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
      toast(res.message, "success", { title: "Actualizat live la recepție" });
    } catch (err: unknown) {
      toast(humanizeError(err, "booking").message, "error");
    } finally {
      setHkBusy(null);
    }
  };

  const handleReportIssue = async () => {
    if (!session || !session.unit_number || issueBusy) return;
    const preset = ISSUE_PRESETS[selectedPreset] || ISSUE_PRESETS[0];
    setIssueBusy(true);
    try {
      const res = await apiFetch<{
        ok: boolean;
        ticket_code: string;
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
      setIssueNote("");
      toast(res.message, "warning", { title: `Sesizare #${res.ticket_code} înregistrată` });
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
    if (!session || !session.unit_number || cartEntries.length === 0 || orderBusy) return;
    setOrderBusy(true);
    try {
      const res = await apiFetch<{
        ok: boolean;
        order_code: string;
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
      toast(res.message, "success", { title: `Comandă #${res.order_code} trimisă` });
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

  const checkinTarget = session?.booking_code
    ? `/checkin/${encodeURIComponent(session.booking_code)}`
    : "/checkin";

  const canUseInRoomServices = Boolean(
    session &&
      session.unit_number &&
      session.is_checked_in &&
      session.stay_window === "active" &&
      !session.access_unavailable,
  );

  const lockedReasonText = !session
    ? ""
    : session.access_unavailable
      ? "Sejurul este încheiat sau anulat. Serviciile din cameră nu mai sunt active."
      : session.stay_window === "before"
        ? `Acest serviciu devine activ din ${fmtDateRo(session.check_in)}, imediat după ce finalizezi Self Check-in.`
        : "Finalizează mai întâi Self Check-in Online pentru a confirma cazarea și a activa serviciile din cameră.";

  return (
    <div className="min-h-screen w-full bg-white text-[#0f2950] font-sans antialiased">
      {/* Twilight Ocean Coastal Hero — exact match with /profile & /checkin */}
      <section
        className="relative overflow-hidden pt-28 sm:pt-32 pb-24 sm:pb-28 text-white"
        style={{
          background:
            "radial-gradient(620px 280px at 88% 12%, rgba(56,189,248,0.22), transparent 70%), linear-gradient(135deg, #071936 0%, #0f2950 52%, #0c4a6e 100%)",
        }}
      >
        <div className="relative z-10 mx-auto max-w-[1120px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="inline-flex flex-wrap items-center gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/30 bg-white/10 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.18em] text-sky-100">
                  <Sparkles size={11.5} className="text-sky-300" />
                  Portal Sejur · Hotel Radu
                </span>
                {session && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/30 bg-emerald-400/15 px-3 py-1 text-[11px] font-bold text-emerald-100">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {session.unit_number && session.floor !== null
                      ? `Conectat live · Etaj ${session.floor}`
                      : "Camera se alocă la Self Check-in"}
                  </span>
                )}
              </div>

              <h1 className="!font-['Plus_Jakarta_Sans',sans-serif] m-0 text-[28px] sm:text-[38px] font-extrabold tracking-[-0.03em] leading-tight text-white">
                {session
                  ? session.unit_number
                    ? `Camera ${session.unit_number}`
                    : session.room_title
                  : "Portalul camerei tale"}
              </h1>

              {session && (
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13.5px] text-sky-100/85">
                  <span className="font-semibold text-white">{session.room_title}</span>
                  {session.check_in && session.check_out && (
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays size={14} className="text-sky-300" />
                      {fmtDateRo(session.check_in)} – {fmtDateRo(session.check_out)}
                    </span>
                  )}
                  {session.booking_code && (
                    <span className="font-mono text-[12px] font-bold rounded-md bg-white/10 px-2 py-0.5 text-sky-100">
                      #{session.booking_code}
                    </span>
                  )}
                </div>
              )}
            </div>

            {session && (
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {session.booking_code && (
                  <button
                    type="button"
                    disabled={pdfBusy}
                    onClick={() => void handleDownloadPdf()}
                    className="inline-flex h-[40px] items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 text-[12.5px] font-bold text-white backdrop-blur-md hover:bg-white/20 transition cursor-pointer disabled:opacity-60"
                  >
                    {pdfBusy ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} className="text-sky-200" />}
                    <span>Voucher &amp; Factură PDF</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => void loadSession()}
                  aria-label="Reîmprospătează portalul camerei"
                  className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-xl border border-white/25 bg-white/10 text-white hover:bg-white/20 transition cursor-pointer"
                >
                  <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
                </button>
              </div>
            )}
          </div>
        </div>

        <WaveDivider to="white" goldAccent={false} />
      </section>

      {/* Main Coastal Light Content */}
      <section className="relative bg-white overflow-x-clip pt-4 pb-28 sm:pb-36">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <CoastalLightBackdrop idPrefix="guestStayPortal" />
        </div>

        <div className="relative z-20 mx-auto max-w-[1120px] px-4 sm:px-6 lg:px-8 -mt-12 sm:-mt-14">
          {loading && !session ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" role="status" aria-live="polite">
              <div className="lg:col-span-5 space-y-5">
                <div className="h-52 rounded-[26px] border border-slate-200/80 bg-white animate-pulse" />
                <div className="h-44 rounded-[26px] border border-slate-200/80 bg-white animate-pulse" />
              </div>
              <div className="lg:col-span-7">
                <div className="h-[420px] rounded-[26px] border border-slate-200/80 bg-white animate-pulse" />
              </div>
            </div>
          ) : loadError || !session ? (
            <div
              role="alert"
              className="mx-auto max-w-lg rounded-[28px] border border-slate-200/85 bg-white p-8 sm:p-10 text-center shadow-[0_24px_60px_-26px_rgba(19,52,102,0.18)]"
            >
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 border border-rose-200/80 text-rose-600">
                <AlertTriangle size={24} />
              </div>
              <h2 className="m-0 text-[20px] font-extrabold text-[#0f2950]">
                Nu am putut deschide portalul camerei
              </h2>
              <p className="mt-2 mb-6 text-[13.5px] text-slate-500 leading-relaxed">
                {loadError || "Verifică codul rezervării sau scanează din nou codul QR din cameră."}
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => void loadSession()}
                  className="inline-flex items-center gap-2 rounded-xl border-none bg-gradient-to-r from-[#0f2950] to-[#0284c7] px-5 py-2.5 text-[13px] font-bold text-white cursor-pointer"
                >
                  <RefreshCw size={14} />
                  Încearcă din nou
                </button>
                <Link
                  to="/profile?tab=reservations"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-[13px] font-semibold text-[#0f2950] no-underline hover:bg-slate-50"
                >
                  Rezervările mele
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* ── LEFT COLUMN: ACCES DIGITAL, WI-FI & HOUSEKEEPING ── */}
              <div className="lg:col-span-5 space-y-5">
                {/* 1. Smart Lock Card (STRICT CHECK-IN GATE!) */}
                <div className="rounded-[26px] border border-slate-200/85 bg-white p-6 shadow-[0_20px_50px_-26px_rgba(19,52,102,0.18)] space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#0284c7]">
                        Smart Lock · Acces cameră
                      </span>
                      <h2 className="m-0 mt-0.5 text-[18px] font-extrabold text-[#0f2950]">
                        Cheie digitală &amp; PIN
                      </h2>
                    </div>
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                        session.is_checked_in && session.access_pin
                          ? "border-emerald-200 bg-emerald-50 text-emerald-600"
                          : "border-sky-200 bg-sky-50 text-[#0284c7]"
                      }`}
                    >
                      {session.is_checked_in && session.access_pin ? <KeyRound size={18} /> : <Lock size={18} />}
                    </span>
                  </div>

                  {session.access_unavailable ? (
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-[13px] text-slate-600 leading-relaxed">
                      <div className="font-bold text-[#0f2950] mb-1">Acces digital inactiv</div>
                      Această rezervare este încheiată sau anulată, iar codul PIN de acces a fost dezactivat automat din motive de securitate.
                    </div>
                  ) : session.stay_window === "before" ? (
                    <div className="rounded-2xl border border-[#cce3f9] bg-gradient-to-br from-[#f4f9ff] to-white p-4 space-y-3">
                      <div className="flex items-start gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eef6ff] border border-[#cce3f9] text-[#0284c7]">
                          <CalendarDays size={17} />
                        </span>
                        <div>
                          <div className="text-[14px] font-extrabold text-[#0f2950]">
                            Check-in și PIN disponibile din {fmtDateRo(session.check_in)}
                          </div>
                          <p className="m-0 mt-1 text-[12.5px] text-slate-500 leading-relaxed">
                            Din motive de securitate, codul PIN de 6 cifre se generează exclusiv în ziua sosirii, după ce finalizezi Self Check-in Online.
                          </p>
                        </div>
                      </div>
                      <Link
                        to={checkinTarget}
                        className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#0284c7] hover:text-[#0f2950] no-underline"
                      >
                        <span>Vezi pagina de Self Check-in</span>
                        <ArrowRight size={13} />
                      </Link>
                    </div>
                  ) : !session.is_checked_in || !session.access_pin ? (
                    <div className="rounded-2xl border border-[#cce3f9] bg-gradient-to-br from-[#f4f9ff] to-white p-4 space-y-3.5">
                      <div className="flex items-start gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0f2950] text-sky-200">
                          <ShieldCheck size={17} />
                        </span>
                        <div>
                          <div className="text-[14px] font-extrabold text-[#0f2950]">
                            Codul PIN se activează după Self Check-in
                          </div>
                          <p className="m-0 mt-1 text-[12.5px] text-slate-500 leading-relaxed">
                            Din motive de securitate, cheia digitală și codul PIN de 6 cifre sunt generate abia după confirmarea sosirii.
                          </p>
                        </div>
                      </div>
                      <Link
                        to={checkinTarget}
                        className="group w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0f2950] via-[#13386e] to-[#0284c7] px-4 py-3 text-[13px] font-bold text-white shadow-[0_12px_24px_-12px_rgba(2,132,199,0.6)] hover:brightness-110 transition no-underline"
                      >
                        <KeyRound size={15} className="text-sky-200" />
                        <span>Finalizează Self Check-in Online</span>
                        <ArrowRight size={14} className="text-sky-200 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <button
                        type="button"
                        disabled={unlocking}
                        onClick={() => void handleUnlock()}
                        className={`w-full flex items-center justify-between gap-3 rounded-2xl border-none px-4 py-3.5 text-left transition cursor-pointer ${
                          doorOpen
                            ? "bg-emerald-600 text-white shadow-[0_12px_26px_-12px_rgba(5,150,105,0.65)]"
                            : "bg-gradient-to-r from-[#0f2950] via-[#13386e] to-[#0284c7] text-white shadow-[0_12px_26px_-12px_rgba(2,132,199,0.55)] hover:brightness-110"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
                            {doorOpen && !reduced && (
                              <>
                                <motion.span
                                  aria-hidden="true"
                                  initial={{ scale: 0.9, opacity: 0.7 }}
                                  animate={{ scale: 2.1, opacity: 0 }}
                                  transition={{ duration: 1.1, repeat: Infinity, ease: "easeOut" }}
                                  className="pointer-events-none absolute inset-0 rounded-xl border-2 border-emerald-200"
                                />
                                <motion.span
                                  aria-hidden="true"
                                  initial={{ scale: 0.9, opacity: 0.5 }}
                                  animate={{ scale: 1.75, opacity: 0 }}
                                  transition={{ duration: 1.1, delay: 0.35, repeat: Infinity, ease: "easeOut" }}
                                  className="pointer-events-none absolute inset-0 rounded-xl border border-white/80"
                                />
                              </>
                            )}
                            {unlocking ? (
                              <Loader2 size={18} className="animate-spin" />
                            ) : doorOpen ? (
                              <motion.span
                                initial={reduced ? undefined : { scale: 0.5, rotate: -18 }}
                                animate={{ scale: 1, rotate: 0 }}
                                transition={{ type: "spring", stiffness: 360, damping: 16 }}
                                className="inline-flex"
                              >
                                <CheckCircle2 size={20} />
                              </motion.span>
                            ) : (
                              <LockOpen size={18} />
                            )}
                          </span>
                          <div>
                            <div className="text-[14px] font-extrabold leading-tight">
                              {doorOpen
                                ? `Camera ${session.unit_number} este deblocată`
                                : `Deblochează ușa camerei ${session.unit_number}`}
                            </div>
                            <div className="text-[11.5px] text-sky-100/85 mt-0.5">
                              {doorOpen ? "Se încuie automat în 5 secunde" : "Smart Lock activ · check-in confirmat"}
                            </div>
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#dce6f2] bg-[#f8fbff] px-4 py-3">
                        <div>
                          <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                            Cod PIN tastatură ușă
                          </span>
                          <span className="font-mono text-[18px] font-extrabold tracking-[0.22em] text-[#0f2950]">
                            {session.access_pin}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyText("pin", session.access_pin!, "Codul PIN")}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#dce6f2] bg-white px-3 py-2 text-[12px] font-bold text-[#133466] hover:border-[#0284c7] cursor-pointer"
                        >
                          {copiedKey === "pin" ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} className="text-[#0284c7]" />}
                          <span>{copiedKey === "pin" ? "Copiat" : "Copiază"}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Wi-Fi Compact Strip */}
                  <div className="pt-3 border-t border-slate-100">
                    <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#dce6f2] bg-[#f8fbff] px-3.5 py-3">
                      <div className="min-w-0">
                        <span className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#0284c7]">
                          <Wifi size={12} />
                          Wi-Fi: {session.wifi.ssid}
                        </span>
                        <span className="font-mono text-[13px] font-bold text-[#0f2950] truncate block mt-0.5">
                          {session.wifi.password}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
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

                    {showWifiQr && wifiQrUrl && (
                      <div className="mt-3 rounded-2xl border border-[#cce3f9] bg-[#eef6ff]/55 p-4 text-center">
                        <img
                          src={wifiQrUrl}
                          alt={`Cod QR Wi-Fi ${session.wifi.ssid}`}
                          className="mx-auto h-36 w-36 rounded-xl border border-white bg-white p-2 shadow-xs"
                        />
                        <p className="m-0 mt-2 text-[11.5px] font-semibold text-[#0369a1]">
                          Scanează cu camera telefonului pentru conectare automată
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* 2. Housekeeping Live Switch */}
                <div className="rounded-[26px] border border-slate-200/85 bg-white p-6 shadow-[0_20px_50px_-26px_rgba(19,52,102,0.16)] space-y-4">
                  <div>
                    <span className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#0284c7]">
                      Sincronizare live cu Harta 3D
                    </span>
                    <h2 className="m-0 mt-0.5 text-[18px] font-extrabold text-[#0f2950]">
                      Curățenie și intimitate
                    </h2>
                    <p className="m-0 mt-1 text-[12.5px] text-slate-500">
                      Alegerea ta actualizează instant statusul camerei la recepție și housekeeping.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      disabled={hkBusy !== null || !canUseInRoomServices}
                      onClick={() => void handleHousekeeping("clean_now")}
                      className={`flex flex-col items-start gap-2.5 rounded-2xl border p-4 text-left transition cursor-pointer disabled:opacity-60 ${
                        session.housekeeping_mode === "clean_now"
                          ? "border-[#0284c7] bg-[#eef6ff] ring-2 ring-[#0284c7]/15"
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
                        <div className="text-[13.5px] font-extrabold text-[#0f2950]">
                          Solicită curățenie
                        </div>
                        <div className="text-[11.5px] text-slate-500 mt-0.5">
                          Anunță menajera acum
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      disabled={hkBusy !== null || !canUseInRoomServices}
                      onClick={() => void handleHousekeeping("dnd")}
                      className={`flex flex-col items-start gap-2.5 rounded-2xl border p-4 text-left transition cursor-pointer disabled:opacity-60 ${
                        session.housekeeping_mode === "dnd"
                          ? "border-[#0f2950] bg-[#0f2950] text-white shadow-md"
                          : "border-[#dce6f2] bg-[#fafcff] hover:border-[#0f2950]/50"
                      }`}
                    >
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                          session.housekeeping_mode === "dnd"
                            ? "bg-white/15 text-sky-200"
                            : "bg-white border border-[#dce6f2] text-[#0f2950]"
                        }`}
                      >
                        {hkBusy === "dnd" ? <Loader2 size={18} className="animate-spin" /> : <BellOff size={18} />}
                      </span>
                      <div>
                        <div
                          className={`text-[13.5px] font-extrabold ${
                            session.housekeeping_mode === "dnd" ? "text-white" : "text-[#0f2950]"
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

                  {!canUseInRoomServices && (
                    <p className="m-0 rounded-xl border border-[#dce6f2] bg-[#f8fbff] px-3.5 py-2.5 text-[12px] text-slate-500">
                      {lockedReasonText}
                    </p>
                  )}
                </div>
              </div>

              {/* ── RIGHT COLUMN: ROOM SERVICE KDS & SESIZARE URGENTĂ (CLEAN TABBED STUDIO) ── */}
              <div className="lg:col-span-7 rounded-[26px] border border-slate-200/85 bg-white shadow-[0_20px_50px_-26px_rgba(19,52,102,0.18)] overflow-hidden">
                {/* Clean Coastal Tab Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-[#f8fbff] px-5 sm:px-6 py-4">
                  <div className="inline-flex rounded-xl border border-[#dce6f2] bg-white p-1">
                    <button
                      type="button"
                      onClick={() => setServiceTab("room_service")}
                      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-[12.5px] font-bold transition border-none cursor-pointer ${
                        serviceTab === "room_service"
                          ? "bg-gradient-to-r from-[#0f2950] to-[#0284c7] text-white shadow-xs"
                          : "bg-transparent text-slate-600 hover:text-[#0f2950]"
                      }`}
                    >
                      <UtensilsCrossed size={14} />
                      <span>Room Service</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setServiceTab("support")}
                      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-[12.5px] font-bold transition border-none cursor-pointer ${
                        serviceTab === "support"
                          ? "bg-gradient-to-r from-[#0f2950] to-[#0284c7] text-white shadow-xs"
                          : "bg-transparent text-slate-600 hover:text-[#0f2950]"
                      }`}
                    >
                      <Wrench size={14} />
                      <span>Raportează problemă</span>
                      {session.open_tickets.length > 0 && (
                        <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-extrabold text-white leading-none">
                          {session.open_tickets.length}
                        </span>
                      )}
                    </button>
                  </div>

                  <span className="text-[11.5px] font-semibold text-slate-400">
                    {serviceTab === "room_service"
                      ? "Livrare directă din bucătăria KDS"
                      : "Alertă prioritară către recepție și tehnic"}
                  </span>
                </div>

                {serviceTab === "room_service" ? (
                  <div className="p-5 sm:p-6 space-y-5">
                    <div>
                      <h2 className="m-0 text-[18px] font-extrabold text-[#0f2950]">
                        {session.unit_number
                          ? `Comandă rapidă în camera ${session.unit_number}`
                          : "Comandă rapidă Room Service"}
                      </h2>
                      <p className="m-0 mt-1 text-[13px] text-slate-500">
                        Selectează produsele dorite — comanda intră instant pe ecranul bucătăriei și se adaugă pe contul camerei.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {session.menu.slice(0, 6).map((item) => {
                        const qty = cart[item.id] || 0;
                        return (
                          <div
                            key={item.id}
                            className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 transition ${
                              qty > 0
                                ? "border-[#0284c7] bg-[#eef6ff]/65 shadow-2xs"
                                : "border-[#dce6f2] bg-[#fafcff] hover:border-[#93c5fd]"
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="text-[13.5px] font-bold text-[#0f2950] leading-snug">
                                {item.name}
                              </div>
                              <div className="mt-1 text-[12.5px] font-extrabold text-[#0284c7] tabular-nums">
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
                                    className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#dce6f2] bg-white text-[#0f2950] cursor-pointer"
                                  >
                                    <Minus size={13} />
                                  </button>
                                  <span className="min-w-[20px] text-center text-[13px] font-extrabold text-[#0f2950] tabular-nums">
                                    {qty}
                                  </span>
                                </>
                              )}
                              <button
                                type="button"
                                onClick={() => adjustQty(item.id, 1)}
                                aria-label={`Adaugă ${item.name}`}
                                className="flex h-8 w-8 items-center justify-center rounded-xl border-none bg-[#0f2950] text-white hover:bg-[#0284c7] transition cursor-pointer"
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {cartEntries.length > 0 && (
                      <div className="rounded-2xl border border-[#cce3f9] bg-[#f4f9ff] p-4 space-y-3">
                        <input
                          value={orderNotes}
                          onChange={(e) => setOrderNotes(e.target.value)}
                          placeholder="Mențiuni opționale (ex: fără gheață, 2 cești)..."
                          className="w-full rounded-xl border border-[#dce6f2] bg-white px-3.5 py-2.5 text-[13px] text-[#0f2950] placeholder:text-slate-400 outline-none focus:border-[#0284c7]"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <span className="block text-[10.5px] font-bold uppercase tracking-[0.12em] text-slate-500">
                              Total pe contul camerei
                            </span>
                            <span className="text-[20px] font-extrabold text-[#0f2950] tabular-nums">
                              {cartTotal.toFixed(0)} RON
                            </span>
                          </div>
                          <button
                            type="button"
                            disabled={orderBusy || !canUseInRoomServices}
                            onClick={() => void handleSendOrder()}
                            className="inline-flex items-center gap-2 rounded-xl border-none bg-gradient-to-r from-[#0f2950] to-[#0284c7] px-5 py-2.5 text-[13px] font-bold text-white shadow-sm hover:brightness-110 transition cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
                          >
                            {orderBusy ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                            <span>Trimite comanda la bucătărie</span>
                          </button>
                        </div>
                        {!canUseInRoomServices && (
                          <p className="m-0 text-[12px] font-medium text-[#0369a1]">
                            {lockedReasonText}
                          </p>
                        )}
                      </div>
                    )}

                    {session.recent_orders.length > 0 && (
                      <div className="pt-2 border-t border-slate-100 space-y-2.5">
                        <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                          <ChefHat size={13} className="text-[#0284c7]" />
                          Comenzile tale active
                        </span>
                        {session.recent_orders.map((ord) => {
                          const st = ORDER_STATUS_LABEL[ord.status] || ORDER_STATUS_LABEL.new;
                          return (
                            <div
                              key={ord.order_code}
                              className="flex items-center justify-between gap-2 rounded-xl border border-[#edf3fa] bg-[#fafcff] px-3.5 py-2.5 text-[12.5px]"
                            >
                              <div>
                                <span className="font-mono font-bold text-[#0f2950] mr-2">
                                  #{ord.order_code}
                                </span>
                                <span className="font-semibold text-slate-500 tabular-nums">
                                  {ord.total_amount.toFixed(0)} RON
                                </span>
                              </div>
                              <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${st.cls}`}>
                                {st.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-5 sm:p-6 space-y-5">
                    <div>
                      <h2 className="m-0 text-[18px] font-extrabold text-[#0f2950]">
                        {session.unit_number
                          ? `Semnalează o problemă în camera ${session.unit_number}`
                          : "Semnalează o problemă"}
                      </h2>
                      <p className="m-0 mt-1 text-[13px] text-slate-500">
                        Recepția și echipa tehnică primesc alerta instant (SLA 30 minute), iar camera este evidențiată live pe Harta 3D.
                      </p>
                    </div>

                    {!canUseInRoomServices ? (
                      <div className="rounded-2xl border border-[#cce3f9] bg-gradient-to-br from-[#f4f9ff] to-white p-5 space-y-3.5">
                        <div className="flex items-start gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0f2950] text-sky-200">
                            <Lock size={18} />
                          </span>
                          <div>
                            <div className="text-[14.5px] font-extrabold text-[#0f2950]">
                              Disponibil doar după ce ești cazat
                            </div>
                            <p className="m-0 mt-1 text-[13px] text-slate-500 leading-relaxed">
                              {lockedReasonText}
                            </p>
                          </div>
                        </div>
                        {session.stay_window === "active" && !session.is_checked_in && (
                          <Link
                            to={checkinTarget}
                            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0f2950] to-[#0284c7] px-4 py-2.5 text-[12.5px] font-bold text-white no-underline hover:brightness-110 transition"
                          >
                            <KeyRound size={14} className="text-sky-200" />
                            <span>Finalizează Self Check-in Online</span>
                            <ArrowRight size={13} className="text-sky-200" />
                          </Link>
                        )}
                      </div>
                    ) : (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {ISSUE_PRESETS.map((preset, idx) => {
                            const active = selectedPreset === idx;
                            return (
                              <button
                                key={preset.title}
                                type="button"
                                onClick={() => setSelectedPreset(idx)}
                                className={`rounded-2xl border p-3.5 text-left transition cursor-pointer ${
                                  active
                                    ? "border-rose-300 bg-rose-50/80 ring-2 ring-rose-500/10"
                                    : "border-[#dce6f2] bg-[#fafcff] hover:border-[#0284c7]"
                                }`}
                              >
                                <div className={`text-[13px] font-bold ${active ? "text-rose-900" : "text-[#0f2950]"}`}>
                                  {preset.title}
                                </div>
                                <div className="text-[11.5px] text-slate-500 mt-0.5">{preset.subtitle}</div>
                              </button>
                            );
                          })}
                        </div>

                        <textarea
                          rows={3}
                          value={issueNote}
                          onChange={(e) => setIssueNote(e.target.value)}
                          placeholder="Detalii opționale pentru echipa tehnică (ex: temperatura nu scade sub 26°C)..."
                          className="w-full rounded-2xl border border-[#dce6f2] bg-[#fafcff] px-4 py-3 text-[13px] text-[#0f2950] placeholder:text-slate-400 outline-none focus:border-[#0284c7] focus:bg-white"
                        />

                        <button
                          type="button"
                          disabled={issueBusy}
                          onClick={() => void handleReportIssue()}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border-none bg-rose-600 px-6 py-3 text-[13px] font-bold text-white shadow-[0_10px_22px_-12px_rgba(225,29,72,0.75)] hover:bg-rose-700 transition cursor-pointer disabled:opacity-60"
                        >
                          {issueBusy ? <Loader2 size={15} className="animate-spin" /> : <AlertTriangle size={15} />}
                          <span>Trimite alertă urgentă la recepție</span>
                        </button>
                      </>
                    )}

                    {session.open_tickets.length > 0 && (
                      <div className="pt-2 border-t border-slate-100 space-y-2.5">
                        <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                          Sesizări active pentru camera {session.unit_number}
                        </span>
                        {session.open_tickets.map((t) => (
                          <div
                            key={t.code}
                            className="flex items-center justify-between gap-2 rounded-xl border border-rose-200/80 bg-rose-50/60 px-3.5 py-2.5 text-[12.5px]"
                          >
                            <div className="min-w-0">
                              <span className="font-mono font-bold text-rose-700 mr-2">#{t.code}</span>
                              <span className="font-semibold text-[#0f2950]">{t.title}</span>
                            </div>
                            <span className="rounded-full bg-white px-2.5 py-0.5 text-[10.5px] font-bold text-rose-700 border border-rose-200 shrink-0">
                              Urgent
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
