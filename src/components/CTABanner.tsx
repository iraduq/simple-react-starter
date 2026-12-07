import { Link } from "react-router-dom";
import { ArrowRight, CalendarCheck, PhoneCall } from "lucide-react";

export default function CTABanner() {
  return (
    <section className="bg-white py-16 lg:py-24 px-4 sm:px-6 lg:px-10">
      <div className="max-w-[1280px] mx-auto">
        <div
          className="relative overflow-hidden rounded-3xl bg-[#091f42] px-6 py-14 sm:px-12 sm:py-18 lg:px-16 lg:py-20 text-center bg-cover bg-center shadow-[0_28px_70px_-24px_rgba(9,31,66,0.45)]"
          style={{
            backgroundImage:
              "linear-gradient(125deg, rgba(9,31,66,0.92) 0%, rgba(13,44,92,0.82) 55%, rgba(9,31,66,0.92) 100%), url(https://images.pexels.com/photos/1174732/pexels-photo-1174732.jpeg?auto=compress&cs=tinysrgb&w=1800&h=700&fit=crop)",
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[560px] h-[280px] rounded-full bg-[#c69a3f]/15 blur-[110px]"
          />

          <div className="relative z-10 max-w-[660px] mx-auto">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#c69a3f]/40 bg-[#c69a3f]/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#e2be70] mb-5">
              Rezervare directă · Fără comisioane
            </span>

            <h2 className="font-['Cormorant_Garamond',serif] text-[clamp(2.2rem,4.5vw,3.5rem)] font-normal text-white leading-[1.08] m-0">
              Pregătit pentru următoarea ta vacanță{" "}
              <em className="italic text-[#e2be70]">la mare</em>?
            </h2>

            <p className="mt-4 text-[15.5px] leading-relaxed text-white/80 font-light">
              Rezervă direct pe site pentru cel mai bun tarif garantat, puncte
              VIP de fidelitate și check-in digital instant înainte de sosire.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <Link
                to="/camere"
                className="group inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl bg-[#c69a3f] px-7 py-3.5 text-[13px] font-bold tracking-wide text-[#091f42] transition-all duration-200 hover:bg-[#d8ad52] shadow-[0_12px_28px_-8px_rgba(198,154,63,0.45)] no-underline"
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
        </div>
      </div>
    </section>
  );
}
