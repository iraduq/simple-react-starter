export interface WalkInCatalogImage {
  id: string;
  image_url: string;
  alt_text: string;
}

export interface WalkInCatalogFacility {
  id: number;
  name: string;
  icon?: string | null;
}

export interface WalkInCatalogUnit {
  id: string;
  unit_number: string;
  status: string;
  is_free: boolean;
}

import { VAT_MULTIPLIER } from "../../../lib/vat";

export interface WalkInNightlyPrice {
  date: string;
  price_per_night: number;
}

export interface WalkInRoomPricing {
  nights: number;
  subtotal: number;
  taxes: number;
  total_price: number;
  avg_per_night: number;
  avg_per_night_with_tax?: number;
  nightly_breakdown: WalkInNightlyPrice[];
  plan_totals: Record<string, number>;
  plan_subtotals?: Record<string, number>;
  plan_taxes?: Record<string, number>;
  plan_per_night?: Record<string, number>;
  plan_breakdowns?: Record<string, WalkInNightlyPrice[]>;
  blocked_reason: string | null;
}

export function resolvePlanPricing(pricing: WalkInRoomPricing, planCode: string) {
  const nights = Math.max(1, pricing.nights || 1);
  const total = pricing.plan_totals[planCode] ?? pricing.total_price;
  const subtotal = pricing.plan_subtotals?.[planCode] ?? Math.round((total / VAT_MULTIPLIER) * 100) / 100;
  const taxes = pricing.plan_taxes?.[planCode] ?? Math.round((total - subtotal) * 100) / 100;
  const perNight = pricing.plan_per_night?.[planCode] ?? Math.round((subtotal / nights) * 100) / 100;
  const breakdown = pricing.plan_breakdowns?.[planCode] ?? pricing.nightly_breakdown;
  return { total, subtotal, taxes, perNight, breakdown };
}

export interface WalkInCatalogRoom {
  id: string;
  title: string;
  description: string;
  size_sqm: number | null;
  max_guests_adults: number;
  max_guests_children: number;
  base_price: number;
  images: WalkInCatalogImage[];
  facilities: WalkInCatalogFacility[];
  fits_guests: boolean;
  capacity_note: string | null;
  available: boolean;
  free_count: number;
  total_units: number;
  units: WalkInCatalogUnit[];
  pricing: WalkInRoomPricing;
}

export interface WalkInRatePlan {
  code: string;
  name: string;
  badge?: string;
  description: string;
}

export interface WalkInCatalogResponse {
  check_in: string;
  check_out: string;
  nights: number;
  adults: number;
  children: number;
  rate_plan_code: string;
  rate_plans: WalkInRatePlan[];
  rooms: WalkInCatalogRoom[];
}

export interface WalkInCreatedResponse {
  id: string;
  booking_code: string;
  status: string;
  payment_status: string;
  total_price: number;
  channel?: string | null;
  guest_name?: string | null;
  guest_phone?: string | null;
  guest_email?: string | null;
  access_pin?: string | null;
  check_in: string;
  check_out: string;
  room?: { title?: string } | null;
  room_unit?: { unit_number?: string } | null;
}

export function formatDateInput(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function nextWeekendRange(): { checkIn: string; checkOut: string } {
  const now = new Date();
  const dow = now.getDay(); // 0 Sun .. 5 Fri .. 6 Sat
  const daysUntilFri = (5 - dow + 7) % 7;
  const startOffset = daysUntilFri === 0 ? 0 : daysUntilFri;
  return {
    checkIn: formatDateInput(startOffset),
    checkOut: formatDateInput(startOffset + 2),
  };
}

export function formatRoShortDate(isoDate: string): string {
  if (!isoDate || isoDate.length < 10) return "—";
  const [y, m, d] = isoDate.slice(0, 10).split("-");
  const months = ["ian", "feb", "mar", "apr", "mai", "iun", "iul", "aug", "sep", "oct", "noi", "dec"];
  const mi = Math.max(0, Math.min(11, Number(m) - 1));
  return `${Number(d)} ${months[mi]} ${y}`;
}

export function formatRoDayShort(isoDate: string): string {
  if (!isoDate || isoDate.length < 10) return "—";
  const [, m, d] = isoDate.slice(0, 10).split("-");
  const months = ["ian", "feb", "mar", "apr", "mai", "iun", "iul", "aug", "sep", "oct", "noi", "dec"];
  const mi = Math.max(0, Math.min(11, Number(m) - 1));
  return `${Number(d)} ${months[mi]}`;
}

export function diffNights(ci: string, co: string): number {
  if (!ci || !co) return 0;
  const a = new Date(`${ci}T12:00:00Z`).getTime();
  const b = new Date(`${co}T12:00:00Z`).getTime();
  if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a) return 0;
  return Math.round((b - a) / 86_400_000);
}
