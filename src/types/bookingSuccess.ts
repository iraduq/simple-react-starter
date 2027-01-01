export interface BookingConfirmationDetails {
  status?: string;
  booking_id: string;
  booking_code: string;
  room_title?: string | null;
  room_image?: string | null;
  room_size_sqm?: number | null;
  unit_number?: string | null;
  check_in?: string | null;
  check_out?: string | null;
  guests_adults?: number;
  guests_children?: number;
  rate_plan_code?: string | null;
  total_price?: number | null;
  guest_name?: string | null;
  guest_email?: string | null;
  special_requests?: string | null;
  access_pin?: string | null;
  qr_data_url?: string | null;
}

export const RATE_PLAN_LABELS: Record<string, string> = {
  flexible: "Tarif flexibil (anulare gratuită)",
  non_refundable: "Tarif nerambursabil",
  breakfast: "Mic dejun inclus",
  breakfast_included: "Mic dejun inclus",
  half_board: "Demipensiune inclusă",
};

export interface ParsedSpecialRequests {
  vipBenefit: string | null;
  guestNotes: string | null;
}

const SYSTEM_BRACKET_TAG_RE = /\[([^\]]+)\]/g;

export function parseSpecialRequests(raw?: string | null): ParsedSpecialRequests {
  if (!raw || !raw.trim()) {
    return { vipBenefit: null, guestNotes: null };
  }

  let vipBenefit: string | null = null;
  let fiscalBenefit: string | null = null;

  const cleaned = raw
    .replace(SYSTEM_BRACKET_TAG_RE, (_match, inner: string) => {
      const trimmed = inner.trim();
      if (/^WALK-IN\|/i.test(trimmed)) {
        return "";
      }
      if (/^FISCAL\|/i.test(trimmed)) {
        const kv: Record<string, string> = {};
        trimmed.slice("FISCAL|".length).split("|").forEach((part) => {
          const idx = part.indexOf("=");
          if (idx > 0) kv[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
        });
        const parts: string[] = [];
        const vipPct = Number(kv.vip_pct || 0);
        const vipDisc = Number(kv.vip_disc || 0);
        if (kv.vip_tier && vipPct > 0) {
          parts.push(
            `VIP ${kv.vip_tier} (−${vipPct}%${vipDisc > 0 ? `, −${Math.round(vipDisc)} RON` : ""})`,
          );
        }
        const cpDisc = Number(kv.coupon_disc || 0);
        if (kv.coupon) {
          parts.push(`Cupon ${kv.coupon}${cpDisc > 0 ? ` (−${Math.round(cpDisc)} RON)` : ""}`);
        }
        if (parts.length > 0) {
          fiscalBenefit = parts.join(" · ");
        }
        return "";
      }
      if (/reducere|vip|cupon|promo/i.test(trimmed) && !vipBenefit) {
        vipBenefit = trimmed;
      }
      return "";
    })
    .replace(/\s{2,}/g, " ")
    .replace(/^[·•\-–—,\s]+|[·•\-–—,\s]+$/g, "")
    .trim();

  return {
    vipBenefit: fiscalBenefit ?? vipBenefit,
    guestNotes: cleaned.length > 0 ? cleaned : null,
  };
}

export function formatRoDate(iso?: string | null): string {
  if (!iso) return "—";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("ro-RO", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatRoShortDate(iso?: string | null): string {
  if (!iso) return "—";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("ro-RO", {
    day: "numeric",
    month: "short",
  });
}

export function calcNights(checkIn?: string | null, checkOut?: string | null): number | null {
  if (!checkIn || !checkOut) return null;
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;
  const diffDays = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 1;
}
