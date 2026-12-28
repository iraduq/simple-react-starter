import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Calendar,
  ChevronDown,
  KeyRound,
  MapPin,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import DatePicker from "../DatePicker";
import { useToast } from "../Toast";
import WaveDivider from "../WaveDivider";
import HeroAccentUnderline from "../delight/HeroAccentUnderline";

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
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const, delay },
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
  const reduced = useReducedMotion();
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
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setGuestsOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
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
    setGuestsOpen(false);
    const params = new URLSearchParams({
      check_in: checkIn,
      check_out: checkOut,
      adults: String(adults),
      children: String(children),
    });
    navigate(`/camere?${params.toString()}`);
  };

  return (
    <section className="relative bg-[#081c3b] overflow-x-clip pt-28 sm:pt-36 pb-28 sm:pb-36 z-20">
      {/* Dedicated sunlit luxury suite atmospheric backdrop */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <motion.img
          src="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1800&q=85"
          alt=""
          aria-hidden="true"
          animate={reduced ? undefined : { scale: [1.02, 1.07, 1.02] }}
          transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
          className="h-full w-full object-cover saturate-[0.78] opacity-45"
        />
        <div className="absolute inset-0 bg-[#081c3b]/58 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#061630]/85 via-[#081c3b]/55 to-[#081c3b]/95" />
      </div>

      {/* Subtle luminous coastal azure glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            "radial-gradient(680px 340px at 50% 30%, rgba(56,189,248,0.16), transparent 72%)",
        }}
      />

      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 text-center">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.04}
          className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-sky-200/20 bg-white/[0.08] mb-5"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#38bdf8]" />
          <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-sky-100">
            Cazare · Hotel Radu Eforie Nord
          </span>
        </motion.div>

        <motion.h1
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.12}
          className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2.2rem,4.8vw,4rem)] font-extrabold text-white leading-[1.08] tracking-[-0.035em] max-w-[780px] mx-auto mb-4 m-0"
        >
          Camerele noastre, gândite{" "}
          <HeroAccentUnderline delay={0.4}>pentru liniște</HeroAccentUnderline>
        </motion.h1>

        <motion.p
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.18}
          className="max-w-[580px] mx-auto text-[15px] sm:text-[16.5px] text-sky-100/80 leading-[1.7] font-normal"
        >
          De la camere luminoase pentru cupluri până la suite generoase pentru
          familii — verifică disponibilitatea live și tarifele directe cu TVA
          inclus.
        </motion.p>

        {/* Architectural Availability Search Bar */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.26}
          className="relative z-30 max-w-[940px] mx-auto mt-9 sm:mt-11 w-full text-left"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none hidden lg:flex items-center gap-2 absolute -top-9 left-5 select-none"
          >
            <svg width="20" height="10" viewBox="0 0 24 12" fill="none">
              <path
                d="M2 6 Q 7 2 12 6 T 22 6"
                stroke="#38bdf8"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
            <span
              className="text-[21px] leading-none text-sky-100/95 -rotate-1 whitespace-nowrap"
              style={{ fontFamily: "'Caveat', cursive", fontWeight: 700 }}
            >
              Acces digital cu cod PIN
            </span>
          </div>

          <form
            onSubmit={handleSearch}
            className="flex w-full flex-col lg:flex-row items-stretch rounded-[22px] bg-white shadow-[0_26px_64px_-18px_rgba(4,14,32,0.58)] ring-1 ring-white/50 p-2 gap-1 lg:gap-0"
          >
            <div className="flex-1 flex flex-col sm:flex-row divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80">
              <DatePicker
                label={
                  <>
                    <Calendar
                      size={11}
                      className="inline mr-1 text-[#0284c7] -mt-0.5"
                    />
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
                    <Calendar
                      size={11}
                      className="inline mr-1 text-[#0284c7] -mt-0.5"
                    />
                    Check-out
                  </>
                }
                value={checkOut}
                onChange={setCheckOut}
                minDate={checkIn || today}
                variant="bar"
              />
            </div>

            {/* Guests custom dropdown */}
            <div
              ref={guestsRef}
              className="relative lg:w-[235px] flex flex-col justify-center px-6 py-3.5 lg:py-0 border-t lg:border-t-0 lg:border-l border-slate-200/80"
            >
              <button
                type="button"
                onClick={() => setGuestsOpen((o) => !o)}
                aria-expanded={guestsOpen}
                className="font-sans text-left w-full leading-[1.3] bg-transparent border-none p-0 text-sm cursor-pointer focus:outline-none flex items-center justify-between gap-2"
              >
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] uppercase text-[#0f2950] mb-1.5 select-none">
                    <Users size={11} className="text-[#0284c7]" />
                    Oaspeți
                  </span>
                  <span className="block truncate text-[14px] font-semibold text-[#081c3b]">
                    {adults} {adults === 1 ? "adult" : "adulți"}
                    {children > 0 &&
                      ` · ${children} ${children === 1 ? "copil" : "copii"}`}
                  </span>
                </span>
                <ChevronDown
                  size={15}
                  className={`shrink-0 text-slate-400 transition-transform duration-200 ${
                    guestsOpen ? "rotate-180 text-[#0284c7]" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {guestsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.16, ease: "easeOut" }}
                    className="absolute left-0 right-0 md:left-auto md:right-0 md:w-[290px] top-[calc(100%+14px)] z-50 rounded-2xl border border-sky-100 bg-white p-5 shadow-[0_24px_56px_-14px_rgba(8,28,59,0.28)]"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <span className="block text-[13.5px] font-bold text-[#081c3b]">
                          Adulți
                        </span>
                        <span className="text-[11px] text-slate-400">
                          Peste 12 ani
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          disabled={adults <= 1}
                          onClick={() => setAdults((g) => Math.max(1, g - 1))}
                          aria-label="Scade numărul de adulți"
                          className="w-8 h-8 rounded-full border border-slate-200 bg-slate-50 flex items-center justify-center text-[#081c3b] disabled:opacity-30 hover:border-[#0284c7] hover:bg-sky-50 hover:text-[#0284c7] transition-colors cursor-pointer"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="text-[14px] font-extrabold text-[#081c3b] w-5 text-center tabular-nums">
                          {adults}
                        </span>
                        <button
                          type="button"
                          disabled={adults >= 6}
                          onClick={() => setAdults((g) => Math.min(6, g + 1))}
                          aria-label="Crește numărul de adulți"
                          className="w-8 h-8 rounded-full border border-slate-200 bg-slate-50 flex items-center justify-center text-[#081c3b] disabled:opacity-30 hover:border-[#0284c7] hover:bg-sky-50 hover:text-[#0284c7] transition-colors cursor-pointer"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div>
                        <span className="block text-[13.5px] font-bold text-[#081c3b]">
                          Copii
                        </span>
                        <span className="text-[11px] text-slate-400">
                          Până la 12 ani
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          disabled={children <= 0}
                          onClick={() => setChildren((g) => Math.max(0, g - 1))}
                          aria-label="Scade numărul de copii"
                          className="w-8 h-8 rounded-full border border-slate-200 bg-slate-50 flex items-center justify-center text-[#081c3b] disabled:opacity-30 hover:border-[#0284c7] hover:bg-sky-50 hover:text-[#0284c7] transition-colors cursor-pointer"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="text-[14px] font-extrabold text-[#081c3b] w-5 text-center tabular-nums">
                          {children}
                        </span>
                        <button
                          type="button"
                          disabled={children >= 4}
                          onClick={() => setChildren((g) => Math.min(4, g + 1))}
                          aria-label="Crește numărul de copii"
                          className="w-8 h-8 rounded-full border border-slate-200 bg-slate-50 flex items-center justify-center text-[#081c3b] disabled:opacity-30 hover:border-[#0284c7] hover:bg-sky-50 hover:text-[#0284c7] transition-colors cursor-pointer"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setGuestsOpen(false)}
                      className="mt-4 w-full rounded-xl bg-[#0f2950] py-2 text-[12px] font-bold text-white hover:bg-[#0284c7] transition-colors cursor-pointer border-none"
                    >
                      Aplică selecția
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="submit"
              className="group inline-flex items-center justify-center gap-2.5 min-h-[54px] lg:min-h-[60px] lg:min-w-[185px] px-7 rounded-2xl text-white text-[13px] font-bold tracking-[0.06em] uppercase transition-all duration-200 hover:brightness-110 active:scale-[0.99] shadow-[0_12px_28px_-10px_rgba(2,132,199,0.55)] cursor-pointer shrink-0 border-none"
              style={{
                background:
                  "linear-gradient(135deg, #0b2247 0%, #15407d 55%, #0284c7 100%)",
              }}
            >
              <Search
                size={15}
                className="text-sky-200 transition-transform group-hover:scale-110"
              />
              <span>Verifică</span>
            </button>
          </form>
        </motion.div>

        {/* Coastal Reassurance Strip */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.34}
          className="mt-7 flex flex-wrap items-center justify-center gap-x-7 gap-y-2.5 text-[12px] font-medium text-sky-100/80"
        >
          <span className="inline-flex items-center gap-1.5">
            <MapPin size={13.5} className="text-[#38bdf8]" /> 150 m de plajă
          </span>
          <span className="inline-flex items-center gap-1.5">
            <KeyRound size={13.5} className="text-[#38bdf8]" /> Smart Lock
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck size={13.5} className="text-[#38bdf8]" /> Cel mai bun
            tarif direct
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Sparkles size={13.5} className="text-[#38bdf8]" /> TVA inclus în
            toate tarifele
          </span>
        </motion.div>
      </div>

      {/* Fluid 3-layer wave transition into White */}
      <WaveDivider to="white" variant="a" />
    </section>
  );
}
