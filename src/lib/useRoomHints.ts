import { useEffect, useState } from "react";
import { apiFetch } from "./api";

export type RoomUrgency = "ok" | "low" | "sold_out";

export interface RoomHint {
  room_id: string;
  title?: string;
  units_total?: number;
  left: number | null;
  urgency: RoomUrgency;
  label: string | null;
  tightest_night?: string | null;
  booked_24h: number;
}

export interface RoomHintsResponse {
  scope: "dates" | "next_nights";
  check_in?: string | null;
  check_out?: string | null;
  rooms: RoomHint[];
}

export interface RoomHintDates {
  checkIn?: string | null;
  checkOut?: string | null;
}

const CACHE_TTL_MS = 30_000;

interface CacheEntry {
  fetchedAt: number;
  byRoomId: Record<string, RoomHint>;
}

const hintsCache = new Map<string, CacheEntry>();
const inflightRequests = new Map<string, Promise<Record<string, RoomHint>>>();

function buildCacheKey(checkIn?: string | null, checkOut?: string | null): string {
  const ci = (checkIn || "").trim();
  const co = (checkOut || "").trim();
  return ci && co ? `${ci}|${co}` : "__next_nights__";
}

function buildHintsPath(checkIn?: string | null, checkOut?: string | null): string {
  const ci = (checkIn || "").trim();
  const co = (checkOut || "").trim();
  if (ci && co) {
    const params = new URLSearchParams({ check_in: ci, check_out: co });
    return `/api/availability/hints?${params.toString()}`;
  }
  return "/api/availability/hints";
}

function normalizeHintsResponse(raw: unknown): Record<string, RoomHint> | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const candidate = raw as { rooms?: unknown };
  if (!Array.isArray(candidate.rooms)) return null;

  const map: Record<string, RoomHint> = {};
  for (const item of candidate.rooms) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Partial<RoomHint>;
    if (!rec.room_id) continue;
    const urgency: RoomUrgency =
      rec.urgency === "low" || rec.urgency === "sold_out" ? rec.urgency : "ok";
    map[String(rec.room_id)] = {
      room_id: String(rec.room_id),
      title: rec.title,
      units_total: rec.units_total,
      left: typeof rec.left === "number" ? rec.left : null,
      urgency,
      label: typeof rec.label === "string" ? rec.label : null,
      tightest_night: rec.tightest_night ?? null,
      booked_24h: typeof rec.booked_24h === "number" ? rec.booked_24h : 0,
    };
  }
  return map;
}

async function fetchHintsShared(
  checkIn?: string | null,
  checkOut?: string | null,
): Promise<Record<string, RoomHint>> {
  const key = buildCacheKey(checkIn, checkOut);
  const cached = hintsCache.get(key);
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return cached.byRoomId;
  }

  const existing = inflightRequests.get(key);
  if (existing) return existing;

  const req = apiFetch<unknown>(buildHintsPath(checkIn, checkOut))
    .then((raw) => {
      const normalized = normalizeHintsResponse(raw);
      if (normalized) {
        hintsCache.set(key, { fetchedAt: Date.now(), byRoomId: normalized });
        return normalized;
      }
      return {};
    })
    .catch(() => ({}))
    .finally(() => {
      inflightRequests.delete(key);
    });

  inflightRequests.set(key, req);
  return req;
}

export function clearRoomHintsCache(): void {
  hintsCache.clear();
  inflightRequests.clear();
}

export function formatBooked24hLabel(count: number): string {
  if (count === 1) return "Rezervată o dată în ultimele 24 h";
  return `Rezervată de ${count} ori în ultimele 24 h`;
}

/**
 * Încarcă indicii de disponibilitate („Mai sunt X camere libere”) partajat între
 * toate cardurile de pe pagină, cu cache în memorie de 30 s.
 */
export function useRoomHints(dates?: RoomHintDates): Record<string, RoomHint> {
  const checkIn = dates?.checkIn?.trim() || "";
  const checkOut = dates?.checkOut?.trim() || "";
  const cacheKey = buildCacheKey(checkIn, checkOut);

  const [hintsByRoom, setHintsByRoom] = useState<Record<string, RoomHint>>(() => {
    const entry = hintsCache.get(cacheKey);
    if (entry && Date.now() - entry.fetchedAt < CACHE_TTL_MS) {
      return entry.byRoomId;
    }
    return {};
  });

  useEffect(() => {
    let active = true;
    void fetchHintsShared(checkIn, checkOut).then((result) => {
      if (active) setHintsByRoom(result);
    });
    return () => {
      active = false;
    };
  }, [cacheKey, checkIn, checkOut]);

  return hintsByRoom;
}
