import { API_URL } from "./config";
import { apiFetch, refreshSession } from "./api";
import { emitSyncMutation } from "./broadcastSync";
import { humanizeError } from "./errorMessages";
export { emitSyncMutation };

export { API_URL };

/* ---------------- types ---------------- */
export type Booking = {
  id: number | string;
  status: "pending" | "confirmed" | "completed" | "cancelled" | string;
  room_id?: number | string | null;
  room_name?: string | null;
  user_id?: string | number | null;
  guest_email?: string | null;
  guest_name?: string | null;
  check_in?: string | null;
  check_out?: string | null;
  guests?: number | null;
  total_price?: number | null;
  created_at?: string | null;
  access_pin?: string | null;
  self_checkin_completed_at?: string | null;
};

export type RoomImage = {
  id: number | string;
  url?: string;
  image_url?: string;
};

export type RoomUnit = {
  id: number | string;
  name?: string | null;
  code?: string | null;
  unit_number?: string | null;
  status?: string | null;
  is_active?: boolean | null;
  room_id?: string | number | null;
  room_title?: string | null;
  room_name?: string | null;
};

export type RoomBooking = {
  id: number | string;
  booking_code?: string | null;
  status?: string | null;
  check_in?: string | null;
  check_out?: string | null;
  unit_id?: string | number | null;
  room_unit_id?: string | number | null;
  unit?: { id?: string | number; unit_number?: string | null } | null;
  guest_name?: string | null;
  guest_email?: string | null;
  user_id?: string | number | null;
  user_email?: string | null;
  user_name?: string | null;
  room_id?: string | number | null;
  room_title?: string | null;
  room_name?: string | null;
  created_at?: string | null;
  access_pin?: string | null;
  self_checkin_completed_at?: string | null;
  user?: {
    email?: string | null;
    first_name?: string | null;
    last_name?: string | null;
  } | null;
  guests_adults?: number | null;
  guests_children?: number | null;
  total_price?: number | null;
};

export type Room = {
  id: number | string;
  name?: string | null;
  title?: string | null;
  slug?: string | null;
  description?: string | null;
  base_price?: number | null;
  capacity?: number | null;
  size_sqm?: number | null;
  room_type_id?: number | string | null;
  is_active?: boolean | null;
  room_id?: string | number | null;
  room_title?: string | null;
  room_name?: string | null;
  images?: RoomImage[];
  units?: RoomUnit[];
  facilities?: Array<{ id: number | string; name?: string; icon?: string | null }>;
};

export type Nomenclature = {
  id: number | string;
  name: string;
  icon?: string | null;
  description?: string | null;
};

export type Place = {
  id: number | string;
  name: string;
  description?: string | null;
  badge?: string | null;
  rating?: number | null;
  lat?: number | null;
  lng?: number | null;
  image_url?: string | null;
  distance_km?: number | null;
};

export type AdminUser = {
  id: number | string;
  trace_code?: string | null;
  email: string;
  first_name?: string | null;
  last_name?: string | null;
  phone?: string | null;
  role?: string | null;
  is_admin?: boolean | null;
  is_superuser?: boolean | null;
  is_staff?: boolean | null;
  user_role?: string | null;
  roles?: string[] | null;
  is_active?: boolean | null;
  room_id?: string | number | null;
  room_title?: string | null;
  room_name?: string | null;
  provider?: string | null;
  created_at?: string | null;
  access_pin?: string | null;
  self_checkin_completed_at?: string | null;
};

/** Cod unic și determinist de trasabilitate per utilizator (USR-XXXXXXXX). */
export function userTraceCode(u: Pick<AdminUser, "id" | "trace_code">): string {
  if (u.trace_code) return u.trace_code;
  const cleaned = String(u.id ?? "").replace(/-/g, "").toUpperCase();
  return cleaned ? `USR-${cleaned.slice(0, 8)}` : "USR-00000000";
}

export type AuditLog = {
  id: number | string;
  created_at?: string | null;
  access_pin?: string | null;
  self_checkin_completed_at?: string | null;
  timestamp?: string | null;
  user_email?: string | null;
  user_id?: number | string | null;
  action?: string | null;
  resource?: string | null;
  resource_type?: string | null;
  resource_id?: string | number | null;
  ip_address?: string | null;
  ip?: string | null;
};

export type SessionInfo = {
  id: number | string;
  device_type?: string | null;
  os_family?: string | null;
  browser_family?: string | null;
  ip_address?: string | null;
  location?: string | null;
  last_seen_at?: string | null;
  created_at?: string | null;
  access_pin?: string | null;
  self_checkin_completed_at?: string | null;
  is_current?: boolean | null;
};

/* ---------------- helpers ---------------- */
export const list = <T>(v: unknown): T[] => {
  if (Array.isArray(v)) return v as T[];
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    for (const key of ["items", "results", "data", "rows"]) {
      if (Array.isArray(o[key])) return o[key] as T[];
    }
  }
  return [];
};

export const json = (body: unknown) => JSON.stringify(body);

export const get = <T>(path: string) => apiFetch<T>(path);
export const post = <T>(path: string, body?: unknown) =>
  apiFetch<T>(path, {
    method: "POST",
    body: body === undefined ? null : json(body),
  });
export const patch = <T>(path: string, body: unknown) =>
  apiFetch<T>(path, { method: "PATCH", body: json(body) });
export const put = <T>(path: string, body: unknown) =>
  apiFetch<T>(path, { method: "PUT", body: json(body) });
export const del = <T>(path: string) => apiFetch<T>(path, { method: "DELETE" });

export async function upload<T>(path: string, form: FormData): Promise<T> {
  return apiFetch<T>(path, {
    method: "POST",
    body: form,
  });
}

export const imageUrl = (img: RoomImage) => img.url || img.image_url || "";

export const money = (v?: number | null) =>
  new Intl.NumberFormat("ro-RO", {
    style: "currency",
    currency: "RON",
    maximumFractionDigits: 0,
  }).format(Number(v || 0));

export const dateFmt = (v?: string | null) =>
  v
    ? new Date(v).toLocaleDateString("ro-RO", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";

export const dateTimeFmt = (v?: string | null) =>
  v
    ? new Date(v).toLocaleString("ro-RO", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

export const nights = (a?: string | null, b?: string | null) => {
  if (!a || !b) return 0;
  const d = (new Date(b).getTime() - new Date(a).getTime()) / 86400000;
  return d > 0 ? Math.round(d) : 0;
};

export const errMsg = (e: unknown): string =>
  e instanceof Error ? humanizeError(e, "admin").message : "A apărut o eroare";



export async function fetchBlob(
  path: string,
  options?: { method?: string; body?: unknown },
): Promise<Blob> {
  const headers: Record<string, string> = { Accept: "*/*" };
  if (options?.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  const send = () =>
    fetch(`${API_URL}${path}`, {
      method: options?.method || "GET",
      headers,
      credentials: "include",
      body: options?.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  let res = await send();
  // Cookie-ul de acces expiră după 30 de minute: îl reînnoim și reîncercăm.
  if (res.status === 401 && (await refreshSession())) res = await send();
  if (!res.ok) {
    let rawData: unknown;
    try {
      rawData = await res.json();
    } catch {
      /* ignore */
    }
    const hasCustomServerMsg =
      rawData &&
      typeof rawData === "object" &&
      (("detail" in rawData && typeof (rawData as { detail?: unknown }).detail === "string" && (rawData as { detail: string }).detail.trim().length > 0) ||
        ("message" in rawData && typeof (rawData as { message?: unknown }).message === "string" && (rawData as { message: string }).message.trim().length > 0));
    if (hasCustomServerMsg) {
      const humanized = humanizeError(
        {
          status: res.status,
          response: { data: rawData },
        },
        "general",
      );
      throw new Error(humanized.message);
    }
    throw new Error("Descărcarea fișierului a eșuat.");
  }
  return res.blob();
}

export async function downloadAdminFile(path: string, filename: string): Promise<void> {
  const blob = await fetchBlob(path);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export async function fetchAdminText(path: string): Promise<string> {
  const blob = await fetchBlob(path);
  return blob.text();
}

export async function downloadBookingInvoicePdf(bookingRef: string, displayCode?: string): Promise<void> {
  await downloadAdminFile(
    `/bookings/${encodeURIComponent(bookingRef)}/invoice`,
    `factura-${displayCode || bookingRef}.pdf`,
  );
}
