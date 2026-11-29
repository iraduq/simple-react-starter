import { Clock, ChefHat, Bell, CheckCircle2 } from "lucide-react";
import type { CasaEsyLottieId } from "../components/lottie/casaEsyLottieData";
import type { HotelSceneId } from "../components/lottie/sceneLottieData";
import type { HotelIconId } from "../components/lottie/iconLottieData";

export interface OrderItem {
  id: string;
  title: string;
  qty: number;
  price: number;
}

export interface OrderData {
  id: number;
  order_code: string;
  location_type: string;
  location_label: string;
  items: OrderItem[];
  subtotal_amount?: number | null;
  discount_percent?: number | null;
  discount_amount?: number | null;
  discount_reason?: string | null;
  vip_tier?: string | null;
  total_amount: number;
  payment_method: string;
  payment_status?: string;
  booking_code?: string | null;
  notes?: string;
  status: string;
  created_at: string;
}

export const STEPS: Array<{
  key: string;
  title: string;
  subtitle: string;
  headline: string;
  description: string;
  etaLabel: string;
  icon: typeof Clock;
  lottieId: CasaEsyLottieId;
  sceneId: HotelSceneId;
  iconLottieId: HotelIconId;
}> = [
  {
    key: "new",
    title: "Înregistrată",
    subtitle: "Preluată la recepție",
    headline: "Comanda ta a fost primită și confirmată",
    description: "Bonul comenzii a ajuns instant în sistemul bucătăriei (KDS) și urmează să intre în preparare.",
    etaLabel: "Livrare estimată în ~20 min",
    icon: Clock,
    lottieId: "order-registered",
    sceneId: "scene-order-received",
    iconLottieId: "icon-bell",
  },
  {
    key: "preparing",
    title: "În preparare",
    subtitle: "Se gătește proaspăt",
    headline: "Bucătarul pregătește comanda ta chiar acum",
    description: "Ingredientele proaspete sunt gătite la comandă și montate pe platoul cald de room service.",
    etaLabel: "Livrare estimată în ~12 min",
    icon: ChefHat,
    lottieId: "order-preparing",
    sceneId: "scene-cooking",
    iconLottieId: "icon-coffee",
  },
  {
    key: "ready",
    title: "Pe drum",
    subtitle: "În curs de livrare",
    headline: "Comanda este gata și se îndreaptă spre tine",
    description: "Preparatele calde au fost preluate din bucătărie și sunt în drum spre camera ta.",
    etaLabel: "Ajunge în ~3–5 min",
    icon: Bell,
    lottieId: "order-delivering",
    sceneId: "scene-courier",
    iconLottieId: "icon-cloche",
  },
  {
    key: "delivered",
    title: "Livrată",
    subtitle: "Predată la cameră",
    headline: "Comanda a ajuns la ușa camerei tale. Poftă bună!",
    description: "Preparatele au fost livrate la Suite 101. Îți mulțumim că ai ales Room Service Hotel Radu!",
    etaLabel: "Livrată cu succes",
    icon: CheckCircle2,
    lottieId: "order-delivered",
    sceneId: "scene-order-arrived",
    iconLottieId: "icon-door",
  },
];

export const DEMO_ORDER_7783: OrderData = {
  id: 7783,
  order_code: "ORD-7783",
  location_type: "room",
  location_label: "Camera 101 · Suită Deluxe cu Vedere la Mare",
  items: [
    { id: "1", title: "Mic Dejun Royal (Ouă poșate, somon afumat & avocado)", qty: 2, price: 68 },
    { id: "2", title: "Clătite pufoase cu fructe de pădure și sirop de arțar", qty: 1, price: 42 },
    { id: "3", title: "Specialty Cappuccino & Fresh de portocale presat la rece", qty: 2, price: 34 },
  ],
  subtotal_amount: 246,
  discount_percent: 10,
  discount_amount: 24.6,
  discount_reason: "Reducere 10% aplicată automat pentru membrii Gold VIP.",
  vip_tier: "Gold",
  total_amount: 221.4,
  payment_method: "room_charge",
  payment_status: "paid",
  booking_code: "HR-9042",
  notes: "Vă rugăm să aduceți cafeaua fierbinte împreună cu micul dejun pe terasă.",
  status: "preparing",
  created_at: new Date().toISOString(),
};

export const lei = (n: number) => `${Number(n || 0).toFixed(0)} Lei`;

export function parseLocationDisplay(rawLabel?: string): {
  primary: string;
  secondary: string | null;
} {
  if (!rawLabel) return { primary: "Camera ta", secondary: null };
  const cleaned = rawLabel.replace(/\s*\(#[A-Za-z0-9-]+\)\s*$/, "").trim();
  const parts = cleaned.split("·").map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 2) {
    return { primary: parts[0], secondary: parts.slice(1).join(" · ") };
  }
  return { primary: cleaned, secondary: null };
}

export function formatOrderTime(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit" });
}
