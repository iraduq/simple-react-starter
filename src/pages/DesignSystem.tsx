import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Layers,
  Palette,
  Printer,
  SlidersHorizontal,
  Sparkles,
  Star,
  Type,
  LayoutGrid,
} from "lucide-react";
import WaveDivider from "../components/WaveDivider";
import CoastalLightBackdrop from "../components/CoastalLightBackdrop";

interface ColorSwatch {
  role: string;
  name: string;
  hex: string;
  rgb: string;
  usage: string;
  border?: boolean;
}

const COLOR_SWATCHES: ColorSwatch[] = [
  {
    role: "Primary Dark",
    name: "Coastal Twilight",
    hex: "#081C3B",
    rgb: "8, 28, 59",
    usage: "Fundal Hero, secțiuni nocturne, Footer și valuri SVG de tranziție.",
  },
  {
    role: "Primary Action",
    name: "Deep Marine",
    hex: "#133466",
    rgb: "19, 52, 102",
    usage: "Butoane primare, tab-uri active, badge-uri și iconițe principale.",
  },
  {
    role: "Heading Navy",
    name: "Harbor Ink",
    hex: "#0F2950",
    rgb: "15, 41, 80",
    usage: "Titluri H1–H3 pe fundal alb, logo și texte cu contrast ridicat.",
  },
  {
    role: "Accent Gold",
    name: "Champagne Sand",
    hex: "#C69A3F",
    rgb: "198, 154, 63",
    usage: "Accente editoriale în titluri, stele 3★, detalii premium și VIP.",
  },
  {
    role: "Accent Light",
    name: "Warm Sun",
    hex: "#E2BE70",
    rgb: "226, 190, 112",
    usage: "Text evidențiat pe fundal închis și accente pe butoane/hero.",
  },
  {
    role: "Coastal Highlight",
    name: "Aegean Sky",
    hex: "#BAE6FD",
    rgb: "186, 230, 253",
    usage: "Accente luminoase reci în titlurile de pe secțiunile marine.",
  },
  {
    role: "Surface Pure",
    name: "Gallery White",
    hex: "#FFFFFF",
    rgb: "255, 255, 255",
    usage: "Fundal principal al paginilor, carduri boutique și rame foto.",
    border: true,
  },
  {
    role: "Surface Neutral",
    name: "Mist Slate",
    hex: "#F8FAFC",
    rgb: "248, 250, 252",
    usage: "Câmpuri de formular, chip-uri de specificații și zone secundare.",
    border: true,
  },
  {
    role: "Body Text",
    name: "Slate Ink",
    hex: "#475569",
    rgb: "71, 85, 105",
    usage: "Paragrafe, descrieri și etichete pentru lizibilitate confortabilă.",
  },
];

const SEMANTIC_COLORS = [
  { label: "Disponibil / Confirmat", hex: "#10B981", bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-500" },
  { label: "VIP / Atenție", hex: "#F59E0B", bg: "bg-amber-50", text: "text-amber-700", dot: "bg-amber-500" },
  { label: "Indisponibil / Eroare", hex: "#F43F5E", bg: "bg-rose-50", text: "text-rose-700", dot: "bg-rose-500" },
  { label: "Live / Informație", hex: "#0EA5E9", bg: "bg-sky-50", text: "text-sky-700", dot: "bg-sky-500" },
];

const TYPOGRAPHY_SCALE = [
  {
    level: "Hero Display · H1",
    sample: "Ospitalitate la malul Mării Negre",
    specs: "Plus Jakarta Sans · ExtraBold 800 · clamp(2.2rem, 4.8vw, 4rem) · LH 1.06 · Tracking -0.035em",
    usage: "Header / Hero principal pe Acasă, Camere, Locații, Facilități, Contact",
    className: "text-[clamp(1.9rem,3.4vw,2.75rem)] font-extrabold leading-[1.08] tracking-[-0.035em] text-[#0f2950]",
  },
  {
    level: "Section Title · H2",
    sample: "Spații create pentru liniștea ta",
    specs: "Plus Jakarta Sans · ExtraBold 800 · clamp(1.85rem, 3.8vw, 3.1rem) · LH 1.08 · Tracking -0.03em",
    usage: "Titluri de secțiuni editoriale și titluri de blocuri majore",
    className: "text-[clamp(1.6rem,2.6vw,2.15rem)] font-extrabold leading-[1.1] tracking-[-0.03em] text-[#0f2950]",
  },
  {
    level: "Card & Modal Heading · H3",
    sample: "Cameră Deluxe Vedere la Mare",
    specs: "Plus Jakarta Sans · Bold 700 · 19px – 24px · LH 1.18 · Tracking -0.02em",
    usage: "Carduri de camere, locații, facilități și titluri de formulare",
    className: "text-[20px] sm:text-[22px] font-bold leading-[1.2] tracking-[-0.02em] text-[#0f2950]",
  },
  {
    level: "Eyebrow / Kicker",
    sample: "COLECȚIA DE CAZARE · HOTEL RADU",
    specs: "Plus Jakarta Sans · Bold 700 · 11px · Uppercase · Tracking 0.22em",
    usage: "Supratitluri de context cu linie decorativă fină deasupra H1/H2",
    className: "text-[11px] font-bold uppercase tracking-[0.22em] text-[#9c7624]",
  },
  {
    level: "Body / Paragraf",
    sample: "Fiecare cameră combină lumina naturală a mării, materiale calde și acces digital prin cod PIN într-un cadru intim și rafinat.",
    specs: "Plus Jakarta Sans · Regular 400 · 14.5px – 15.5px · LH 1.75",
    usage: "Descrieri camere, secțiuni informative, conținut legal și formulare",
    className: "text-[15px] font-normal leading-[1.75] text-slate-600 max-w-2xl",
  },
  {
    level: "Prețuri & Statistici (Tabular)",
    sample: "340 lei / noapte   ·   2.400+   ·   98%   ·   4.9 ★",
    specs: "Plus Jakarta Sans · Bold 700 · 20px – 26px · font-variant-numeric: tabular-nums",
    usage: "Tarife cazare, meniu Room Service, rating-uri și indicatori KPI",
    className: "text-[22px] font-bold tracking-[-0.02em] text-[#0f2950] tabular-nums",
  },
];

const RADIUS_TOKENS = [
  { name: "Input & Button", token: "rounded-xl", px: "12px", radiusClass: "rounded-xl", desc: "Câmpuri text, butoane CTA, selectoare" },
  { name: "Inner Tile", token: "rounded-2xl", px: "16px", radiusClass: "rounded-2xl", desc: "Plăcuțe flotante, alerte, carduri info" },
  { name: "Boutique Card", token: "rounded-[26px]", px: "26px", radiusClass: "rounded-[26px]", desc: "Carduri camere, experiențe, locații" },
  { name: "Gallery Frame", token: "rounded-[30px]", px: "30px", radiusClass: "rounded-[30px]", desc: "Rame foto cu margine albă și hartă" },
];

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const, delay },
  }),
};

export default function DesignSystem() {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const copyHex = (hex: string) => {
    navigator.clipboard?.writeText(hex).catch(() => {});
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1800);
  };

  return (
    <div className="relative bg-white text-[#0f2950] min-h-screen overflow-x-hidden">
      {/* ── HERO ── */}
      <section className="relative bg-[#081c3b] overflow-hidden pt-28 sm:pt-36 pb-28 sm:pb-36 z-10 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-[-6%] w-[560px] h-[480px] rounded-full bg-[#2a76cf]/25 blur-[140px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-10 left-[-8%] w-[500px] h-[420px] rounded-full bg-[#c69a3f]/14 blur-[140px]"
        />

        <div className="relative z-10 max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-10 text-center">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.04}
            className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-white/15 bg-white/[0.08] backdrop-blur-md mb-5"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#e2be70]" />
            <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-white/90">
              Brand Guidelines · UI Design System
            </span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.12}
            className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2.2rem,4.8vw,3.9rem)] font-extrabold text-white leading-[1.06] tracking-[-0.035em] max-w-[820px] mx-auto mb-4 m-0"
          >
            Sistemul vizual{" "}
            <span className="text-[#e2be70]">Hotel Radu Mamaia</span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.2}
            className="max-w-[650px] mx-auto text-[15px] sm:text-[16.5px] text-white/80 leading-[1.7] font-light"
          >
            Ghidul complet de identitate vizuală, paletă cromatică, tipografie,
            componente UI și reguli de layout utilizate în întreaga aplicație
            web Hotel Radu.
          </motion.p>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.28}
            className="mt-8 flex flex-wrap items-center justify-center gap-3 print:hidden"
          >
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl bg-white hover:bg-sky-50 text-[#0f2950] px-5 py-3 text-[12.5px] font-bold tracking-wide transition shadow-md cursor-pointer border-none"
            >
              <Printer size={15} className="text-[#133466]" />
              <span>Salvează / Printează PDF</span>
            </button>
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 text-white px-5 py-3 text-[12.5px] font-semibold transition no-underline"
            >
              <ArrowLeft size={15} />
              <span>Înapoi pe site</span>
            </Link>
          </motion.div>
        </div>

        <WaveDivider to="white" variant="a" />
      </section>

      {/* ── MAIN STYLE GUIDE SHEET ── */}
      <section className="relative bg-white pt-14 sm:pt-20 pb-32 lg:pb-44 z-10 overflow-hidden">
        <CoastalLightBackdrop idPrefix="designSystem" />

        <div className="relative z-10 max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-10 space-y-20 sm:space-y-24">
          {/* ── 01 · LOGO & BRAND IDENTITY ── */}
          <div>
            <div className="mb-8">
              <div className="inline-flex items-center gap-2.5 mb-3">
                <span className="h-px w-8 bg-[#c69a3f]" />
                <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#9c7624]">
                  01 · Identitate Vizuală & Logo
                </span>
              </div>
              <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(1.7rem,3vw,2.35rem)] font-extrabold tracking-[-0.03em] text-[#0f2950] m-0">
                Sigla oficială Hotel Radu
              </h2>
              <p className="mt-2 text-[14.5px] text-slate-500 max-w-2xl m-0">
                Wordmark geometric curat în <strong>Plus Jakarta Sans SemiBold (600)</strong>, majuscule cu spațiere extinsă (<code>tracking: 0.2em</code>), însoțit de clasificarea de 3 stele și eticheta geografică <em>HOTEL · MAMAIA</em>.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Light background logo card */}
              <div className="rounded-[26px] border border-slate-200/90 bg-white p-8 sm:p-10 flex flex-col items-center justify-between gap-8 shadow-[0_18px_46px_-24px_rgba(19,52,102,0.14)]">
                <span className="self-start rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                  Pe fundal alb · Navbar / Auth
                </span>
                <div className="flex flex-col items-center gap-1.5 py-4">
                  <span className="text-[11px] tracking-[0.32em] leading-none text-[#c69a3f]">
                    ★ ★ ★
                  </span>
                  <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[24px] font-semibold leading-none tracking-[0.22em] pl-[0.22em] uppercase text-[#132f57]">
                    HOTEL RADU
                  </span>
                  <span className="text-[10px] font-semibold tracking-[0.28em] pl-[0.28em] uppercase text-slate-400">
                    HOTEL · MAMAIA
                  </span>
                </div>
                <div className="w-full pt-4 border-t border-slate-100 flex items-center justify-between text-[12px] text-slate-500">
                  <span>Text: <code>#132F57</code></span>
                  <span>Stele: <code>#C69A3F</code></span>
                </div>
              </div>

              {/* Dark background logo card */}
              <div className="rounded-[26px] border border-[#081c3b] bg-[#081c3b] p-8 sm:p-10 flex flex-col items-center justify-between gap-8 shadow-[0_24px_56px_-22px_rgba(8,28,59,0.5)] text-white">
                <span className="self-start rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-white/80">
                  Pe fundal marin · Hero / Footer
                </span>
                <div className="flex flex-col items-center gap-1.5 py-4">
                  <span className="flex items-center gap-1.5 text-[#e2be70]">
                    <Star size={10} fill="currentColor" strokeWidth={0} />
                    <Star size={10} fill="currentColor" strokeWidth={0} />
                    <Star size={10} fill="currentColor" strokeWidth={0} />
                  </span>
                  <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[24px] font-semibold leading-none tracking-[0.22em] pl-[0.22em] uppercase text-white">
                    HOTEL RADU
                  </span>
                  <span className="text-[10px] font-semibold tracking-[0.28em] pl-[0.28em] uppercase text-white/55">
                    HOTEL · MAMAIA
                  </span>
                </div>
                <div className="w-full pt-4 border-t border-white/10 flex items-center justify-between text-[12px] text-white/65">
                  <span>Text: <code className="text-white">#FFFFFF</code></span>
                  <span>Stele: <code className="text-[#e2be70]">#E2BE70</code></span>
                </div>
              </div>
            </div>
          </div>

          {/* ── 02 · COLOR PALETTE (DESIGNER SWATCH BOARD) ── */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <div className="inline-flex items-center gap-2.5 mb-3">
                  <span className="h-px w-8 bg-[#c69a3f]" />
                  <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#9c7624]">
                    02 · Paletă Cromatică
                  </span>
                </div>
                <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(1.7rem,3vw,2.35rem)] font-extrabold tracking-[-0.03em] text-[#0f2950] m-0">
                  Sistemul de culori Coastal Boutique
                </h2>
                <p className="mt-2 text-[14.5px] text-slate-500 max-w-2xl m-0">
                  Inspirată de albastrul profund al Mării Negre la amurg, albul curat de galerie și accentele discrete de nisip auriu. Apasă pe orice culoare pentru a copia codul HEX.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-slate-400">
                <Palette size={14} className="text-[#133466]" />
                Click pe swatch pentru copiere HEX
              </span>
            </div>

            {/* Designer Swatch Grid — inspired by clean editorial brand boards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {COLOR_SWATCHES.map((swatch) => {
                const isCopied = copiedHex === swatch.hex;
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    onClick={() => copyHex(swatch.hex)}
                    className="group text-left rounded-[24px] border border-slate-200/90 bg-white p-4 shadow-[0_14px_38px_-22px_rgba(19,52,102,0.14)] hover:border-[#133466]/45 hover:shadow-[0_24px_52px_-22px_rgba(19,52,102,0.22)] hover:-translate-y-1 transition-all duration-200 cursor-pointer"
                  >
                    {/* Large Color Swatch Square */}
                    <div
                      style={{ backgroundColor: swatch.hex }}
                      className={`relative h-36 w-full rounded-[18px] mb-4 flex items-end justify-end p-3 transition-transform duration-300 group-hover:scale-[1.01] ${
                        swatch.border ? "border border-slate-200" : ""
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/95 backdrop-blur-md px-2.5 py-1 text-[11px] font-bold text-[#0f2950] shadow-sm">
                        {isCopied ? (
                          <>
                            <Check size={12} className="text-emerald-600" />
                            <span>Copiat!</span>
                          </>
                        ) : (
                          <>
                            <Copy size={11.5} className="text-slate-400 group-hover:text-[#133466]" />
                            <span className="font-mono">{swatch.hex}</span>
                          </>
                        )}
                      </span>
                    </div>

                    {/* Swatch Metadata */}
                    <div className="px-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-slate-400">
                          {swatch.role}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                          RGB({swatch.rgb})
                        </span>
                      </div>
                      <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] mt-1 text-[17px] font-bold text-[#0f2950] m-0">
                        {swatch.name}
                      </h3>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-slate-500 m-0">
                        {swatch.usage}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Semantic Status Palette */}
            <div className="mt-7 rounded-2xl border border-slate-200/85 bg-slate-50/70 p-5">
              <span className="block text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400 mb-3.5">
                Culori Semantice & Stări Live
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {SEMANTIC_COLORS.map((s) => (
                  <button
                    key={s.hex}
                    type="button"
                    onClick={() => copyHex(s.hex)}
                    className={`flex items-center justify-between gap-3 rounded-xl ${s.bg} px-3.5 py-2.5 border border-black/[0.04] cursor-pointer transition hover:opacity-90`}
                  >
                    <span className={`inline-flex items-center gap-2 text-[12.5px] font-bold ${s.text}`}>
                      <span className={`h-2.5 w-2.5 rounded-full ${s.dot}`} />
                      {s.label}
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-slate-500">
                      {copiedHex === s.hex ? "Copiat" : s.hex}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ── 03 · TYPOGRAPHY HIERARCHY ── */}
          <div>
            <div className="mb-8">
              <div className="inline-flex items-center gap-2.5 mb-3">
                <span className="h-px w-8 bg-[#c69a3f]" />
                <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#9c7624]">
                  03 · Tipografie & Ierarhie
                </span>
              </div>
              <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(1.7rem,3vw,2.35rem)] font-extrabold tracking-[-0.03em] text-[#0f2950] m-0">
                Familie de font unificată: Plus Jakarta Sans
              </h2>
              <p className="mt-2 text-[14.5px] text-slate-500 max-w-2xl m-0">
                Alegem un singur font geometric modern pentru întreaga platformă — fără italice și fără cifre decalate — asigurând coerență între titluri, formulare, prețuri și rapoarte.
              </p>
            </div>

            {/* Font specimen banner */}
            <div className="mb-6 rounded-[26px] bg-[#081c3b] text-white p-7 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center shadow-[0_24px_60px_-24px_rgba(8,28,59,0.5)]">
              <div className="lg:col-span-5">
                <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-sky-200 mb-2">
                  <Type size={14} /> Primary Typeface
                </span>
                <p className="!font-['Plus_Jakarta_Sans',sans-serif] text-[34px] sm:text-[42px] font-extrabold leading-none tracking-[-0.03em] m-0">
                  Plus Jakarta Sans
                </p>
                <p className="mt-2 text-[13px] text-white/65 m-0">
                  Google Fonts · Sans-Serif Geometric · Diacritice RO native (Ă Â Î Ș Ț)
                </p>
              </div>
              <div className="lg:col-span-7 flex flex-wrap gap-2.5 lg:justify-end">
                {[
                  { w: "300", label: "Light", cls: "font-light" },
                  { w: "400", label: "Regular", cls: "font-normal" },
                  { w: "500", label: "Medium", cls: "font-medium" },
                  { w: "600", label: "SemiBold", cls: "font-semibold" },
                  { w: "700", label: "Bold", cls: "font-bold" },
                  { w: "800", label: "ExtraBold", cls: "font-extrabold" },
                ].map((weight) => (
                  <div
                    key={weight.w}
                    className="rounded-xl bg-white/10 border border-white/15 px-4 py-3 text-center min-w-[88px]"
                  >
                    <span className={`block text-[22px] leading-none text-white ${weight.cls}`}>
                      Aa
                    </span>
                    <span className="block mt-1.5 text-[10.5px] font-semibold text-white/75">
                      {weight.label}
                    </span>
                    <span className="block text-[10px] font-mono text-sky-200/80">
                      {weight.w}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Typography Scale Table */}
            <div className="rounded-[26px] border border-slate-200/90 bg-white divide-y divide-slate-100 shadow-[0_18px_46px_-24px_rgba(19,52,102,0.14)] overflow-hidden">
              {TYPOGRAPHY_SCALE.map((row) => (
                <div
                  key={row.level}
                  className="p-6 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
                >
                  <div className="lg:col-span-4 space-y-1">
                    <span className="inline-block rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#133466]">
                      {row.level}
                    </span>
                    <p className="text-[12px] font-mono text-slate-400 leading-relaxed m-0 pt-1">
                      {row.specs}
                    </p>
                    <p className="text-[12px] text-slate-500 m-0">
                      <strong>Unde:</strong> {row.usage}
                    </p>
                  </div>
                  <div className="lg:col-span-8">
                    <p className={`!font-['Plus_Jakarta_Sans',sans-serif] m-0 ${row.className}`}>
                      {row.sample}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── 04 · UI COMPONENTS & RADII ── */}
          <div>
            <div className="mb-8">
              <div className="inline-flex items-center gap-2.5 mb-3">
                <span className="h-px w-8 bg-[#c69a3f]" />
                <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#9c7624]">
                  04 · Componente UI & Geometrie
                </span>
              </div>
              <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(1.7rem,3vw,2.35rem)] font-extrabold tracking-[-0.03em] text-[#0f2950] m-0">
                Butoane, inputuri, etichete și raze de colț
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Buttons & Badges showcase */}
              <div className="rounded-[26px] border border-slate-200/90 bg-white p-6 sm:p-8 shadow-[0_18px_46px_-24px_rgba(19,52,102,0.14)] space-y-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400 mb-3.5">
                    <SlidersHorizontal size={13} /> Butoane & CTA
                  </span>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-2 rounded-xl bg-[#133466] text-white px-5 py-3 text-[12.5px] font-semibold shadow-sm">
                      Primar Marine <ArrowRight size={14} className="text-[#e2be70]" />
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-xl bg-[#e2be70] text-[#081c3b] px-5 py-3 text-[12.5px] font-bold">
                      Accent Auriu <ArrowUpRight size={14} />
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white text-[#0f2950] px-5 py-3 text-[12.5px] font-semibold">
                      Secundar Alb
                    </span>
                  </div>
                </div>

                <div className="pt-5 border-t border-slate-100">
                  <span className="block text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400 mb-3">
                    Câmp formular (Input Standard)
                  </span>
                  <input
                    type="text"
                    readOnly
                    value="Strada Mării Nr. 123, Mamaia"
                    className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] px-4 py-3 text-[14px] text-[#0f2950] focus:border-[#133466] focus:bg-white focus:ring-2 focus:ring-[#133466]/10 outline-none"
                  />
                </div>

                <div className="pt-5 border-t border-slate-100">
                  <span className="block text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400 mb-3">
                    Badge-uri & Chip-uri
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 px-3 py-1 text-[11.5px] font-bold text-emerald-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Disponibilă
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[11.5px] font-semibold text-[#133466]">
                      <Sparkles size={12} /> Smart Lock PIN
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#081c3b] px-3 py-1 text-[11.5px] font-bold text-white tabular-nums">
                      <Star size={11} className="fill-[#e2be70] text-[#e2be70]" /> 4.9
                    </span>
                  </div>
                </div>
              </div>

              {/* Border radius & spacing tokens */}
              <div className="rounded-[26px] border border-slate-200/90 bg-white p-6 sm:p-8 shadow-[0_18px_46px_-24px_rgba(19,52,102,0.14)]">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400 mb-4">
                  <Layers size={13} /> Raze de colț & Elevație
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {RADIUS_TOKENS.map((r) => (
                    <div
                      key={r.token}
                      className={`${r.radiusClass} border border-slate-200 bg-slate-50/70 p-4`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[13.5px] font-bold text-[#0f2950]">
                          {r.name}
                        </span>
                        <span className="font-mono text-[11px] font-bold text-[#133466]">
                          {r.px}
                        </span>
                      </div>
                      <code className="text-[11px] text-slate-500">{r.token}</code>
                      <p className="mt-1.5 text-[12px] text-slate-500 m-0 leading-relaxed">
                        {r.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ── 05 · LAYOUT & VISUAL RHYTHM ── */}
          <div>
            <div className="mb-8">
              <div className="inline-flex items-center gap-2.5 mb-3">
                <span className="h-px w-8 bg-[#c69a3f]" />
                <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#9c7624]">
                  05 · Structură, Grilă & Ritm Vizual
                </span>
              </div>
              <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(1.7rem,3vw,2.35rem)] font-extrabold tracking-[-0.03em] text-[#0f2950] m-0">
                Arhitectura paginilor & Alternanța secțiunilor
              </h2>
            </div>

            <div className="rounded-[26px] border border-slate-200/90 bg-white p-6 sm:p-8 shadow-[0_18px_46px_-24px_rgba(19,52,102,0.14)]">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-7">
                {[
                  {
                    title: "Container & Grilă",
                    value: "max-w-[1280px]",
                    desc: "Grilă responsivă pe 12 coloane (Tailwind CSS), margini fluide px-4 / px-6 / px-10.",
                  },
                  {
                    title: "Tranziții Secțiuni",
                    value: "WaveDivider 3-Layer",
                    desc: "Valuri SVG organice pe 3 straturi de opacitate între secțiunile #081C3B și #FFFFFF.",
                  },
                  {
                    title: "Atmosferă & Micro-interacțiuni",
                    value: "Framer Motion",
                    desc: "Animații fade-up line, carduri cu hover lift și fundaluri coastal cu seam-guard pur.",
                  },
                ].map((spec) => (
                  <div
                    key={spec.title}
                    className="rounded-2xl bg-slate-50/80 border border-slate-200/80 p-5"
                  >
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
                      <LayoutGrid size={12.5} className="text-[#133466]" />
                      {spec.title}
                    </span>
                    <p className="mt-1.5 font-mono text-[15px] font-bold text-[#0f2950] m-0">
                      {spec.value}
                    </p>
                    <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-500 m-0">
                      {spec.desc}
                    </p>
                  </div>
                ))}
              </div>

              {/* Visual section alternation map */}
              <div className="rounded-2xl border border-slate-200 overflow-hidden">
                <div className="grid grid-cols-2 sm:grid-cols-6 text-center text-[11px] font-bold uppercase tracking-[0.12em]">
                  <div className="bg-[#081c3b] text-white py-4 px-2">
                    1. Hero
                    <span className="block text-[9.5px] font-mono text-white/60 mt-0.5">#081C3B</span>
                  </div>
                  <div className="bg-white text-[#0f2950] py-4 px-2 border-l border-slate-200">
                    2. Camere
                    <span className="block text-[9.5px] font-mono text-slate-400 mt-0.5">#FFFFFF</span>
                  </div>
                  <div className="bg-[#081c3b] text-white py-4 px-2">
                    3. Experiențe
                    <span className="block text-[9.5px] font-mono text-white/60 mt-0.5">#081C3B</span>
                  </div>
                  <div className="bg-white text-[#0f2950] py-4 px-2 border-l border-slate-200">
                    4. Facilități
                    <span className="block text-[9.5px] font-mono text-slate-400 mt-0.5">#FFFFFF</span>
                  </div>
                  <div className="bg-[#081c3b] text-white py-4 px-2">
                    5. Povestea
                    <span className="block text-[9.5px] font-mono text-white/60 mt-0.5">#081C3B</span>
                  </div>
                  <div className="bg-white text-[#0f2950] py-4 px-2 border-l border-slate-200">
                    6. Hartă → Footer
                    <span className="block text-[9.5px] font-mono text-slate-400 mt-0.5">#FFF → #081C3B</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Seamless wave transition into dark Footer */}
        <WaveDivider to="dark" variant="c" />
      </section>
    </div>
  );
}
