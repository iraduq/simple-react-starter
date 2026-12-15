import { useEffect, useState } from "react";
import { API_URL } from "./config";

export interface ExchangeRateInfo {
  rate: number;
  date: string;
  source: string;
}

const STORAGE_KEY = "hotelradu_eur_ron_rate_v1";
const FALLBACK_RATE = 5.35;

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function isValidRate(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v) && v > 3.0 && v < 10.0;
}

function readCachedRate(): ExchangeRateInfo | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ExchangeRateInfo> & { cachedDay?: string };
    if (parsed.cachedDay === todayIso() && isValidRate(parsed.rate)) {
      return {
        rate: parsed.rate,
        date: typeof parsed.date === "string" ? parsed.date : todayIso(),
        source: typeof parsed.source === "string" ? parsed.source : "BNR",
      };
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function writeCachedRate(info: ExchangeRateInfo): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...info, cachedDay: todayIso() }),
    );
  } catch {
    // ignore storage errors
  }
}

let currentInfo: ExchangeRateInfo = readCachedRate() ?? {
  rate: FALLBACK_RATE,
  date: todayIso(),
  source: "estimat",
};

let inflight: Promise<ExchangeRateInfo> | null = null;
const listeners = new Set<(info: ExchangeRateInfo) => void>();

function publishRate(info: ExchangeRateInfo): ExchangeRateInfo {
  currentInfo = info;
  writeCachedRate(info);
  for (const fn of listeners) fn(info);
  return info;
}

export function getLiveEurRate(): number {
  return currentInfo.rate;
}

export function getExchangeRateInfo(): ExchangeRateInfo {
  return currentInfo;
}

async function fetchFromBackend(): Promise<ExchangeRateInfo | null> {
  try {
    const res = await fetch(`${API_URL}/api/pricing/exchange-rate`, {
      credentials: "omit",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      rate?: unknown;
      date?: unknown;
      source?: unknown;
    };
    const rate = Number(data?.rate);
    if (!isValidRate(rate)) return null;
    return {
      rate,
      date: typeof data.date === "string" ? data.date : todayIso(),
      source: typeof data.source === "string" ? data.source : "BNR",
    };
  } catch {
    return null;
  }
}

async function fetchFromFrankfurter(): Promise<ExchangeRateInfo | null> {
  try {
    const res = await fetch("https://api.frankfurter.dev/v1/latest?base=EUR&symbols=RON");
    if (!res.ok) return null;
    const data = (await res.json()) as {
      rates?: { RON?: unknown };
      date?: unknown;
    };
    const rate = Number(data?.rates?.RON);
    if (!isValidRate(rate)) return null;
    return {
      rate,
      date: typeof data.date === "string" ? data.date : todayIso(),
      source: "BCE",
    };
  } catch {
    return null;
  }
}

async function fetchFromOpenErApi(): Promise<ExchangeRateInfo | null> {
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/EUR");
    if (!res.ok) return null;
    const data = (await res.json()) as { rates?: { RON?: unknown } };
    const rate = Number(data?.rates?.RON);
    if (!isValidRate(rate)) return null;
    return {
      rate: Math.round(rate * 10000) / 10000,
      date: todayIso(),
      source: "piață",
    };
  } catch {
    return null;
  }
}

/**
 * Încarcă cursul zilnic real EUR/RON (BNR via backend → BCE Frankfurter → Open ER API).
 * Rezultatul este păstrat în cache pe ziua curentă.
 */
export function loadDailyEurRate(): Promise<ExchangeRateInfo> {
  const cached = readCachedRate();
  if (cached && cached.source !== "estimat" && cached.source !== "fallback") {
    currentInfo = cached;
    return Promise.resolve(cached);
  }
  if (inflight) return inflight;

  inflight = (async () => {
    const fromBackend = await fetchFromBackend();
    if (fromBackend && fromBackend.source !== "fallback") {
      return publishRate(fromBackend);
    }

    const fromEcb = await fetchFromFrankfurter();
    if (fromEcb) {
      return publishRate(fromEcb);
    }

    const fromOpen = await fetchFromOpenErApi();
    if (fromOpen) {
      return publishRate(fromOpen);
    }

    if (fromBackend) {
      return publishRate(fromBackend);
    }

    return currentInfo;
  })().finally(() => {
    inflight = null;
  });

  return inflight;
}

export function useEurExchangeRate(): ExchangeRateInfo {
  const [info, setInfo] = useState<ExchangeRateInfo>(() => currentInfo);

  useEffect(() => {
    listeners.add(setInfo);
    void loadDailyEurRate();
    return () => {
      listeners.delete(setInfo);
    };
  }, []);

  return info;
}
