import { getLiveEurRate } from "../../lib/exchangeRate";

export type CurrencyCode = "RON" | "EUR";

export const EUR_EXCHANGE_RATE = 5.35;

export type RoomImg = { image_url?: string; url?: string } | string;

export interface ChatRoomCard {
  room_id?: string | number;
  id?: string | number;
  title?: string;
  name?: string;
  image_url?: string;
  image?: string;
  thumbnail?: string;
  images?: RoomImg[];
  price_per_night?: number;
  base_price?: number;
  total_price?: number;
  total_estimate?: number;
  estimated_total?: number;
  nights?: number;
  max_guests?: number;
  capacity?: number;
  booking_url?: string;
  url?: string;
  badges?: string[];
  why_recommended?: string;
  facilities?: string[];
  units_left?: number | null;
  check_in?: string | null;
  check_out?: string | null;
}

export interface ChatExtraItem {
  id: string;
  title: string;
  subtitle: string;
  price: number;
  billing: "per_guest_night" | "per_day" | "per_stay";
  unit_label: string;
  icon: string;
  badge?: string;
}

export function formatChatMoney(
  amountRon: number | undefined | null,
  currency: CurrencyCode = "RON",
  customRate?: number,
): string {
  const safe = Number(amountRon ?? 0);
  if (!Number.isFinite(safe)) return currency === "EUR" ? "0 €" : "0 RON";
  if (currency === "EUR") {
    const rate =
      typeof customRate === "number" && Number.isFinite(customRate) && customRate > 0
        ? customRate
        : getLiveEurRate();
    const eur = Math.round((safe / rate) * 100) / 100;
    const isWhole = Math.abs(eur - Math.round(eur)) < 0.01;
    return `${isWhole ? Math.round(eur) : eur.toFixed(2).replace(".", ",")} €`;
  }
  const rounded = Math.round(safe * 100) / 100;
  const isWhole = Math.abs(rounded - Math.round(rounded)) < 0.01;
  const formatted = new Intl.NumberFormat("ro-RO", {
    minimumFractionDigits: isWhole ? 0 : 2,
    maximumFractionDigits: isWhole ? 0 : 2,
  }).format(isWhole ? Math.round(rounded) : rounded);
  return `${formatted} RON`;
}

export function computeExtraLineTotal(
  item: ChatExtraItem,
  nights: number,
  adults: number,
): number {
  const n = Math.max(1, nights);
  const a = Math.max(1, adults);
  if (item.billing === "per_guest_night") return Math.round(item.price * a * n * 100) / 100;
  if (item.billing === "per_day") return Math.round(item.price * n * 100) / 100;
  return Math.round(item.price * 100) / 100;
}

export const FALLBACK_EXTRAS: ChatExtraItem[] = [
  {
    id: "breakfast_buffet",
    title: "Mic Dejun Bufet",
    subtitle: "Bufet suedez zilnic 07:30–10:30",
    price: 35,
    billing: "per_guest_night",
    unit_label: "RON / adult / noapte",
    icon: "Coffee",
    badge: "Popular",
  },
  {
    id: "beach_sunbeds",
    title: "Șezlonguri & Umbrelă Plajă",
    subtitle: "Set 2 șezlonguri Beach Club",
    price: 120,
    billing: "per_day",
    unit_label: "RON / zi",
    icon: "Sun",
    badge: "La 2 min",
  },
  {
    id: "spa_massage",
    title: "Masaj Relaxare SPA (60 min)",
    subtitle: "Ritual cu uleiuri calde",
    price: 220,
    billing: "per_stay",
    unit_label: "RON / sesiune",
    icon: "Sparkles",
    badge: "Wellness",
  },
  {
    id: "airport_transfer",
    title: "Transfer Aeroport / Gară",
    subtitle: "Preluare privată CND / Constanța",
    price: 180,
    billing: "per_stay",
    unit_label: "RON / cursă",
    icon: "Car",
    badge: "Privat",
  },
  {
    id: "romantic_dinner",
    title: "Cină Romantică la Apus",
    subtitle: "Meniu 3 feluri + prosecco pentru 2",
    price: 260,
    billing: "per_stay",
    unit_label: "RON / cuplu",
    icon: "Wine",
    badge: "Pentru 2",
  },
  {
    id: "late_checkout",
    title: "Late Check-Out 14:00",
    subtitle: "Păstrezi camera & PIN-ul până la 14:00",
    price: 150,
    billing: "per_stay",
    unit_label: "RON / sejur",
    icon: "Clock",
    badge: "Flexibil",
  },
];
