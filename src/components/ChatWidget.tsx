import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BedDouble,
  BellRing,
  CalendarDays,
  ChevronRight,
  Compass,
  Headphones,
  MapPin,
  Mic,
  MicOff,
  PhoneCall,
  RotateCcw,
  Scale,
  Send,
  ShieldCheck,
  Sparkles,
  Tag,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  UtensilsCrossed,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { API_URL, aiChatBase } from "../lib/config";
import ChatBookingCard, { type BookingProposal } from "./ChatBookingCard";
import { hasStoredAuth } from "../lib/session";
import { apiFetch, ensureFreshSession } from "../lib/api";
import { chatSessionId, forgetChat, pageStayContext, rateReply, sendChatMessage, trackChatFunnelStep } from "../lib/chatApi";
import { createVoicePlayer, type VoicePlayer } from "../lib/voicePlayer";
import AiVoiceWave from "./AiVoiceWave";
import {
  type ChatRoomCard,
  type CurrencyCode,
  formatChatMoney,
} from "./chat/chatTypes";
import ChatRoomCarousel from "./chat/ChatRoomCarousel";
import ChatRoomSkeleton from "./chat/ChatRoomSkeleton";
import ChatCompareView from "./chat/ChatCompareView";
import ChatBookingFlow from "./chat/ChatBookingFlow";
import ChatHandoffCard from "./chat/ChatHandoffCard";

const API_BASE = API_URL.replace(/\/$/, "");
const VOICE_URL = `${aiChatBase()}/voice`;
const MAX_RECORD_SECONDS = 60;
const ROOM_KEY = "casaesy_chat_room";

type RoomCard = ChatRoomCard;
type Cta = { label: string; url?: string; href?: string; message?: string };
type ChatApiData = {
  reply?: string;
  response?: string;
  text?: string;
  message?: string;
  ctas?: Cta[];
  cta?: Cta | Cta[];
  suggested_actions?: string[];
  language?: string;
  intent?: string;
  rooms?: RoomCard[];
  cards?: RoomCard[];
  transcript?: string;
  booking_proposal?: BookingProposal | null;
  message_id?: string;
};

type Msg = {
  id: string;
  role: "user" | "model";
  text: string;
  intent?: string;
  rooms?: RoomCard[];
  cards?: RoomCard[];
  ctas?: Cta[];
  suggestions?: string[];
  proposal?: BookingProposal;
  language?: string;
  error?: boolean;
  audioUrl?: string;
  transcribing?: boolean;
  isStreaming?: boolean;
  /** Identificatorul de la server, necesar pentru vot. */
  messageId?: string;
  rating?: 1 | -1;
};

type GuestPersonalization = {
  authenticated?: boolean;
  guest_name?: string;
  stay_count?: number;
  vip_tier?: string | null;
  last_room_id?: string | null;
  last_room_title?: string | null;
  last_unit_number?: string | null;
};

function normalizeForMatch(text: string): string {
  return (text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function isRoomSearchQuery(text: string): boolean {
  const n = normalizeForMatch(text);
  return /camer|disponib|pret|cazare|ieftin|nopt|persoane|rezerv|august|iulie|decembr|weekend|room|book|availab/.test(
    n,
  );
}

/** Elimină lista redundantă cu camere și prețuri din textul bulei atunci când caruselul de carduri le afișează deja. */
function stripRedundantRoomList(text: string, rooms: RoomCard[]): string {
  if (!text || !rooms.length) return text;
  const roomTitles = rooms
    .map((r) => normalizeForMatch(r.title || r.name || ""))
    .filter((t) => t.length >= 3);
  const priceRe = /\b\d+(?:[.,]\d+)?\s*(?:ron|lei|eur|€)\b/i;
  const bulletRe = /^\s*(?:[-•*▪–—]|\d+[.)])\s+/;
  const dispSentenceRe =
    /[^.!?\n]*(?:\/disponibilitate|\/camere|pagina\s+de\s+disponibilitate)[^.!?\n]*[.!?]?/gi;

  const kept: string[] = [];
  let removedBullet = false;

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) {
      if (kept.length > 0 && kept[kept.length - 1] !== "") kept.push("");
      continue;
    }
    const isBullet = bulletRe.test(line);
    const norm = normalizeForMatch(line);
    const hasRoomName = roomTitles.some((t) => norm.includes(t));
    const hasPrice = priceRe.test(line);

    if (isBullet && (hasRoomName || hasPrice)) {
      removedBullet = true;
      continue;
    }
    if (
      hasRoomName &&
      hasPrice &&
      line.length < 140 &&
      (norm.includes("noapte") ||
        norm.includes("night") ||
        line.includes("–") ||
        line.includes(" - ") ||
        line.includes(":"))
    ) {
      removedBullet = true;
      continue;
    }

    const cleaned = line.replace(dispSentenceRe, "").trim();
    if (!cleaned) continue;
    kept.push(cleaned);
  }

  while (kept.length && kept[0] === "") kept.shift();
  while (kept.length && kept[kept.length - 1] === "") kept.pop();

  if (removedBullet && kept.length && kept[0].endsWith(":")) {
    kept[0] = `${kept[0].slice(0, -1).trimEnd()}.`;
  }

  return kept.join("\n").trim();
}

/** Grupează butoanele/sugestiile pe categorii semantice ca să afișăm maxim un buton pe fiecare acțiune. */
function actionCategoryKey(label: string, url?: string): string {
  const n = normalizeForMatch(label).trim();
  const u = (url || "").toLowerCase();
  if (
    u.includes("/disponibilitate") ||
    /rezerv|book now|jetzt buchen|reserver|prenota|disponibilit|vezi camerele|alte date|see rooms|check availability/.test(
      n,
    )
  ) {
    return "booking";
  }
  if (
    u.includes("/contact") ||
    u.startsWith("tel:") ||
    /recepti|contacteaza|contact reception|sun[aă]/.test(n)
  ) {
    return "reception";
  }
  if (u.includes("/places") || /meniu|restaurant|menu/.test(n)) {
    return "menu";
  }
  if (/room service|comand/.test(n)) {
    return "room_service";
  }
  if (/ofert|cupon|promo|reduc/.test(n)) {
    return "offers";
  }
  if (/directi|locati|unde|harta|adresa/.test(n)) {
    return "location";
  }
  if (/politic|anulare|check-in|check in|program/.test(n)) {
    return "policies";
  }
  return n;
}

/* ── Indicator 3 puncte reutilizabil (teaser + conversație) ── */
function TypingDots({
  dotColor = "#0284c7",
  size = "md",
  label = "Esy scrie...",
}: {
  dotColor?: string;
  size?: "sm" | "md";
  label?: string;
}) {
  const dim = size === "sm" ? "h-1.5 w-1.5" : "h-2 w-2";
  const lift = size === "sm" ? -3 : -4.5;
  return (
    <span className="inline-flex items-center gap-1.5" aria-label={label}>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className={`block rounded-full ${dim}`}
          style={{ backgroundColor: dotColor }}
          animate={{ y: [0, lift, 0], opacity: [0.35, 1, 0.35] }}
          transition={{
            duration: 0.85,
            repeat: Infinity,
            delay: i * 0.15,
            ease: "easeInOut",
          }}
        />
      ))}
    </span>
  );
}

/* ── Valuri marine SVG subtile în spatele mesajelor ── */
function ChatOceanBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      style={{
        background:
          "linear-gradient(180deg, #f3f9ff 0%, #f8fbff 52%, #edf6fe 100%)",
      }}
    >
      <div
        className="absolute -top-16 -right-12 h-52 w-52 rounded-full opacity-55 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(56,189,248,0.28) 0%, rgba(2,132,199,0) 72%)",
        }}
      />
      <div
        className="absolute top-1/3 -left-16 h-56 w-56 rounded-full opacity-40 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(14,165,233,0.22) 0%, rgba(15,41,80,0) 72%)",
        }}
      />
      <svg
        viewBox="0 0 420 620"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full opacity-[0.42]"
      >
        <defs>
          <linearGradient id="chatWaveGrad1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#0284c7" stopOpacity="0.08" />
          </linearGradient>
          <linearGradient id="chatWaveGrad2" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0.32" />
          </linearGradient>
        </defs>
        <path
          d="M0 170 Q105 140 210 168 T420 158"
          fill="none"
          stroke="url(#chatWaveGrad1)"
          strokeWidth="1.5"
        />
        <path
          d="M0 320 Q110 292 220 322 T420 308"
          fill="none"
          stroke="url(#chatWaveGrad2)"
          strokeWidth="1.4"
        />
        <path
          d="M0 470 C90 442 180 494 280 462 C345 442 390 456 420 468 L420 620 L0 620 Z"
          fill="url(#chatWaveGrad1)"
        />
        <path
          d="M0 535 C120 508 230 558 340 526 C380 515 405 522 420 530 L420 620 L0 620 Z"
          fill="url(#chatWaveGrad2)"
        />
      </svg>
    </div>
  );
}

/* ── Iconiță contextuală pentru chips-urile de sugestii ── */
function suggestionIcon(label: string) {
  const n = label
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  if (/disponib|date|availab|verfug|dispo|fechas/.test(n)) return CalendarDays;
  if (/camer|room|zimmer|chambre|habitac/.test(n)) return BedDouble;
  if (/meniu|restaurant|bar|menu/.test(n)) return UtensilsCrossed;
  if (/room service|comand|menaj|housekeep|zimmerservice/.test(n)) return BellRing;
  if (/ofert|cupon|vip|offer|angebot|descuent/.test(n)) return Sparkles;
  if (/pret|price|preis|devis|tarif|quote/.test(n)) return Tag;
  if (/recept|contact|kontakt|recep/.test(n)) return PhoneCall;
  if (/ajung|direct|anfahrt|venir|llegar|arriv/.test(n)) return MapPin;
  if (/anular|politic|cancel|storn/.test(n)) return ShieldCheck;
  return Compass;
}

function pickRecorderMime(): string {
  if (typeof MediaRecorder === "undefined") return "";
  for (const t of ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"]) {
    if (MediaRecorder.isTypeSupported(t)) return t;
  }
  return "";
}

const fmtSeconds = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function VoiceNote({ m }: { m: Msg }) {
  return (
    <div className="flex min-w-[210px] flex-col gap-2">
      <audio src={m.audioUrl} controls preload="metadata" className="h-9 w-full max-w-[240px]" />
      <p className="text-[12.5px] leading-snug text-white/85">
        {m.transcribing ? (
          <span className="italic text-white/70">Se transcrie mesajul…</span>
        ) : (
          <>
            <span className="mr-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#e6b85c]">Transcriere</span>
            {m.text}
          </>
        )}
      </p>
    </div>
  );
}

const QUICK = [
  {
    label: "Disponibilitate",
    sub: "Vezi tarifele și camerele libere",
    text: "Ce camere aveți disponibile și care sunt prețurile?",
    img: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=300&q=80",
  },
  {
    label: "Restaurant, Bar și meniu",
    sub: "Paste, fructe de mare, cocktailuri și prețuri",
    text: "Ce preparate și băuturi aveți la restaurant și bar și cât costă?",
    img: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=300&q=80",
  },
  {
    label: "Comandă în Cameră (Room Service)",
    sub: "Comandă mâncare sau băuturi prin AI",
    text: "Vreau să comand mâncare sau băutură în cameră",
    img: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=300&q=80",
  },
  {
    label: "Reguli Cameră, Wi-Fi și PIN",
    sub: "Ce e permis, parola Wi-Fi și Smart Lock",
    text: "Ce pot face și ce nu am voie în cameră, care este parola Wi-Fi și cum funcționează PIN-ul?",
    img: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=300&q=80",
  },
  {
    label: "Plajă, Piscină, SPA și reduceri",
    sub: "Șezlonguri, masaj, VIP și coduri promo",
    text: "Ce facilități aveți la plajă și SPA și ce coduri de reducere sunt active?",
    img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=300&q=80",
  },
];

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const WELCOME: Msg = {
  id: "welcome",
  role: "model",
  text: "Bună! Sunt Esy, asistentul virtual al Hotelului Radu. Te ajut cu drag cu detalii despre camere, prețuri și rezervări rapide.",
};

/* ── Bot avatar cu animatie de plutire, clipit si antena luminoasa ── */
function BotAvatar({ size = 32 }: { size?: number }) {
  return (
    <span
      className="inline-grid shrink-0 place-items-center overflow-hidden shadow-sm"
      style={{
        width: size,
        height: size,
        borderRadius: size >= 40 ? 16 : Math.round(size * 0.38),
        background: "linear-gradient(150deg, #16386b 0%, #07203f 100%)",
        border: "1px solid rgba(255,255,255,.2)",
      }}
      aria-hidden
    >
      <motion.svg
        viewBox="0 0 48 48"
        width={size}
        height={size}
        animate={{ y: [0, -1.8, 0] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
      >
        <motion.circle
          cx="24"
          cy="9.5"
          r="2.4"
          fill="#7fd3ff"
          animate={{ opacity: [0.5, 1, 0.5], scale: [0.9, 1.2, 0.9] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        />
        <rect x="23.2" y="10.5" width="1.6" height="4" rx=".8" fill="#9cc4ff" />
        <rect x="9.5" y="14" width="29" height="22" rx="9.5" fill="#ffffff" />
        <rect
          x="14.5"
          y="18.5"
          width="19"
          height="11"
          rx="5.5"
          fill="#0d2c5c"
        />
        <motion.rect
          x="18"
          y="21"
          width="3.2"
          height="5.5"
          rx="1.6"
          fill="#7fd3ff"
          animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
          transition={{
            duration: 4,
            repeat: Infinity,
            times: [0, 0.46, 0.5, 0.54, 1],
          }}
          style={{ transformOrigin: "19.6px 23.75px" }}
        />
        <motion.rect
          x="26.8"
          y="21"
          width="3.2"
          height="5.5"
          rx="1.6"
          fill="#7fd3ff"
          animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
          transition={{
            duration: 4,
            repeat: Infinity,
            times: [0, 0.46, 0.5, 0.54, 1],
          }}
          style={{ transformOrigin: "28.4px 23.75px" }}
        />
        <rect x="6.5" y="21" width="3" height="6.5" rx="1.5" fill="#9cc4ff" />
        <rect x="38.5" y="21" width="3" height="6.5" rx="1.5" fill="#9cc4ff" />
        <path
          d="M20 32.5 q4 2.2 8 0"
          stroke="#9cc4ff"
          strokeWidth="1.8"
          fill="none"
          strokeLinecap="round"
        />
      </motion.svg>
    </span>
  );
}

/* ── Teaser ── */
type TeaserPhase = "hidden" | "typing" | "message";

function EsyTeaser({ onOpen }: { onOpen: () => void }) {
  const [phase, setPhase] = useState<TeaserPhase>("hidden");

  useEffect(() => {
    const delay = { hidden: 3500, typing: 1400, message: 7000 }[phase];
    const t = setTimeout(() => {
      setPhase((p) =>
        p === "hidden" ? "typing" : p === "typing" ? "message" : "hidden",
      );
    }, delay);
    return () => clearTimeout(t);
  }, [phase]);

  return (
    <AnimatePresence>
      {phase !== "hidden" && (
        <motion.button
          key="teaser"
          type="button"
          onClick={onOpen}
          layout
          initial={{ opacity: 0, y: 10, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 6, scale: 0.96 }}
          transition={{ type: "spring", stiffness: 380, damping: 30 }}
          whileHover={{ y: -2 }}
          className="text-left"
          style={{
            transformOrigin: "right bottom",
            background: "#fff",
            border: "1px solid rgba(7,32,63,0.08)",
            boxShadow: "0 12px 32px -14px rgba(7,32,63,0.3)",
            borderRadius: "18px 18px 4px 18px",
            padding: phase === "typing" ? "14px 16px" : "12px 18px 12px 16px",
          }}
        >
          {phase === "typing" ? (
            <TypingDots dotColor="#94a3b8" size="sm" label="Esy scrie" />
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="leading-snug"
            >
              <p
                className="text-[13.5px] font-semibold"
                style={{ color: "var(--navy)" }}
              >
                Salut! Cu ce te pot ajuta?
              </p>
              <p className="mt-0.5 text-[12px] text-slate-500">
                Scrie-mi, răspund imediat.
              </p>
            </motion.div>
          )}
        </motion.button>
      )}
    </AnimatePresence>
  );
}

function WelcomeBlock({
  onPick,
  disabled,
  showTopics,
  roomNumber,
  personalization,
}: {
  onPick: (t: string) => void;
  disabled: boolean;
  showTopics: boolean;
  roomNumber: string;
  personalization?: GuestPersonalization | null;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="space-y-4 px-1 py-2"
    >
      <div className="space-y-2">
        <span
          className="text-[10px] font-bold uppercase tracking-[0.2em]"
          style={{ color: "var(--navy)", opacity: 0.6 }}
        >
          Hotel Radu · Eforie Nord {roomNumber ? `· Camera ${roomNumber}` : ""}
        </span>
        <h3
          className="text-[22px] font-bold tracking-tight text-[#07203f]"
          style={{ fontFamily: "inherit" }}
        >
          {roomNumber ? `Bun venit în Camera ${roomNumber}! 🔑` : "Bun venit la malul mării! 🌊"}
        </h3>
        <p className="text-[13px] leading-relaxed text-slate-600 font-medium">
          {roomNumber
            ? `Sunt Esy, concierge-ul personal al Camerei ${roomNumber}. Îmi poți scrie sau dicta vocal pentru comenzi Room Service, parola Wi-Fi, reguli, prosoape sau meniu.`
            : "Sunt Esy, asistentul tău inteligent. Îți răspund la orice despre camere, restaurant, bar, plajă, SPA, comenzi în cameră și oferte."}
        </p>

        {personalization?.authenticated && personalization.last_room_title && (
          <button
            type="button"
            disabled={disabled}
            onClick={() =>
              onPick(
                `Vreau să verific disponibilitatea din nou pentru ${personalization.last_room_title}`,
              )
            }
            className="mt-2 flex w-full items-center justify-between gap-2 rounded-2xl border border-sky-200/90 bg-white/90 px-3.5 py-2.5 text-left text-[12px] shadow-xs hover:border-[#0284c7] hover:bg-sky-50/90 transition-all cursor-pointer"
          >
            <div className="min-w-0">
              <p className="font-bold text-[#0f2950]">
                Bine ai revenit{personalization.guest_name ? `, ${personalization.guest_name.split(" ")[0]}` : ""}!
              </p>
              <p className="text-[11px] text-slate-600">
                Data trecută ai ales{" "}
                <strong>
                  {personalization.last_unit_number
                    ? `Camera ${personalization.last_unit_number} (${personalization.last_room_title})`
                    : personalization.last_room_title}
                </strong>
                . O vrei din nou?
              </p>
            </div>
            <ChevronRight size={15} className="shrink-0 text-[#0284c7]" />
          </button>
        )}
      </div>

      {showTopics && (
        <div className="space-y-2.5 pt-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Alege un subiect sau întreabă prin voce/text:
          </p>
          <div className="flex flex-col gap-2">
            {QUICK.map(({ label, sub, text, img }, i) => (
              <motion.button
                key={label}
                type="button"
                disabled={disabled}
                onClick={() => onPick(text)}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 + i * 0.04, duration: 0.25 }}
                whileHover={{ x: 3, backgroundColor: "#f8fbff" }}
                whileTap={{ scale: 0.98 }}
                className="group flex w-full items-center justify-between rounded-2xl bg-white p-2.5 text-left transition-all disabled:opacity-50"
                style={{
                  border: "1px solid rgba(29,82,156,0.12)",
                  boxShadow: "0 3px 10px -4px rgba(7,32,63,0.07)",
                }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl shadow-xs">
                    <img
                      src={img}
                      alt={label}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-[#1d529c]/10 group-hover:bg-transparent transition-colors" />
                  </div>

                  <div className="min-w-0 leading-tight">
                    <span className="block truncate text-[13.5px] font-bold text-[#07203f] group-hover:text-[#1d529c] transition-colors">
                      {label}
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] font-medium text-slate-500">
                      {sub}
                    </span>
                  </div>
                </div>

                <div className="pr-1">
                  <ChevronRight
                    size={16}
                    className="shrink-0 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#1d529c]"
                    strokeWidth={2.5}
                  />
                </div>
              </motion.button>
            ))}
          </div>
          <p className="pt-1 text-[10.5px] leading-relaxed text-slate-400">
            Prin utilizarea chatului accepți{" "}
            <Link to="/confidentialitate" className="underline hover:text-[#0f2950]">
              Politica de confidențialitate
            </Link>
            . Conversațiile sunt păstrate max. 90 zile și pot fi șterse oricând din butonul ↺.
          </p>
        </div>
      )}
    </motion.div>
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [hiddenByModal, setHiddenByModal] = useState(
    () =>
      typeof document !== "undefined" &&
      document.body.dataset.placeModalOpen === "true",
  );
  const [roomNumber, setRoomNumber] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    try {
      localStorage.removeItem(ROOM_KEY);
    } catch {
      // ignore storage errors
    }
    const params = new URLSearchParams(window.location.search);
    const urlRoom = params.get("room")?.trim();
    if (urlRoom) {
      try {
        sessionStorage.setItem(ROOM_KEY, urlRoom);
      } catch {
        // ignore storage errors
      }
      return urlRoom;
    }
    try {
      return sessionStorage.getItem(ROOM_KEY) || "";
    } catch {
      return "";
    }
  });
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const [recording, setRecording] = useState(false);
  const [recordSecs, setRecordSecs] = useState(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recordChunksRef = useRef<Blob[]>([]);
  const recordStreamRef = useRef<MediaStream | null>(null);
  const recordTimerRef = useRef<number | null>(null);
  const cancelRecordRef = useRef(false);

  const [messages, setMessages] = useState<Msg[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [lastUserQuery, setLastUserQuery] = useState("");
  const [currency, setCurrency] = useState<CurrencyCode>("RON");
  const [voiceAutoSpeak, setVoiceAutoSpeak] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const voicePlayerRef = useRef<VoicePlayer | null>(null);

  const [compareRooms, setCompareRooms] = useState<RoomCard[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  const [bookingFlowRoom, setBookingFlowRoom] = useState<RoomCard | null>(null);
  const [draftTotalRon, setDraftTotalRon] = useState<number | null>(null);
  const [showHandoff, setShowHandoff] = useState(false);
  const [personalization, setPersonalization] = useState<GuestPersonalization | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const bookingSectionRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const typewriterTimerRef = useRef<number | null>(null);

  const stopTypewriter = () => {
    if (typewriterTimerRef.current !== null) {
      window.clearInterval(typewriterTimerRef.current);
      typewriterTimerRef.current = null;
    }
  };

  useEffect(() => {
    voicePlayerRef.current = createVoicePlayer((isSpeaking) => {
      if (!isSpeaking) setSpeakingMsgId(null);
    });
    return () => {
      stopTypewriter();
      voicePlayerRef.current?.stop();
    };
  }, []);

  const speakMessage = (msg: Msg) => {
    const player = voicePlayerRef.current;
    if (!player || !msg.text) return;
    if (speakingMsgId === msg.id) {
      player.stop();
      setSpeakingMsgId(null);
      return;
    }
    setSpeakingMsgId(msg.id);
    void player.speak(msg.text, msg.language || "ro", "female");
  };

  const toggleCompareRoom = (room: RoomCard) => {
    const rid = String(room.room_id ?? room.id ?? "");
    if (!rid) return;
    setCompareRooms((prev) => {
      const exists = prev.some((r) => String(r.room_id ?? r.id ?? "") === rid);
      if (exists) {
        const next = prev.filter((r) => String(r.room_id ?? r.id ?? "") !== rid);
        if (next.length < 2) setShowCompare(false);
        return next;
      }
      const next = [...prev, room].slice(-3);
      if (next.length >= 2) setShowCompare(true);
      return next;
    });
  };

  const startInChatBooking = (room: RoomCard) => {
    setShowCompare(false);
    setBookingFlowRoom(room);
    const est =
      room.total_estimate ??
      room.total_price ??
      room.price_per_night ??
      room.base_price ??
      null;
    if (est != null) setDraftTotalRon(Number(est));
    window.setTimeout(() => {
      bookingSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 80);
  };

  useEffect(() => {
    const onPlaceModalToggle = (e: Event) => {
      const isModalOpen = Boolean((e as CustomEvent).detail);
      setHiddenByModal(isModalOpen);
      if (isModalOpen) setOpen(false);
    };
    window.addEventListener("place-modal-toggle", onPlaceModalToggle);
    return () =>
      window.removeEventListener("place-modal-toggle", onPlaceModalToggle);
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading]);

  useEffect(() => {
    if (!open) return;
    trackChatFunnelStep("chat_opened");
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    if (open && !loading) setTimeout(() => inputRef.current?.focus(), 250);
  }, [open, loading]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("room")) return;
    if (!hasStoredAuth()) return;
    let cancelled = false;
    apiFetch<{ eligible?: boolean; active_rooms?: { unit_number?: string }[] }>("/orders/active-stay-rooms")
      .then((data) => {
        if (cancelled || !data?.eligible || !Array.isArray(data?.active_rooms)) return;
        const activeUnit = data.active_rooms.find((r) => r?.unit_number)?.unit_number;
        if (activeUnit) {
          setRoomNumber(String(activeUnit));
        }
      })
      .catch(() => {
        // ignore silent stay room lookup failures
      });
    fetch(`${API_BASE}/api/chat/personalization`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data?.authenticated) {
          setPersonalization(data as GuestPersonalization);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  async function send(text: string, speakAfter = false) {
    const msg = text.trim();
    if (!msg || loading) return;
    const history = historyForApi();
    setLastUserQuery(msg);
    setMessages((p) => [...p, { id: uid(), role: "user", text: msg }]);
    setInput("");
    setLoading(true);
    const replyId = uid();
    let receivedStreamChunk = false;
    stopTypewriter();
    try {
      const data = await sendChatMessage<ChatApiData>(
        {
          message: msg,
          history,
          session_id: chatSessionId(),
          context: { room_number: roomNumber, ...pageStayContext() },
        },
        (soFar) => {
          receivedStreamChunk = true;
          setStreaming(true);
          setMessages((p) =>
            upsert(p, {
              id: replyId,
              role: "model",
              text: soFar,
              isStreaming: true,
            }),
          );
        },
      );
      appendReply(data, replyId, !receivedStreamChunk, speakAfter || voiceAutoSpeak);
    } catch {
      setMessages((p) => p.filter((m) => m.id !== replyId));
      appendConnectionError();
    } finally {
      setStreaming(false);
      setLoading(false);
    }
  }

  const upsert = (list: Msg[], message: Msg) =>
    list.some((m) => m.id === message.id)
      ? list.map((m) => (m.id === message.id ? message : m))
      : [...list, message];

  function vote(message: Msg, rating: 1 | -1) {
    if (message.rating || !message.messageId) return;
    setMessages((p) => p.map((m) => (m.id === message.id ? { ...m, rating } : m)));
    void rateReply(message.messageId, rating).catch(() => {});
  }

  function startNewChat() {
    stopTypewriter();
    voicePlayerRef.current?.stop();
    setSpeakingMsgId(null);
    setCompareRooms([]);
    setShowCompare(false);
    setBookingFlowRoom(null);
    setDraftTotalRon(null);
    setShowHandoff(false);
    forgetChat();
    setMessages([WELCOME]);
  }

  function appendConnectionError(text?: string) {
    setMessages((p) => [
      ...p,
      {
        id: uid(),
        role: "model",
        error: true,
        text:
          text ||
          "Momentan nu mă pot conecta la asistent. Poți rezerva direct pe formular sau poți suna recepția.",
        ctas: text
          ? undefined
          : [
              { label: "Rezervă pe formular", url: "/camere" },
              { label: "Sună recepția", url: "tel:+40721234567" },
            ],
      },
    ]);
  }

  function appendReply(
    data: ChatApiData,
    id: string = uid(),
    animateProgressive = false,
    autoSpeak = false,
  ) {
    const reply: string =
      data.reply ?? data.response ?? data.text ?? data.message ?? "";
    const ctas = Array.isArray(data.ctas)
      ? data.ctas
      : Array.isArray(data.cta)
        ? data.cta
        : data.cta
          ? [data.cta]
          : undefined;
    const suggestions = Array.isArray(data.suggested_actions)
      ? data.suggested_actions
      : undefined;
    const finalText = reply || "Îmi pare rău, nu am un răspuns acum.";

    const fullMsg: Msg = {
      id,
      role: "model",
      messageId: data.message_id,
      intent: data.intent,
      text: finalText,
      rooms: Array.isArray(data.rooms) ? data.rooms : undefined,
      cards: Array.isArray(data.cards) ? data.cards : undefined,
      ctas,
      suggestions,
      proposal: data.booking_proposal ?? undefined,
      language: data.language,
      isStreaming: false,
    };

    if (data.booking_proposal?.total_price) {
      setDraftTotalRon(Number(data.booking_proposal.total_price));
    }
    const shownRooms = Array.isArray(data.rooms)
      ? data.rooms
      : Array.isArray(data.cards)
        ? data.cards
        : [];
    if (shownRooms.length > 0) {
      trackChatFunnelStep(
        "room_viewed",
        String(shownRooms[0].room_id ?? shownRooms[0].id ?? ""),
      );
    }

    if (autoSpeak && finalText && voicePlayerRef.current) {
      setSpeakingMsgId(id);
      void voicePlayerRef.current.speak(finalText, data.language || "ro", "female");
    }

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (!animateProgressive || reducedMotion || finalText.length <= 18) {
      setMessages((p) => upsert(p, fullMsg));
      return;
    }

    stopTypewriter();
    const step = Math.max(8, Math.ceil(finalText.length / 18));
    let cursor = Math.min(step, finalText.length);
    setMessages((p) =>
      upsert(p, {
        ...fullMsg,
        text: finalText.slice(0, cursor),
        isStreaming: cursor < finalText.length,
      }),
    );

    if (cursor < finalText.length) {
      typewriterTimerRef.current = window.setInterval(() => {
        cursor = Math.min(cursor + step, finalText.length);
        const done = cursor >= finalText.length;
        setMessages((p) =>
          upsert(p, {
            ...fullMsg,
            text: finalText.slice(0, cursor),
            isStreaming: !done,
          }),
        );
        if (done) stopTypewriter();
      }, 14);
    }
  }

  const historyForApi = () =>
    messages
      .filter((m) => m.id !== "welcome" && !m.error && !m.transcribing && m.text)
      .map((m) => ({ role: m.role, text: m.text }));

  const stopRecordStream = () => {
    if (recordTimerRef.current) window.clearInterval(recordTimerRef.current);
    recordTimerRef.current = null;
    recordStreamRef.current?.getTracks().forEach((t) => t.stop());
    recordStreamRef.current = null;
  };

  async function sendVoice(blob: Blob) {
    const msgId = uid();
    const audioUrl = URL.createObjectURL(blob);
    const history = historyForApi();
    setMessages((p) => [...p, { id: msgId, role: "user", text: "", audioUrl, transcribing: true }]);
    setLoading(true);
    try {
      const form = new FormData();
      const ext = blob.type.includes("mp4") ? "m4a" : blob.type.includes("ogg") ? "ogg" : "webm";
      form.append("audio", blob, `mesaj-vocal.${ext}`);
      form.append("session_id", chatSessionId());
      form.append("history", JSON.stringify(history));
      if (roomNumber) form.append("room_number", roomNumber);
      await ensureFreshSession();
      const res = await fetch(VOICE_URL, { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessages((p) =>
          p.map((m) => (m.id === msgId ? { ...m, transcribing: false, text: "(nu s-a putut transcrie)" } : m)),
        );
        appendConnectionError(data?.message || "Nu am putut procesa mesajul vocal. Încearcă din nou.");
        return;
      }
      setMessages((p) =>
        p.map((m) => (m.id === msgId ? { ...m, transcribing: false, text: data.transcript || "" } : m)),
      );
      appendReply(data, uid(), false, true);
    } catch {
      setMessages((p) => p.map((m) => (m.id === msgId ? { ...m, transcribing: false, text: "(netrimis)" } : m)));
      appendConnectionError();
    } finally {
      setLoading(false);
    }
  }

  async function startRecording() {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      toggleVoiceInput();
      return;
    }
    const mime = pickRecorderMime();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recordStreamRef.current = stream;
      const rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      recordChunksRef.current = [];
      cancelRecordRef.current = false;
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) recordChunksRef.current.push(e.data);
      };
      rec.onstop = () => {
        stopRecordStream();
        setRecording(false);
        const blob = new Blob(recordChunksRef.current, { type: rec.mimeType || mime || "audio/webm" });
        // sub ~1 secundă de audio înseamnă de obicei un click scăpat
        if (!cancelRecordRef.current && blob.size > 2000) void sendVoice(blob);
      };
      recorderRef.current = rec;
      rec.start();
      setRecordSecs(0);
      setRecording(true);
      recordTimerRef.current = window.setInterval(() => {
        setRecordSecs((s) => {
          if (s + 1 >= MAX_RECORD_SECONDS) recorderRef.current?.stop();
          return s + 1;
        });
      }, 1000);
    } catch {
      stopRecordStream();
      setRecording(false);
      setMessages((p) => [
        ...p,
        { id: uid(), role: "model", text: "Nu am acces la microfon. Permite accesul din browser și încearcă din nou." },
      ]);
    }
  }

  const finishRecording = (cancel = false) => {
    cancelRecordRef.current = cancel;
    if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop();
  };

  useEffect(() => () => stopRecordStream(), []);

  const toggleVoiceInput = () => {
    if (typeof window === "undefined") return;
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }
    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setMessages((p) => [
        ...p,
        {
          id: uid(),
          role: "model",
          text: "Browserul tău nu suportă recunoașterea vocală nativă. Folosește Chrome, Edge sau Safari ori tastează întrebarea.",
        },
      ]);
      return;
    }
    try {
      const rec = new SpeechRec();
      rec.lang = "ro-RO";
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      let finalTranscript = "";
      rec.onstart = () => setListening(true);
      rec.onresult = (event: any) => {
        let interim = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const t = event.results[i][0].transcript;
          if (event.results[i].isFinal) finalTranscript += t + " ";
          else interim += t;
        }
        setInput((finalTranscript + interim).trim());
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => {
        setListening(false);
        const textToSend = finalTranscript.trim();
        if (textToSend) {
          void send(textToSend, true);
        }
      };
      recognitionRef.current = rec;
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(input);
  };

  if (hiddenByModal) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[9000] flex flex-col items-end gap-3.5">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 26, scale: 0.72 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.78 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            className="flex flex-col overflow-hidden rounded-[28px] w-[calc(100vw-1.5rem)] sm:w-[420px] h-[min(675px,calc(100dvh-2rem))]"
            style={{
              transformOrigin: "bottom right",
              background: "#ffffff",
              boxShadow:
                "0 30px 74px -18px rgba(8,28,59,0.42), 0 0 0 1px rgba(15,41,80,0.09)",
            }}
            role="dialog"
            aria-label="Hotel Radu · Asistent Virtual"
          >
            {/* Glass Coastal Navy Header */}
            <div
              className="relative flex flex-col gap-2.5 px-4 pt-3.5 pb-3 backdrop-blur-xl"
              style={{
                background:
                  "linear-gradient(145deg, rgba(8,28,59,0.97) 0%, rgba(18,56,110,0.95) 58%, rgba(2,108,172,0.92) 100%)",
                boxShadow:
                  "0 12px 28px -12px rgba(8,28,59,0.55), inset 0 1px 0 rgba(255,255,255,0.18)",
              }}
            >
              <div
                className="pointer-events-none absolute inset-0 opacity-85"
                style={{
                  background:
                    "radial-gradient(190px 95px at 84% 8%, rgba(125,211,252,0.34), transparent 72%)",
                }}
              />
              <div className="relative flex items-center gap-2.5">
                <div className="relative shrink-0">
                  <motion.span
                    className="absolute -inset-1 rounded-[18px]"
                    style={{ background: "rgba(34,197,94,0.22)" }}
                    animate={{ opacity: [0.2, 0.55, 0.2], scale: [1, 1.07, 1] }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                  <BotAvatar size={38} />
                  <span className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span
                      className="relative inline-flex h-3 w-3 rounded-full border-2 bg-emerald-400"
                      style={{ borderColor: "#0c2854" }}
                    />
                  </span>
                </div>
                <div className="relative flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p
                      className="text-[15px] font-bold tracking-tight text-white whitespace-nowrap"
                      style={{ fontFamily: "var(--font-body)" }}
                    >
                      Esy
                    </p>
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-300/40 bg-emerald-400/15 px-2 py-0.5 text-[10.5px] font-bold text-emerald-200 backdrop-blur-sm">
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-80" />
                        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      </span>
                      online
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] font-medium text-sky-100/80">
                    Concierge Digital 24/7
                    {roomNumber ? ` · Camera ${roomNumber}` : ""}
                  </p>
                </div>
                <div className="relative flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={startNewChat}
                    disabled={loading || messages.length < 2}
                    title="Conversație nouă"
                    aria-label="Conversație nouă"
                    className="grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-white/8 text-white/90 transition-all hover:bg-white/18 active:scale-95 cursor-pointer disabled:opacity-30"
                  >
                    <RotateCcw size={14} strokeWidth={2} />
                  </button>
                  <button
                    onClick={() => {
                      setOpen(false);
                    }}
                    aria-label="Închide chatul"
                    className="grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-white/8 text-white/90 transition-all hover:bg-white/18 active:scale-95 cursor-pointer"
                  >
                    <X size={16} strokeWidth={2} />
                  </button>
                </div>
              </div>

              {/* Quick Header Utility Strip (Monedă · Voce · Recepție) */}
              <div className="relative flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCurrency((c) => (c === "RON" ? "EUR" : "RON"))}
                  title="Schimbă moneda RON / EUR"
                  aria-label={`Monedă activă ${currency}`}
                  className="inline-flex items-center gap-1 rounded-full border border-white/18 bg-white/10 px-2.5 py-1 text-[10.5px] font-bold text-white transition-all hover:bg-white/20 cursor-pointer"
                >
                  {currency === "RON" ? "RON" : "EUR €"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVoiceAutoSpeak((v) => {
                      if (v) {
                        voicePlayerRef.current?.stop();
                        setSpeakingMsgId(null);
                      }
                      return !v;
                    });
                  }}
                  title={voiceAutoSpeak ? "Dezactivează răspunsul vocal" : "Activează răspunsul vocal"}
                  aria-label={voiceAutoSpeak ? "Oprește vocea" : "Activează vocea"}
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10.5px] font-bold transition-all cursor-pointer ${
                    voiceAutoSpeak
                      ? "border-sky-300/60 bg-sky-400/25 text-white"
                      : "border-white/18 bg-white/10 text-white/90 hover:bg-white/20"
                  }`}
                >
                  {voiceAutoSpeak ? <Volume2 size={12} /> : <VolumeX size={12} />}
                  <span>{voiceAutoSpeak ? "Voce activă" : "Voce"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowHandoff((v) => !v)}
                  title="Vorbește cu recepția"
                  aria-label="Vorbește cu recepția"
                  className={`ml-auto inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10.5px] font-bold transition-all cursor-pointer ${
                    showHandoff
                      ? "border-emerald-300/60 bg-emerald-400/25 text-white"
                      : "border-white/18 bg-white/10 text-white/90 hover:bg-white/20"
                  }`}
                >
                  <Headphones size={12} />
                  <span>Recepție</span>
                </button>
              </div>

              <div
                className="absolute inset-x-0 bottom-0 h-px"
                style={{ background: "rgba(255,255,255,0.16)" }}
              />
            </div>

            {/* Messages Area cu textură marină (valuri SVG subtile) */}
            <div className="relative flex-1 min-h-0 overflow-hidden">
              <ChatOceanBackdrop />
              <div
                ref={scrollRef}
                role="log"
                aria-live="polite"
                aria-relevant="additions"
                className="relative z-10 h-full overflow-y-auto overflow-x-hidden px-4 py-4 scroll-smooth"
              >
                {messages.map((m, msgIdx) => {
                  if (m.id === "welcome") {
                    return (
                      <WelcomeBlock
                        key={m.id}
                        onPick={send}
                        disabled={loading}
                        showTopics={messages.length === 1}
                        roomNumber={roomNumber}
                        personalization={personalization}
                      />
                    );
                  }

                  const prev = msgIdx > 0 ? messages[msgIdx - 1] : null;
                  const next = msgIdx < messages.length - 1 ? messages[msgIdx + 1] : null;
                  const isFirstInGroup =
                    !prev || prev.id === "welcome" || prev.role !== m.role;
                  const isLastInGroup = !next || next.role !== m.role;

                  const hasRooms =
                    (m.rooms?.length ?? 0) > 0 || (m.cards?.length ?? 0) > 0;
                  const solo = !hasRooms && !m.ctas?.length && !m.proposal;

                  const userBubbleRadius = isFirstInGroup
                    ? isLastInGroup
                      ? "rounded-[20px] rounded-br-[5px]"
                      : "rounded-[20px] rounded-br-[10px]"
                    : isLastInGroup
                      ? "rounded-[20px] rounded-tr-[10px] rounded-br-[5px]"
                      : "rounded-[20px] rounded-r-[10px]";

                  const botBubbleRadius = isFirstInGroup
                    ? isLastInGroup
                      ? "rounded-[20px] rounded-bl-[5px]"
                      : "rounded-[20px] rounded-bl-[10px]"
                    : isLastInGroup
                      ? "rounded-[20px] rounded-tl-[10px] rounded-bl-[5px]"
                      : "rounded-[20px] rounded-l-[10px]";

                  return (
                    <motion.div
                      key={m.id}
                      initial={{
                        opacity: 0,
                        x: m.role === "user" ? 18 : -18,
                        y: 8,
                        scale: 0.97,
                      }}
                      animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 30,
                      }}
                      className={`flex gap-2.5 ${
                        isFirstInGroup ? (msgIdx === 1 ? "mt-3" : "mt-4") : "mt-1.5"
                      } ${
                        m.role === "user" ? "justify-end" : "justify-start"
                      } ${solo ? "items-end" : "items-start"}`}
                    >
                      {m.role === "model" &&
                        (isFirstInGroup ? (
                          <BotAvatar size={28} />
                        ) : (
                          <span className="w-7 shrink-0" aria-hidden />
                        ))}
                      <div
                        className={`flex min-w-0 flex-col ${
                          m.role === "user"
                            ? "max-w-[82%] items-end"
                            : hasRooms || m.proposal
                              ? "flex-1 w-0 max-w-full items-stretch"
                              : "max-w-[88%] items-start"
                        }`}
                      >
                        <div
                          className={`max-w-full min-w-0 overflow-hidden whitespace-pre-wrap break-words px-3.5 py-3 text-[13.5px] leading-relaxed ${
                            m.role === "user"
                              ? `${userBubbleRadius} font-medium`
                              : `${botBubbleRadius} font-normal backdrop-blur-md ${hasRooms ? "w-full" : ""}`
                          }`}
                          style={
                            m.role === "user"
                              ? {
                                  background:
                                    "linear-gradient(135deg, #0b2247 0%, #16407e 56%, #0284c7 100%)",
                                  color: "#ffffff",
                                  boxShadow:
                                    "0 10px 26px -12px rgba(8,28,59,0.5), inset 0 1px 0 rgba(255,255,255,0.18)",
                                }
                              : {
                                  background: "rgba(255, 255, 255, 0.84)",
                                  color: "#0f2950",
                                  border: m.error
                                    ? "1.5px solid #ef4444"
                                    : "1px solid rgba(14,116,184,0.16)",
                                  boxShadow:
                                    "0 12px 28px -16px rgba(15,41,80,0.22), inset 0 1px 0 rgba(255,255,255,0.9)",
                                }
                          }
                        >
                          {m.role === "model" && hasRooms
                            ? (() => {
                                const roomsList = m.rooms?.length
                                  ? m.rooms
                                  : m.cards || [];
                                const cleanText = stripRedundantRoomList(
                                  m.text,
                                  roomsList,
                                );
                                const paragraphs = cleanText
                                  .split(/\n\s*\n/)
                                  .map((p) => p.trim())
                                  .filter(Boolean);

                                const intro = paragraphs[0] || "";
                                const rest =
                                  paragraphs.length > 1
                                    ? paragraphs.slice(1).join("\n\n")
                                    : "";

                                return (
                                  <div className="space-y-2.5">
                                    {intro && <p>{intro}</p>}

                                    <div className="my-2 w-full">
                                      <ChatRoomCarousel
                                        rooms={roomsList}
                                        currency={currency}
                                        compareIds={compareRooms.map((r) =>
                                          String(r.room_id ?? r.id ?? ""),
                                        )}
                                        onToggleCompare={toggleCompareRoom}
                                        onStartBooking={startInChatBooking}
                                      />
                                    </div>

                                    {rest && (
                                      <p className="font-medium pt-1">{rest}</p>
                                    )}
                                  </div>
                                );
                              })()
                            : m.audioUrl
                              ? <VoiceNote m={m} />
                              : (
                                <>
                                  {m.text}
                                  {m.isStreaming && (
                                    <span
                                      aria-hidden
                                      className="ml-0.5 inline-block h-3.5 w-[2px] align-middle rounded-full bg-[#0284c7] animate-pulse"
                                    />
                                  )}
                                </>
                              )}
                        </div>

                        {m.proposal && (
                          <ChatBookingCard
                            proposal={m.proposal}
                            language={m.language}
                            currency={currency}
                            onTotalChange={setDraftTotalRon}
                          />
                        )}

                        {m.role === "model" && !m.error && !m.isStreaming && (
                          <div className="mt-1 flex items-center gap-1">
                            {m.messageId &&
                              ([1, -1] as const).map((rating) => {
                                const Icon = rating === 1 ? ThumbsUp : ThumbsDown;
                                const label =
                                  rating === 1
                                    ? "Răspuns util"
                                    : "Răspuns nefolositor";
                                return (
                                  <button
                                    key={rating}
                                    type="button"
                                    onClick={() => vote(m, rating)}
                                    aria-label={label}
                                    aria-pressed={m.rating === rating}
                                    title={label}
                                    className={`grid h-6 w-6 place-items-center rounded-full transition-colors cursor-pointer ${
                                      m.rating === rating
                                        ? "bg-sky-100 text-[#0284c7]"
                                        : "text-slate-400 hover:text-[#0284c7]"
                                    }`}
                                  >
                                    <Icon size={12} />
                                  </button>
                                );
                              })}
                            <button
                              type="button"
                              onClick={() => speakMessage(m)}
                              aria-label={
                                speakingMsgId === m.id
                                  ? "Oprește citirea"
                                  : "Ascultă răspunsul"
                              }
                              title="Ascultă răspunsul"
                              className={`grid h-6 w-6 place-items-center rounded-full transition-colors cursor-pointer ${
                                speakingMsgId === m.id
                                  ? "bg-sky-100 text-[#0284c7]"
                                  : "text-slate-400 hover:text-[#0284c7]"
                              }`}
                            >
                              {speakingMsgId === m.id ? (
                                <VolumeX size={12} />
                              ) : (
                                <Volume2 size={12} />
                              )}
                            </button>
                          </div>
                        )}

                        {/* Cross-sell discret + CTAs + Sugestii (maxim un buton pe acțiune, fără dubluri) */}
                        {(() => {
                          const isLastMsg =
                            messages[messages.length - 1]?.id === m.id;
                          const showCrossSell =
                            m.role === "model" &&
                            !hasRooms &&
                            !m.proposal &&
                            isLastMsg &&
                            (m.intent === "facilities" ||
                              m.intent === "location" ||
                              m.intent === "policies");

                          const seenCategories = new Set<string>();
                          // Cardurile de camere și propunerea de rezervare au deja butonul propriu de rezervare.
                          if (hasRooms || m.proposal || showCrossSell) {
                            seenCategories.add("booking");
                          }

                          const visibleCtas: Cta[] = [];
                          for (const c of m.ctas || []) {
                            const url = c.url || c.href || "";
                            const cat = actionCategoryKey(c.label, url);
                            if (seenCategories.has(cat)) continue;
                            seenCategories.add(cat);
                            visibleCtas.push(c);
                          }

                          // Headerul are deja permanent butonul „Recepție”, deci nu îl repetăm ca pastilă sub mesaje.
                          seenCategories.add("reception");

                          // Când afișăm deja caruselul de camere sau cardul de rezervare, nu mai afișăm pastile redundante dedesubt.
                          const visibleSuggestions: string[] =
                            hasRooms || m.proposal
                              ? []
                              : (() => {
                                  const out: string[] = [];
                                  for (const sug of m.suggestions || []) {
                                    const cat = actionCategoryKey(sug);
                                    if (seenCategories.has(cat)) continue;
                                    seenCategories.add(cat);
                                    out.push(sug);
                                    if (out.length >= 2) break;
                                  }
                                  return out;
                                })();

                          return (
                            <>
                              {showCrossSell && (
                                <button
                                  type="button"
                                  disabled={loading}
                                  onClick={() =>
                                    send(
                                      "Arată-mi camerele disponibile cu aceste facilități",
                                    )
                                  }
                                  className="mt-2.5 flex w-full items-center justify-between gap-2 rounded-2xl border border-sky-200/85 bg-white/90 px-3 py-2 text-left text-[11.5px] font-bold text-[#0f2950] shadow-xs hover:border-[#0284c7] hover:bg-sky-50 transition-all cursor-pointer"
                                >
                                  <span className="inline-flex items-center gap-1.5">
                                    <Sparkles size={13} className="text-[#0284c7]" />
                                    Vezi camerele cu aceste facilități
                                  </span>
                                  <ChevronRight size={14} className="text-[#0284c7]" />
                                </button>
                              )}

                              {visibleCtas.length > 0 && (
                                <div className="mt-2.5 flex flex-wrap gap-2">
                                  {visibleCtas.map((c, i) => (
                                    <CtaButton
                                      key={i}
                                      cta={c}
                                      onMessage={send}
                                    />
                                  ))}
                                </div>
                              )}

                              {m.role === "model" &&
                                visibleSuggestions.length > 0 &&
                                isLastMsg && (
                                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                                    {visibleSuggestions.map((sug, idx) => {
                                      const SugIcon = suggestionIcon(sug);
                                      return (
                                        <motion.button
                                          key={sug}
                                          type="button"
                                          disabled={loading}
                                          initial={{
                                            opacity: 0,
                                            y: 8,
                                            scale: 0.92,
                                          }}
                                          animate={{
                                            opacity: 1,
                                            y: 0,
                                            scale: 1,
                                          }}
                                          transition={{
                                            delay: idx * 0.055,
                                            type: "spring",
                                            stiffness: 420,
                                            damping: 26,
                                          }}
                                          whileHover={{ y: -1.5, scale: 1.02 }}
                                          whileTap={{ scale: 0.97 }}
                                          onClick={() => send(sug)}
                                          className="group inline-flex items-center gap-1.5 rounded-full border border-sky-200/85 bg-white/90 backdrop-blur-sm px-3 py-1.5 text-[11.5px] font-semibold text-[#0f2950] shadow-[0_6px_16px_-10px_rgba(15,41,80,0.28)] hover:border-[#0284c7]/75 hover:bg-sky-50/95 hover:text-[#0369a1] transition-colors cursor-pointer disabled:opacity-50"
                                        >
                                          <SugIcon
                                            size={12.5}
                                            className="text-[#0284c7] shrink-0"
                                          />
                                          <span>{sug}</span>
                                        </motion.button>
                                      );
                                    })}
                                  </div>
                                )}
                            </>
                          );
                        })()}
                      </div>
                    </motion.div>
                  );
                })}

                {loading && !streaming && (
                  <motion.div
                    initial={{ opacity: 0, x: -12, y: 6 }}
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    transition={{ type: "spring", stiffness: 400, damping: 28 }}
                    className="mt-3.5 flex items-start gap-2.5"
                  >
                    <BotAvatar size={28} />
                    <div className="flex-1 min-w-0 max-w-[88%]">
                      <div
                        className="inline-block rounded-[20px] rounded-bl-[5px] px-4 py-3.5 backdrop-blur-md"
                        style={{
                          background: "rgba(255, 255, 255, 0.85)",
                          border: "1px solid rgba(14,116,184,0.16)",
                          boxShadow: "0 10px 24px -14px rgba(15,41,80,0.22)",
                        }}
                      >
                        <TypingDots dotColor="#0284c7" size="md" label="Esy scrie..." />
                      </div>
                      {isRoomSearchQuery(lastUserQuery) && <ChatRoomSkeleton />}
                    </div>
                  </motion.div>
                )}

                {/* Comparator de camere în chat */}
                {showCompare && compareRooms.length >= 2 && (
                  <ChatCompareView
                    rooms={compareRooms}
                    currency={currency}
                    onSelectRoom={startInChatBooking}
                    onClose={() => setShowCompare(false)}
                  />
                )}

                {/* Flux de rezervare fără ieșire din chat (Camera → Date → Extra → Plată) */}
                {bookingFlowRoom && (
                  <div ref={bookingSectionRef}>
                    <ChatBookingFlow
                      room={bookingFlowRoom}
                      sessionId={chatSessionId()}
                      currency={currency}
                      onClose={() => setBookingFlowRoom(null)}
                      onDraftTotalChange={setDraftTotalRon}
                    />
                  </div>
                )}

                {/* Handoff către recepție cu transcript automat */}
                {showHandoff && (
                  <ChatHandoffCard
                    sessionId={chatSessionId()}
                    transcript={historyForApi()}
                    onClose={() => setShowHandoff(false)}
                  />
                )}
              </div>
            </div>

            {/* Sticky Bottom Action Bar când există selecție activă */}
            {(bookingFlowRoom || (compareRooms.length >= 2 && !showCompare)) && (
              <div className="flex items-center justify-between gap-2 border-t border-sky-100 bg-sky-50/90 px-4 py-2 backdrop-blur-md">
                {bookingFlowRoom ? (
                  <>
                    <div className="min-w-0">
                      <p className="truncate text-[11.5px] font-extrabold text-[#0f2950]">
                        {bookingFlowRoom.title || bookingFlowRoom.name}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        Rezervare rapidă în chat
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        bookingSectionRef.current?.scrollIntoView({
                          behavior: "smooth",
                          block: "nearest",
                        })
                      }
                      className="shrink-0 rounded-full bg-gradient-to-r from-[#0f2950] to-[#0284c7] px-3.5 py-1.5 text-[11.5px] font-bold text-white shadow-xs cursor-pointer border-none"
                    >
                      Rezervă
                      {draftTotalRon
                        ? ` · ${formatChatMoney(draftTotalRon, currency)}`
                        : ""}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowCompare(true)}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#0f2950] py-1.5 text-[11.5px] font-bold text-white cursor-pointer border-none"
                  >
                    <Scale size={13} />
                    Deschide comparatorul ({compareRooms.length} camere)
                  </button>
                )}
              </div>
            )}

            {/* Voice Input Wave Visualizer (only while user dictates) */}
            <AiVoiceWave
              active={listening}
              mode="listening"
              label="Te ascult... vorbește acum"
              wrapperClassName="px-4 py-2 border-t border-slate-100 bg-white"
              onStop={() => {
                if (listening) toggleVoiceInput();
              }}
            />

            {/* Input Form (safe-area aware on mobile) */}
            <form
              onSubmit={onSubmit}
              className="px-4 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] border-t border-slate-100"
              style={{ background: "#ffffff" }}
            >
              <div
                className="flex items-center gap-1.5 rounded-full py-1.5 pl-4 pr-1.5 transition-all focus-within:shadow-[0_0_0_3px_rgba(47,111,214,0.15)] focus-within:border-[#2f6fd6]"
                style={{ background: "#f8fafc", border: "1px solid #cbd5e1" }}
              >
                {recording ? (
                  <div className="flex flex-1 min-w-0 items-center gap-2.5">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#0284c7] animate-pulse" />
                    <span className="text-[13px] font-semibold tabular-nums text-[#0f2950]">{fmtSeconds(recordSecs)}</span>
                    <span className="truncate text-[12.5px] text-slate-500">Înregistrez… apasă din nou ca să trimiți</span>
                    <button
                      type="button"
                      onClick={() => finishRecording(true)}
                      title="Anulează înregistrarea"
                      aria-label="Anulează înregistrarea"
                      className="ml-auto grid h-8 w-8 shrink-0 place-items-center rounded-full text-slate-500 hover:bg-slate-200/80 hover:text-[#0f2950] cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ) : (
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={
                    listening
                      ? "Te ascult... vorbește acum"
                      : roomNumber
                        ? `Întreabă sau comandă în Camera ${roomNumber}...`
                        : "Scrie sau apasă microfonul și întreabă..."
                  }
                  maxLength={1000}
                  className="flex-1 min-w-0 bg-transparent text-[13.5px] font-medium outline-none placeholder:text-slate-400"
                  style={{ color: "var(--text-primary)" }}
                />
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (listening) toggleVoiceInput();
                    else if (recording) finishRecording(false);
                    else void startRecording();
                  }}
                  disabled={loading && !recording}
                  title={recording ? "Trimite mesajul vocal" : "Trimite un mesaj vocal"}
                  aria-label={recording ? "Trimite mesajul vocal" : "Înregistrează un mesaj vocal"}
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition-all cursor-pointer ${
                    recording
                      ? "bg-[#0284c7] text-white shadow-md"
                      : listening
                        ? "text-white animate-pulse shadow-md"
                        : "bg-slate-200/80 text-[#0f2950] hover:bg-sky-100 hover:text-[#0284c7]"
                  }`}
                  style={
                    listening
                      ? { background: "linear-gradient(135deg, #0f2950 0%, #0284c7 60%, #38bdf8 100%)" }
                      : undefined
                  }
                >
                  {recording ? <Send size={15} /> : listening ? <MicOff size={15} /> : <Mic size={15} />}
                </button>
                {!recording && (
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Trimite"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full transition-all hover:opacity-95 active:scale-95 disabled:opacity-40 cursor-pointer"
                  style={{
                    background: "linear-gradient(135deg, #2f6fd6, var(--navy))",
                    color: "#fff",
                    boxShadow: "0 4px 12px -2px rgba(13,44,92,0.4)",
                  }}
                >
                  <Send size={15} />
                </button>
                )}
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-end gap-3">
        {!open && <EsyTeaser onOpen={() => setOpen(true)} />}

        <motion.button
          onClick={() => setOpen((o) => !o)}
          whileHover={{ y: -3, scale: 1.04 }}
          whileTap={{ scale: 0.94 }}
          aria-label={
            open ? "Închide asistentul" : "Deschide asistentul virtual"
          }
          className="relative grid h-16 w-16 place-items-center rounded-[22px] transition-shadow"
          style={{
            background: "linear-gradient(150deg, #1f4e94, var(--navy-deep))",
            color: "#fff",
            boxShadow: "0 16px 36px -8px rgba(7,32,63,0.55)",
          }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={open ? "x" : "bot"}
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="grid place-items-center"
            >
              {open ? (
                <X size={26} strokeWidth={2.2} />
              ) : (
                <BotAvatar size={52} />
              )}
            </motion.span>
          </AnimatePresence>
          {!open && (
            <span className="absolute -right-1 -top-1 flex h-4 w-4">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-4 w-4 rounded-full border-2 border-white bg-emerald-500" />
            </span>
          )}
        </motion.button>
      </div>
    </div>
  );
}

function isExternal(url: string) {
  return /^(https?:\/\/|tel:|mailto:)/.test(url);
}

function CtaButton({
  cta,
  onMessage,
}: {
  cta: Cta;
  onMessage: (t: string) => void;
}) {
  const url = cta.url || cta.href;
  const cls =
    "group inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] hover:from-[#133466] hover:to-[#0ea5e9] px-4 py-2 text-[12px] font-bold !text-white shadow-[0_10px_22px_-10px_rgba(2,132,199,0.55)] transition-all hover:-translate-y-0.5 active:scale-95 no-underline cursor-pointer border-none";
  if (!url) {
    return (
      <button
        type="button"
        className={cls}
        onClick={() => onMessage(cta.message || cta.label)}
      >
        <span>{cta.label}</span>
      </button>
    );
  }
  return isExternal(url) ? (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className={cls}
    >
      <span>{cta.label}</span>
      <ArrowUpRight
        size={13.5}
        className="text-sky-200 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      />
    </a>
  ) : (
    <Link to={url} className={cls}>
      <span>{cta.label}</span>
      <ArrowUpRight
        size={13.5}
        className="text-sky-200 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      />
    </Link>
  );
}
