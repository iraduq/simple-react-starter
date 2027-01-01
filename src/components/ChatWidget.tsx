import { memo, useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  BedDouble,
  BellRing,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  Copy,
  Gift,
  Headphones,
  KeyRound,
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
import { createTurnDetector, rmsLevel } from "../lib/voiceConversation";
import { API_URL, aiChatBase } from "../lib/config";
import ChatBookingCard, { type BookingProposal } from "./ChatBookingCard";
import { onSessionChange } from "../lib/auth";
import { hasStoredAuth } from "../lib/session";
import { apiFetch, ensureFreshSession } from "../lib/api";
import { ChatLoginRequiredError, chatSessionId, chatViewerTicket, forgetChat, pageStayContext, rateReply, sendChatMessage, trackChatFunnelStep, type ChatStep } from "../lib/chatApi";
import { humanizeError } from "../lib/errorMessages";
import { useEurExchangeRate } from "../lib/exchangeRate";
import { createVoicePlayer, type VoicePlayer } from "../lib/voicePlayer";
import AiVoiceWave from "./AiVoiceWave";
import {
  type ChatRoomCard,
  type CurrencyCode,
} from "./chat/chatTypes";
import ChatRoomCarousel from "./chat/ChatRoomCarousel";
import ChatRoomSkeleton from "./chat/ChatRoomSkeleton";
import ChatCompareView from "./chat/ChatCompareView";
import ChatRoomServiceView, { type ActiveChatOrder } from "./chat/ChatRoomServiceView";
import ChatPostStayReviewCard, {
  type ReturnPromoData,
  type ReviewPromptData,
} from "./chat/ChatPostStayReviewCard";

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
  /** Uneltele folosite pentru acest răspuns. */
  steps?: ChatStep[];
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
  upcoming_checkin?: {
    booking_code: string;
    room_title: string;
    unit_number?: string | null;
    check_in: string;
    check_in_time: string;
    days_until: number;
    access_pin?: string | null;
    checked_in?: boolean;
  } | null;
  active_stay?: {
    booking_id: string;
    booking_code: string;
    room_id: string;
    room_title: string;
    unit_number?: string | null;
    check_out: string;
    access_pin?: string | null;
    late_checkout_price_ron: number;
    late_checkout_requested?: boolean;
  } | null;
  active_order?: ActiveChatOrder | null;
  review_prompt?: ReviewPromptData | null;
  return_promo?: ReturnPromoData | null;
};

function normalizeForMatch(text: string): string {
  return (text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/** Randează curat **bold** în mesajele lui Esy, fără asteriscuri brute și fără HTML nesigur. */
function renderRichChatText(text: string, isUser = false): ReactNode {
  if (!text) return null;
  const cleaned = text.replace(/^#{1,4}\s+/gm, "");
  const parts = cleaned.split(/(\*\*[^*\n]+?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong
          key={i}
          className={isUser ? "font-bold text-white" : "font-semibold text-[#081c3b]"}
        >
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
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
  label = "Mira scrie...",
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
const ChatOceanBackdrop = memo(function ChatOceanBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      style={{
        background:
          "radial-gradient(240px 240px at 92% 4%, rgba(56,189,248,0.16), transparent 72%), radial-gradient(260px 260px at 6% 42%, rgba(14,165,233,0.11), transparent 72%), linear-gradient(180deg, #f3f9ff 0%, #f8fbff 52%, #edf6fe 100%)",
      }}
    >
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
});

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
            <span className="mr-1 text-[10px] font-bold uppercase tracking-[0.14em] text-sky-300">Transcriere</span>
            {m.text}
          </>
        )}
      </p>
    </div>
  );
}

const QUICK = [
  {
    label: "Camere și tarife",
    sub: "Disponibilitate și prețuri cu TVA inclus",
    text: "Ce camere aveți disponibile și care sunt prețurile?",
    img: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=300&q=80",
  },
  {
    label: "Restaurant și bar",
    sub: "Meniu, preparate și prețuri",
    text: "Ce preparate și băuturi aveți la restaurant și bar și cât costă?",
    img: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=300&q=80",
  },
  {
    label: "Room Service",
    sub: "Comandă mâncare sau băuturi în cameră",
    text: "Vreau să comand mâncare sau băutură în cameră",
    img: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=300&q=80",
  },
  {
    label: "Plajă, SPA și Wi-Fi",
    sub: "Facilități, reguli și coduri de reducere",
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
  text: "Bună! Sunt Mira, asistentul virtual AI al Hotelului Radu. Te ajut cu drag cu detalii despre camere, prețuri și rezervări rapide.",
};

/* ── Bot avatar: animat doar în header/buton, static și ultra-rapid în lista de mesaje ── */
const BotAvatar = memo(function BotAvatar({
  size = 32,
  animated = false,
}: {
  size?: number;
  animated?: boolean;
}) {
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
      {animated ? (
        <motion.svg
          viewBox="0 0 48 48"
          width={size}
          height={size}
          animate={{ y: [0, -1.5, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        >
          <circle cx="24" cy="9.5" r="2.4" fill="#7fd3ff" />
          <rect x="23.2" y="10.5" width="1.6" height="4" rx=".8" fill="#9cc4ff" />
          <rect x="9.5" y="14" width="29" height="22" rx="9.5" fill="#ffffff" />
          <rect x="14.5" y="18.5" width="19" height="11" rx="5.5" fill="#0d2c5c" />
          <motion.rect
            x="18"
            y="21"
            width="3.2"
            height="5.5"
            rx="1.6"
            fill="#7fd3ff"
            animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
            transition={{
              duration: 4.5,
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
              duration: 4.5,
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
      ) : (
        <svg viewBox="0 0 48 48" width={size} height={size}>
          <circle cx="24" cy="9.5" r="2.4" fill="#7fd3ff" />
          <rect x="23.2" y="10.5" width="1.6" height="4" rx=".8" fill="#9cc4ff" />
          <rect x="9.5" y="14" width="29" height="22" rx="9.5" fill="#ffffff" />
          <rect x="14.5" y="18.5" width="19" height="11" rx="5.5" fill="#0d2c5c" />
          <rect x="18" y="21" width="3.2" height="5.5" rx="1.6" fill="#7fd3ff" />
          <rect x="26.8" y="21" width="3.2" height="5.5" rx="1.6" fill="#7fd3ff" />
          <rect x="6.5" y="21" width="3" height="6.5" rx="1.5" fill="#9cc4ff" />
          <rect x="38.5" y="21" width="3" height="6.5" rx="1.5" fill="#9cc4ff" />
          <path
            d="M20 32.5 q4 2.2 8 0"
            stroke="#9cc4ff"
            strokeWidth="1.8"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      )}
    </span>
  );
});

/* ── Teaser ── */
type TeaserPhase = "hidden" | "typing" | "message";

function EsyTeaser({ onOpen }: { onOpen: () => void }) {
  const [phase, setPhase] = useState<TeaserPhase>("hidden");
  const [isNarrow, setIsNarrow] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth < 640 : false,
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onResize = () => setIsNarrow(window.innerWidth < 640);
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (isNarrow) {
      setPhase("hidden");
      return;
    }
    const delay = { hidden: 3500, typing: 1400, message: 7000 }[phase];
    const t = setTimeout(() => {
      setPhase((p) =>
        p === "hidden" ? "typing" : p === "typing" ? "message" : "hidden",
      );
    }, delay);
    return () => clearTimeout(t);
  }, [phase, isNarrow]);

  if (isNarrow) return null;

  return (
    <AnimatePresence>
      {phase !== "hidden" && (
        <motion.button
          key="teaser"
          type="button"
          onClick={onOpen}
          aria-label={phase === "typing" ? "Deschide asistentul virtual" : undefined}
          layout
          initial={{ opacity: 0, y: 10, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 6, scale: 0.96 }}
          transition={{ type: "spring", stiffness: 380, damping: 30 }}
          whileHover={{ y: -2 }}
          className="hidden sm:block text-left"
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
            <TypingDots dotColor="#94a3b8" size="sm" label="Mira scrie" />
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

function buildContextualTopics(pathname: string) {
  if (pathname.startsWith("/places")) {
    return [QUICK[1], QUICK[2], QUICK[0], QUICK[3]];
  }
  if (pathname.startsWith("/checkin") || pathname.startsWith("/rezervarile-mele")) {
    return [
      {
        label: "Check-in și cod PIN",
        sub: "Ora de sosire, Smart Lock și parola Wi-Fi",
        text: "Cum funcționează self check-in-ul, codul PIN și parola Wi-Fi?",
        img: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=300&q=80",
      },
      QUICK[2],
      QUICK[1],
      QUICK[3],
    ];
  }
  if (/^\/camere\/[^/]+/.test(pathname)) {
    return [
      {
        label: "Întreabă despre această cameră",
        sub: "Disponibilitate, preț cu TVA și facilități",
        text: "Îmi poți spune mai multe despre această cameră și ce perioade sunt disponibile?",
        img: QUICK[0].img,
      },
      QUICK[3],
      QUICK[1],
      QUICK[2],
    ];
  }
  return QUICK;
}

function WelcomeBlock({
  onPick,
  onOpenRoomService,
  onNavigate,
  onRequestLateCheckout,
  lateCheckoutBusy,
  lateCheckoutDone,
  onReviewCompleted,
  disabled,
  showTopics,
  roomNumber,
  pathname,
  personalization,
}: {
  onPick: (t: string) => void;
  onOpenRoomService: () => void;
  onNavigate: (path: string) => void;
  onRequestLateCheckout: (bookingCode: string) => void;
  lateCheckoutBusy: boolean;
  lateCheckoutDone: boolean;
  onReviewCompleted: (coupon: ReturnPromoData) => void;
  disabled: boolean;
  showTopics: boolean;
  roomNumber: string;
  pathname: string;
  personalization?: GuestPersonalization | null;
}) {
  const topics = buildContextualTopics(pathname);
  const [copiedPromo, setCopiedPromo] = useState(false);

  const activeStay = personalization?.active_stay || null;
  const upcomingCheckin = personalization?.upcoming_checkin || null;
  const reviewPrompt = personalization?.review_prompt || null;
  const returnPromo = personalization?.return_promo || null;

  const copyReturnCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedPromo(true);
      window.setTimeout(() => setCopiedPromo(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="space-y-3.5 px-1 py-2"
    >
      <div className="space-y-1.5">
        <span
          className="text-[10px] font-bold uppercase tracking-[0.2em]"
          style={{ color: "var(--navy)", opacity: 0.55 }}
        >
          Hotel Radu · Eforie Nord {roomNumber ? `· Camera ${roomNumber}` : ""}
        </span>
        <h3
          className="text-[20px] font-bold tracking-tight text-[#07203f]"
          style={{ fontFamily: "inherit" }}
        >
          {roomNumber ? `Bun venit în Camera ${roomNumber}` : "Cu ce te putem ajuta?"}
        </h3>
        <p className="text-[12.5px] leading-relaxed text-slate-500">
          {roomNumber
            ? `Sunt Mira, asistentul AI al Camerei ${roomNumber}. Îți pot prelua comenzi Room Service sau răspunde la orice întrebare despre sejur.`
            : "Întreabă-mă despre camere disponibile, tarife, restaurant, plajă sau rezervări rapide."}
        </p>

        {/* Un singur card contextual de ciclu de ședere (cel mai relevant moment al oaspetelui) */}
        {activeStay ? (
          <div className="mt-2 rounded-2xl border border-sky-200/85 bg-white p-3 shadow-[0_2px_10px_-6px_rgba(15,41,80,0.14)] space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[12.5px] font-bold text-[#0f2950]">
                  Ședere activă ·{" "}
                  {activeStay.unit_number
                    ? `Camera ${activeStay.unit_number}`
                    : activeStay.room_title}
                </p>
                {activeStay.access_pin && (
                  <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#0284c7]">
                    <KeyRound size={11} />
                    PIN Smart Lock: <strong className="tracking-wider">{activeStay.access_pin}</strong>
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => onNavigate(`/checkin/${encodeURIComponent(activeStay.booking_code)}`)}
                className="shrink-0 text-[10.5px] font-bold text-[#0284c7] hover:underline bg-transparent border-none cursor-pointer"
              >
                Detalii ↗
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={onOpenRoomService}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0f2950] px-2.5 py-2 text-[11.5px] font-bold text-white hover:bg-[#0284c7] transition-colors cursor-pointer border-none"
              >
                <UtensilsCrossed size={12.5} />
                Room Service
              </button>
              <button
                type="button"
                disabled={lateCheckoutBusy || lateCheckoutDone || Boolean(activeStay.late_checkout_requested)}
                onClick={() => onRequestLateCheckout(activeStay.booking_code)}
                className={`inline-flex items-center justify-center gap-1 rounded-xl px-2.5 py-2 text-[11px] font-bold transition-colors cursor-pointer border ${
                  lateCheckoutDone || activeStay.late_checkout_requested
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-sky-200 bg-sky-50 text-[#0f2950] hover:border-[#0284c7]"
                }`}
              >
                {lateCheckoutDone || activeStay.late_checkout_requested ? (
                  <>
                    <Check size={12} /> Late check-out
                  </>
                ) : (
                  <>
                    <Clock size={12} className="text-[#0284c7]" />
                    Late check-out · {activeStay.late_checkout_price_ron} lei
                  </>
                )}
              </button>
            </div>
          </div>
        ) : upcomingCheckin ? (
          <div className="mt-2 rounded-2xl border border-sky-200/85 bg-sky-50/70 p-3 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[12.5px] font-bold text-[#0f2950]">
                  {upcomingCheckin.days_until === 0
                    ? `Check-in azi · ora ${upcomingCheckin.check_in_time}`
                    : upcomingCheckin.days_until === 1
                      ? `Check-in mâine · ora ${upcomingCheckin.check_in_time}`
                      : `Check-in în ${upcomingCheckin.days_until} zile · ora ${upcomingCheckin.check_in_time}`}
                </p>
                <p className="text-[11px] text-slate-600">
                  {upcomingCheckin.room_title}
                  {upcomingCheckin.unit_number ? ` · Camera ${upcomingCheckin.unit_number}` : ""}
                </p>
                {upcomingCheckin.access_pin && (
                  <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-[#0284c7]">
                    <KeyRound size={11} />
                    PIN ușă: <span className="tracking-wider">{upcomingCheckin.access_pin}</span>
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => onNavigate(`/checkin/${encodeURIComponent(upcomingCheckin.booking_code)}`)}
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#0f2950] px-2.5 py-1 text-[10.5px] font-bold text-white hover:bg-[#0284c7] transition-colors cursor-pointer border-none"
              >
                Check-in <ArrowUpRight size={11} />
              </button>
            </div>
          </div>
        ) : reviewPrompt ? (
          <div className="mt-2">
            <ChatPostStayReviewCard
              prompt={reviewPrompt}
              onCompleted={onReviewCompleted}
            />
          </div>
        ) : returnPromo ? (
          <div className="mt-2 flex items-center justify-between gap-2 rounded-2xl border border-sky-200/80 bg-sky-50/70 px-3.5 py-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <Gift size={15} className="shrink-0 text-[#0284c7]" />
              <div className="min-w-0">
                <p className="text-[11.5px] font-bold text-[#0f2950]">
                  Codul tău de revenire (−{returnPromo.discount_percent}%)
                </p>
                <code className="text-[12px] font-extrabold text-[#0284c7]">
                  {returnPromo.code}
                </code>
              </div>
            </div>
            <button
              type="button"
              onClick={() => copyReturnCode(returnPromo.code)}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#0f2950] ring-1 ring-sky-200 hover:bg-sky-100 cursor-pointer border-none"
            >
              {copiedPromo ? <Check size={12} /> : <Copy size={12} />}
              {copiedPromo ? "Copiat" : "Copiază"}
            </button>
          </div>
        ) : personalization?.authenticated && personalization.last_room_title ? (
          <button
            type="button"
            disabled={disabled}
            onClick={() =>
              onPick(
                `Vreau să verific disponibilitatea din nou pentru ${personalization.last_room_title}`,
              )
            }
            className="mt-2 flex w-full items-center justify-between gap-2 rounded-2xl border border-sky-200/80 bg-sky-50/70 px-3.5 py-2.5 text-left text-[12px] hover:border-[#0284c7] hover:bg-sky-50 transition-colors cursor-pointer"
          >
            <div className="min-w-0">
              <p className="font-bold text-[#0f2950]">
                Bine ai revenit{personalization.guest_name ? `, ${personalization.guest_name.split(" ")[0]}` : ""}
              </p>
              <p className="truncate text-[11px] text-slate-600">
                Verifică din nou{" "}
                <strong>
                  {personalization.last_unit_number
                    ? `Camera ${personalization.last_unit_number} (${personalization.last_room_title})`
                    : personalization.last_room_title}
                </strong>
              </p>
            </div>
            <ChevronRight size={15} className="shrink-0 text-[#0284c7]" />
          </button>
        ) : null}
      </div>

      {showTopics && (
        <div className="space-y-2 pt-0.5">
          <div className="flex flex-col gap-2">
            {topics.map(({ label, sub, text, img }, i) => (
              <motion.button
                key={label}
                type="button"
                disabled={disabled}
                onClick={() =>
                  label === "Room Service" ? onOpenRoomService() : onPick(text)
                }
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.06 + i * 0.035, duration: 0.22 }}
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.99 }}
                className="group flex w-full items-center justify-between rounded-2xl bg-white p-2.5 text-left transition-all hover:bg-sky-50/50 cursor-pointer disabled:opacity-50"
                style={{
                  border: "1px solid rgba(15,41,80,0.09)",
                  boxShadow: "0 2px 8px -4px rgba(7,32,63,0.08)",
                }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl">
                    <img
                      src={img}
                      alt={label}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>

                  <div className="min-w-0 leading-tight">
                    <span className="block truncate text-[13px] font-bold text-[#07203f] group-hover:text-[#0284c7] transition-colors">
                      {label}
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] text-slate-500">
                      {sub}
                    </span>
                  </div>
                </div>

                <ChevronRight
                  size={15}
                  className="mr-1 shrink-0 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#0284c7]"
                  strokeWidth={2.2}
                />
              </motion.button>
            ))}
          </div>
          <p className="pt-1 text-center text-[10px] leading-relaxed text-slate-400">
            <Link to="/confidentialitate" className="underline hover:text-[#0f2950]">
              Confidențialitate
            </Link>
            {" · "}Conversațiile se pot șterge oricând din ↺
          </p>
        </div>
      )}
    </motion.div>
  );
}

export default function ChatWidget() {
  const navigate = useNavigate();
  const location = useLocation();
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
  // Conversație vocală hands-free: ascult → trimit → răspund cu voce → ascult din nou
  type TalkState = "off" | "listening" | "thinking" | "speaking";
  const [talk, setTalk] = useState<TalkState>("off");
  const talkRef = useRef<TalkState>("off");
  const turnWatchRef = useRef<(() => void) | null>(null);
  const startRecordingRef = useRef<() => Promise<void>>(async () => {});
  const setTalkState = useCallback((next: TalkState) => {
    talkRef.current = next;
    setTalk(next);
  }, []);
  const relisten = (delay = 400) => {
    window.setTimeout(() => {
      if (talkRef.current === "speaking" || talkRef.current === "thinking") void startRecordingRef.current();
    }, delay);
  };
  const stopTalk = () => {
    setTalkState("off");
    turnWatchRef.current?.();
    cancelRecordRef.current = true;
    if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop();
    voicePlayerRef.current?.stop();
  };

  const [messages, setMessages] = useState<Msg[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [signedIn, setSignedIn] = useState(hasStoredAuth);
  useEffect(() => onSessionChange(() => setSignedIn(hasStoredAuth())), []);
  const [loading, setLoading] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [liveSteps, setLiveSteps] = useState<ChatStep[]>([]);
  const [lastUserQuery, setLastUserQuery] = useState("");
  const [currency, setCurrency] = useState<CurrencyCode>("RON");
  const eurRateInfo = useEurExchangeRate();
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const voicePlayerRef = useRef<VoicePlayer | null>(null);

  const [compareRooms, setCompareRooms] = useState<RoomCard[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  const [showRoomService, setShowRoomService] = useState(false);
  const [activeOrder, setActiveOrder] = useState<ActiveChatOrder | null>(null);
  const [lateCheckoutBusy, setLateCheckoutBusy] = useState(false);
  const [lateCheckoutDone, setLateCheckoutDone] = useState(false);
  const [scrolledUp, setScrolledUp] = useState(false);
  const [hasUnreadBelow, setHasUnreadBelow] = useState(false);
  const [personalization, setPersonalization] = useState<GuestPersonalization | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const isNearBottomRef = useRef(true);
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
      if (talkRef.current === "off") return;
      if (isSpeaking) setTalkState("speaking");
      else if (talkRef.current === "speaking") relisten();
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

  const toggleCompareRoom = useCallback((room: RoomCard) => {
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
  }, []);

  const openRoomPage = useCallback((room: RoomCard) => {
    const rid = String(room.room_id ?? room.id ?? "").trim();
    const qs = new URLSearchParams();
    if (room.url) {
      try {
        const parsed = new URL(room.url, window.location.origin);
        const ci = parsed.searchParams.get("check_in");
        const co = parsed.searchParams.get("check_out");
        const g = parsed.searchParams.get("adults") || parsed.searchParams.get("guests");
        if (ci) qs.set("check_in", ci);
        if (co) qs.set("check_out", co);
        if (g) qs.set("adults", g);
      } catch {
        // ignoră URL invalid
      }
    }
    if (room.check_in && !qs.has("check_in")) qs.set("check_in", room.check_in);
    if (room.check_out && !qs.has("check_out")) qs.set("check_out", room.check_out);

    const query = qs.toString();
    const target = rid
      ? `/camere/${encodeURIComponent(rid)}${query ? `?${query}` : ""}`
      : room.url || "/camere";

    setShowCompare(false);
    setOpen(false);
    navigate(target);
  }, [navigate]);

  const openRoute = useCallback(
    (path: string) => {
      setShowCompare(false);
      setShowRoomService(false);
      setOpen(false);
      navigate(path);
    },
    [navigate],
  );

  const requestLateCheckout = useCallback(async (bookingCode: string) => {
    setLateCheckoutBusy(true);
    try {
      await apiFetch("/api/chat/late-checkout", {
        method: "POST",
        body: JSON.stringify({ booking_code: bookingCode, desired_hour: "15:00" }),
      });
      setLateCheckoutDone(true);
      setPersonalization((prev) =>
        prev?.active_stay
          ? {
              ...prev,
              active_stay: {
                ...prev.active_stay,
                late_checkout_requested: true,
              },
            }
          : prev,
      );
    } catch {
      // butonul rămâne disponibil pentru reîncercare
    } finally {
      setLateCheckoutBusy(false);
    }
  }, []);

  const openContactPage = () => {
    const recentUserNotes = messages
      .filter((m) => m.role === "user" && m.text.trim())
      .slice(-3)
      .map((m) => m.text.trim());
    const prefillMessage = recentUserNotes.length
      ? `Bună ziua! Revin din conversația cu asistentul virtual Mira:\n- ${recentUserNotes.join("\n- ")}`
      : "";
    setShowCompare(false);
    setShowRoomService(false);
    setOpen(false);
    navigate("/contact", { state: prefillMessage ? { prefillMessage } : undefined });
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

  const handleMessagesScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 90;
    isNearBottomRef.current = nearBottom;
    setScrolledUp((prev) => (prev === !nearBottom ? prev : !nearBottom));
    if (nearBottom) setHasUnreadBelow(false);
  }, []);

  const scrollToBottom = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    isNearBottomRef.current = true;
    setScrolledUp(false);
    setHasUnreadBelow(false);
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (isNearBottomRef.current) {
      el.scrollTop = el.scrollHeight;
    } else if (messages.length > 1) {
      setHasUnreadBelow(true);
    }
  }, [messages, loading]);

  useEffect(() => {
    if (!open) return;
    trackChatFunnelStep("chat_opened");
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (showRoomService) {
        setShowRoomService(false);
      } else if (showCompare) {
        setShowCompare(false);
      } else {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, showCompare, showRoomService]);

  useEffect(() => {
    if (!open || typeof window === "undefined" || window.innerWidth < 640) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 220);
    return () => window.clearTimeout(t);
  }, [open]);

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
          const parsed = data as GuestPersonalization;
          setPersonalization(parsed);
          if (parsed.active_order) setActiveOrder(parsed.active_order);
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
    if (!hasStoredAuth()) {
      appendLoginRequired();
      return;
    }
    const history = historyForApi();
    isNearBottomRef.current = true;
    setLastUserQuery(msg);
    setMessages((p) => [...p, { id: uid(), role: "user", text: msg }]);
    setInput("");
    setLoading(true);
    const replyId = uid();
    let receivedStreamChunk = false;
    let steps: ChatStep[] = [];
    setLiveSteps([]);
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
        (step) => {
          steps = [...steps.filter((s) => s.id !== step.id), step].sort((a, b) => a.id - b.id);
          setLiveSteps(steps);
        },
      );
      appendReply(data, replyId, !receivedStreamChunk, speakAfter);
      if (steps.length) setMessages((p) => p.map((m) => (m.id === replyId ? { ...m, steps } : m)));
    } catch (err) {
      setMessages((p) => p.filter((m) => m.id !== replyId));
      if (err instanceof ChatLoginRequiredError) {
        appendLoginRequired();
      } else {
        const h = humanizeError(err, "chat");
        if (h.kind === "rate_limit") appendConnectionError(h.message);
        else appendConnectionError();
      }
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
    setShowRoomService(false);
    setScrolledUp(false);
    setHasUnreadBelow(false);
    isNearBottomRef.current = true;
    forgetChat();
    setMessages([WELCOME]);
  }

  function appendLoginRequired() {
    setMessages((p) => [
      ...p,
      { id: uid(), role: "model", text: "Pentru a vorbi cu asistentul trebuie să fii autentificat. Intră în cont și revino aici." },
    ]);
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
    if (talkRef.current !== "off") setTalkState("thinking");
    try {
      const form = new FormData();
      const ext = blob.type.includes("mp4") ? "m4a" : blob.type.includes("ogg") ? "ogg" : "webm";
      form.append("audio", blob, `mesaj-vocal.${ext}`);
      form.append("session_id", chatSessionId());
      form.append("history", JSON.stringify(history));
      if (roomNumber) form.append("room_number", roomNumber);
      await ensureFreshSession();
      const ticket = await chatViewerTicket();
      if (ticket) form.append("viewer_ticket", ticket);
      const res = await fetch(VOICE_URL, { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setMessages((p) => p.filter((m) => m.id !== msgId));
        stopTalk();
        appendLoginRequired();
        return;
      }
      if (!res.ok) {
        stopTalk();
        setMessages((p) =>
          p.map((m) => (m.id === msgId ? { ...m, transcribing: false, text: "(nu s-a putut transcrie)" } : m)),
        );
        appendConnectionError(humanizeError({ status: res.status, body: data }, "chat").message);
        return;
      }
      setMessages((p) =>
        p.map((m) => (m.id === msgId ? { ...m, transcribing: false, text: data.transcript || "" } : m)),
      );
      appendReply(data, uid(), false, true);
      // dacă răspunsul nu se aude (fără text sau voce indisponibilă), tot ascultăm mai departe
      if (talkRef.current === "thinking") relisten(3500);
    } catch {
      stopTalk();
      setMessages((p) => p.map((m) => (m.id === msgId ? { ...m, transcribing: false, text: "(netrimis)" } : m)));
      appendConnectionError();
    } finally {
      setLoading(false);
    }
  }

  /** Oprește înregistrarea singur când omul termină de vorbit; renunță dacă nu zice nimic. */
  function watchTurnEnd(stream: MediaStream, rec: MediaRecorder) {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return;
    const ctx: AudioContext = new AC();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    ctx.createMediaStreamSource(stream).connect(analyser);
    const buf = new Uint8Array(analyser.fftSize);
    const detector = createTurnDetector();
    const stop = () => {
      window.clearInterval(timer);
      turnWatchRef.current = null;
      void ctx.close().catch(() => {});
    };
    const timer = window.setInterval(() => {
      analyser.getByteTimeDomainData(buf);
      const verdict = detector.push(rmsLevel(buf), performance.now());
      if (verdict === "listening") return;
      stop();
      if (verdict === "no-speech") stopTalk();
      else if (rec.state !== "inactive") rec.stop();
    }, 100);
    turnWatchRef.current = stop;
  }

  const toggleTalk = () => {
    if (talkRef.current !== "off") {
      stopTalk();
      return;
    }
    voicePlayerRef.current?.stop();
    setTalkState("listening");
    void startRecording();
  };

  async function startRecording() {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      if (talkRef.current !== "off") setTalkState("off");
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
        turnWatchRef.current?.();
        stopRecordStream();
        setRecording(false);
        const blob = new Blob(recordChunksRef.current, { type: rec.mimeType || mime || "audio/webm" });
        // sub ~1 secundă de audio înseamnă de obicei un click scăpat
        if (!cancelRecordRef.current && blob.size > 2000) void sendVoice(blob);
        else if (!cancelRecordRef.current && talkRef.current !== "off") relisten();
      };
      recorderRef.current = rec;
      rec.start();
      setRecordSecs(0);
      setRecording(true);
      if (talkRef.current !== "off") {
        setTalkState("listening");
        try {
          watchTurnEnd(stream, rec);
        } catch {
          // fără analiză de sunet nu putem detecta sfârșitul replicii: rămâne înregistrare obișnuită, cu trimitere manuală
          setTalkState("off");
        }
      }
      recordTimerRef.current = window.setInterval(() => {
        setRecordSecs((s) => {
          if (s + 1 >= MAX_RECORD_SECONDS) recorderRef.current?.stop();
          return s + 1;
        });
      }, 1000);
    } catch {
      stopRecordStream();
      setRecording(false);
      if (talkRef.current !== "off") setTalkState("off");
      setMessages((p) => [
        ...p,
        { id: uid(), role: "model", text: "Nu am acces la microfon. Permite accesul din browser și încearcă din nou." },
      ]);
    }
  }

  useEffect(() => {
    startRecordingRef.current = startRecording;
  });

  const finishRecording = (cancel = false) => {
    cancelRecordRef.current = cancel;
    if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop();
  };

  useEffect(() => () => {
    turnWatchRef.current?.();
    stopRecordStream();
  }, []);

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
            {/* Clean Single-Row Coastal Navy Header */}
            <div
              className="relative flex items-center gap-2.5 px-4 py-3.5"
              style={{
                background:
                  "linear-gradient(145deg, #081c3b 0%, #12386e 62%, #026cac 100%)",
                boxShadow:
                  "0 8px 20px -12px rgba(8,28,59,0.45), inset 0 1px 0 rgba(255,255,255,0.16)",
              }}
            >
              <div
                className="pointer-events-none absolute inset-0 opacity-75"
                style={{
                  background:
                    "radial-gradient(180px 85px at 84% 10%, rgba(125,211,252,0.28), transparent 72%)",
                }}
              />

              <div className="relative shrink-0">
                <BotAvatar size={36} animated />
                <span className="absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span
                    className="relative inline-flex h-2.5 w-2.5 rounded-full border-2 bg-emerald-400"
                    style={{ borderColor: "#0c2854" }}
                  />
                </span>
              </div>

              <div className="relative flex-1 min-w-0">
                <p
                  translate="no"
                  className="notranslate text-[14.5px] font-bold leading-tight tracking-tight text-white whitespace-nowrap"
                  style={{ fontFamily: "var(--font-body)" }}
                >
                  Mira
                </p>
                <p className="mt-0.5 truncate text-[11px] font-medium text-sky-100/75">
                  {roomNumber ? (
                    `Camera ${roomNumber} · Asistent AI`
                  ) : (
                    <>
                      Asistent AI ·{" "}
                      <span translate="no" className="notranslate">
                        Hotel Radu
                      </span>
                    </>
                  )}
                </p>
              </div>

              <div className="relative flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  translate="no"
                  onClick={() => setCurrency((c) => (c === "RON" ? "EUR" : "RON"))}
                  title={`Schimbă moneda RON / EUR (1 € = ${eurRateInfo.rate.toFixed(4).replace(".", ",")} RON · curs ${eurRateInfo.source} ${eurRateInfo.date})`}
                  aria-label={`Monedă activă ${currency}`}
                  className="notranslate h-8 rounded-full border border-white/15 bg-white/10 px-2.5 text-[10.5px] font-bold tracking-wide text-white/95 transition-colors hover:bg-white/20 cursor-pointer"
                >
                  {currency}
                </button>
                <button
                  type="button"
                  onClick={openContactPage}
                  title="Contactează recepția"
                  aria-label="Vorbește cu recepția"
                  className="grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-white/10 text-white/90 transition-colors hover:bg-white/20 cursor-pointer"
                >
                  <Headphones size={14} strokeWidth={2} />
                </button>
                {messages.length > 1 && (
                  <button
                    type="button"
                    onClick={startNewChat}
                    disabled={loading}
                    title="Conversație nouă"
                    aria-label="Conversație nouă"
                    className="grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-white/10 text-white/90 transition-colors hover:bg-white/20 active:scale-95 cursor-pointer disabled:opacity-35"
                  >
                    <RotateCcw size={13.5} strokeWidth={2} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Închide chatul"
                  className="grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-white/10 text-white/90 transition-colors hover:bg-white/20 active:scale-95 cursor-pointer"
                >
                  <X size={15} strokeWidth={2} />
                </button>
              </div>
            </div>

            {/* Bară discretă de tracking live când oaspetele are o comandă Room Service activă */}
            {activeOrder && !showRoomService && (
              <button
                type="button"
                onClick={() => {
                  setShowCompare(false);
                  setShowRoomService(true);
                }}
                className="flex w-full items-center justify-between gap-2 border-b border-sky-100 bg-sky-50/90 px-4 py-2 text-left hover:bg-sky-100/70 transition-colors cursor-pointer"
              >
                <span className="inline-flex min-w-0 items-center gap-2 text-[11.5px] font-bold text-[#0f2950]">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-[#0284c7] animate-pulse" />
                  <span className="truncate">
                    Comandă #{activeOrder.order_code} ·{" "}
                    {activeOrder.status === "delivering" || activeOrder.status === "on_the_way"
                      ? "Pe drum"
                      : activeOrder.status === "delivered"
                        ? "Livrată"
                        : "În pregătire"}
                  </span>
                </span>
                <span className="shrink-0 text-[11px] font-bold text-[#0284c7]">
                  Urmărește →
                </span>
              </button>
            )}

            {/* Messages Area, Room Service dedicat sau Comparator dedicat (fără stivuire în josul conversației) */}
            <div className="relative flex-1 min-h-0 overflow-hidden">
              {showRoomService ? (
                <ChatRoomServiceView
                  currency={currency}
                  defaultRoomNumber={
                    roomNumber || personalization?.active_stay?.unit_number || ""
                  }
                  bookingId={personalization?.active_stay?.booking_id}
                  bookingCode={personalization?.active_stay?.booking_code}
                  initialOrder={activeOrder}
                  onOrderCreated={(ord) => setActiveOrder(ord)}
                  onNavigate={openRoute}
                  onClose={() => setShowRoomService(false)}
                />
              ) : showCompare && compareRooms.length >= 2 ? (
                <ChatCompareView
                  rooms={compareRooms}
                  currency={currency}
                  onSelectRoom={openRoomPage}
                  onClear={() => {
                    setCompareRooms([]);
                    setShowCompare(false);
                  }}
                  onClose={() => setShowCompare(false)}
                />
              ) : (
                <>
                  <ChatOceanBackdrop />
                  <div
                    ref={scrollRef}
                    onScroll={handleMessagesScroll}
                    role="log"
                    aria-live="polite"
                    aria-relevant="additions"
                    className="relative z-10 h-full overflow-y-auto overflow-x-hidden overscroll-contain px-4 py-4"
                    style={{
                      contain: "layout paint style",
                      willChange: "scroll-position",
                    }}
                  >
                {messages.map((m, msgIdx) => {
                  if (m.id === "welcome") {
                    if (messages.length > 1) return null;
                    return (
                      <WelcomeBlock
                        key={m.id}
                        onPick={send}
                        onOpenRoomService={() => {
                          setShowCompare(false);
                          setShowRoomService(true);
                        }}
                        onNavigate={openRoute}
                        onRequestLateCheckout={requestLateCheckout}
                        lateCheckoutBusy={lateCheckoutBusy}
                        lateCheckoutDone={lateCheckoutDone}
                        onReviewCompleted={(coupon) =>
                          setPersonalization((prev) =>
                            prev
                              ? { ...prev, review_prompt: null, return_promo: coupon }
                              : prev,
                          )
                        }
                        disabled={loading}
                        showTopics
                        roomNumber={roomNumber}
                        pathname={location.pathname}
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
                    <div
                      key={m.id}
                      className={`flex gap-2.5 ${
                        isFirstInGroup ? (msgIdx === 1 ? "mt-2" : "mt-4") : "mt-1.5"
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
                        {(() => {
                          const roomsList = hasRooms
                            ? m.rooms?.length
                              ? m.rooms
                              : m.cards || []
                            : [];
                          const displayText =
                            m.role === "model" && hasRooms
                              ? stripRedundantRoomList(m.text, roomsList)
                              : m.text;

                          return (
                            <>
                              {(displayText || m.audioUrl || m.isStreaming) && (
                                <div
                                  className={`max-w-full min-w-0 overflow-hidden whitespace-pre-wrap break-words px-3.5 py-2.5 text-[13.5px] leading-relaxed ${
                                    m.role === "user"
                                      ? `${userBubbleRadius} font-medium`
                                      : `${botBubbleRadius} font-normal self-start`
                                  }`}
                                  style={
                                    m.role === "user"
                                      ? {
                                          background:
                                            "linear-gradient(135deg, #0b2247 0%, #16407e 56%, #0284c7 100%)",
                                          color: "#ffffff",
                                          boxShadow:
                                            "0 6px 16px -10px rgba(8,28,59,0.45)",
                                        }
                                      : {
                                          background: "#ffffff",
                                          color: "#0f2950",
                                          border: m.error
                                            ? "1.5px solid #ef4444"
                                            : "1px solid rgba(15,41,80,0.09)",
                                          boxShadow:
                                            "0 4px 12px -8px rgba(15,41,80,0.14)",
                                        }
                                  }
                                >
                                  {m.audioUrl ? (
                                    <VoiceNote m={m} />
                                  ) : (
                                    <>
                                      {renderRichChatText(displayText, m.role === "user")}
                                      {m.isStreaming && (
                                        <span
                                          aria-hidden
                                          className="ml-0.5 inline-block h-3.5 w-[2px] align-middle rounded-full bg-[#0284c7] animate-pulse"
                                        />
                                      )}
                                    </>
                                  )}
                                </div>
                              )}

                              {m.role === "model" && hasRooms && (
                                <div className="mt-2 w-full max-w-full min-w-0">
                                  <ChatRoomCarousel
                                    rooms={roomsList}
                                    currency={currency}
                                    compareIds={compareRooms.map((r) =>
                                      String(r.room_id ?? r.id ?? ""),
                                    )}
                                    onToggleCompare={toggleCompareRoom}
                                    onStartBooking={openRoomPage}
                                  />
                                </div>
                              )}
                            </>
                          );
                        })()}

                        {m.proposal && (
                          <ChatBookingCard
                            proposal={m.proposal}
                            language={m.language}
                            currency={currency}
                          />
                        )}

                        {m.role === "model" && !m.error && !m.isStreaming && (
                          <div className="mt-1 flex items-center gap-0.5 opacity-60 transition-opacity hover:opacity-100">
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
                                      onNavigate={() => setOpen(false)}
                                    />
                                  ))}
                                </div>
                              )}

                              {m.role === "model" &&
                                visibleSuggestions.length > 0 &&
                                isLastMsg && (
                                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                                    {visibleSuggestions.map((sug) => {
                                      const SugIcon = suggestionIcon(sug);
                                      return (
                                        <button
                                          key={sug}
                                          type="button"
                                          disabled={loading}
                                          onClick={() => send(sug)}
                                          className="group inline-flex items-center gap-1.5 rounded-full border border-sky-200/85 bg-white px-3 py-1.5 text-[11.5px] font-semibold text-[#0f2950] shadow-xs hover:border-[#0284c7]/75 hover:bg-sky-50 hover:text-[#0369a1] active:scale-[0.98] transition-colors cursor-pointer disabled:opacity-50"
                                        >
                                          <SugIcon
                                            size={12.5}
                                            className="text-[#0284c7] shrink-0"
                                          />
                                          <span>{sug}</span>
                                        </button>
                                      );
                                    })}
                                  </div>
                                )}
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  );
                })}

                {loading && !streaming && (
                  <div className="mt-3.5 flex items-start gap-2.5">
                    <BotAvatar size={28} />
                    <div className="flex-1 min-w-0 max-w-[88%]">
                      <div
                        className="inline-flex items-center gap-2.5 rounded-[20px] rounded-bl-[5px] bg-white px-3.5 py-2.5"
                        style={{
                          border: "1px solid rgba(15,41,80,0.09)",
                          boxShadow: "0 4px 12px -8px rgba(15,41,80,0.14)",
                        }}
                      >
                        <TypingDots dotColor="#0284c7" size="sm" label="Mira scrie..." />
                        <span className="text-[11.5px] font-medium text-slate-500">
                          {liveSteps.length > 0
                            ? `${liveSteps[liveSteps.length - 1].label}…`
                            : isRoomSearchQuery(lastUserQuery)
                              ? "Verific disponibilitatea…"
                              : "Mira scrie…"}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
                  </div>

                  {/* Buton discret „Înapoi jos” când ai dat scroll în sus */}
                  {scrolledUp && messages.length > 1 && (
                    <button
                      type="button"
                      onClick={scrollToBottom}
                      aria-label="Mergi la ultimele mesaje"
                      className="absolute bottom-3 right-3 z-20 inline-flex items-center gap-1.5 rounded-full border border-sky-200/90 bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#0f2950] shadow-[0_8px_20px_-8px_rgba(8,28,59,0.3)] hover:bg-sky-50 active:scale-95 transition-transform cursor-pointer"
                    >
                      {hasUnreadBelow && (
                        <span className="text-[#0284c7]">Răspuns nou</span>
                      )}
                      <ChevronDown size={14} className="text-[#0284c7]" />
                    </button>
                  )}
                </>
              )}
            </div>

            {/* Bară clară pentru comparare (ghidează și la 1 cameră, deschide comparatorul la 2+) */}
            {!showRoomService && !showCompare && compareRooms.length > 0 && (
              <div className="flex items-center justify-between gap-2 border-t border-sky-100 bg-sky-50 px-4 py-2">
                {compareRooms.length === 1 ? (
                  <p className="min-w-0 flex-1 truncate text-[11.5px] font-medium text-[#0f2950]">
                    <span className="font-bold">1 cameră selectată</span>
                    <span className="text-slate-500"> · mai alege una pentru comparare</span>
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowCompare(true)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#0f2950] py-1.5 text-[11.5px] font-bold text-white hover:bg-[#0284c7] transition-colors cursor-pointer border-none"
                  >
                    <Scale size={13} />
                    Compară {compareRooms.length} camere
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setCompareRooms([])}
                  aria-label="Renunță la comparare"
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white text-slate-400 hover:text-rose-600 cursor-pointer border border-sky-200/80"
                >
                  <X size={13} />
                </button>
              </div>
            )}

            {!showRoomService && !(showCompare && compareRooms.length >= 2) && (
              <>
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
                {!signedIn ? (
                  <div
                    className="px-4 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] border-t border-slate-100 bg-white text-center"
                  >
                    <p className="text-[13.5px] font-semibold text-[#0f2950]">Autentifică-te ca să vorbești cu asistentul</p>
                    <p className="mt-0.5 text-[12px] text-slate-500">Conversația și comenzile din cameră sunt legate de contul tău.</p>
                    <Link
                      to="/login"
                      onClick={() => setOpen(false)}
                      className="mt-2.5 inline-flex h-10 items-center justify-center rounded-full px-6 text-[13px] font-bold text-white"
                      style={{ background: "linear-gradient(135deg, #2f6fd6, var(--navy))" }}
                    >
                      Autentifică-te
                    </Link>
                  </div>
                ) : (
                <form
                  onSubmit={onSubmit}
                  className="px-4 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] border-t border-slate-100"
                  style={{ background: "#ffffff" }}
                >
              <div
                className="flex items-center gap-1.5 rounded-full py-1.5 pl-4 pr-1.5 transition-all focus-within:shadow-[0_0_0_3px_rgba(47,111,214,0.15)] focus-within:border-[#2f6fd6]"
                style={{ background: "#f8fafc", border: "1px solid #cbd5e1" }}
              >
                {talk !== "off" ? (
                  <div className="flex flex-1 min-w-0 items-center gap-2.5" role="status" aria-live="polite">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#0284c7] animate-pulse" />
                    <span className="truncate text-[13px] font-semibold text-[#0f2950]">
                      {talk === "listening"
                        ? "Te ascult… vorbește liber"
                        : talk === "thinking"
                          ? "Mă gândesc…"
                          : "Răspund… (apasă oprește ca să întrerupi)"}
                    </span>
                  </div>
                ) : recording ? (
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
                  onClick={toggleTalk}
                  title={talk === "off" ? "Conversație vocală, fără mâini" : "Oprește conversația vocală"}
                  aria-label={talk === "off" ? "Pornește conversația vocală" : "Oprește conversația vocală"}
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition-all cursor-pointer ${
                    talk === "off"
                      ? "bg-slate-200/80 text-[#0f2950] hover:bg-sky-100 hover:text-[#0284c7]"
                      : "bg-rose-600 text-white shadow-md"
                  }`}
                >
                  {talk === "off" ? <Headphones size={15} /> : <X size={15} />}
                </button>
                {talk === "off" && (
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
                )}
                {!recording && talk === "off" && (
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
                )}
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-end gap-3">
        {!open && !location.pathname.startsWith("/contact") && (
          <EsyTeaser onOpen={() => setOpen(true)} />
        )}

        <motion.button
          onClick={() => setOpen((o) => !o)}
          whileHover={{ y: -3, scale: 1.04 }}
          whileTap={{ scale: 0.94 }}
          aria-label={
            open ? "Închide asistentul" : "Deschide asistentul virtual"
          }
          className="relative grid h-14 w-14 sm:h-16 sm:w-16 place-items-center rounded-[18px] sm:rounded-[22px] transition-shadow"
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
                <BotAvatar size={52} animated />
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
  onNavigate,
}: {
  cta: Cta;
  onMessage: (t: string) => void;
  onNavigate?: () => void;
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
    <Link to={url} onClick={onNavigate} className={cls}>
      <span>{cta.label}</span>
      <ArrowUpRight
        size={13.5}
        className="text-sky-200 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      />
    </Link>
  );
}
