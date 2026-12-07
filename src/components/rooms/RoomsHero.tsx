import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Calendar, Search, Users, MapPin, KeyRound, ShieldCheck } from "lucide-react";
import DatePicker from "../DatePicker";
import { useToast } from "../Toast";
import WaveDivider from "../WaveDivider";

interface RoomsHeroProps {
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialAdults?: number;
  initialChildren?: number;
}

const today = new Date().toISOString().split("T")[0];

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const, delay },
  }),
};

export default function RoomsHero({
  initialCheckIn = "",
  initialCheckOut = "",
  initialAdults = 2,
  initialChildren = 0,
}: RoomsHeroProps) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);
  const [adults, setAdults] = useState(initialAdults);
  const [children, setChildren] = useState(initialChildren);
  const [guestsOpen, setGuestsOpen] = useState(false);
  const guestsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCheckIn(initialCheckIn);
    setCheckOut(initialCheckOut);
    setAdults(initialAdults);
    setChildren(initialChildren);
  }, [initialCheckIn, initialCheckOut, initialAdults, initialChildren]);

  useEffect(() => {
    if (!guestsOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!guestsRef.current?.contains(e.target as Node)) setGuestsOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [guestsOpen]);

  const handleCheckIn = (val: string) => {
    setCheckIn(val);
    if (checkOut && val >= checkOut) setCheckOut("");
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkIn || !checkOut) {
      toast("Selectează datele de check-in și check-out.", "warning");
      return;
    }
    if (checkOut <= checkIn) {
      toast("Check-out trebuie să fie după check-in.", "warning");
      return;
    }
    const params = new URLSearchParams({
      check_in: checkIn,
      check_out: checkOut,
      adults: String(adults),
      children: String(children),
    });
    navigate(`/camere?${params.toString()}`);
  };

  return (
    <section className="relative bg-[#081c3b] overflow-hidden pt-28 sm:pt-36 pb-28 sm:pb-36 z-10">
      {/* Cinematic video backdrop */}
      <div className="absolute inset-0 z-0">
        <video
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

      {/* Subtle warm radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[360px] rounded-full bg-[#c69a3f]/12 blur-[140px] z-[1]"
      />

      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 text-center">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.04}
          className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-white/15 bg-white/[0.08] backdrop-blur-md mb-5"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#e2be70]" />
          <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-white/90">
            Cazare · Hotel Radu Mamaia
          </span>
        </motion.div>

        <motion.h1
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.12}
          className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2.2rem,4.8vw,4rem)] font-extrabold text-white leading-[1.06] tracking-[-0.035em] max-w-[780px] mx-auto mb-4 m-0"
        >
          Camerele noastre, gândite{" "}
          <span className="text-[#e2be70]">pentru odihnă</span>
        </motion.h1>

        <motion.p
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.2}
          className="max-w-[580px] mx-auto text-[15px] sm:text-[16.5px] text-white/80 leading-[1.7] font-light"
        >
          De la camere luminoase pentru cupluri până la suite generoase pentru
          familii — verifică disponibilitatea live pentru perioada dorită.
        </motion.p>

        {/* Inline Architectural Availability Search Bar */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.28}
          className="relative z-30 max-w-[920px] mx-auto mt-8 sm:mt-10 w-full text-left"
        >
          <form
            onSubmit={handleSearch}
            className="flex w-full flex-col lg:flex-row items-stretch rounded-2xl bg-white/[0.98] backdrop-blur-xl shadow-[0_24px_64px_-16px_rgba(4,14,32,0.55)] ring-1 ring-white/40 p-2 gap-1 lg:gap-0"
          >
            <div className="flex-1 flex flex-col sm:flex-row divide-y sm:divide-y-0 divide-slate-200/80">
              <DatePicker
                label={
                  <>
                    <Calendar size={11} className="inline mr-1 text-[#c69a3f] -mt-0.5" />
                    Check-in
                  </>
                }
                value={checkIn}
                onChange={handleCheckIn}
                minDate={today}
                variant="bar"
              />
              <DatePicker
                label={
                  <>
                    <Calendar size={11} className="inline mr-1 text-[#c69a3f] -mt-0.5" />
                    Check-out
                  </>
                }
                value={checkOut}
                onChange={setCheckOut}
                minDate={checkIn || today}
                variant="bar"
              />
            </div>

            {/* Guests dropdown */}
            <div
              ref={guestsRef}
              className="relative lg:w-[225px] flex flex-col justify-center px-6 py-3.5 lg:py-0 border-t lg:border-t-0 lg:border-l border-slate-200/80"
            >
              <button
                type="button"
                onClick={() => setGuestsOpen((o) => !o)}
                className="font-sans text-left w-full leading-[1.3] bg-transparent border-none p-0 text-sm cursor-pointer focus:outline-none"
              >
                <span className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] uppercase text-[#1a1a1a] mb-1.5 select-none">
                  <Users size={11} className="text-[#c69a3f]" />
                  Oaspeți
                </span>
                <span className="block truncate text-[14px] font-medium text-slate-700">
                  {adults} {adults === 1 ? "adult" : "adulți"}
                  {children > 0 &&
                    ` · ${children} ${children === 1 ? "copil" : "copii"}`}
                </span>
              </button>

              {guestsOpen && (
                <div className="absolute left-0 right-0 md:left-auto md:right-0 md:w-[276px] top-[calc(100%+14px)] z-40 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_20px_50px_rgba(13,44,92,0.18)]">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <span className="block text-[13px] font-semibold text-[#081c3b]">Adulți</span>
                      <span className="text-[11px] text-slate-400">Peste 12 ani</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        disabled={adults <= 1}
                        onClick={() => setAdults((g) => Math.max(1, g - 1))}
                        className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-sm font-semibold text-slate-700 disabled:opacity-30 hover:border-[#081c3b] cursor-pointer"
                      >
                        −
                      </button>
                      <span className="text-sm font-bold text-[#081c3b] w-5 text-center tabular-nums">
                        {adults}
                      </span>
                      <button
                        type="button"
                        disabled={adults >= 6}
                        onClick={() => setAdults((g) => Math.min(6, g + 1))}
                        className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-sm font-semibold text-slate-700 disabled:opacity-30 hover:border-[#081c3b] cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <div>
                      <span className="block text-[13px] font-semibold text-[#081c3b]">Copii</span>
                      <span className="text-[11px] text-slate-400">Până la 12 ani</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        disabled={children <= 0}
                        onClick={() => setChildren((g) => Math.max(0, g - 1))}
                        className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-sm font-semibold text-slate-700 disabled:opacity-30 hover:border-[#081c3b] cursor-pointer"
                      >
                        −
                      </button>
                      <span className="text-sm font-bold text-[#081c3b] w-5 text-center tabular-nums">
                        {children}
                      </span>
                      <button
                        type="button"
                        disabled={children >= 4}
                        onClick={() => setChildren((g) => Math.min(4, g + 1))}
                        className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-sm font-semibold text-slate-700 disabled:opacity-30 hover:border-[#081c3b] cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              className="group inline-flex items-center justify-center gap-2.5 min-h-[54px] lg:min-h-[60px] lg:min-w-[180px] px-7 rounded-xl bg-[#081c3b] text-white text-[13px] font-bold tracking-[0.06em] uppercase transition-all duration-200 hover:bg-[#143c7a] shadow-md cursor-pointer shrink-0"
            >
              <Search size={15} className="text-[#e2be70] transition-transform group-hover:scale-110" />
              <span>Verifică</span>
            </button>
          </form>
        </motion.div>

        {/* Subtle reassurance strip */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.36}
          className="mt-7 flex flex-wrap items-center justify-center gap-x-7 gap-y-2.5 text-[12px] font-medium text-white/75"
        >
          <span className="inline-flex items-center gap-1.5">
            <MapPin size={13.5} className="text-[#e2be70]" /> 150 m de plajă
          </span>
          <span className="inline-flex items-center gap-1.5">
            <KeyRound size={13.5} className="text-[#e2be70]" /> Smart Lock & Check-in digital
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck size={13.5} className="text-[#e2be70]" /> Cel mai bun tarif garantat
          </span>
        </motion.div>
      </div>

      {/* Fluid 3-layer wave transition into White */}
      <WaveDivider to="white" variant="a" />
    </section>
  );
}
