import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "../../lib/api";
import { useToast } from "../Toast";
import { Badge, Card, SectionHeader } from "./ui";

export type PriceProposal = {
  id: number;
  room_title: string | null;
  start_date: string;
  end_date: string;
  current_price: number;
  suggested_price: number;
  change_pct: number;
  reason: string;
  status: string;
  signals: { occupancy_pct?: number; nights?: number };
};
type ForecastRow = { date: string; occupancy_pct: number; last_year_pct: number | null };

const day = (iso: string) => new Date(iso).toLocaleDateString("ro-RO", { day: "2-digit", month: "short" });
const lei = (n: number) => `${Math.round(n)} RON`;

/** Manager de venituri AI: propuneri de preț explicate, aprobate sau respinse cu un click. */
export default function RevenueAiTab() {
  const { toast } = useToast();
  const [proposals, setProposals] = useState<PriceProposal[]>([]);
  const [forecast, setForecast] = useState<ForecastRow[]>([]);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    apiFetch<PriceProposal[]>("/api/revenue/proposals?status=pending")
      .then((d) => setProposals(Array.isArray(d) ? d : []))
      .catch(() => setProposals([]));
    apiFetch<ForecastRow[]>("/api/revenue/forecast?days=21")
      .then((d) => setForecast(Array.isArray(d) ? d : []))
      .catch(() => setForecast([]));
  }, []);

  useEffect(load, [load]);

  const run = async (action: () => Promise<unknown>, ok: string) => {
    setBusy(true);
    try {
      await action();
      toast(ok, "success");
      load();
    } catch (err) {
      toast((err instanceof Error ? err.message : "") || "Acțiunea a eșuat.", "error");
    } finally {
      setBusy(false);
    }
  };

  const generate = () =>
    run(async () => {
      const res = await apiFetch<{ created: number }>("/api/revenue/proposals/generate", { method: "POST" });
      if (!res.created) throw new Error("Prețurile actuale sunt potrivite cererii: nicio propunere.");
    }, "Propuneri actualizate.");

  const decide = (p: PriceProposal, verb: "approve" | "reject") =>
    run(
      () => apiFetch(`/api/revenue/proposals/${p.id}/${verb}`, { method: "POST" }),
      verb === "approve" ? "Prețul a fost aplicat." : "Propunere respinsă.",
    );

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Venituri"
        title="Manager de venituri AI"
        description="Compară prețul de acum cu cererea reală și propune ajustări, fiecare cu motivul ei. Nimic nu se schimbă fără aprobarea ta."
        action={
          <button
            type="button"
            onClick={generate}
            disabled={busy}
            className="rounded-xl bg-[#0f2950] px-5 py-2.5 text-[12.5px] font-bold text-white border-0 cursor-pointer disabled:opacity-50"
          >
            Recalculează propunerile
          </button>
        }
      />

      <Card className="p-5 sm:p-6">
        <h3 className="m-0 mb-3 text-[15px] font-extrabold text-[#0f2950]">Ocupare, următoarele 3 săptămâni</h3>
        <div className="flex items-end gap-1 h-28" role="img" aria-label="Ocuparea pe zile">
          {forecast.map((f) => (
            <div key={f.date} className="flex-1 min-w-0 flex flex-col items-center justify-end h-full" title={`${day(f.date)}: ${f.occupancy_pct}%`}>
              <div
                className={`w-full rounded-t ${f.occupancy_pct >= 75 ? "bg-emerald-500" : f.occupancy_pct >= 40 ? "bg-sky-500" : "bg-slate-300"}`}
                style={{ height: `${Math.max(4, f.occupancy_pct)}%` }}
              />
            </div>
          ))}
        </div>
        <p className="m-0 mt-2 text-[11.5px] text-slate-400">Verde: peste 75% · Albastru: peste 40%</p>
      </Card>

      {proposals.length === 0 && (
        <Card className="p-8 text-center text-[13.5px] text-slate-500">Nicio propunere de preț în așteptare.</Card>
      )}

      {proposals.map((p) => (
        <Card key={p.id} className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <Badge tone={p.change_pct > 0 ? "green" : "gold"}>{p.change_pct > 0 ? "Majorare" : "Reducere"}</Badge>
            <span className="text-[13.5px] font-extrabold text-[#0f2950]">{p.room_title}</span>
            <span className="text-[12.5px] text-slate-500">
              {day(p.start_date)}
              {p.end_date !== p.start_date ? ` – ${day(p.end_date)}` : ""}
            </span>
          </div>
          <p className="m-0 text-[20px] font-extrabold text-[#0f2950]">
            {lei(p.current_price)} <span className="text-slate-400">→</span> {lei(p.suggested_price)}{" "}
            <span className={`text-[14px] ${p.change_pct > 0 ? "text-emerald-600" : "text-amber-600"}`}>
              {p.change_pct > 0 ? "+" : ""}
              {p.change_pct}%
            </span>
          </p>
          <p className="m-0 mt-1.5 text-[13px] text-slate-600">{p.reason}</p>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => decide(p, "approve")}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-[12.5px] font-bold text-white border-0 cursor-pointer disabled:opacity-50"
            >
              Aplică prețul
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => decide(p, "reject")}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-[12.5px] font-bold text-slate-600 cursor-pointer disabled:opacity-50"
            >
              Respinge
            </button>
          </div>
        </Card>
      ))}
    </div>
  );
}
