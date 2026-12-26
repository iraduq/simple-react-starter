import { useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { Car, Check, Copy, Plane, TrainFront, Sparkles } from "lucide-react";

interface ContactPostcardSectionProps {
  guestName: string;
  guestMessage: string;
}

const ARRIVAL_MODES = [
  {
    icon: Car,
    title: "Cu mașina · A2",
    time: "Parcare privată 24/7",
    detail: "Acces direct din Autostrada Soarelui, cu parcare securizată gratuită și stații EV 22kW.",
  },
  {
    icon: TrainFront,
    title: "Cu trenul · Constanța",
    time: "15 min de gară",
    detail: "La sosirea în Gara Constanța putem programa transfer privat direct la intrarea hotelului.",
  },
  {
    icon: Plane,
    title: "Aeroport M. Kogălniceanu",
    time: "25 min transfer",
    detail: "Zboruri interne și internaționale cu transfer dedicat la cerere prin recepție.",
  },
];

export default function ContactPostcardSection({
  guestName,
  guestMessage,
}: ContactPostcardSectionProps) {
  const reduced = useReducedMotion();
  const [copiedAddr, setCopiedAddr] = useState(false);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(mouseY, [0, 1], [6, -6]), {
    stiffness: 220,
    damping: 24,
  });
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-7, 7]), {
    stiffness: 220,
    damping: 24,
  });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  const handleLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  const copyAddress = () => {
    void navigator.clipboard?.writeText("Strada Mării Nr. 123, Eforie Nord, Constanța, România");
    setCopiedAddr(true);
    window.setTimeout(() => setCopiedAddr(false), 2000);
  };

  const displayMessage =
    guestMessage.trim() ||
    "Abia așteptăm câteva zile liniștite la mare, aproape de plajă. Ne vedem la răsărit!";
  const displaySender = guestName.trim() || "Oaspete Hotel Radu";
  const yearNow = new Date().getFullYear();

  return (
    <div className="mt-14 sm:mt-20 pt-12 sm:pt-16 border-t border-slate-200/75">
      {/* Header with handwritten playful arrow pointing to the live postcard */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10">
        <div>
          <div className="inline-flex items-center gap-2.5 mb-2.5">
            <span className="h-px w-7 bg-[#0284c7]" />
            <span className="text-[10.5px] sm:text-[11px] font-bold tracking-[0.22em] uppercase text-[#0369a1]">
              Carte poștală digitală · Eforie Nord
            </span>
          </div>
          <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(1.55rem,5vw,2.35rem)] font-extrabold leading-[1.1] tracking-[-0.03em] text-[#132f57] m-0">
            Fiecare mesaj ajunge direct la{" "}
            <span className="text-[#0284c7]">malul mării</span>
          </h2>
        </div>

        <div className="hidden md:flex items-center gap-2 select-none" aria-hidden="true">
          <span
            className="text-[22px] leading-none text-[#0f2950] -rotate-2"
            style={{ fontFamily: "'Caveat', cursive", fontWeight: 700 }}
          >
            Scrie în formular și privește cartea poștală
          </span>
          <svg width="36" height="24" viewBox="0 0 36 24" fill="none">
            <path
              d="M4 4 C 16 4, 24 10, 22 20"
              stroke="#0284c7"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeDasharray="4 4"
            />
            <path
              d="M16 15 L22 21 L28 15"
              stroke="#0284c7"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        {/* ── LEFT (7 COLS): 3D INTERACTIVE LIVE COASTAL POSTCARD ── */}
        <div
          className="lg:col-span-7 flex items-center"
          style={{ perspective: 1100 }}
        >
          <motion.div
            onPointerMove={handleMove}
            onPointerLeave={handleLeave}
            style={reduced ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
            className="relative w-full overflow-hidden rounded-[28px] border border-sky-200/90 bg-gradient-to-br from-white via-[#f9fcff] to-[#eef6ff] p-6 sm:p-8 shadow-[0_28px_70px_-28px_rgba(15,41,80,0.28)]"
          >
            {/* Subtle airmail coastal top border stripe */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-1.5"
              style={{
                background:
                  "repeating-linear-gradient(135deg, #0f2950 0px, #0f2950 14px, #ffffff 14px, #ffffff 22px, #0284c7 22px, #0284c7 36px, #ffffff 36px, #ffffff 44px)",
              }}
            />

            {/* Top Row: Postcard Title + Authentic Coastal Stamp & Wavy Postmark */}
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-dashed border-sky-200">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.24em] text-[#0284c7]">
                  <Sparkles size={11} />
                  Carte Poștală · Par Avion
                </span>
                <p className="m-0 mt-1 text-[12px] font-medium text-slate-400">
                  Previzualizare live a mesajului tău către recepție
                </p>
              </div>

              {/* Coastal Stamp + Wavy Ink Postmark */}
              <div className="relative flex items-center shrink-0">
                {/* Wavy postmark cancellation lines */}
                <svg
                  width="92"
                  height="52"
                  viewBox="0 0 92 52"
                  fill="none"
                  aria-hidden="true"
                  className="hidden sm:block -mr-6 opacity-55"
                >
                  <circle
                    cx="26"
                    cy="26"
                    r="21"
                    stroke="#0f2950"
                    strokeWidth="1.2"
                    strokeDasharray="2 2"
                  />
                  <text
                    x="26"
                    y="23"
                    textAnchor="middle"
                    fill="#0f2950"
                    fontSize="6"
                    fontWeight="800"
                    letterSpacing="0.8"
                  >
                    EFORIE
                  </text>
                  <text
                    x="26"
                    y="32"
                    textAnchor="middle"
                    fill="#0284c7"
                    fontSize="6.5"
                    fontWeight="800"
                  >
                    {yearNow}
                  </text>
                  <path
                    d="M46 16 Q 58 11 70 16 T 90 16 M46 25 Q 58 20 70 25 T 90 25 M46 34 Q 58 29 70 34 T 90 34"
                    stroke="#0f2950"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                  />
                </svg>

                {/* Designer Perforated Coastal Postage Stamp */}
                <div className="relative flex h-[74px] w-[62px] flex-col items-center justify-between rounded-lg border-2 border-dashed border-sky-300 bg-gradient-to-b from-[#0f2950] via-[#13386e] to-[#0284c7] p-1.5 text-white shadow-md rotate-2">
                  <span className="text-[7px] font-bold tracking-[0.18em] uppercase text-sky-200">
                    ROMÂNIA
                  </span>
                  <svg width="26" height="22" viewBox="0 0 28 24" fill="none" aria-hidden="true">
                    <circle cx="14" cy="9" r="4" fill="#bae6fd" />
                    <path
                      d="M3 18 Q 9 13 14 18 T 25 18"
                      stroke="#ffffff"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                    <path
                      d="M5 22 Q 10 18 14 22 T 23 22"
                      stroke="#7dd3fc"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="text-[7px] font-extrabold tracking-[0.14em] uppercase text-white">
                    HR 3★
                  </span>
                </div>
              </div>
            </div>

            {/* Postcard Split Body: Left Handwritten Message / Right Destination Address */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-stretch">
              {/* Left: Live Handwritten Message on Ruled Coastal Lines */}
              <div className="sm:col-span-7 flex flex-col justify-between sm:pr-5 sm:border-r sm:border-sky-200/80">
                <div>
                  <span
                    className="block text-[20px] leading-none text-[#0284c7] mb-2"
                    style={{ fontFamily: "'Caveat', cursive", fontWeight: 700 }}
                  >
                    Dragă echipă Hotel Radu,
                  </span>
                  <p
                    className="m-0 min-h-[104px] text-[23px] leading-[1.45] text-[#0f2950] break-words line-clamp-4"
                    style={{
                      fontFamily: "'Caveat', cursive",
                      fontWeight: 600,
                      backgroundImage:
                        "repeating-linear-gradient(to bottom, transparent 0px, transparent 32px, rgba(2,132,199,0.16) 32px, rgba(2,132,199,0.16) 33px)",
                    }}
                  >
                    {displayMessage}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 pt-2">
                  <span
                    className="text-[21px] leading-none text-[#133466] -rotate-1 truncate"
                    style={{ fontFamily: "'Caveat', cursive", fontWeight: 700 }}
                  >
                    — {displaySender}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 shrink-0">
                    {guestMessage.trim() ? "Live" : "Exemplu"}
                  </span>
                </div>
              </div>

              {/* Right: Recipient Address Block + 1-Click Copy */}
              <div className="sm:col-span-5 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <span className="block text-[9.5px] font-extrabold uppercase tracking-[0.22em] text-slate-400">
                    Destinatar
                  </span>
                  <div className="space-y-2 text-[13.5px] text-[#0f2950]">
                    <div className="border-b border-sky-200/80 pb-1.5 font-extrabold tracking-wide">
                      HOTEL RADU ★★★
                    </div>
                    <div className="border-b border-sky-200/80 pb-1.5 font-medium text-slate-600">
                      Strada Mării Nr. 123
                    </div>
                    <div className="border-b border-sky-200/80 pb-1.5 font-medium text-slate-600">
                      Eforie Nord, Constanța
                    </div>
                    <div className="border-b border-sky-200/80 pb-1.5 font-semibold text-[#0284c7] text-[12px] tabular-nums">
                      44.24°N · 28.62°E · România
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={copyAddress}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3.5 py-2 text-[12px] font-bold text-[#0f2950] shadow-2xs hover:border-[#0284c7] hover:text-[#0284c7] transition cursor-pointer"
                >
                  {copiedAddr ? (
                    <>
                      <Check size={13.5} className="text-emerald-600" />
                      <span>Adresă copiată</span>
                    </>
                  ) : (
                    <>
                      <Copy size={13.5} className="text-[#0284c7]" />
                      <span>Copiază adresa</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* ── RIGHT (5 COLS): CLEAN ARRIVAL CONCIERGE CARDS ── */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-3.5">
          {ARRIVAL_MODES.map(({ icon: Icon, title, time, detail }, idx) => (
            <motion.div
              key={title}
              initial={reduced ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="group flex flex-1 items-start gap-4 rounded-[22px] border border-slate-200/85 bg-white p-5 shadow-[0_14px_34px_-22px_rgba(15,41,80,0.18)] transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-[0_22px_44px_-20px_rgba(2,132,199,0.22)]"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky-50 border border-sky-200/80 text-[#0284c7] transition-colors duration-200 group-hover:bg-[#0f2950] group-hover:border-[#0f2950] group-hover:text-sky-200">
                <Icon size={19} strokeWidth={1.9} />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[15px] font-extrabold text-[#0f2950] m-0">
                    {title}
                  </h3>
                  <span className="rounded-full bg-sky-50 border border-sky-200/75 px-2.5 py-0.5 text-[10.5px] font-bold text-[#0369a1]">
                    {time}
                  </span>
                </div>
                <p className="m-0 mt-1.5 text-[13px] text-slate-500 leading-[1.6]">
                  {detail}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
