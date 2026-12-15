import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "../../lib/api";
import { useToast } from "../Toast";
import { Badge, Card, SectionHeader } from "./ui";

type Suggestion = { action: string; label: string; percent?: number };
export type RecoveryCase = {
  id: number;
  guest_name: string;
  unit_number: string | null;
  source: string;
  rating: number | null;
  summary: string;
  category: string;
  severity: "low" | "medium" | "high";
  status: string;
  suggestions: Suggestion[];
  resolution: string | null;
  coupon_code: string | null;
  created_at: string | null;
};

const SEVERITY_TONE = { high: "red", medium: "gold", low: "muted" } as const;
const SEVERITY_LABEL = { high: "Urgent", medium: "Mediu", low: "Redus" } as const;
const CATEGORY_LABEL: Record<string, string> = {
  zgomot: "Zgomot", curatenie: "Curățenie", climatizare: "Climatizare", baie: "Baie", personal: "Personal",
  mancare: "Mâncare", internet_tv: "Internet / TV", pret: "Preț", general: "General",
};
const when = (iso: string | null) => (iso ? new Date(iso).toLocaleString("ro-RO", { dateStyle: "short", timeStyle: "short" }) : "");

/** Oaspeți nemulțumiți: cazuri deschise cu soluții propuse, rezolvate dintr-un click. */
export default function RecoveryTab() {
  const { toast } = useToast();
  const [cases, setCases] = useState<RecoveryCase[]>([]);
  const [filter, setFilter] = useState<"open" | "resolved">("open");
  const [busy, setBusy] = useState<number | null>(null);

  const load = useCallback(() => {
    apiFetch<RecoveryCase[]>(`/api/recovery/cases?status=${filter === "open" ? "open" : "resolved"}`)
      .then((d) => setCases(Array.isArray(d) ? d : []))
      .catch(() => setCases([]));
  }, [filter]);

  useEffect(() => {
    load();
    const timer = window.setInterval(load, 30_000); // un caz nou apare singur, fără reîncărcare
    return () => window.clearInterval(timer);
  }, [load]);

  const resolve = async (item: RecoveryCase, suggestion: Suggestion) => {
    setBusy(item.id);
    try {
      const done = await apiFetch<RecoveryCase>(`/api/recovery/cases/${item.id}/resolve`, {
        method: "POST",
        body: JSON.stringify({ action: suggestion.action, percent: suggestion.percent ?? 10 }),
      });
      toast(done.coupon_code ? `Cupon trimis oaspetelui: ${done.coupon_code}` : "Caz rezolvat.", "success");
      load();
    } catch (err) {
      toast((err instanceof Error ? err.message : "") || "Nu am putut rezolva cazul.", "error");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Oaspeți"
        title="Recuperare oaspeți nemulțumiți"
        description="Plângerile din chat și din formularul de părere apar aici cu soluții propuse. Un click trimite gestul."
        action={
          <div className="flex gap-2" role="tablist" aria-label="Filtru cazuri">
            {(["open", "resolved"] as const).map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={filter === f}
                onClick={() => setFilter(f)}
                className={`rounded-xl px-4 py-2 text-[12.5px] font-bold border cursor-pointer ${
                  filter === f ? "bg-[#0f2950] text-white border-[#0f2950]" : "bg-white text-[#0f2950] border-slate-200"
                }`}
              >
                {f === "open" ? "Deschise" : "Rezolvate"}
              </button>
            ))}
          </div>
        }
      />

      {cases.length === 0 && (
        <Card className="p-8 text-center text-[13.5px] text-slate-500">
          {filter === "open" ? "Niciun oaspete nemulțumit acum." : "Nu există cazuri rezolvate încă."}
        </Card>
      )}

      {cases.map((item) => (
        <Card key={item.id} className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <Badge tone={SEVERITY_TONE[item.severity]}>{SEVERITY_LABEL[item.severity]}</Badge>
            <Badge tone="navy">{CATEGORY_LABEL[item.category] ?? item.category}</Badge>
            <span className="text-[12.5px] font-bold text-[#0f2950]">
              {item.guest_name || "Oaspete"}
              {item.unit_number ? ` · Camera ${item.unit_number}` : ""}
            </span>
            {item.rating && <span className="text-[12px] text-slate-500">Nota {item.rating}/5</span>}
            <span className="ml-auto text-[11.5px] text-slate-400">
              {item.source === "chat" ? "Din chat" : "Din formular"} · {when(item.created_at)}
            </span>
          </div>
          <p className="m-0 whitespace-pre-line text-[13.5px] text-slate-700">{item.summary}</p>

          {item.status === "open" ? (
            <div className="mt-4 flex flex-wrap gap-2" aria-label="Soluții propuse">
              {item.suggestions.map((s) => (
                <button
                  key={s.action}
                  type="button"
                  disabled={busy === item.id}
                  onClick={() => resolve(item, s)}
                  className="rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2 text-[12.5px] font-bold text-[#0369a1] cursor-pointer hover:bg-sky-100 disabled:opacity-50"
                >
                  {s.label}
                  {s.percent ? ` (${s.percent}%)` : ""}
                </button>
              ))}
              <button
                type="button"
                disabled={busy === item.id}
                onClick={() => resolve(item, { action: "dismiss", label: "Închide" })}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-[12.5px] font-bold text-slate-500 cursor-pointer disabled:opacity-50"
              >
                Închide fără acțiune
              </button>
            </div>
          ) : (
            <p className="mt-3 mb-0 text-[12.5px] font-semibold text-emerald-700">
              Rezolvat: {item.resolution}
              {item.coupon_code ? ` · cod ${item.coupon_code}` : ""}
            </p>
          )}
        </Card>
      ))}
    </div>
  );
}
