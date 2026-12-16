import { apiFetch } from "../lib/api";

export type HousekeepingUnit = {
  id?: string;
  unit_id?: string;
  room_id?: string;
  room_title?: string;
  title?: string;
  unit_number?: string;
  number?: string;
  code?: string;
  status?: "active" | "cleaning" | "maintenance" | string;
  clean_status?: "clean" | "dirty" | "inspecting" | string;
  cleaning_reason?: "turnover" | "checkout" | "stayover" | "manual" | string | null;
  last_cleaned_at?: string | null;
  next_checkin_today?: boolean;
  next_guest_name?: string | null;
  priority_score?: number;
  floor?: number;
  occupancy_state?: "occupied" | "checkout_today" | "checkin_today" | "vacant" | string;
  guest_name?: string | null;
  check_in?: string | null;
  check_out?: string | null;
  open_tickets_count?: number;
  notes?: string | null;
  last_changed?: string | null;
};

export type HousekeepingSyncSummary = {
  date: string;
  marked_count: number;
  turnover_count: number;
  checkout_count: number;
  stayover_count: number;
  turnover_units: string[];
  checkout_units: string[];
  stayover_units: string[];
  skipped_already_handled: number;
};

/** GET /housekeeping/units — lista tuturor camerelor pentru echipa operațională. */
export const getHousekeepingUnits = (params?: {
  page?: number;
  limit?: number;
  status?: string;
  floor?: number | "all";
  search?: string;
}) => {
  const q = new URLSearchParams();
  if (params?.page) q.set("page", String(params.page));
  if (params?.limit) q.set("limit", String(params.limit));
  if (params?.status && params.status !== "all") q.set("status", params.status);
  if (params?.floor && params.floor !== "all") q.set("floor", String(params.floor));
  if (params?.search) q.set("search", params.search);
  const qs = q.toString();
  return apiFetch<HousekeepingUnit[]>(`/housekeeping/units${qs ? `?${qs}` : ""}`);
};

/** PATCH /housekeeping/units/{unit_id}/status — actualizează statusul și/sau igienizarea unității. */
export const updateUnitHousekeeping = (
  unitId: string,
  payload: { status?: "active" | "cleaning" | "maintenance"; clean_status?: "clean" | "dirty" | "inspecting" },
) =>
  apiFetch<HousekeepingUnit>(`/housekeeping/units/${unitId}/status`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });

/** PATCH /housekeeping/units/{unit_id}/status — marchează unitatea ca activă/curată. */
export const activateUnit = (unitId: string) =>
  updateUnitHousekeeping(unitId, { status: "active", clean_status: "clean" });

/** POST /housekeeping/auto-sync — sincronizează planul automat de curățenie al zilei (turn-over, check-out, stayover). */
export const syncHousekeepingToday = () =>
  apiFetch<HousekeepingSyncSummary>("/housekeeping/auto-sync", {
    method: "POST",
  });
