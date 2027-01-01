import { Children, isValidElement, useMemo, type ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import {
  Mail,
  Phone,
  ShieldCheck,
  Check,
  FileText,
  Cookie,
  Scale,
  ListTree,
  ArrowUpRight,
} from "lucide-react";
import WaveDivider from "../WaveDivider";
import CoastalLightBackdrop from "../CoastalLightBackdrop";
import HeroAccentUnderline from "../delight/HeroAccentUnderline";
import { useFiscalSettings } from "../../lib/fiscalSettings";

const LEGAL_NAV = [
  { to: "/termeni-si-conditii", label: "Termeni și condiții", icon: FileText },
  { to: "/confidentialitate", label: "Confidențialitate", icon: ShieldCheck },
  { to: "/cookies", label: "Politica de Cookie", icon: Cookie },
  { to: "/gdpr", label: "Drepturi GDPR", icon: Scale },
];

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const, delay },
  }),
};

function slugifyHeading(title: string): string {
  return (
    "sec-" +
    title
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48)
  );
}

function splitHeroTitle(title: string): { prefix: string; accent: string } {
  const words = title.trim().split(/\s+/);
  if (words.length <= 2) return { prefix: "", accent: title };
  const splitAt = Math.max(1, words.length - 2);
  return {
    prefix: words.slice(0, splitAt).join(" ") + " ",
    accent: words.slice(splitAt).join(" "),
  };
}

export function LegalSection({
  title,
  icon,
  children,
}: {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
}) {
  const id = slugifyHeading(title);

  return (
    <section
      id={id}
      className="group scroll-mt-28 rounded-[26px] border border-slate-200/85 bg-white p-6 sm:p-8 shadow-[0_14px_38px_-24px_rgba(15,41,80,0.14)] transition-all duration-200 hover:border-sky-200/90 hover:shadow-[0_20px_48px_-24px_rgba(2,132,199,0.18)]"
    >
      <div className="flex items-start gap-4 sm:gap-5">
        {icon && (
          <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-50 to-sky-100/70 border border-sky-200/80 text-[#0284c7] transition-all duration-200 group-hover:bg-[#0f2950] group-hover:from-[#0f2950] group-hover:to-[#13386e] group-hover:border-[#0f2950] group-hover:text-sky-200">
            {icon}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18.5px] sm:text-[21px] font-extrabold leading-snug tracking-[-0.02em] text-[#0f2950] m-0">
            {title}
          </h2>
          <div className="mt-3.5 space-y-3.5 text-[14.5px] leading-[1.82] text-slate-600 font-normal [&_strong]:font-bold [&_strong]:text-[#0f2950] [&_code]:rounded-lg [&_code]:bg-[#eef6ff] [&_code]:border [&_code]:border-[#cce3f9] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[12.5px] [&_code]:font-mono [&_code]:text-[#0369a1]">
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
          className="flex items-start gap-3 text-[14px] sm:text-[14.5px] leading-[1.76] text-slate-600"
        >
          <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-lg bg-[#eef6ff] border border-[#cce3f9] text-[#0284c7]">
            <Check size={12} strokeWidth={2.6} />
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
  const reduced = useReducedMotion();
  const { settings: fiscal } = useFiscalSettings();
  const { scrollYProgress } = useScroll();
  const progressScale = useSpring(scrollYProgress, { stiffness: 180, damping: 30 });

  const tocItems = useMemo(() => {
    const items: { id: string; title: string }[] = [];
    Children.forEach(children, (child) => {
      if (isValidElement<{ title?: string }>(child) && typeof child.props?.title === "string") {
        items.push({
          id: slugifyHeading(child.props.title),
          title: child.props.title,
        });
      }
    });
    return items;
  }, [children]);

  const { prefix, accent } = useMemo(() => splitHeroTitle(title), [title]);

  return (
    <div className="relative bg-white text-[#0f2950] min-h-screen overflow-x-clip">
      {/* Subtle fixed coastal reading progress bar */}
      {!reduced && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX: progressScale, transformOrigin: "0% 50%" }}
          className="fixed top-0 inset-x-0 z-50 h-[3px] bg-gradient-to-r from-[#0f2950] via-[#0284c7] to-[#38bdf8]"
        />
      )}

      {/* ── UNIFIED COASTAL HERO (MATCHING CONTACT / ROOMS / PLACES) ── */}
      <section className="relative bg-[#081c3b] overflow-hidden pt-28 sm:pt-36 pb-28 sm:pb-36 z-10 text-white">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <motion.img
            src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1800&q=85"
            alt=""
            aria-hidden="true"
            animate={reduced ? undefined : { scale: [1.02, 1.07, 1.02] }}
            transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
            className="h-full w-full object-cover saturate-[0.74] opacity-40"
          />
          <div className="absolute inset-0 bg-[#081c3b]/60 mix-blend-multiply" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#061630]/88 via-[#081c3b]/58 to-[#081c3b]/96" />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              "radial-gradient(680px 340px at 50% 30%, rgba(56,189,248,0.18), transparent 72%)",
          }}
        />

        <div className="relative z-10 max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-10 text-center">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.04}
            className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-sky-200/20 bg-white/[0.08] backdrop-blur-sm mb-5"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#38bdf8]" />
            <span className="text-[10.5px] sm:text-[11px] font-bold tracking-[0.2em] uppercase text-sky-100">
              Cadru legal · Hotel Radu
            </span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.12}
            className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2rem,4.4vw,3.55rem)] font-extrabold text-white leading-[1.1] tracking-[-0.035em] max-w-[860px] mx-auto mb-4 m-0"
          >
            {prefix}
            <HeroAccentUnderline delay={0.38}>{accent}</HeroAccentUnderline>
          </motion.h1>

          {subtitle && (
            <motion.p
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.2}
              className="max-w-[660px] mx-auto text-[14.5px] sm:text-[16px] text-sky-100/80 leading-[1.7] font-normal"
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
              className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[12px] font-medium text-sky-100/80"
            >
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-[#38bdf8]" />
                Actualizat: {lastUpdated}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Scale size={14} className="text-[#38bdf8]" />
                {fiscal.company_name || "SC Hotel Radu Hospitality SRL"} ·{" "}
                {fiscal.company_cui || "RO45812930"}
              </span>
            </motion.div>
          )}
        </div>

        <WaveDivider to="white" variant="a" goldAccent={false} />
      </section>

      {/* ── MAIN EDITORIAL 2-COLUMN CONTENT ── */}
      <section className="relative bg-white pt-10 sm:pt-14 pb-32 lg:pb-44 z-10 overflow-x-clip">
        <CoastalLightBackdrop idPrefix="legalPage" />

        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
          {/* Mobile / Tablet Horizontal Legal Document Switcher */}
          <nav
            aria-label="Documente legale"
            className="lg:hidden mb-8 flex flex-wrap items-center justify-center gap-2 pb-5 border-b border-slate-200/80"
          >
            {LEGAL_NAV.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-[12.5px] font-bold transition-all duration-200 no-underline ${
                    isActive
                      ? "bg-gradient-to-r from-[#0f2950] via-[#13386e] to-[#0284c7] text-white border-transparent shadow-[0_10px_24px_-10px_rgba(2,132,199,0.5)]"
                      : "bg-white border-slate-200 text-slate-600 hover:border-sky-300 hover:text-[#0f2950]"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={14}
                      className={isActive ? "text-sky-200" : "text-[#0284c7]"}
                    />
                    <span>{label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* ── LEFT STICKY SIDEBAR (DOCUMENT NAV + LIVE TOC + DPO CARD) ── */}
            <aside className="hidden lg:flex lg:col-span-4 flex-col gap-5 sticky top-28">
              {/* Document Switcher */}
              <div className="rounded-[24px] border border-slate-200/85 bg-white p-4 shadow-[0_14px_38px_-24px_rgba(15,41,80,0.14)]">
                <span className="block px-2.5 pb-2.5 text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#0284c7]">
                  Documente legale
                </span>
                <nav aria-label="Documente legale" className="flex flex-col gap-1.5">
                  {LEGAL_NAV.map(({ to, label, icon: Icon }) => (
                    <NavLink
                      key={to}
                      to={to}
                      className={({ isActive }) =>
                        `group flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-[13px] font-bold transition-all duration-200 no-underline ${
                          isActive
                            ? "bg-gradient-to-r from-[#0f2950] via-[#13386e] to-[#0284c7] text-white shadow-[0_10px_24px_-12px_rgba(2,132,199,0.55)]"
                            : "text-slate-600 hover:bg-[#f4f9ff] hover:text-[#0f2950]"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span className="inline-flex items-center gap-2.5 min-w-0">
                            <Icon
                              size={15}
                              className={isActive ? "text-sky-200 shrink-0" : "text-[#0284c7] shrink-0"}
                            />
                            <span className="truncate">{label}</span>
                          </span>
                          <ArrowUpRight
                            size={14}
                            className={
                              isActive
                                ? "text-sky-200 shrink-0"
                                : "text-slate-300 group-hover:text-[#0284c7] shrink-0"
                            }
                          />
                        </>
                      )}
                    </NavLink>
                  ))}
                </nav>
              </div>

              {/* Interactive Table of Contents */}
              {tocItems.length > 0 && (
                <div className="rounded-[24px] border border-slate-200/85 bg-[#fafcff] p-5 shadow-[0_14px_38px_-24px_rgba(15,41,80,0.12)]">
                  <div className="flex items-center gap-2 pb-3 mb-3 border-b border-slate-200/75">
                    <ListTree size={14} className="text-[#0284c7]" />
                    <span className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#0f2950]">
                      Cuprins pagină
                    </span>
                  </div>
                  <ul className="m-0 p-0 list-none space-y-1.5">
                    {tocItems.map((item) => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          className="group flex items-start gap-2 rounded-lg px-2 py-1.5 text-[12.5px] font-medium text-slate-600 hover:bg-white hover:text-[#0284c7] transition-colors no-underline"
                        >
                          <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-sky-300 group-hover:bg-[#0284c7] shrink-0 transition-colors" />
                          <span className="leading-snug line-clamp-2">{item.title}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Subtle handwritten transparency reassurance */}
              <div className="px-3 flex items-center gap-2.5 select-none" aria-hidden="true">
                <svg width="24" height="12" viewBox="0 0 26 12" fill="none" className="shrink-0">
                  <path
                    d="M2 6 Q 8 2 14 6 T 24 6"
                    stroke="#0284c7"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                  />
                </svg>
                <span
                  className="text-[21px] leading-none text-[#0f2950] -rotate-1"
                  style={{ fontFamily: "'Caveat', cursive", fontWeight: 700 }}
                >
                  Clar, transparent, fără litere mici
                </span>
              </div>
            </aside>

            {/* ── RIGHT READING COLUMN ── */}
            <div className="lg:col-span-8">
              <div className="space-y-5 sm:space-y-6">{children}</div>

              {/* Unified Coastal Ocean DPO Support Banner */}
              <div
                className="relative mt-10 sm:mt-12 overflow-hidden rounded-[28px] border border-sky-300/25 px-6 py-9 sm:px-10 sm:py-11 text-center shadow-[0_24px_60px_-22px_rgba(8,28,59,0.42)]"
                style={{
                  background:
                    "radial-gradient(280px 180px at 94% 0%, rgba(125,211,252,0.24), transparent 72%), linear-gradient(135deg, #081c3b 0%, #12386e 58%, #026cac 100%)",
                }}
              >
                <div className="relative z-10">
                  <div className="inline-flex items-center gap-2 mb-3">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                    </span>
                    <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#7dd3fc] m-0">
                      Juridic și DPO · Hotel Radu
                    </p>
                  </div>
                  <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(1.4rem,3vw,2rem)] font-extrabold tracking-[-0.025em] text-white leading-tight m-0">
                    Ai întrebări privind{" "}
                    <span className="text-sky-200">drepturile tale legale</span>?
                  </h3>
                  <p className="mx-auto mt-3 max-w-[520px] text-[14.5px] leading-relaxed text-sky-100/80 font-normal">
                    Responsabilul nostru cu Protecția Datelor (DPO) și recepția
                    Hotelului Radu îți stau la dispoziție pentru orice lămurire.
                  </p>
                  <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <a
                      href="mailto:privacy@hotelradu.ro"
                      className="inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl bg-white hover:bg-sky-50 text-[#081c3b] px-6 py-3.5 text-[12.5px] font-bold tracking-[0.03em] no-underline transition-colors shadow-[0_12px_28px_-10px_rgba(0,0,0,0.45)]"
                    >
                      <Mail size={15} className="text-[#0284c7]" /> privacy@hotelradu.ro
                    </a>
                    <a
                      href="tel:+40721234567"
                      className="inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 text-white px-6 py-3.5 text-[12.5px] font-semibold tracking-[0.03em] no-underline transition-colors"
                    >
                      <Phone size={15} className="text-[#7dd3fc]" /> +40 721 234 567
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Fluid wave transition into dark Footer */}
        <WaveDivider to="dark" variant="c" goldAccent={false} />
      </section>
    </div>
  );
}
