import { motion, useReducedMotion } from "framer-motion";
import { Check, Mail, MapPin, ShieldCheck } from "lucide-react";
import WaveDivider from "../WaveDivider";
import { formatRoShortDate } from "../../types/bookingSuccess";

interface BookingSuccessHeroProps {
  guestName?: string | null;
  guestEmail?: string | null;
  bookingCode?: string | null;
  checkIn?: string | null;
  unitNumber?: string | null;
}

export default function BookingSuccessHero({
  guestName,
  guestEmail,
  bookingCode,
  checkIn,
  unitNumber,
}: BookingSuccessHeroProps) {
  const reduced = useReducedMotion();

  return (
    <section className="relative overflow-hidden bg-[#081c3b] text-white pt-28 pb-24 sm:pt-32 sm:pb-28">
      {/* Atmospheric coastal azure glow & fine nautical contour lines */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 right-[-8%] h-[420px] w-[420px] rounded-full bg-[#0284c7]/28 blur-[120px]" />
        <div className="absolute -bottom-24 left-[-6%] h-[360px] w-[360px] rounded-full bg-[#38bdf8]/18 blur-[110px]" />
        <svg
          viewBox="0 0 1440 420"
          fill="none"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full opacity-[0.16]"
        >
          <path
            d="M-60 310 C220 210, 480 380, 790 250 C1050 145, 1260 220, 1500 130"
            stroke="#38bdf8"
            strokeWidth="1.2"
          />
          <path
            d="M-40 365 C280 270, 560 400, 880 290 C1120 210, 1300 265, 1500 190"
            stroke="#7dd3fc"
            strokeWidth="0.9"
            strokeDasharray="4 8"
          />
        </svg>
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left editorial confirmation message */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="text-center lg:col-span-7 lg:text-left"
          >
            <div className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-sky-300/25 bg-white/[0.07] px-4 py-1.5 text-xs font-medium text-sky-100 backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                {!reduced && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                )}
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              Plată confirmată · Rezervare garantată
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.85rem] lg:leading-[1.12]">
              Mulțumim{guestName ? `, ${guestName}` : ""}!
            </h1>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-sky-100/80 sm:text-base lg:mx-0">
              Sejurul tău la <span className="font-semibold text-white">Hotel Radu</span> este confirmat.
              Am trimis voucherul, factura și permisul QR pe adresa{" "}
              <span className="font-medium text-sky-200 underline decoration-sky-400/50 underline-offset-4">
                {guestEmail || "ta de email"}
              </span>
              .
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs text-sky-200/85 lg:justify-start">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-3 py-1.5">
                <MapPin className="h-3.5 w-3.5 text-sky-300" />
                Eforie Nord · la 150 m de plajă
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-3 py-1.5">
                <Mail className="h-3.5 w-3.5 text-sky-300" />
                Confirmare trimisă instant
              </span>
            </div>
          </motion.div>

          {/* Right architectural confirmation crest */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <div className="mx-auto max-w-md rounded-3xl border border-white/15 bg-white/[0.06] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.28)] backdrop-blur-xl sm:p-6">
              <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
                <div className="flex items-center gap-3.5">
                  <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0284c7] to-[#38bdf8] shadow-lg shadow-sky-500/25">
                    {reduced ? (
                      <Check className="h-6 w-6 text-white stroke-[2.5]" />
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6">
                        <motion.path
                          d="M5 12.5 L9.8 17.2 L19 7.5"
                          stroke="#ffffff"
                          strokeWidth="2.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.55, delay: 0.25, ease: "easeOut" }}
                        />
                      </svg>
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-medium text-sky-200/80">Hotel Radu · Eforie Nord</p>
                    <p className="text-base font-bold text-white">Rezervare activă</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-400/15 px-2.5 py-1 text-xs font-semibold text-emerald-200">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Verificată
                </span>
              </div>

              <div className="mt-4 grid grid-cols-3 divide-x divide-white/10 text-center">
                <div className="px-2">
                  <p className="text-[11px] text-sky-200/70">Cod sejur</p>
                  <p className="mt-1 truncate font-mono text-sm font-bold tracking-wider text-white">
                    {bookingCode ? `#${bookingCode}` : "—"}
                  </p>
                </div>
                <div className="px-2">
                  <p className="text-[11px] text-sky-200/70">Cameră</p>
                  <p className="mt-1 text-sm font-bold text-white">
                    {unitNumber ? `Cam. ${unitNumber}` : "Alocată"}
                  </p>
                </div>
                <div className="px-2">
                  <p className="text-[11px] text-sky-200/70">Sosire</p>
                  <p className="mt-1 text-sm font-bold text-white">
                    {formatRoShortDate(checkIn)}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3.5">
                <span
                  className="text-lg text-sky-200/90"
                  style={{ fontFamily: "'Caveat', cursive" }}
                >
                  Ne vedem curând la mare
                </span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 64 14"
                  fill="none"
                  className="h-3.5 w-16 text-sky-300/75"
                >
                  <path
                    d="M2 8 C12 2, 22 13, 32 7 C42 1, 52 12, 62 6"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <WaveDivider to="white" variant="a" goldAccent={false} />
    </section>
  );
}
