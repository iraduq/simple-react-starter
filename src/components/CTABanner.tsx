import { Link } from "react-router-dom";
import { ArrowRight, CalendarCheck, PhoneCall, ShieldCheck, Award, KeyRound } from "lucide-react";
import WaveDivider from "./WaveDivider";

const DIRECT_PERKS = [
  { icon: ShieldCheck, label: "Cel mai bun tarif direct" },
  { icon: Award, label: "Puncte VIP la fiecare noapte" },
  { icon: KeyRound, label: "Check-in digital și PIN instant" },
];

export default function CTABanner() {
  return (
    <section className="relative bg-[#081c3b] pt-16 sm:pt-24 pb-32 lg:pb-44 px-4 sm:px-6 lg:px-10 text-center overflow-hidden">
      {/* Seamless coastal twilight glow & subtle dot mesh (zero hard photo seams) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(rgba(226,190,112,0.32) 1px, transparent 1px)",
          backgroundSize: "34px 34px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[340px] rounded-full bg-[#1a4987]/35 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 w-[420px] h-[220px] rounded-full bg-[#c69a3f]/14 blur-[110px]"
      />

      <div className="relative z-10 max-w-[920px] mx-auto">
        <div className="rounded-tl-[56px] rounded-br-[56px] rounded-tr-[20px] rounded-bl-[20px] border border-white/12 bg-white/[0.04] backdrop-blur-md px-6 py-12 sm:px-12 sm:py-16 shadow-[0_30px_80px_-24px_rgba(2,8,20,0.65)]">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#c69a3f]/40 bg-[#c69a3f]/15 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-[#e2be70] mb-6">
            <span className="h-1.5 w-1.5 rounded-full bg-[#e2be70]" />
            Rezervare directă · Fără comisioane
          </span>

          <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2rem,4.2vw,3.25rem)] font-extrabold text-white leading-[1.08] tracking-[-0.03em] max-w-[660px] mx-auto m-0">
            Pregătit pentru următoarea ta vacanță{" "}
            <span className="text-[#e2be70]">la mare</span>?
          </h2>

          <p className="mt-4 text-[15.5px] leading-relaxed text-white/75 font-light max-w-[560px] mx-auto">
            Rezervă direct pe site-ul Hotel Radu pentru cel mai bun tarif
            garantat, puncte VIP de fidelitate și acces digital fără așteptare.
          </p>

          {/* 3 Clean Direct-Booking Perks */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-[12.5px] font-semibold text-white/80">
            {DIRECT_PERKS.map(({ icon: Icon, label }) => (
              <span key={label} className="inline-flex items-center gap-2">
                <Icon size={14} className="text-[#e2be70]" />
                <span>{label}</span>
              </span>
            ))}
          </div>

          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link
              to="/camere"
              className="group inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl bg-[#c69a3f] px-7 py-3.5 text-[13px] font-bold tracking-wide text-[#081c3b] transition-all duration-200 hover:bg-[#d8ad52] shadow-[0_14px_32px_-8px_rgba(198,154,63,0.45)] no-underline"
            >
              <CalendarCheck size={15} />
              <span>Verifică disponibilitatea</span>
              <ArrowRight
                size={15}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>

            <Link
              to="/contact"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/[0.07] px-7 py-3.5 text-[13px] font-semibold text-white transition-colors hover:bg-white/14 no-underline"
            >
              <PhoneCall size={14} className="text-[#e2be70]" />
              <span>Contactează recepția</span>
            </Link>
          </div>
        </div>
      </div>

      {/* ── FLUID WAVE TRANSITION INTO WHITE FOOTER ── */}
      <WaveDivider to="white" variant="a" />
    </section>
  );
}
