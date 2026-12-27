export const STATUSES = [
  "all",
  "pending",
  "confirmed",
  "checked_in",
  "completed",
  "cancelled",
] as const;

export type DatePreset =
  | "all"
  | "today"
  | "next7"
  | "this_month"
  | "upcoming"
  | "exact";

export type SortKey = "client" | "room" | "stay" | "status" | "total" | null;

export interface BookingUnpaidItem {
  kind: "accommodation" | "order" | "addon";
  label: string;
  amount: number;
}

export interface BookingBalanceSummary {
  grand_total: number;
  total_paid: number;
  balance_due: number;
  accommodation_due: number;
  orders_due: number;
  addons_due: number;
  unpaid_items: BookingUnpaidItem[];
}

export interface BookingItem {
  id: string | number;
  status?: string;
  payment_status?: string;
  room_id?: string | number;
  room_unit_id?: string | null;
  room_unit_number?: string | null;
  room_unit?: { unit_number?: string | null } | null;
  room_name?: string;
  user_id?: string | number;
  user_email?: string;
  guest_email?: string;
  user_name?: string;
  guest_name?: string;
  guest_phone?: string | null;
  is_walk_in?: boolean;
  booking_code?: string;
  check_in?: string;
  check_out?: string;
  total_price?: number;
  guests_adults?: number;
  guests_children?: number;
  guests?: number;
  channel?: string | null;
  external_reference?: string | null;
}

export interface EditAvailabilityData {
  can_save: boolean;
  capacity_ok: boolean;
  max_capacity: number;
  free_count: number;
  chosen_unit_conflict: boolean;
  available_units: Array<{
    id: string;
    unit_number: string;
    floor?: string | number | null;
    is_free: boolean;
  }>;
  rooms: Array<{
    id: string;
    title: string;
    capacity: number;
    free_units: number;
  }>;
  new_total_price: number;
  price_diff: number;
  nights: number;
  message: string;
}

export function detectBookingChannel(b: BookingItem): {
  key: "direct" | "walkin" | "phone" | "ai_chat" | "booking.com" | "airbnb" | "expedia";
  label: string;
} {
  const ch = String(b.channel || "").toLowerCase();
  const ref = String(b.external_reference || "").toUpperCase();
  const email = String(b.guest_email || b.user_email || "").toLowerCase();

  if (ch === "walkin" || ch === "walk_in" || (b.is_walk_in && ch !== "phone")) {
    return { key: "walkin", label: "Recepție · Walk-in" };
  }
  if (ch === "phone") {
    return { key: "phone", label: "Recepție · Telefon" };
  }
  if (ch === "ai_chat" || ch.includes("chat")) {
    return { key: "ai_chat", label: "AI Chat" };
  }
  if (ch.includes("booking") || ref.startsWith("BKG-") || email.includes("booking.com")) {
    return { key: "booking.com", label: "Booking" };
  }
  if (ch.includes("airbnb") || ref.startsWith("AIR-") || email.includes("airbnb.com")) {
    return { key: "airbnb", label: "Airbnb" };
  }
  if (ch.includes("expedia") || ref.startsWith("EXP-") || email.includes("expedia.com")) {
    return { key: "expedia", label: "Expedia" };
  }
  return { key: "direct", label: "Direct · Hotel Radu" };
}

export const STATUS_LABELS: Record<string, string> = {
  all: "Toate statusurile",
  pending: "În așteptare (Pending)",
  confirmed: "Confirmate (Confirmed)",
  checked_in: "Cazat în hotel (Checked-in)",
  completed: "Finalizate (Completed)",
  cancelled: "Anulate (Cancelled)",
};

export const DATE_PRESET_LABELS: Record<DatePreset, string> = {
  all: "Toate perioadele",
  today: "Astăzi (cazări active)",
  next7: "Următoarele 7 zile",
  this_month: "Luna aceasta",
  upcoming: "Sejururi viitoare",
  exact: "Dată exactă...",
};
