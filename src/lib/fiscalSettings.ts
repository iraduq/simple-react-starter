import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "./api";
import { VAT_PERCENT } from "./vat";

export interface FiscalSettingsPublic {
  vat_rate_percent: number;
  currency: string;
  flexible_min_lead_days: number;
  refund_window_days: number;
  min_cancel_hours_before_checkin: number;
  non_refundable_discount_percent: number;
  breakfast_price_per_person: number;
  company_name: string;
  company_cui: string;
  company_address: string;
  company_email: string;
  company_phone: string;
}

export interface FiscalSettingsAdmin extends FiscalSettingsPublic {
  id?: string;
  company_reg_com: string;
  company_iban: string;
  company_bank: string;
  invoice_series: string;
  updated_by: string | null;
  updated_at: string | null;
}

export type FiscalSettingsUpdatePayload = Omit<
  FiscalSettingsAdmin,
  "id" | "updated_by" | "updated_at"
>;

export const DEFAULT_FISCAL_SETTINGS: FiscalSettingsPublic = {
  vat_rate_percent: VAT_PERCENT,
  currency: "RON",
  flexible_min_lead_days: 90,
  refund_window_days: 30,
  min_cancel_hours_before_checkin: 48,
  non_refundable_discount_percent: 10,
  breakfast_price_per_person: 35,
  company_name: "SC Hotel Radu Hospitality SRL",
  company_cui: "RO45812930",
  company_address: "Str. Falezei nr. 14, Eforie Nord, Jud. Constanța",
  company_email: "contact@hotelradu.ro",
  company_phone: "+40 722 100 200",
};

const CACHE_TTL_MS = 60_000;
let cachedSettings: FiscalSettingsPublic = { ...DEFAULT_FISCAL_SETTINGS };
let cachedAt = 0;
let inflight: Promise<FiscalSettingsPublic> | null = null;
const listeners = new Set<() => void>();

function notifyListeners(): void {
  listeners.forEach((fn) => fn());
}

export function getCachedFiscalSettings(): FiscalSettingsPublic {
  return cachedSettings;
}

export function applyFiscalSettingsUpdate(
  next: Partial<FiscalSettingsPublic>,
): void {
  cachedSettings = {
    ...cachedSettings,
    ...next,
  };
  cachedAt = Date.now();
  notifyListeners();
}

export async function fetchPublicFiscalSettings(
  force = false,
): Promise<FiscalSettingsPublic> {
  const now = Date.now();
  if (!force && cachedAt > 0 && now - cachedAt < CACHE_TTL_MS) {
    return cachedSettings;
  }
  if (!force && inflight) {
    return inflight;
  }

  const req = apiFetch<Partial<FiscalSettingsPublic>>("/api/fiscal-settings/public")
    .then((res) => {
      if (res && typeof res.vat_rate_percent === "number") {
        cachedSettings = {
          ...DEFAULT_FISCAL_SETTINGS,
          ...res,
        };
        cachedAt = Date.now();
        notifyListeners();
      }
      return cachedSettings;
    })
    .catch(() => cachedSettings)
    .finally(() => {
      if (inflight === req) {
        inflight = null;
      }
    });

  inflight = req;
  return req;
}

export interface UseFiscalSettingsResult {
  settings: FiscalSettingsPublic;
  vatRate: number;
  vatPercent: number;
  vatMultiplier: number;
  vatLabel: string;
  refresh: () => Promise<FiscalSettingsPublic>;
}

export function useFiscalSettings(): UseFiscalSettingsResult {
  const [settings, setSettings] = useState<FiscalSettingsPublic>(cachedSettings);

  useEffect(() => {
    const sync = () => setSettings({ ...cachedSettings });
    listeners.add(sync);
    void fetchPublicFiscalSettings(false);
    return () => {
      listeners.delete(sync);
    };
  }, []);

  const refresh = useCallback(() => fetchPublicFiscalSettings(true), []);

  const vatPercent = Math.round(settings.vat_rate_percent * 100) / 100;
  const vatRate = vatPercent / 100;
  const vatMultiplier = 1 + vatRate;
  const vatLabel = `TVA ${Number.isInteger(vatPercent) ? vatPercent : vatPercent.toFixed(1)}%`;

  return {
    settings,
    vatRate,
    vatPercent,
    vatMultiplier,
    vatLabel,
    refresh,
  };
}
