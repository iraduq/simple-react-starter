import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Check,
  Send,
  ShieldCheck,
  User,
  Phone,
  Mail,
  Calendar,
  BedDouble,
  Users,
  MessageSquare,
} from "lucide-react";
import { Banner, FieldError } from "../feedback";

function getHotelLocalTime(): string {
  try {
    return new Intl.DateTimeFormat("ro-RO", {
      timeZone: "Europe/Bucharest",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date());
  } catch {
    return new Date().toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit" });
  }
}

interface ContactFormProps {
  form: { nume: string; email: string; telefon: string; mesaj: string };
  loading: boolean;
  status: "idle" | "sent" | "error";
  errorMessage: string;
  fieldErrors?: Record<string, string>;
  onChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
  onSelectTopic?: (topic: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

const TOPICS = [
  {
    label: "Disponibilitate",
    icon: Calendar,
    starter: "Bună ziua! Aș dori informații despre disponibilitate pentru perioada ",
  },
  {
    label: "Rezervare",
    icon: BedDouble,
    starter: "Bună ziua! Am o întrebare legată de o rezervare: ",
  },
  {
    label: "Grup / Eveniment",
    icon: Users,
    starter: "Bună ziua! Solicit o ofertă pentru un grup / eveniment la Hotel Radu: ",
  },
  {
    label: "Altele",
    icon: MessageSquare,
    starter: "",
  },
] as const;

export default function ContactForm({
  form,
  loading,
  status,
  errorMessage,
  fieldErrors = {},
  onChange,
  onSelectTopic,
  onSubmit,
}: ContactFormProps) {
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [hotelTime, setHotelTime] = useState<string>(() => getHotelLocalTime());
  const reduced = useReducedMotion();

  useEffect(() => {
    const id = window.setInterval(() => setHotelTime(getHotelLocalTime()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const handleTopicClick = (label: string, starter: string) => {
    setSelectedTopic(label);
    if (onSelectTopic && starter) {
      onSelectTopic(starter);
    }
  };

  return (
    <div className="lg:col-span-7 order-1 lg:order-2">
      <form
        onSubmit={onSubmit}
        className="relative bg-white rounded-[24px] sm:rounded-[28px] shadow-[0_20px_50px_-22px_rgba(8,28,59,0.2)] border border-slate-200/85 ring-1 ring-sky-100/60 overflow-hidden"
      >
        {/* Subtle coastal Par Avion airmail top accent stripe */}
        <div
          aria-hidden="true"
          className="h-1.5 w-full"
          style={{
            background:
              "repeating-linear-gradient(135deg, #0f2950 0px, #0f2950 14px, #ffffff 14px, #ffffff 22px, #0284c7 22px, #0284c7 36px, #ffffff 36px, #ffffff 44px)",
          }}
        />

        {/* Top vibrant coastal header banner with authentic HR 3★ coastal postage stamp */}
        <div
          className="relative px-5 sm:px-9 pt-6 sm:pt-8 pb-5 sm:pb-7 text-white overflow-hidden"
          style={{
            background:
              "radial-gradient(240px 150px at 94% 0%, rgba(125,211,252,0.24), transparent 72%), linear-gradient(135deg, #081c3b 0%, #12386e 60%, #026cac 100%)",
          }}
        >
          <div className="relative z-10 flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 border border-sky-200/25 px-2.5 py-0.5 text-[10.5px] font-bold text-sky-100 shrink-0 tabular-nums">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 motion-safe:animate-pulse" />
                  <span>Online · Eforie Nord, {hotelTime}</span>
                </span>
              </div>

              <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[1.45rem] sm:text-[1.95rem] text-white font-extrabold tracking-[-0.03em] leading-tight mb-1.5 m-0">
                Trimite-ne un mesaj
              </h2>
              <p className="text-[13.5px] sm:text-[14px] text-sky-100/80 font-normal leading-relaxed max-w-[440px] m-0">
                Completează câmpurile de mai jos și echipa noastră îți răspunde rapid.
              </p>
            </div>

            {/* Authentic coastal postage stamp + wavy postmark (stamps TRIMIS on submit) */}
            <div className="hidden sm:flex items-center shrink-0 select-none" aria-hidden="true">
              <motion.svg
                width="82"
                height="48"
                viewBox="0 0 88 52"
                fill="none"
                animate={
                  status === "sent" && !reduced
                    ? { scale: [1.35, 0.96, 1], rotate: [-10, 0, -4] }
                    : undefined
                }
                transition={{ type: "spring", stiffness: 320, damping: 18 }}
                className="-mr-5 opacity-75"
              >
                <circle
                  cx="26"
                  cy="26"
                  r="20"
                  stroke={status === "sent" ? "#6ee7b7" : "#bae6fd"}
                  strokeWidth="1.2"
                  strokeDasharray="2 2"
                />
                <text
                  x="26"
                  y="23"
                  textAnchor="middle"
                  fill={status === "sent" ? "#6ee7b7" : "#e0f2fe"}
                  fontSize="6"
                  fontWeight="800"
                  letterSpacing="0.8"
                >
                  {status === "sent" ? "TRIMIS" : "EFORIE"}
                </text>
                <text
                  x="26"
                  y="32"
                  textAnchor="middle"
                  fill="#7dd3fc"
                  fontSize="6.5"
                  fontWeight="800"
                >
                  {new Date().getFullYear()}
                </text>
                <path
                  d="M46 16 Q 58 11 70 16 T 86 16 M46 25 Q 58 20 70 25 T 86 25 M46 34 Q 58 29 70 34 T 86 34"
                  stroke="#bae6fd"
                  strokeOpacity="0.65"
                  strokeWidth="1.1"
                  strokeLinecap="round"
                />
              </motion.svg>

              <div className="flex h-[68px] w-[58px] flex-col items-center justify-between rounded-lg border-2 border-dashed border-sky-200/70 bg-white/12 p-1.5 text-white shadow-md backdrop-blur-sm rotate-2">
                <span className="text-[6.5px] font-bold tracking-[0.18em] uppercase text-sky-200">
                  ROMÂNIA
                </span>
                <svg width="24" height="20" viewBox="0 0 28 24" fill="none">
                  <circle cx="14" cy="9" r="3.8" fill="#bae6fd" />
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
                <span className="text-[6.5px] font-extrabold tracking-[0.14em] uppercase text-white">
                  HR 3★
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Form body */}
        <div className="p-5 sm:p-9 bg-white">
          {/* Optional 1-tap subject selector in a clean symmetrical 2x2 grid */}
          <div className="mb-5">
            <p className="text-[11px] font-bold tracking-[0.12em] uppercase text-slate-600 mb-2 m-0">
              Subiect rapid <span className="font-medium normal-case tracking-normal text-slate-400">(opțional)</span>
            </p>
            <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
              {TOPICS.map(({ label, icon: TopicIcon, starter }) => {
                const active = selectedTopic === label;
                return (
                  <button
                    key={label}
                    type="button"
                    disabled={loading}
                    onClick={() => handleTopicClick(label, starter)}
                    className={`min-h-[44px] w-full flex items-center justify-center gap-1.5 sm:gap-2 rounded-[13px] px-2.5 sm:px-3.5 py-2.5 text-[11.5px] sm:text-[12.5px] font-semibold transition-all duration-150 cursor-pointer border active:scale-[0.98] ${
                      active
                        ? "bg-gradient-to-r from-[#0b2247] via-[#13386e] to-[#0284c7] text-white border-transparent shadow-[0_8px_18px_-8px_rgba(2,132,199,0.65)]"
                        : "bg-[#f7faff] text-[#132f57] border-slate-200/90 hover:border-sky-300 hover:bg-sky-50/70"
                    }`}
                  >
                    <TopicIcon
                      size={14}
                      className={`shrink-0 ${active ? "text-sky-200" : "text-[#0284c7]"}`}
                    />
                    <span className="truncate">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 mb-4 sm:mb-5">
            <div>
              <label
                htmlFor="contact-nume"
                className="block text-[11px] font-bold tracking-[0.12em] uppercase text-slate-600 mb-1.5"
              >
                Nume complet <span className="text-[#0284c7]">*</span>
              </label>
              <div className="relative">
                <User
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="contact-nume"
                  required
                  name="nume"
                  autoComplete="name"
                  value={form.nume}
                  onChange={onChange}
                  placeholder="Ex: Andrei Popescu"
                  disabled={loading}
                  className="w-full min-h-[48px] pl-10 pr-4 py-3 rounded-[14px] border border-slate-200/90 bg-[#f7faff] text-[15px] sm:text-[14.5px] text-[#081c3b] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#0284c7] focus:ring-4 focus:ring-sky-500/12 transition-all duration-200 disabled:opacity-60"
                />
              </div>
              {(fieldErrors.nume || fieldErrors.name) && (
                <FieldError message={fieldErrors.nume || fieldErrors.name} />
              )}
            </div>

            <div>
              <label
                htmlFor="contact-telefon"
                className="block text-[11px] font-bold tracking-[0.12em] uppercase text-slate-600 mb-1.5"
              >
                Telefon
              </label>
              <div className="relative">
                <Phone
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="contact-telefon"
                  name="telefon"
                  type="tel"
                  autoComplete="tel"
                  value={form.telefon}
                  onChange={onChange}
                  placeholder="+40 721 234 567"
                  disabled={loading}
                  className="w-full min-h-[48px] pl-10 pr-4 py-3 rounded-[14px] border border-slate-200/90 bg-[#f7faff] text-[15px] sm:text-[14.5px] text-[#081c3b] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#0284c7] focus:ring-4 focus:ring-sky-500/12 transition-all duration-200 disabled:opacity-60"
                />
              </div>
              {(fieldErrors.telefon || fieldErrors.phone) && (
                <FieldError message={fieldErrors.telefon || fieldErrors.phone} />
              )}
            </div>
          </div>

          <div className="mb-4 sm:mb-5">
            <label
              htmlFor="contact-email"
              className="block text-[11px] font-bold tracking-[0.12em] uppercase text-slate-600 mb-1.5"
            >
              Adresa de email <span className="text-[#0284c7]">*</span>
            </label>
            <div className="relative">
              <Mail
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                id="contact-email"
                required
                type="email"
                name="email"
                autoComplete="email"
                value={form.email}
                onChange={onChange}
                placeholder="nume@exemplu.ro"
                disabled={loading}
                className="w-full min-h-[48px] pl-10 pr-4 py-3 rounded-[14px] border border-slate-200/90 bg-[#f7faff] text-[15px] sm:text-[14.5px] text-[#081c3b] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#0284c7] focus:ring-4 focus:ring-sky-500/12 transition-all duration-200 disabled:opacity-60"
              />
            </div>
            {fieldErrors.email && <FieldError message={fieldErrors.email} />}
          </div>

          <div className="mb-5 sm:mb-6">
            <label
              htmlFor="contact-mesaj"
              className="block text-[11px] font-bold tracking-[0.12em] uppercase text-slate-600 mb-1.5"
            >
              Mesajul tău <span className="text-[#0284c7]">*</span>
            </label>
            <textarea
              id="contact-mesaj"
              required
              name="mesaj"
              value={form.mesaj}
              onChange={onChange}
              rows={4}
              disabled={loading}
              placeholder="Spune-ne perioada dorită, întrebarea sau detaliile sejurului tău..."
              className="w-full px-4 py-3 rounded-[14px] border border-slate-200/90 bg-[#f7faff] text-[15px] sm:text-[14.5px] text-[#081c3b] placeholder:text-slate-400 leading-relaxed focus:outline-none focus:bg-white focus:border-[#0284c7] focus:ring-4 focus:ring-sky-500/12 transition-all duration-200 resize-none disabled:opacity-60"
            />
            {(fieldErrors.mesaj || fieldErrors.message) && (
              <FieldError message={fieldErrors.mesaj || fieldErrors.message} />
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="group relative overflow-hidden w-full min-h-[52px] inline-flex items-center justify-center gap-2.5 text-white border-none rounded-[16px] px-6 py-3.5 text-[13px] font-bold tracking-[0.06em] uppercase transition-all duration-200 hover:brightness-110 active:scale-[0.99] shadow-[0_14px_30px_-10px_rgba(2,132,199,0.5)] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            style={{
              background:
                status === "sent"
                  ? "linear-gradient(135deg, #047857 0%, #059669 100%)"
                  : "linear-gradient(135deg, #0b2247 0%, #15407d 56%, #0284c7 100%)",
            }}
          >
            {status === "sent" ? (
              <motion.span
                initial={reduced ? undefined : { scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 320, damping: 18 }}
                className="inline-flex items-center"
              >
                <Check size={16} className="text-emerald-100" />
              </motion.span>
            ) : (
              <motion.span
                animate={
                  reduced
                    ? undefined
                    : loading
                      ? { x: [0, 14, -4, 0], y: [0, -12, 4, 0], opacity: [1, 0, 0, 1] }
                      : { x: 0, y: 0, opacity: 1 }
                }
                transition={loading ? { duration: 0.9, repeat: Infinity, ease: "easeInOut" } : { duration: 0.2 }}
                className="inline-flex items-center"
              >
                <Send
                  size={15}
                  className="text-sky-200 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </motion.span>
            )}
            <span>
              {loading
                ? "Decolează spre recepție…"
                : status === "sent"
                  ? "Mesaj primit de recepție ✓"
                  : "Trimite mesajul"}
            </span>
          </button>

          {/* Clean aligned privacy strip (fixes detached icon on narrow mobile screens) */}
          <div className="mt-3.5 flex items-center justify-center gap-2 rounded-xl bg-[#f7faff] border border-sky-100/90 px-3.5 py-2.5">
            <ShieldCheck size={15} className="text-[#0284c7] shrink-0" />
            <p className="text-[11.5px] text-slate-500 leading-snug m-0">
              Datele tale sunt protejate și folosite exclusiv pentru răspuns.
            </p>
          </div>

          {status === "sent" && (
            <Banner
              variant="success"
              title="Mesaj trimis către recepție"
              message="Mulțumim! Mesajul tău a ajuns la recepție și îți vom răspunde în cel mai scurt timp."
              className="mt-4"
            />
          )}

          {status === "error" && (
            <Banner
              variant="error"
              title="Nu am putut trimite mesajul"
              message={errorMessage}
              className="mt-4"
            />
          )}
        </div>
      </form>
    </div>
  );
}
