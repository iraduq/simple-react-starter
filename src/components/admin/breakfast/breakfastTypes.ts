export interface BreakfastItem {
  item_key: string;
  service_date: string;
  source: "rate_plan" | "upsell_addon" | "loyalty_vip" | "room_service" | string;
  source_label: string;
  booking_id?: string | null;
  booking_code?: string | null;
  booking_status?: string | null;
  is_paid: boolean;
  room_title: string;
  unit_number?: string | null;
  room_label: string;
  guest_name: string;
  guest_email?: string | null;
  guest_phone?: string | null;
  vip_tier?: string | null;
  package_title: string;
  service_mode: "buffet" | "in_room" | string;
  service_mode_label: string;
  adults: number;
  children: number;
  portions: number;
  notes?: string | null;
  kitchen_notes?: string | null;
  status: "pending" | "preparing" | "served";
  updated_by?: string | null;
  served_at?: string | null;
  check_in: string;
  check_out: string;
}

export interface PackageBreakdown {
  title: string;
  service_mode: "buffet" | "in_room" | string;
  service_mode_label: string;
  portions: number;
  tasks_count: number;
}

export interface ForecastDay {
  date: string;
  label: string;
  tasks_count: number;
  total_portions: number;
  served_count: number;
}

export interface BreakfastSummary {
  total_tasks: number;
  total_portions: number;
  total_adults: number;
  total_children: number;
  buffet_portions: number;
  in_room_portions: number;
  pending_count: number;
  preparing_count: number;
  served_count: number;
  special_notes_count: number;
  arriving_today_count: number;
  arriving_today_portions: number;
}

export interface DailyBreakfastResponse {
  service_date: string;
  today: string;
  summary: BreakfastSummary;
  package_breakdown: PackageBreakdown[];
  forecast: ForecastDay[];
  items: BreakfastItem[];
}

export type BreakfastStatusFilter = "all" | "pending" | "preparing" | "served";
export type BreakfastModeFilter = "all" | "buffet" | "in_room";

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatReadableDate(iso: string): string {
  if (!iso) return "";
  const dt = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleDateString("ro-RO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatShortTime(iso?: string | null): string {
  if (!iso) return "";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "";
  return dt.toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit" });
}

export function exportBreakfastCsv(data: DailyBreakfastResponse) {
  const header = [
    "Data",
    "Camera",
    "Oaspete",
    "Rezervare",
    "Pachet Mic Dejun",
    "Mod Servire",
    "Portii",
    "Adulti",
    "Copii",
    "Status",
    "Note Oaspete",
    "Note Bucatarie",
  ];
  const escapeCell = (val: unknown) => `"${String(val ?? "").replace(/"/g, '""')}"`;
  const rows = data.items.map((it) => [
    it.service_date,
    it.room_label,
    it.guest_name,
    it.booking_code || "-",
    it.package_title,
    it.service_mode_label,
    it.portions,
    it.adults,
    it.children,
    it.status,
    it.notes || "",
    it.kitchen_notes || "",
  ]);
  const csv = "\uFEFF" + [header, ...rows].map((r) => r.map(escapeCell).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `mic-dejun-${data.service_date}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
