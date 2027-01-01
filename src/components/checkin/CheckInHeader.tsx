import { motion } from "framer-motion";
import { Clock, KeyRound, ShieldCheck, Wifi } from "lucide-react";
import HotelSceneLottie from "../lottie/HotelSceneLottie";
import WaveDivider from "../WaveDivider";

interface CheckInHeaderProps {
  bookingCode?: string;
  isCheckedIn?: boolean;
}

export default function CheckInHeader({
  bookingCode,
  isCheckedIn,
}: CheckInHeaderProps) {
  return (
    <section className="relative w-full overflow-hidden bg-[#081c3b] pt-28 sm:pt-36 pb-28 sm:pb-36">
      {/* Ambient coastal video */}
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        className="absolute inset-0 h-full w-full object-cover saturate-[0.8] opacity-30 scale-105"
      >
        <source src="/hero-bg.mp4" type="video/mp4" />
      </video>

      {/* Deep coastal twilight veil */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#06142c]/90 via-[#081c3b]/78 to-[#081c3b]" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#081c3b]/80 via-transparent to-[#0c3566]/55" />

      {/* Breathing ocean-azure & sky ambient light orbs */}
      <motion.div
        aria-hidden="true"
        animate={{
          x: [0, 26, -14, 0],
          y: [0, -18, 12, 0],
          scale: [1, 1.07, 0.96, 1],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -top-24 right-[6%] w-[480px] h-[380px] rounded-full bg-[#0ea5e9]/24 blur-[130px]"
      />
      <motion.div
        aria-hidden="true"
        animate={{
          x: [0, -22, 16, 0],
          y: [0, 14, -10, 0],
          scale: [1, 1.08, 0.95, 1],
        }}
        transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute bottom-8 -left-20 w-[420px] h-[340px] rounded-full bg-[#38bdf8]/16 blur-[120px]"
      />

      {/* Flowing ocean silk wave contours */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 420"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.18]"
      >
        <defs>
          <linearGradient id="checkinHeroWave" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="48%" stopColor="#7dd3fc" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M-40,145 C260,65 540,225 860,135 C1120,60 1280,175 1480,110"
          stroke="url(#checkinHeroWave)"
          strokeWidth="1.4"
        />
        <path
          d="M-40,195 C280,115 560,275 880,185 C1140,110 1300,225 1480,160"
          stroke="url(#checkinHeroWave)"
          strokeWidth="0.95"
          opacity="0.7"
        />
      </svg>

      <div className="relative z-10 max-w-[1080px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 text-center lg:text-left"
          >
            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.08] backdrop-blur-md px-3.5 py-1.5 mb-4">
              <span className="h-2 w-2 rounded-full bg-sky-300 animate-pulse" />
              <span className="text-[10.5px] font-bold tracking-[0.22em] uppercase text-sky-200">
                Self Check-in 24/7 · Hotel Radu Eforie Nord
              </span>
            </div>

            <h1 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2rem,4vw,3.15rem)] font-extrabold text-white leading-[1.06] tracking-[-0.03em] m-0">
              Acces Digital &{" "}
              <span className="bg-gradient-to-r from-sky-200 via-white to-sky-300 bg-clip-text text-transparent">
                Cheie Smart Lock
              </span>
            </h1>

            <p className="mt-3.5 text-[15px] text-white/75 font-light max-w-[540px] mx-auto lg:mx-0 leading-relaxed m-0">
              Confirmă sosirea în câteva secunde și primești instant codul PIN
              personal pentru clanța inteligentă a camerei — intri direct, fără
              așteptare la recepție.
            </p>

            {/* Quick coastal trust chips */}
            <div className="mt-5 flex flex-wrap items-center justify-center lg:justify-start gap-2">
              {[
                { icon: KeyRound, text: "Cod PIN 6 cifre" },
                { icon: Clock, text: "Check-in de la 15:00" },
                { icon: Wifi, text: "Wi-Fi 5G inclus" },
                {
                  icon: ShieldCheck,
                  text: isCheckedIn
                    ? "Permis activ"
                    : bookingCode
                      ? `Rezervare #${bookingCode}`
                      : "Acces criptat",
                },
              ].map(({ icon: Icon, text }) => (
                <span
                  key={text}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] backdrop-blur-md px-3 py-1 text-[11.5px] font-semibold text-sky-100"
                >
                  <Icon size={12.5} className="text-sky-300 shrink-0" />
                  <span>{text}</span>
                </span>
              ))}
            </div>
          </motion.div>

          {/* Right frosted glass visual card */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.55,
              delay: 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="lg:col-span-5 flex justify-center lg:justify-end"
          >
            <div className="w-full max-w-[290px] rounded-[26px] border border-white/20 bg-white/10 p-2.5 backdrop-blur-md shadow-[0_26px_64px_-20px_rgba(2,8,20,0.75)]">
              <div className="rounded-[20px] overflow-hidden bg-white shadow-inner">
                <HotelSceneLottie id="scene-keycard" speed={3.5} />
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Seamless curved wave into crisp white coastal canvas */}
      <WaveDivider to="white" variant="a" />
    </section>
  );
}
