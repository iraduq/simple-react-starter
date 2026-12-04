import type { Room, RoomUnit, RoomBooking, AdminUser } from "../../../lib/admin";

export const roomLabel = (r: Room) => {
  const raw = ((r.name as string) || (r as any).title || "").trim();
  if (!raw || /^([a-zA-Z0-9])\1{5,}$/.test(raw)) return `Cameră #${String(r.id).slice(0, 6)}`;
  return raw;
};

export const unitLabel = (u: RoomUnit, i: number) => u.unit_number || u.name || u.code || `Unitate ${i + 1}`;

export const STATUSES = [
  {
    value: "active",
    label: "Activă",
    pill: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    avatar: "bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-xs",
    dot: "bg-emerald-500",
    bar: "bg-gradient-to-b from-emerald-500 to-teal-500",
    btnActive: "bg-emerald-600 text-white shadow-xs",
    textCls: "text-emerald-700",
  },
  {
    value: "cleaning",
    label: "Curățenie",
    pill: "bg-orange-50 text-orange-700 border-orange-200/80",
    avatar: "bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-xs",
    dot: "bg-orange-500",
    bar: "bg-gradient-to-b from-amber-500 to-orange-500",
    btnActive: "bg-orange-500 text-white shadow-xs",
    textCls: "text-orange-600",
  },
  {
    value: "maintenance",
    label: "Mentenanță",
    pill: "bg-rose-50 text-rose-700 border-rose-200/80",
    avatar: "bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-xs",
    dot: "bg-rose-500",
    bar: "bg-gradient-to-b from-rose-500 to-pink-500",
    btnActive: "bg-rose-600 text-white shadow-xs",
    textCls: "text-rose-600",
  },
] as const;

export const statusMeta = (s?: string | null) => STATUSES.find((x) => x.value === (s || "active")) ?? STATUSES[0];

export const statusLabel = (s?: string | null) => STATUSES.find((x) => x.value === s)?.label || (s == null ? "Activă" : s);

export const bookingStatusMeta = (s?: string | null) => {
  if (s === "confirmed") return { label: "Confirmată", cls: "bg-emerald-50 text-emerald-700 border-emerald-200/80" };
  if (s === "pending") return { label: "În așteptare", cls: "bg-orange-50 text-orange-700 border-orange-200/80" };
  if (s === "cancelled") return { label: "Anulată", cls: "bg-rose-50 text-rose-700 border-rose-200/80" };
  if (s === "completed") return { label: "Finalizată", cls: "bg-slate-100 text-slate-600 border-slate-200/80" };
  return { label: s || "—", cls: "bg-slate-100 text-slate-600 border-slate-200/80" };
};

export const guestOf = (b: RoomBooking) => {
  const full = [b.user?.first_name, b.user?.last_name].filter(Boolean).join(" ");
  return b.guest_name || full || b.user?.email || b.guest_email || "Oaspete necunoscut";
};

export const resolveGuest = (b: RoomBooking, users: AdminUser[]) => {
  const userObj = users.find((u) => String(u.id) === String(b.user_id));
  const email = b.user_email || b.guest_email || userObj?.email || "";
  let name = b.guest_name || b.user_name || "";
  if (!name && userObj) name = `${userObj.first_name || ""} ${userObj.last_name || ""}`.trim();
  if (!name && email) {
    const local = email.split("@")[0];
    name = local.charAt(0).toUpperCase() + local.slice(1);
  }
  return { name: name || "Client necunoscut", email };
};

export const initialsOf = (name: string) => {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
};

export const unitIdOf = (b: RoomBooking) => String(b.unit_id ?? b.room_unit_id ?? b.unit?.id ?? "");

export const isOngoing = (b: RoomBooking) => {
  if (!b.check_in || !b.check_out) return false;
  const now = Date.now();
  return new Date(b.check_in).getTime() <= now && new Date(b.check_out).getTime() > now;
};

export const isUpcoming = (b: RoomBooking) => !!b.check_in && new Date(b.check_in).getTime() > Date.now();

export const rangesOverlap = (aS?: string | null, aE?: string | null, bS?: string | null, bE?: string | null) => {
  if (!aS || !aE || !bS || !bE) return false;
  return new Date(aS).getTime() < new Date(bE).getTime() && new Date(bS).getTime() < new Date(aE).getTime();
};

export const MONTHS = [
  "Ianuarie", "Februarie", "Martie", "Aprilie", "Mai", "Iunie",
  "Iulie", "August", "Septembrie", "Octombrie", "Noiembrie", "Decembrie",
];
export const DAYS_SHORT = ["Lu", "Ma", "Mi", "Jo", "Vi", "Sâ", "Du"];

export const isoOf = (y: number, m: number, d: number) =>
  `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

export const occupancyMap = (bs: RoomBooking[]) => {
  const map = new Map<string, RoomBooking>();
  for (const b of bs) {
    if (!b.check_in || !b.check_out) continue;
    const start = new Date(String(b.check_in).slice(0, 10) + "T00:00:00");
    const end = new Date(String(b.check_out).slice(0, 10) + "T00:00:00");
    for (let d = new Date(start); d < end; d.setDate(d.getDate() + 1)) {
      map.set(isoOf(d.getFullYear(), d.getMonth(), d.getDate()), b);
    }
  }
  return map;
};

export const departureMap = (bs: RoomBooking[]) => {
  const map = new Map<string, RoomBooking>();
  for (const b of bs) if (b.check_out) map.set(String(b.check_out).slice(0, 10), b);
  return map;
};
