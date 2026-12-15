import { useEffect, useState, useCallback, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Home,
  KeyRound,
  Lock,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { API_URL } from "../lib/config";
import { apiFetch } from "../lib/api";
import { humanizeError } from "../lib/errorMessages";
import { useToast } from "../components/Toast";
import { type CheckInInfo, calculateRefundMeta } from "../types/checkin";
import CoastalLightBackdrop from "../components/CoastalLightBackdrop";
import WaveDivider from "../components/WaveDivider";
import CheckInHeader from "../components/checkin/CheckInHeader";
import CheckInDetailsGrid from "../components/checkin/CheckInDetailsGrid";
import DigitalSmartLockCard from "../components/checkin/DigitalSmartLockCard";
import CheckInForm from "../components/checkin/CheckInForm";
import CheckInIdentityForm from "../components/checkin/CheckInIdentityForm";
import RefundSection from "../components/checkin/RefundSection";

const CHECKIN_STEPS = [
  {
    num: "01",
    icon: Search,
    title: "Introdu codul rezervării",
    desc: "Găsești codul în emailul de confirmare sau în contul tău Hotel Radu.",
  },
  {
    num: "02",
    icon: ShieldCheck,
    title: "Confirmă sosirea online",
    desc: "Adaugă opțional ora estimată a sosirii sau mențiuni pentru parcare.",
  },
  {
    num: "03",
    icon: KeyRound,
    title: "Primești codul PIN instant",
    desc: "Accesezi direct camera prin clanța inteligentă Smart Lock, 24/7.",
  },
];

function isAccessCodeUnavailable(info: CheckInInfo | null): boolean {
  if (!info) return false;
  const st = (info.status || "").toLowerCase();
  if (st === "cancelled" || st === "completed") return true;
  if (!info.check_out) return false;
  const raw = info.check_out.trim();
  const normalized = /(Z|[+-]\d{2}:\d{2})$/i.test(raw) ? raw : `${raw}Z`;
  const checkoutMs = Date.parse(normalized);
  return !Number.isNaN(checkoutMs) && Date.now() > checkoutMs;
}

export default function CheckIn() {
  const { bookingCode } = useParams<{ bookingCode: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [lookupCode, setLookupCode] = useState("");
  const [loading, setLoading] = useState(Boolean(bookingCode));
  const [submitting, setSubmitting] = useState(false);
  const [info, setInfo] = useState<CheckInInfo | null>(null);
  const [needsIdentity, setNeedsIdentity] = useState(false);
  const [identity, setIdentity] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [pinCopied, setPinCopied] = useState(false);
  const [showKeypadSimulator, setShowKeypadSimulator] = useState(false);
  const [checkinError, setCheckinError] = useState<string | null>(null);
  const [showRefundConfirm, setShowRefundConfirm] = useState(false);
  const [refundReason, setRefundReason] = useState("");
  const [refunding, setRefunding] = useState(false);
  const [refundError, setRefundError] = useState<string | null>(null);

  const fetchInfo = useCallback(async () => {
    if (!bookingCode) {
      setInfo(null);
      setError(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    setInfo(null);
    setNeedsIdentity(false);
    setIdentity("");
    try {
      let res = await fetch(`${API_URL}/api/checkin/${bookingCode}/info`);
      if (res.status === 404)
        res = await fetch(`${API_URL}/checkin/${bookingCode}/info`);
      if (!res.ok) {
        const data: unknown = await res.json().catch(() => ({}));
        const rec = data && typeof data === "object" ? (data as Record<string, unknown>) : {};
        if (rec.code === "checkin_verification_required") {
          setNeedsIdentity(true);
          return;
        }
        if (res.status === 404) {
          setError(
            `Nu găsim rezervarea cu codul ${bookingCode.toUpperCase()}. Verifică codul din emailul de confirmare sau încearcă din nou.`,
          );
          return;
        }
        setError(humanizeError({ status: res.status, body: data }, "checkin").message);
        return;
      }
      const data: CheckInInfo = await res.json();
      setInfo(data);
    } catch (err: unknown) {
      setError(humanizeError(err, "checkin").message);
    } finally {
      setLoading(false);
    }
  }, [bookingCode]);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) await fetchInfo();
    })();
    return () => {
      active = false;
    };
  }, [fetchInfo]);

  const handleVerifyIdentity = async (value: string) => {
    const res = await fetch(`${API_URL}/api/checkin/${bookingCode}/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identity: value }),
    });
    const data: unknown = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(humanizeError({ status: res.status, body: data }, "checkin").message);
    }
    setIdentity(value);
    setInfo(data as CheckInInfo);
    setNeedsIdentity(false);
  };

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookupCode.trim().replace(/^#/, "");
    if (!cleaned) {
      toast("Introdu codul rezervării pentru a continua.", "info");
      return;
    }
    navigate(`/checkin/${encodeURIComponent(cleaned)}`);
  };

  const handlePerformCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingCode) return;
    setSubmitting(true);
    setCheckinError(null);
    try {
      let res = await fetch(`${API_URL}/api/checkin/${bookingCode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guest_notes: notes, identity: identity || null }),
      });
      if (res.status === 404) {
        res = await fetch(`${API_URL}/checkin/${bookingCode}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ guest_notes: notes, identity: identity || null }),
        });
      }
      const data: unknown = await res.json().catch(() => ({}));
      const rec = data && typeof data === "object" ? (data as Record<string, string>) : {};
      if (!res.ok) {
        throw new Error(humanizeError({ status: res.status, body: data }, "checkin").message);
      }
      toast(
        "Self check-in finalizat cu succes! Codul tău PIN este activ.",
        "success",
      );
      setInfo((prev) =>
        prev
          ? {
              ...prev,
              is_checked_in: true,
              access_pin: rec.access_pin,
              unit_number: rec.unit_number || prev.unit_number,
            }
          : null,
      );
    } catch (err: unknown) {
      const msg = humanizeError(err, "checkin").message;
      setCheckinError(msg);
      toast(msg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestRefund = async () => {
    if (!info?.booking_id) return;
    setRefunding(true);
    setRefundError(null);
    try {
      await apiFetch(
        `/bookings/${encodeURIComponent(info.booking_id)}/cancel`,
        {
          method: "POST",
          body: JSON.stringify({
            status: "cancelled",
            cancellation_reason:
              refundReason.trim() ||
              "Anulare solicitată de client în termen de 30 de zile",
          }),
        },
      );
      toast(
        "Rezervarea a fost anulată și rambursarea a fost inițiată automat prin Stripe.",
        "success",
      );
      setShowRefundConfirm(false);
      setInfo((prev) =>
        prev
          ? {
              ...prev,
              status: "cancelled",
              payment_status:
                prev.payment_status === "paid"
                  ? "refunded"
                  : prev.payment_status,
            }
          : null,
      );
    } catch (err: unknown) {
      const msg = humanizeError(err, "checkin").message;
      setRefundError(msg);
      toast(msg, "error");
    } finally {
      setRefunding(false);
    }
  };

  const refundMeta = useMemo(() => calculateRefundMeta(info), [info]);
  const accessUnavailable = useMemo(() => isAccessCodeUnavailable(info), [info]);

  const copyPin = (pin: string) => {
    navigator.clipboard.writeText(pin).catch(() => {});
    setPinCopied(true);
    toast(`Codul PIN ${pin} a fost copiat!`, "success");
    setTimeout(() => setPinCopied(false), 2500);
  };

  return (
    <div className="min-h-screen w-full bg-white text-[#0f2950] font-sans antialiased">
      {/* Twilight Ocean Coastal Hero */}
      <CheckInHeader
        bookingCode={bookingCode}
        isCheckedIn={Boolean(info?.is_checked_in)}
      />

      {/* Main Coastal Light Portal */}
      <section className="relative bg-white overflow-x-clip pt-8 sm:pt-12 pb-32 lg:pb-40">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <CoastalLightBackdrop idPrefix="selfCheckin" />
        </div>

        <div className="relative z-20 mx-auto max-w-[900px] px-4 sm:px-6 lg:px-8">
          {!bookingCode ? (
            /* ── BOOKING CODE LOOKUP PORTAL (/checkin) ── */
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6"
            >
              <div className="overflow-hidden rounded-[28px] bg-white border border-slate-200/85 shadow-[0_24px_64px_-26px_rgba(19,52,102,0.22)]">
                <div className="p-6 sm:p-8 lg:p-10">
                  <div className="inline-flex items-center gap-2 mb-3">
                    <span className="h-[2px] w-4 rounded-full bg-[#0284c7]" />
                    <span className="text-[10.5px] font-bold tracking-[0.2em] uppercase text-[#0369a1]">
                      Identificare rezervare
                    </span>
                  </div>

                  <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[24px] sm:text-[30px] font-extrabold tracking-[-0.025em] text-[#0f2950] leading-tight m-0">
                    Introdu codul tău de rezervare
                  </h2>
                  <p className="mt-2 text-[14px] text-slate-500 max-w-[560px] leading-relaxed m-0">
                    Tastează codul primit pe email după confirmare pentru a
                    finaliza check-in-ul online și a primi cheia digitală Smart
                    Lock.
                  </p>

                  <form
                    onSubmit={handleLookupSubmit}
                    className="mt-6 flex flex-col sm:flex-row gap-3"
                  >
                    <div className="relative flex-1">
                      <KeyRound
                        size={16}
                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#0284c7]"
                      />
                      <input
                        type="text"
                        value={lookupCode}
                        onChange={(e) => setLookupCode(e.target.value)}
                        placeholder="Ex: HR-2026-8421"
                        className="w-full rounded-xl border border-slate-200/90 bg-sky-50/40 pl-11 pr-4 py-3.5 font-mono text-[14px] font-bold tracking-wider text-[#0f2950] placeholder:font-sans placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 outline-none transition focus:bg-white focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/15"
                      />
                    </div>
                    <button
                      type="submit"
                      className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] hover:from-[#133466] hover:to-[#0ea5e9] px-6 py-3.5 text-[13px] font-bold text-white shadow-[0_14px_30px_-10px_rgba(2,132,199,0.55)] transition-all cursor-pointer border-none shrink-0"
                    >
                      <span>Deschide check-in</span>
                      <ArrowRight
                        size={15}
                        className="text-sky-200 transition-transform group-hover:translate-x-0.5"
                      />
                    </button>
                  </form>

                  <div className="mt-5 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-[12.5px]">
                    <span className="text-slate-500">
                      Ai deja cont Hotel Radu? Îți poți vedea toate codurile
                      direct în profil.
                    </span>
                    <Link
                      to="/profile"
                      className="inline-flex items-center gap-1.5 font-bold text-[#0284c7] hover:text-[#0f2950] no-underline transition-colors"
                    >
                      <UserCheck size={14} />
                      <span>Vezi rezervările în Contul Meu →</span>
                    </Link>
                  </div>
                </div>

                {/* 3 Coastal How-It-Works Steps Strip */}
                <div className="grid grid-cols-1 md:grid-cols-3 border-t border-sky-100 bg-sky-50/55 divide-y md:divide-y-0 md:divide-x divide-sky-100">
                  {CHECKIN_STEPS.map(({ num, icon: Icon, title, desc }) => (
                    <div key={num} className="p-5 sm:p-6">
                      <div className="flex items-center justify-between mb-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-sky-200/80 text-[#0284c7] shadow-2xs">
                          <Icon size={16} />
                        </span>
                        <span className="text-[11px] font-extrabold tracking-[0.16em] text-sky-300 tabular-nums">
                          {num}
                        </span>
                      </div>
                      <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[14.5px] font-bold text-[#0f2950] m-0">
                        {title}
                      </h3>
                      <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-500 m-0">
                        {desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          ) : loading ? (
            /* ── LOADING STATE ── */
            <div className="rounded-[28px] border border-slate-200/85 bg-white p-12 sm:p-14 text-center shadow-[0_24px_60px_-26px_rgba(19,52,102,0.18)]">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 border border-sky-200/80 text-[#0284c7]">
                <RefreshCw size={24} className="animate-spin" />
              </div>
              <p className="mt-4 !font-['Plus_Jakarta_Sans',sans-serif] text-[16px] font-bold text-[#0f2950] m-0">
                Verificare rezervare #{bookingCode}…
              </p>
              <p className="mt-1 text-[13px] text-slate-500 m-0">
                Pregătim datele sejurului și statusul cheii Smart Lock.
              </p>
            </div>
          ) : needsIdentity ? (
            <CheckInIdentityForm key={bookingCode} bookingCode={bookingCode} onVerify={handleVerifyIdentity} />
          ) : error ? (
            /* ── ERROR STATE ── */
            <motion.div
              role="alert"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-[28px] border border-rose-200/85 bg-white p-8 sm:p-10 text-center shadow-[0_24px_60px_-26px_rgba(225,29,72,0.14)]"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 border border-rose-200/80 text-rose-600 mb-4">
                <KeyRound size={24} />
              </div>
              <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[22px] font-extrabold text-[#0f2950] m-0">
                Nu găsim rezervarea cu acest cod
              </h2>
              <p className="mt-2 text-[14px] text-slate-500 max-w-md mx-auto m-0">
                {error}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => void fetchInfo()}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0f2950] to-[#0284c7] hover:from-[#133466] hover:to-[#0ea5e9] px-5 py-2.5 text-[12.5px] font-bold text-white shadow-sm transition-all cursor-pointer border-none"
                >
                  <RefreshCw size={14} />
                  <span>Reîncearcă</span>
                </button>
                <Link
                  to="/checkin"
                  className="inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50/75 px-5 py-2.5 text-[12.5px] font-bold text-[#0f2950] hover:bg-sky-100 transition-colors no-underline"
                >
                  <Search size={14} className="text-[#0284c7]" />
                  <span>Alt cod</span>
                </Link>
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-[12.5px] font-semibold text-slate-600 hover:bg-slate-50 transition-colors no-underline"
                >
                  <Home size={14} />
                  <span>Acasă</span>
                </Link>
              </div>
            </motion.div>
          ) : info ? (
            /* ── LOADED BOOKING DIGITAL BOARDING CARD ── */
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6"
            >
              <div className="overflow-hidden rounded-[28px] border border-slate-200/85 bg-white shadow-[0_26px_68px_-26px_rgba(19,52,102,0.22)]">
                {/* Deep Coastal Navy Pass Top Bar */}
                <div className="relative overflow-hidden bg-gradient-to-r from-[#081c3b] via-[#0f2d5c] to-[#0c4a6e] px-6 sm:px-8 py-6 text-white">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-sky-400/20 blur-3xl"
                  />
                  <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.2em] text-sky-200">
                        <Sparkles size={12} />
                        <span>Permis Digital · Hotel Radu</span>
                      </span>
                      <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] mt-1 font-mono text-[22px] sm:text-[26px] font-extrabold tracking-tight text-white m-0">
                        #{info.booking_code}
                      </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border backdrop-blur-sm px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider ${
                          info.status === "cancelled"
                            ? "border-rose-300/40 bg-rose-400/20 text-rose-100"
                            : info.status === "completed" || accessUnavailable
                              ? "border-slate-300/35 bg-white/10 text-slate-200"
                              : "border-emerald-300/35 bg-emerald-400/15 text-emerald-200"
                        }`}
                      >
                        {info.status === "confirmed"
                          ? "Confirmată"
                          : info.status === "checked_in"
                            ? "Check-in activ"
                            : info.status === "completed"
                              ? "Finalizată"
                              : info.status === "cancelled"
                                ? "Anulată"
                                : info.status}
                      </span>
                      {info.is_checked_in && !accessUnavailable && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/40 bg-sky-400/20 backdrop-blur-sm px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-sky-100">
                          <CheckCircle2 size={13} />
                          <span>Check-in Realizat</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Inner White Body */}
                <div className="p-6 sm:p-8">
                  <CheckInDetailsGrid info={info} />

                  {accessUnavailable ? (
                    <div className="rounded-2xl border border-slate-200/90 bg-slate-50/85 p-6 sm:p-7 text-center">
                      <div className="mx-auto mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-500 shadow-2xs">
                        <Lock size={22} />
                      </div>
                      <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[17px] sm:text-[18px] font-extrabold text-[#0f2950] m-0">
                        Codul de acces nu mai este disponibil
                      </h3>
                      <p className="mt-1.5 text-[13.5px] text-slate-500 max-w-md mx-auto leading-relaxed m-0">
                        {info.status === "cancelled"
                          ? "Această rezervare a fost anulată, iar accesul digital Smart Lock a fost dezactivat."
                          : "Sejurul aferent acestei rezervări s-a încheiat, iar codul digital de acces a expirat automat."}
                      </p>
                    </div>
                  ) : info.is_checked_in && info.access_pin ? (
                    <DigitalSmartLockCard
                      accessPin={info.access_pin}
                      unitNumber={info.unit_number}
                      pinCopied={pinCopied}
                      onCopyPin={copyPin}
                      showKeypadSimulator={showKeypadSimulator}
                      onToggleSimulator={() =>
                        setShowKeypadSimulator(!showKeypadSimulator)
                      }
                    />
                  ) : (
                    <CheckInForm
                      notes={notes}
                      setNotes={setNotes}
                      submitting={submitting}
                      checkinError={checkinError}
                      onSubmit={(e) => void handlePerformCheckIn(e)}
                    />
                  )}

                  <RefundSection
                    info={info}
                    refundMeta={refundMeta}
                    showRefundConfirm={showRefundConfirm}
                    setShowRefundConfirm={setShowRefundConfirm}
                    refundReason={refundReason}
                    setRefundReason={setRefundReason}
                    refunding={refunding}
                    refundError={refundError}
                    setRefundError={setRefundError}
                    onRequestRefund={handleRequestRefund}
                  />
                </div>
              </div>

              {/* Clean Footer Navigation Pills */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <Link
                  to="/profile"
                  className="inline-flex items-center gap-2 rounded-full border border-sky-200/90 bg-white/95 px-4 py-2 text-[12.5px] font-bold text-[#0f2950] shadow-xs hover:border-[#0284c7] hover:bg-sky-50 hover:text-[#0284c7] transition-all no-underline"
                >
                  <ArrowLeft size={14} />
                  <span>Înapoi la Contul Meu</span>
                </Link>
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/95 px-4 py-2 text-[12.5px] font-semibold text-slate-600 hover:border-slate-300 hover:text-[#0f2950] transition-all no-underline"
                >
                  <Home size={13.5} />
                  <span>Pagina Principală</span>
                </Link>
              </div>
            </motion.div>
          ) : null}
        </div>

        {/* Seamless wave transition into dark coastal Footer */}
        <WaveDivider to="dark" variant="c" />
      </section>
    </div>
  );
}
