import { Link } from "react-router-dom";
import { ArrowRight, CalendarCheck, PhoneCall } from "lucide-react";
import WaveDivider from "./WaveDivider";

export default function CTABanner() {
  return (
    <section
      className="relative bg-[#081c3b] pt-16 sm:pt-20 pb-32 lg:pb-40 px-4 sm:px-6 lg:px-10 text-center bg-cover bg-center overflow-hidden"
      style={{
        backgroundImage:
          "linear-gradient(180deg, rgba(8,28,59,0.92) 0%, rgba(13,44,92,0.78) 50%, rgba(8,28,59,0.94) 100%), url(https://images.pexels.com/photos/1174732/pexels-photo-1174732.jpeg?auto=compress&cs=tinysrgb&w=1800&h=700&fit=crop)",
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[300px] rounded-full bg-[#c69a3f]/15 blur-[130px]"
      />

      <div className="relative z-10 max-w-[680px] mx-auto">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#c69a3f]/40 bg-[#c69a3f]/15 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#e2be70] mb-5">
          Rezervare directă · Fără comisioane
        </span>

        <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2rem,4.2vw,3.25rem)] font-extrabold text-white leading-[1.08] tracking-[-0.03em] m-0">
          Pregătit pentru următoarea ta vacanță{" "}
          <span className="text-[#e2be70]">la mare</span>?
        </h2>

        <p className="mt-4 text-[15.5px] leading-relaxed text-white/80 font-light">
          Rezervă direct pe site pentru cel mai bun tarif garantat, puncte VIP
          de fidelitate și check-in digital instant înainte de sosire.
        </p>

        <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3.5">
          <Link
            to="/camere"
            className="group inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl bg-[#c69a3f] px-7 py-3.5 text-[13px] font-bold tracking-wide text-[#081c3b] transition-all duration-200 hover:bg-[#d8ad52] shadow-[0_12px_28px_-8px_rgba(198,154,63,0.45)] no-underline"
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
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/[0.08] backdrop-blur-md px-7 py-3.5 text-[13px] font-semibold text-white transition-colors hover:bg-white/15 no-underline"
          >
            <PhoneCall size={14} className="text-[#e2be70]" />
            <span>Contactează recepția</span>
          </Link>
        </div>
      </div>

      {/* ── FLUID WAVE TRANSITION INTO WHITE FOOTER ── */}
      <WaveDivider to="white" variant="a" />
    </section>
  );
}
