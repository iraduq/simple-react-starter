const ronFormatter = new Intl.NumberFormat("ro-RO", {
  style: "currency",
  currency: "RON",
  maximumFractionDigits: 0,
});

export const ron = (value?: number | string | null) => {
  const n = Number(value ?? 0);
  if (!Number.isFinite(n)) return "—";
  return ronFormatter.format(n);
};

export const toISODate = (d: Date) => {
  const tz = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return tz.toISOString().slice(0, 10);
};

export const dayLabel = (iso?: string | null) => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString("ro-RO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

/** Array of ISO nights between check-in (inclusive) and check-out (exclusive). */
export const nightsBetween = (checkIn?: string, checkOut?: string) => {
  if (!checkIn || !checkOut) return [] as string[];
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return [];
  // Numărăm zile din calendar în UTC: acolo nu există oră de vară care să adauge o noapte.
  const day = (value: string, date: Date) => (value.length === 10 ? value : toISODate(date));
  const last = day(checkOut, end);
  const cur = new Date(`${day(checkIn, start)}T00:00:00Z`);
  const out: string[] = [];
  while (cur.toISOString().slice(0, 10) < last) {
    out.push(cur.toISOString().slice(0, 10));
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return out;
};
