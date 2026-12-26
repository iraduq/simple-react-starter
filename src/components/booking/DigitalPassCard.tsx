import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { CalendarPlus, Check, Copy, KeyRound, Download, Loader2, Home, Smartphone } from "lucide-react";

interface DigitalPassCardProps {
  bookingCode: string;
  qrImageSrc: string;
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
  const rotateX = useSpring(rawRx, { stiffness: 180, damping: 22 });
  const rotateY = useSpring(rawRy, { stiffness: 180, damping: 22 });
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
    rawRy.set((px - 0.5) * 9);
    rawRx.set(-(py - 0.5) * 7);
    setSheen({ x: Math.round(px * 100), y: Math.round(py * 100), active: true });
  };

  const handleLeave = () => {
    rawRx.set(0);
    rawRy.set(0);
    setSheen((prev) => ({ ...prev, active: false }));
  };

  return (
    <div style={{ perspective: 1100 }}>
      <motion.div
        ref={cardRef}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={reduced ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="relative bg-white rounded-3xl shadow-xl shadow-[#0f2950]/12 border-t-4 border-[#0284c7] border-x border-b border-[#dce6f2] overflow-hidden will-change-transform"
      >
        {/* Subtle holographic coastal sheen following pointer */}
        {!reduced && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
            style={{
              opacity: sheen.active ? 1 : 0,
              background: `radial-gradient(320px circle at ${sheen.x}% ${sheen.y}%, rgba(56, 189, 248, 0.14), transparent 65%)`,
            }}
          />
        )}
        <div className="relative z-20 p-6 sm:p-7 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0284c7] mb-1">
          Pass Digital · Hotel Radu
        </p>
        <h3 className="text-xl font-extrabold text-[#133466] mb-5">
          Cod QR pentru check-in
        </h3>

        {qrImageSrc ? (
          <div className="inline-flex p-4 rounded-2xl bg-[#eef6ff] border border-[#cce3f9] shadow-inner mb-5">
            <img
              src={qrImageSrc}
              alt={`Cod QR rezervare ${bookingCode}`}
              className="w-44 h-44 rounded-xl bg-white p-2 shadow-sm"
            />
          </div>
        ) : null}

        {bookingCode ? (
          <div className="rounded-2xl bg-[#0d2c5c]/5 border border-[#0d2c5c]/10 p-4 mb-4">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-500 mb-1">
              Cod rezervare
            </p>
            <div className="flex items-center justify-center gap-2.5">
              <span className="font-mono text-2xl font-extrabold tracking-widest text-[#0d2c5c]">
                {bookingCode}
              </span>
              <button
                type="button"
                onClick={onCopyCode}
                title="Copiază codul rezervării"
                className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-[#0d2c5c] hover:border-[#0d2c5c]/30 transition-colors"
              >
                {copiedCode ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            {copiedCode ? (
              <p className="text-xs text-emerald-600 font-medium mt-1">
                Cod copiat în clipboard!
              </p>
            ) : null}
          </div>
        ) : null}

        {accessPin ? (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 mb-5 flex items-center justify-between text-sm">
            <span className="text-emerald-800 font-medium flex items-center gap-1.5">
              <KeyRound className="w-4 h-4" />
              PIN acces cameră
            </span>
            <span className="font-mono font-bold text-emerald-900 tracking-wider">
              {accessPin}
            </span>
          </div>
        ) : null}

        <div className="space-y-2.5 pt-2">
          {bookingCode ? (
            <Link
              to={`/sejur/${encodeURIComponent(bookingCode)}`}
              className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#0f2950] via-[#13386e] to-[#0284c7] text-white py-3.5 px-5 rounded-xl font-bold hover:brightness-110 transition shadow-md shadow-[#0284c7]/20 no-underline"
            >
              <Smartphone className="w-4 h-4 text-sky-200" />
              Deschide Portalul Mobil al Camerei
            </Link>
          ) : null}

          {bookingCode ? (
            <Link
              to={`/checkin/${encodeURIComponent(bookingCode)}`}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#0f2950] text-white py-3 px-5 rounded-xl font-semibold hover:bg-[#133466] transition-colors no-underline"
            >
              <KeyRound className="w-4 h-4 text-sky-200" />
              Completează Check-in Online
            </Link>
          ) : null}

          {bookingCode ? (
            <button
              type="button"
              onClick={onDownloadInvoice}
              disabled={downloadingPdf}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#eef6ff] text-[#133466] border border-[#cce3f9] py-3 px-5 rounded-xl font-bold hover:bg-sky-100 transition-colors disabled:opacity-60 cursor-pointer"
            >
              {downloadingPdf ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4 text-[#0284c7]" />
              )}
              {downloadingPdf ? "Se generează voucherul..." : "Descarcă Voucher & Factură PDF"}
            </button>
          ) : null}

          {bookingCode && onAddToCalendar ? (
            <button
              type="button"
              onClick={onAddToCalendar}
              className="w-full inline-flex items-center justify-center gap-2 bg-sky-50 text-[#0f2950] border border-sky-200 py-3 px-5 rounded-xl font-semibold hover:bg-sky-100 transition-colors cursor-pointer"
            >
              <CalendarPlus className="w-4 h-4 text-[#0284c7]" />
              Adaugă în calendar (.ics)
            </button>
          ) : null}

          {pdfError ? (
            <p className="text-xs text-rose-600 text-center pt-1">{pdfError}</p>
          ) : null}

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <Link
              to="/profile"
              className="inline-flex items-center justify-center gap-1.5 border border-slate-200 text-slate-700 py-2.5 px-3 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              Rezervările mele
            </Link>
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-1.5 border border-slate-200 text-slate-700 py-2.5 px-3 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              <Home className="w-4 h-4" />
              Acasă
            </Link>
          </div>
        </div>
      </div>
      </motion.div>
    </div>
  );
}
