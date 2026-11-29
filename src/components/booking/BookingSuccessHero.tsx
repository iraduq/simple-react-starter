import { Sparkles } from "lucide-react";
import HotelSceneLottie from "../lottie/HotelSceneLottie";
import HotelIconLottie from "../lottie/HotelIconLottie";

interface BookingSuccessHeroProps {
  guestName?: string | null;
  guestEmail?: string | null;
}

export default function BookingSuccessHero({ guestName, guestEmail }: BookingSuccessHeroProps) {
  return (
    <div className="bg-[#0d2c5c] text-white relative overflow-hidden">
      <div className="absolute inset-0 opacity-15 pointer-events-none">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#c69a3f] blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#c69a3f] blur-3xl" />
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#c69a3f]/20 border border-[#c69a3f]/40 text-[#f3d48b] text-xs font-semibold uppercase tracking-[0.2em] mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              Plată confirmată cu succes
            </div>

            <div className="flex items-center justify-center lg:justify-start gap-3 mb-3">
              <div className="w-12 h-12 rounded-2xl bg-white/95 flex items-center justify-center shrink-0 shadow-md">
                <HotelIconLottie id="icon-stars" size={40} speed={3.5} />
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold tracking-tight text-white">
                Mulțumim{guestName ? `, ${guestName}` : ""}!
              </h1>
            </div>

            <p className="text-slate-200 max-w-xl mx-auto lg:mx-0 text-sm sm:text-base leading-relaxed">
              Rezervarea ta la <span className="text-[#f3d48b] font-semibold">Hotel Radu</span> este confirmată și garantată. Am trimis detaliile sejurului și permisul QR pe{" "}
              <span className="underline decoration-[#c69a3f]/60 underline-offset-4">
                {guestEmail || "adresa ta de email"}
              </span>
              . Pregătește-ți bagajele — vacanța ta la mare te așteaptă!
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="max-w-sm mx-auto rounded-2xl overflow-hidden border-2 border-white/25 shadow-[0_18px_45px_rgba(0,0,0,0.28)] bg-white">
              <HotelSceneLottie id="scene-vacation" speed={3.5} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
