import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import {
  ArrowRight,
  CalendarPlus,
  Check,
  Copy,
  Download,
  Home,
  KeyRound,
  Loader2,
  Smartphone,
  UserRound,
} from "lucide-react";

interface DigitalPassCardProps {
  bookingCode: string;
  qrImageSrc: string;
  unitNumber?: string | null;
  accessPin?: string | null;
  copiedCode: boolean;
  onCopyCode: () => void;
  downloadingPdf: boolean;
  pdfError: string | null;
  onDownloadInvoice: () => void;
  onAddToCalendar?: () => void;
}

export default function DigitalPassCard({
  bookingCode,
  qrImageSrc,
  unitNumber,
  accessPin,
  copiedCode,
  onCopyCode,
  downloadingPdf,
  pdfError,
  onDownloadInvoice,
  onAddToCalendar,
}: DigitalPassCardProps) {
  const reduced = useReducedMotion();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const rotateX = useSpring(rawRx, { stiffness: 180, damping: 24 });
  const rotateY = useSpring(rawRy, { stiffness: 180, damping: 24 });
  const [sheen, setSheen] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rawRy.set((px - 0.5) * 7);
    rawRx.set(-(py - 0.5) * 5.5);
    setSheen({ x: Math.round(px * 100), y: Math.round(py * 100), active: true });
  };

  const handleLeave = () => {
    rawRx.set(0);
    rawRy.set(0);
    setSheen((prev) => ({ ...prev, active: false }));
  };

  const pinDigits = accessPin ? accessPin.replace(/\s+/g, "").split("") : [];

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
      style={{ perspective: 1100 }}
    >
      <motion.div
        ref={cardRef}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={reduced ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="relative overflow-hidden rounded-[28px] border border-[#dce6f2] bg-white shadow-[0_24px_60px_-24px_rgba(8,28,59,0.18)] will-change-transform"
      >
        {/* Subtle holographic coastal sheen following pointer */}
        {!reduced && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
            style={{
              opacity: sheen.active ? 1 : 0,
              background: `radial-gradient(320px circle at ${sheen.x}% ${sheen.y}%, rgba(56, 189, 248, 0.13), transparent 65%)`,
            }}
          />
        )}

        {/* Boarding pass dark coastal header */}
        <div className="relative z-20 bg-gradient-to-br from-[#081c3b] via-[#0f2950] to-[#133466] px-6 py-5 text-white">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-sky-300">Permis digital de acces</p>
              <h3 className="mt-0.5 text-lg font-bold tracking-tight text-white">
                Hotel Radu · Eforie Nord
              </h3>
            </div>
            <span className="inline-flex shrink-0 items-center rounded-full border border-sky-300/25 bg-white/10 px-3 py-1 text-xs font-semibold text-sky-100">
              {unitNumber ? `Camera ${unitNumber}` : "Acces QR"}
            </span>
          </div>
        </div>

        {/* QR chamber */}
        <div className="relative z-20 px-6 pt-6 pb-5 text-center">
          <p className="text-xs font-medium text-slate-500">
            Scanează sau prezintă codul la sosire
          </p>

          {qrImageSrc ? (
            <div className="relative mx-auto mt-4 inline-flex rounded-2xl border border-[#cce3f9] bg-[#f5f8fc] p-4 shadow-inner">
              {/* Architectural corner viewfinder accents */}
              <span aria-hidden="true" className="absolute top-2 left-2 h-3.5 w-3.5 rounded-tl-md border-t-2 border-l-2 border-[#0284c7]/55" />
              <span aria-hidden="true" className="absolute top-2 right-2 h-3.5 w-3.5 rounded-tr-md border-t-2 border-r-2 border-[#0284c7]/55" />
              <span aria-hidden="true" className="absolute bottom-2 left-2 h-3.5 w-3.5 rounded-bl-md border-b-2 border-l-2 border-[#0284c7]/55" />
              <span aria-hidden="true" className="absolute right-2 bottom-2 h-3.5 w-3.5 rounded-br-md border-r-2 border-b-2 border-[#0284c7]/55" />

              <img
                src={qrImageSrc}
                alt={`Cod QR rezervare ${bookingCode}`}
                className="h-44 w-44 rounded-xl bg-white p-2 shadow-xs"
              />
            </div>
          ) : null}

          {bookingCode ? (
            <div className="mt-5 rounded-2xl border border-[#dce6f2] bg-[#f5f8fc] px-4 py-3.5">
              <p className="text-xs font-medium text-slate-500">Cod rezervare</p>
              <div className="mt-1 flex items-center justify-center gap-2.5">
                <span className="font-mono text-2xl font-extrabold tracking-[0.18em] text-[#081c3b]">
                  {bookingCode}
                </span>
                <button
                  type="button"
                  onClick={onCopyCode}
                  title="Copiază codul rezervării"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#dce6f2] bg-white text-slate-600 transition-colors hover:border-[#0284c7]/40 hover:text-[#081c3b]"
                >
                  {copiedCode ? (
                    <Check className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </div>
              {copiedCode ? (
                <p className="mt-1 text-xs font-medium text-emerald-600">
                  Cod copiat în clipboard
                </p>
              ) : null}
            </div>
          ) : null}

          {pinDigits.length > 0 ? (
            <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50/75 p-3.5">
              <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-emerald-800">
                <KeyRound className="h-3.5 w-3.5" />
                Cod PIN Smart Lock activ
              </div>
              <div className="mt-2.5 flex items-center justify-center gap-1.5">
                {pinDigits.map((digit, index) => (
                  <span
                    key={`${digit}-${index}`}
                    className="flex h-9 w-8 items-center justify-center rounded-lg bg-[#081c3b] font-mono text-base font-bold text-white shadow-xs"
                  >
                    {digit}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {/* Perforated boarding-pass tear line with side notches */}
        <div className="relative z-20 flex items-center" aria-hidden="true">
          <div className="-ml-3 h-6 w-6 rounded-full border border-[#dce6f2] bg-[#f5f8fc]" />
          <div className="mx-2 flex-1 border-t border-dashed border-[#cce3f9]" />
          <div className="-mr-3 h-6 w-6 rounded-full border border-[#dce6f2] bg-[#f5f8fc]" />
        </div>

        {/* Structured action deck */}
        <div className="relative z-20 space-y-2.5 px-6 pt-5 pb-6">
          {bookingCode ? (
            <Link
              to={`/sejur/${encodeURIComponent(bookingCode)}`}
              className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#081c3b] via-[#0f2950] to-[#0284c7] px-5 py-3.5 text-sm font-semibold text-white shadow-md shadow-[#0284c7]/20 transition hover:brightness-110 no-underline"
            >
              <Smartphone className="h-4 w-4 text-sky-200" />
              <span>Deschide portalul camerei</span>
              <ArrowRight className="h-4 w-4 text-sky-200 transition-transform group-hover:translate-x-0.5" />
            </Link>
          ) : null}

          {bookingCode ? (
            <Link
              to={`/checkin/${encodeURIComponent(bookingCode)}`}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#cce3f9] bg-[#eef6ff] px-5 py-3 text-sm font-semibold text-[#0f2950] transition-colors hover:bg-[#e0f0ff] no-underline"
            >
              <KeyRound className="h-4 w-4 text-[#0284c7]" />
              Completează check-in online
            </Link>
          ) : null}

          {bookingCode ? (
            <div className={`grid gap-2.5 pt-0.5 ${onAddToCalendar ? "grid-cols-2" : "grid-cols-1"}`}>
              <button
                type="button"
                onClick={onDownloadInvoice}
                disabled={downloadingPdf}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#dce6f2] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#0f2950] transition-colors hover:border-[#0284c7]/40 hover:bg-[#f5f8fc] disabled:opacity-60"
              >
                {downloadingPdf ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0284c7]" />
                ) : (
                  <Download className="h-3.5 w-3.5 text-[#0284c7]" />
                )}
                <span>{downloadingPdf ? "Se generează..." : "Factură PDF"}</span>
              </button>

              {onAddToCalendar ? (
                <button
                  type="button"
                  onClick={onAddToCalendar}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#dce6f2] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#0f2950] transition-colors hover:border-[#0284c7]/40 hover:bg-[#f5f8fc]"
                >
                  <CalendarPlus className="h-3.5 w-3.5 text-[#0284c7]" />
                  <span>Calendar (.ics)</span>
                </button>
              ) : null}
            </div>
          ) : null}

          {pdfError ? (
            <p className="pt-1 text-center text-xs text-rose-600">{pdfError}</p>
          ) : null}

          {/* Subtle footer navigation links */}
          <div className="flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs font-medium text-slate-500">
            <Link
              to="/profile"
              className="inline-flex items-center gap-1.5 text-slate-600 transition-colors hover:text-[#081c3b] no-underline"
            >
              <UserRound className="h-3.5 w-3.5 text-[#0284c7]" />
              Contul meu și facturi
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-slate-600 transition-colors hover:text-[#081c3b] no-underline"
            >
              <Home className="h-3.5 w-3.5 text-[#0284c7]" />
              Înapoi acasă
            </Link>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
