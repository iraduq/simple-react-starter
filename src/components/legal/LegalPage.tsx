import { useEffect, useRef, type ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Mail,
  Phone,
  ShieldCheck,
  Check,
  FileText,
  Cookie,
  Scale,
} from "lucide-react";
import WaveDivider from "../WaveDivider";
import CoastalLightBackdrop from "../CoastalLightBackdrop";

const LEGAL_NAV = [
  { to: "/termeni-si-conditii", label: "Termeni și condiții", icon: FileText },
  { to: "/confidentialitate", label: "Confidențialitate", icon: ShieldCheck },
  { to: "/cookies", label: "Cookie-uri", icon: Cookie },
  { to: "/gdpr", label: "GDPR", icon: Scale },
];

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const, delay },
  }),
};

export function LegalSection({
  title,
  icon,
  children,
}: {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[24px] border border-slate-200/85 bg-white p-6 sm:p-8 shadow-[0_12px_34px_-22px_rgba(8,28,59,0.12)]">
      <div className="flex items-start gap-4 sm:gap-5">
        {icon && (
          <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f8f6f1] border border-[#e7dfd0] text-[#9c7624]">
            {icon}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18.5px] sm:text-[21px] font-bold leading-snug tracking-[-0.02em] text-[#132f57] m-0">
            {title}
          </h2>
          <div className="mt-3.5 space-y-3.5 text-[14.5px] leading-[1.8] text-slate-600 font-normal [&_strong]:font-semibold [&_strong]:text-[#132f57] [&_code]:rounded-md [&_code]:bg-[#f8f6f1] [&_code]:border [&_code]:border-[#e7dfd0] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[13px] [&_code]:text-[#132f57]">
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}

export function LegalList({ items }: { items: string[] }) {
  return (
    <ul className="m-0 mt-3.5 space-y-2.5 list-none p-0">
      {items.map((it) => (
        <li
          key={it}
          className="flex items-start gap-3 text-[14px] sm:text-[14.5px] leading-[1.75] text-slate-600"
        >
          <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-lg bg-[#f8f6f1] border border-[#e7dfd0] text-[#9c7624]">
            <Check size={12} strokeWidth={2.5} />
          </span>
          <span className="break-words">{it}</span>
        </li>
      ))}
    </ul>
  );
}

export default function LegalPage({
  title,
  subtitle,
  lastUpdated,
  children,
}: {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  lastUpdated?: string;
  children: ReactNode;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (v) {
      v.play().catch(() => {});
    }
  }, []);

  return (
    <div className="relative bg-white text-[#132f57] min-h-screen overflow-x-hidden">
      {/* ── UNIFIED MODERN COASTAL HERO ── */}
      <section className="relative bg-[#081c3b] overflow-hidden pt-28 sm:pt-36 pb-28 sm:pb-36 z-10 text-white">
        <div className="absolute inset-0 z-0">
          <video
            ref={videoRef}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster="/hero-poster.jpg"
            className="h-full w-full object-cover scale-[1.02] saturate-[0.72] opacity-55"
          >
            <source src="/hero-bg.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-[#081c3b]/55 mix-blend-multiply" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#061630]/85 via-[#081c3b]/55 to-[#081c3b]/95" />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[360px] rounded-full bg-[#c69a3f]/12 blur-[140px] z-[1]"
        />

        <div className="relative z-10 max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-10 text-center">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.04}
            className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-white/15 bg-white/[0.08] backdrop-blur-md mb-5"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#e2be70]" />
            <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-white/90">
              Cadru legal · Hotel Radu Mamaia
            </span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.12}
            className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2rem,4.4vw,3.45rem)] font-extrabold text-white leading-[1.08] tracking-[-0.03em] max-w-[820px] mx-auto mb-4 m-0"
          >
            {title}
          </motion.h1>

          {subtitle && (
            <motion.p
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.2}
              className="max-w-[660px] mx-auto text-[14.5px] sm:text-[16px] text-white/80 leading-[1.7] font-light"
            >
              {subtitle}
            </motion.p>
          )}

          {lastUpdated && (
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.26}
              className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[12px] font-medium text-white/75"
            >
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-[#e2be70]" />
                Actualizat: {lastUpdated}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Scale size={14} className="text-[#e2be70]" />
                SC HOTEL RADU SRL · RO 46192045
              </span>
            </motion.div>
          )}
        </div>

        <WaveDivider to="white" variant="a" />
      </section>

      {/* ── MAIN CONTENT ── */}
      <section className="relative bg-white pt-10 sm:pt-14 pb-32 lg:pb-44 z-10 overflow-hidden">
        <CoastalLightBackdrop idPrefix="legalPage" />
        <div className="relative z-10 max-w-[980px] mx-auto px-4 sm:px-6 lg:px-10">
          {/* Quick Legal Navigation Tabs */}
          <nav
            aria-label="Documente legale"
            className="mb-10 flex flex-wrap items-center justify-center gap-2 pb-6 border-b border-slate-200/80"
          >
            {LEGAL_NAV.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-[12.5px] font-bold tracking-[0.02em] transition-all duration-200 no-underline ${
                    isActive
                      ? "bg-[#133466] text-white border-[#133466] shadow-[0_10px_24px_-10px_rgba(19,52,102,0.45)]"
                      : "bg-white border-slate-200 text-slate-600 hover:border-[#133466]/40 hover:text-[#132f57]"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={14}
                      className={isActive ? "text-[#e2be70]" : "text-[#9c7624]"}
                    />
                    <span>{label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Document Sections */}
          <div className="space-y-5 sm:space-y-6">{children}</div>

          {/* Modern DPO Support Banner */}
          <div className="relative mt-12 sm:mt-14 overflow-hidden rounded-[28px] bg-[#081c3b] border border-[#e2be70]/30 px-6 py-10 sm:px-12 sm:py-12 text-center shadow-[0_24px_60px_-22px_rgba(8,28,59,0.45)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 right-[-5%] w-72 h-72 rounded-full bg-[#c69a3f]/15 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 left-[-5%] w-64 h-64 rounded-full bg-[#2a76cf]/20 blur-3xl"
            />

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 mb-3">
                <span className="h-1.5 w-1.5 rounded-full bg-[#e2be70]" />
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#e2be70] m-0">
                  Juridic și DPO · Hotel Radu
                </p>
              </div>
              <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(1.45rem,3vw,2.05rem)] font-extrabold tracking-[-0.025em] text-white leading-tight m-0">
                Ai întrebări privind{" "}
                <span className="text-[#e2be70]">drepturile tale legale</span>?
              </h3>
              <p className="mx-auto mt-3 max-w-[520px] text-[14.5px] leading-relaxed text-white/75 font-light">
                Responsabilul nostru cu Protecția Datelor (DPO) și recepția
                Hotelului Radu îți stau la dispoziție pentru orice lămurire.
              </p>
              <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
                <a
                  href="mailto:privacy@hotelradu.ro"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl bg-[#e2be70] hover:bg-[#ecd08e] text-[#081c3b] px-6 py-3.5 text-[12.5px] font-bold tracking-[0.04em] no-underline transition-colors shadow-sm"
                >
                  <Mail size={15} /> privacy@hotelradu.ro
                </a>
                <a
                  href="tel:+40721234567"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl border border-white/25 bg-white/[0.08] hover:border-[#e2be70] hover:bg-white/[0.14] text-white px-6 py-3.5 text-[12.5px] font-semibold tracking-[0.04em] no-underline transition-colors"
                >
                  <Phone size={15} className="text-[#e2be70]" /> +40 721 234 567
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Fluid wave transition into dark Footer */}
        <WaveDivider to="dark" variant="c" />
      </section>
    </div>
  );
}
