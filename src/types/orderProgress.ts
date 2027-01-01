import { Clock, ChefHat, Bell, CheckCircle2 } from "lucide-react";
import type { CasaEsyLottieId } from "../components/lottie/casaEsyLottieData";
import type { HotelSceneId } from "../components/lottie/sceneLottieData";
import type { HotelIconId } from "../components/lottie/iconLottieData";

export interface OrderVatBucket {
  vat_rate_percent: number;
  label: string;
  description: string;
  net_amount: number;
  vat_amount: number;
  gross_amount: number;
}

export interface OrderItem {
  id: string;
  title: string;
  qty: number;
  price: number;
  vat_rate_percent?: number;
  vat_label?: string;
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
  total_net?: number;
  total_vat?: number;
  vat_breakdown?: OrderVatBucket[];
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
