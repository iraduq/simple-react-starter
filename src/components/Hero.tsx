import { Users, Calendar, Search, MapPin, KeyRound, ShieldCheck, Star, Sun, CloudSun, Cloud, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useToast } from "./Toast";
import DatePicker from "./DatePicker";
import WaveDivider from "./WaveDivider";
import HeroAccentUnderline from "./delight/HeroAccentUnderline";

const today = new Date().toISOString().split("T")[0];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1] as const,
      delay,
    },
  }),
};

const TRUST_ITEMS = [
  { icon: MapPin, label: "150 m de plajă" },
  { icon: KeyRound, label: "Smart Lock & Check-in online" },
  { icon: ShieldCheck, label: "Cel mai bun tarif direct" },
  { icon: Star, label: "4.9 / 5 din recenzii reale" },
];

function formatEforieClock(): string {
  try {
    return new Intl.DateTimeFormat("ro-RO", {
      timeZone: "Europe/Bucharest",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date());
  } catch {
    return "24/7";
  }
}

function heroWeatherLabel(code: number): { text: string; kind: "sun" | "partly" | "cloud" } {
  if (code <= 1) return { text: "Cer senin", kind: "sun" };
  if (code <= 3) return { text: "Parțial senin", kind: "partly" };
  return { text: "Briză marină", kind: "cloud" };
}

export default function Hero() {
  const reduced = useReducedMotion();
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [guestsOpen, setGuestsOpen] = useState(false);
  const [localTime, setLocalTime] = useState(() => formatEforieClock());
  const [weather, setWeather] = useState<{ temp: number; code: number } | null>(null);
  const guestsRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const id = window.setInterval(() => setLocalTime(formatEforieClock()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=44.0667&longitude=28.6333&current=temperature_2m,weather_code",
      { signal: ctrl.signal },
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const cur = data?.current;
        if (cur && typeof cur.temperature_2m === "number") {
          setWeather({
            temp: Math.round(cur.temperature_2m),
            code: Number(cur.weather_code) || 0,
          });
        }
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, []);

  useEffect(() => {
    if (!guestsOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!guestsRef.current?.contains(e.target as Node)) setGuestsOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [guestsOpen]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let animationId: number;
    const checkLoop = () => {
      if (video.duration && video.currentTime >= video.duration - 0.08) {
        video.currentTime = 0.05;
      }
      animationId = requestAnimationFrame(checkLoop);
    };

    const handlePlay = () => {
      animationId = requestAnimationFrame(checkLoop);
    };
    const handlePause = () => {
      cancelAnimationFrame(animationId);
    };

    video.addEventListener("play", handlePlay);
    video.addEventListener("pause", handlePause);
    return () => {
      cancelAnimationFrame(animationId);
      video.removeEventListener("play", handlePlay);
      video.removeEventListener("pause", handlePause);
    };
  }, []);

  const handleCheckIn = (val: string) => {
    setCheckIn(val);
    if (checkOut && val >= checkOut) setCheckOut("");
  };

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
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

  const scrollToRooms = () => {
    const el = document.getElementById("camere-acasa");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="hero"
      className="relative min-h-[88vh] lg:min-h-[94vh] flex flex-col justify-between bg-[#081c3b] overflow-hidden"
    >
      {/* ── VIDEO BACKGROUND & CINEMATIC GRADE ── */}
      <div className="absolute inset-0 z-0">
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="/hero-poster.jpg"
          className="h-full w-full object-cover scale-[1.02] saturate-[0.75] contrast-[1.05]"
        >
          <source src="/hero-bg.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-[#081c3b]/55 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#061630]/80 via-[#081c3b]/35 to-[#061630]/90" />
      </div>

      {/* Subtle luminous coastal azure light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            "radial-gradient(760px 380px at 50% 30%, rgba(56,189,248,0.16), transparent 72%)",
        }}
      />

      {/* ── MAIN CONTENT ── */}
      <div className="relative z-10 flex-1 flex flex-col justify-center max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-10 pt-28 sm:pt-36 pb-20 sm:pb-24">
        <div className="text-center max-w-[820px] mx-auto">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.05}
            className="inline-flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-1.5 rounded-full border border-sky-200/20 bg-white/[0.08] mb-5 sm:mb-6 max-w-full"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#38bdf8] shrink-0" />
            <span className="text-[9.5px] sm:text-[11px] font-bold tracking-[0.13em] sm:tracking-[0.22em] uppercase text-sky-100 whitespace-nowrap">
              Eforie Nord · Marea Neagră · Hotel 3★
            </span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.14}
            className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2.4rem,5.4vw,4.5rem)] font-extrabold text-white leading-[1.08] tracking-[-0.035em] mb-5 [text-shadow:0_6px_32px_rgba(0,0,0,0.35)]"
          >
            Eleganță{" "}
            <HeroAccentUnderline delay={0.45}>liniștită</HeroAccentUnderline>{" "}
            <br className="hidden sm:block" />
            la malul Mării Negre
          </motion.h1>

          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.24}
            className="max-w-[580px] mx-auto text-[15px] sm:text-[17px] text-sky-100/85 leading-[1.7] font-normal"
          >
            Camere luminoase cu vedere la mare, la doar 150 de metri de plajă —
            cu check-in digital, acces Smart Lock și servicii gândite pentru
            tihna vacanței tale.
          </motion.p>
        </div>

        {/* ── ARCHITECTURAL FLOATING BOOKING BAR ── */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.34}
          className="relative z-30 max-w-[940px] mx-auto mt-10 sm:mt-12 w-full"
        >
          {/* Delicate handwritten note perched cleanly above the Verifică CTA */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden lg:flex items-center gap-1.5 absolute -top-9 right-5 select-none"
          >
            <span
              className="text-[22px] leading-none text-sky-100/95 -rotate-2 whitespace-nowrap"
              style={{ fontFamily: "'Caveat', cursive", fontWeight: 700 }}
            >
              Cel mai bun tarif direct
            </span>
            <svg width="26" height="18" viewBox="0 0 26 18" fill="none" className="mt-2">
              <path
                d="M2 3 C 10 3, 17 7, 19 15"
                stroke="#38bdf8"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeDasharray="4 4"
              />
              <path
                d="M14 11 L19 16 L24 11"
                stroke="#38bdf8"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <form
            onSubmit={handleSearch}
            className="flex w-full flex-col lg:flex-row items-stretch rounded-2xl bg-white/[0.97] backdrop-blur-xl shadow-[0_24px_64px_-16px_rgba(4,14,32,0.55)] ring-1 ring-white/40 p-2 gap-1 lg:gap-0"
          >
            <div className="flex-1 flex flex-col sm:flex-row divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80">
              <DatePicker
                label={
                  <>
                    <Calendar size={11} className="inline mr-1 text-[#0284c7] -mt-0.5" />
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
                    <Calendar size={11} className="inline mr-1 text-[#0284c7] -mt-0.5" />
                    Check-out
                  </>
                }
                value={checkOut}
                onChange={setCheckOut}
                minDate={checkIn || today}
                variant="bar"
              />
            </div>

            {/* OASPEȚI Dropdown */}
            <div
              ref={guestsRef}
              className="relative lg:w-[230px] flex flex-col justify-center px-6 py-3.5 lg:py-0 border-t lg:border-t-0 lg:border-l border-slate-200/80"
            >
              <button
                type="button"
                onClick={() => setGuestsOpen((o) => !o)}
                className="font-sans text-left w-full leading-[1.3] transition-colors duration-150 bg-transparent border-none p-0 text-sm cursor-pointer"
              >
                <span className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] uppercase text-[#0f2950] mb-1.5 select-none">
                  <Users size={11} className="text-[#0284c7]" />
                  Oaspeți
                </span>
                <span
                  className={`block truncate text-[14px] ${
                    guestsOpen
                      ? "text-[#0d2c5c] font-semibold"
                      : "text-slate-700 font-medium"
                  }`}
                >
                  {adults} {adults === 1 ? "adult" : "adulți"}
                  {children > 0 &&
                    ` · ${children} ${children === 1 ? "copil" : "copii"}`}
                </span>
              </button>

              {guestsOpen && (
                <div className="absolute left-0 right-0 md:left-auto md:right-0 md:w-[276px] top-[calc(100%+14px)] z-40 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_20px_50px_rgba(13,44,92,0.18)]">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <span className="block text-[13px] font-semibold text-[#0d2c5c]">
                        Adulți
                      </span>
                      <span className="text-[11px] text-slate-400">Peste 12 ani</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        disabled={adults <= 1}
                        onClick={() => setAdults((g) => Math.max(1, g - 1))}
                        className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-sm font-semibold text-slate-700 disabled:opacity-30 hover:border-[#0d2c5c] hover:text-[#0d2c5c] cursor-pointer transition-colors"
                      >
                        −
                      </button>
                      <span className="text-sm font-bold text-[#0d2c5c] w-5 text-center tabular-nums">
                        {adults}
                      </span>
                      <button
                        type="button"
                        disabled={adults >= 6}
                        onClick={() => setAdults((g) => Math.min(6, g + 1))}
                        className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-sm font-semibold text-slate-700 disabled:opacity-30 hover:border-[#0d2c5c] hover:text-[#0d2c5c] cursor-pointer transition-colors"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <div>
                      <span className="block text-[13px] font-semibold text-[#0d2c5c]">
                        Copii
                      </span>
                      <span className="text-[11px] text-slate-400">Până la 12 ani</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        disabled={children <= 0}
                        onClick={() => setChildren((g) => Math.max(0, g - 1))}
                        className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-sm font-semibold text-slate-700 disabled:opacity-30 hover:border-[#0d2c5c] hover:text-[#0d2c5c] cursor-pointer transition-colors"
                      >
                        −
                      </button>
                      <span className="text-sm font-bold text-[#0d2c5c] w-5 text-center tabular-nums">
                        {children}
                      </span>
                      <button
                        type="button"
                        disabled={children >= 4}
                        onClick={() => setChildren((g) => Math.min(4, g + 1))}
                        className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-sm font-semibold text-slate-700 disabled:opacity-30 hover:border-[#0d2c5c] hover:text-[#0d2c5c] cursor-pointer transition-colors"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* SEARCH CTA BUTTON */}
            <button
              type="submit"
              className="group inline-flex items-center justify-center gap-2.5 min-h-[54px] lg:min-h-[62px] lg:min-w-[184px] px-7 rounded-2xl text-white text-[13px] font-bold tracking-[0.06em] uppercase transition-all duration-200 hover:brightness-110 active:scale-[0.99] shadow-[0_12px_28px_-10px_rgba(2,132,199,0.55)] cursor-pointer shrink-0 border-none"
              style={{
                background:
                  "linear-gradient(135deg, #0b2247 0%, #15407d 55%, #0284c7 100%)",
              }}
            >
              <Search
                size={15}
                className="text-sky-200 transition-transform duration-200 group-hover:scale-110"
              />
              <span>Verifică</span>
            </button>
          </form>
        </motion.div>

        {/* ── TRUST BAR ── */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={0.44}
          className="mt-8 sm:mt-10 flex flex-wrap items-center justify-center gap-x-7 gap-y-3"
        >
          {TRUST_ITEMS.map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="inline-flex items-center gap-2 text-[12px] font-medium text-sky-100/85"
            >
              <Icon size={14} className="text-[#38bdf8] shrink-0" />
              <span>{label}</span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* ── BOTTOM CORNER COASTAL ANCHORS (WIDE DESKTOP ONLY) + REFINED SCROLL DROPLET ── */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-6 lg:px-10 pb-20 sm:pb-24 flex items-end justify-center xl:justify-between">
        {/* Bottom-left: Live Eforie Nord weather & local time pill */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.55 }}
          className="hidden xl:inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.08] px-4 py-2 text-[12px] font-medium text-sky-100 backdrop-blur-md"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-sky-400/20 text-[#7dd3fc]">
            {weather && heroWeatherLabel(weather.code).kind === "sun" ? (
              <Sun size={13} />
            ) : weather && heroWeatherLabel(weather.code).kind === "partly" ? (
              <CloudSun size={13} />
            ) : (
              <Cloud size={13} />
            )}
          </span>
          <span className="font-bold text-white tabular-nums">
            {weather ? `${weather.temp}°C` : "Eforie Nord"}
          </span>
          <span className="text-white/30" aria-hidden="true">·</span>
          <span className="text-sky-100/85">
            {weather ? heroWeatherLabel(weather.code).text : "Briză marină"}
          </span>
          <span className="text-white/30" aria-hidden="true">·</span>
          <span className="font-mono text-[11px] font-bold text-[#7dd3fc] tabular-nums">
            {localTime}
          </span>
        </motion.div>

        {/* Center: Sleek coastal droplet scroll indicator */}
        <button
          type="button"
          onClick={scrollToRooms}
          aria-label="Descoperă camerele"
          className="group inline-flex flex-col items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-sky-100/75 hover:text-white transition-colors cursor-pointer bg-transparent border-none focus:outline-none"
        >
          <span className="relative flex h-8 w-5 items-start justify-center rounded-full border border-sky-200/40 p-1 group-hover:border-white/75 transition-colors">
            <motion.span
              animate={reduced ? undefined : { y: [0, 12, 0], opacity: [1, 0.35, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="h-1.5 w-1.5 rounded-full bg-[#38bdf8]"
            />
          </span>
          <span>Descoperă</span>
        </button>

        {/* Bottom-right: Quiet translucent rotating coordinates seal */}
        <div
          aria-hidden="true"
          className="hidden xl:flex relative h-[84px] w-[84px] items-center justify-center select-none opacity-80"
        >
          <motion.svg
            viewBox="0 0 112 112"
            className="h-full w-full"
            animate={reduced ? undefined : { rotate: 360 }}
            transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          >
            <defs>
              <path
                id="homeHeroSeal"
                d="M 56, 56 m -40, 0 a 40,40 0 1,1 80,0 a 40,40 0 1,1 -80,0"
              />
            </defs>
            <circle
              cx="56"
              cy="56"
              r="50"
              fill="none"
              stroke="#bae6fd"
              strokeOpacity="0.22"
              strokeWidth="1"
              strokeDasharray="3 4"
            />
            <text
              fill="#e0f2fe"
              fillOpacity="0.82"
              fontSize="8.2"
              fontWeight="800"
              letterSpacing="2.1"
              textLength="242"
            >
              <textPath href="#homeHeroSeal">
                EFORIE NORD · 44.24°N · 28.62°E ·{" "}
              </textPath>
            </text>
          </motion.svg>
          <span className="absolute flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-sky-200">
            <Sparkles size={12} />
          </span>
        </div>
      </div>

      {/* ── FLUID WAVE TRANSITION INTO WHITE ── */}
      <WaveDivider to="white" variant="a" />
    </section>
  );
}
