import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "./api";
import { VAT_PERCENT } from "./vat";

export interface FiscalSettingsPublic {
  vat_rate_percent: number;              // Cazare hotelieră (11% — Art. 291(2) CF)
  vat_food_percent: number;              // Restaurant & Room Service alimente (11%)
  vat_alcohol_drinks_percent: number;    // Băuturi alcoolice & NC 2202 (21%)
  vat_standard_services_percent: number; // SPA, plajă, transfer, extra standard (21%)
  currency: string;
  flexible_min_lead_days: number;
  refund_window_days: number;
  min_cancel_hours_before_checkin: number;
  non_refundable_discount_percent: number;
  breakfast_price_per_person: number;
  company_name: string;
  company_cui: string;
  company_reg_com?: string;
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
  vat_food_percent: 11,
  vat_alcohol_drinks_percent: 21,
  vat_standard_services_percent: 21,
  currency: "RON",
  flexible_min_lead_days: 90,
  refund_window_days: 30,
  min_cancel_hours_before_checkin: 48,
  non_refundable_discount_percent: 10,
  breakfast_price_per_person: 35,
  company_name: "SC Hotel Radu Hospitality SRL",
  company_cui: "RO45812930",
  company_reg_com: "J13/1428/2021",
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

// ── Clasificare automată TVA pe produse meniu / Room Service (oglindă 1:1 cu backend-ul) ──

function normRo(input?: string | null): string {
  if (!input) return "";
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

const STANDARD_SERVICE_KW = [
  "sezlong", "baldachin", "solarium", "plaja", "masaj", "spa", "terapii", "terapie",
  "wellness", "sauna", "jacuzzi", "day-pass", "day pass", "piscina", "transfer",
  "aeroport", "parcare", "late check", "early check", "decor", "flori", "pet",
  "spalatorie", "curatatorie", "inchiriere", "biciclet", "cabana",
];

const ALCOHOL_NC2202_KW = [
  "aperol", "spritz", "hugo", "mojito", "whiskey", "whisky", "cocktail", "negroni",
  "gin", "vodka", "vodca", "tequila", "rum", "rom ", "prosecco", "sampanie", "champagne",
  "vin ", "vinul", "bere", "beer", "cidru", "cognac", "coniac", "palinca", "tuica",
  "lichior", "campari", "martini", "baileys", "jager", "bourbon", "scotch", "sangria",
  "margarita", "daiquiri", "pina colada", "bellini", "mimosa", "cuba libre",
  "limonada", "limonade", "cola", "pepsi", "fanta", "sprite", "schweppes", "tonic",
  "energizant", "red bull", "monster", "ice tea", "iced tea", "suc carbogazos",
  "racoritoar", "sirop", "milkshake", "frappe",
];

const FOOD_SAFE_KW = [
  "midii in sos de vin", "sos de vin", "risotto", "tiramisu", "paste", "spaghetti",
  "tagliatelle", "penne", "gnocchi", "lasagna", "steak", "coaste", "dorada", "somon",
  "tonno", "bruschette", "burrata", "carpaccio", "gamberi", "calamari", "caprese",
  "omleta", "clatite", "mic dejun", "demipensiune", "fresh de portocale", "fresh de grapefruit",
  "fresh ", "espresso", "cappuccino", "cafea", "ceai", "apa plata", "apa minerala",
];

export interface ClassifiedMenuVat {
  category: "restaurant_alimente" | "bauturi_alcool_nc2202" | "servicii_standard";
  ratePercent: number;
  shortLabel: string;
  description: string;
}

export function classifyMenuItemVat(
  title: string,
  categoryName?: string | null,
  settings: FiscalSettingsPublic = cachedSettings,
): ClassifiedMenuVat {
  const t = normRo(title);
  const c = normRo(categoryName);
  const combined = `${t} ${c}`.trim();

  if (STANDARD_SERVICE_KW.some((k) => combined.includes(k))) {
    const p = settings.vat_standard_services_percent ?? 21;
    return {
      category: "servicii_standard",
      ratePercent: p,
      shortLabel: `TVA ${p}%`,
      description: "SPA & plajă",
    };
  }
  if (FOOD_SAFE_KW.some((k) => t.includes(k))) {
    const p = settings.vat_food_percent ?? 11;
    return {
      category: "restaurant_alimente",
      ratePercent: p,
      shortLabel: `TVA ${p}%`,
      description: "Alimente & cafea",
    };
  }
  if (ALCOHOL_NC2202_KW.some((k) => combined.includes(k))) {
    const p = settings.vat_alcohol_drinks_percent ?? 21;
    return {
      category: "bauturi_alcool_nc2202",
      ratePercent: p,
      shortLabel: `TVA ${p}%`,
      description: "Băuturi alcoolice / NC 2202",
    };
  }
  const p = settings.vat_food_percent ?? 11;
  return {
    category: "restaurant_alimente",
    ratePercent: p,
    shortLabel: `TVA ${p}%`,
    description: "Alimente & cafea",
  };
}

export interface CartVatBucket {
  vat_rate_percent: number;
  label: string;
  description: string;
  net_amount: number;
  vat_amount: number;
  gross_amount: number;
}

export function computeCartVatBreakdown(
  lines: Array<{ title: string; category?: string | null; price: number; qty: number }>,
  finalTotal: number,
  settings: FiscalSettingsPublic = cachedSettings,
): CartVatBucket[] {
  const rawGross = lines.reduce((sum, ln) => sum + ln.price * ln.qty, 0);
  if (rawGross <= 0 || finalTotal <= 0) return [];
  const scale = finalTotal / rawGross;

  const map = new Map<
    number,
    { descriptions: Set<string>; net: number; vat: number; gross: number }
  >();

  for (const ln of lines) {
    const cls = classifyMenuItemVat(ln.title, ln.category, settings);
    const adjGross = Math.round(ln.price * ln.qty * scale * 100) / 100;
    const net = Math.round((adjGross / (1 + cls.ratePercent / 100)) * 100) / 100;
    const vat = Math.round((adjGross - net) * 100) / 100;
    const entry = map.get(cls.ratePercent) ?? {
      descriptions: new Set<string>(),
      net: 0,
      vat: 0,
      gross: 0,
    };
    entry.descriptions.add(cls.description);
    entry.net = Math.round((entry.net + net) * 100) / 100;
    entry.vat = Math.round((entry.vat + vat) * 100) / 100;
    entry.gross = Math.round((entry.gross + adjGross) * 100) / 100;
    map.set(cls.ratePercent, entry);
  }

  return Array.from(map.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([rate, v]) => ({
      vat_rate_percent: rate,
      label: `TVA ${rate}%`,
      description: Array.from(v.descriptions).join(", "),
      net_amount: v.net,
      vat_amount: v.vat,
      gross_amount: v.gross,
    }));
}
