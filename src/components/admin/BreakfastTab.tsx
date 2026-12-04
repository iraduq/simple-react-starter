import { useCallback, useEffect, useMemo, useState } from "react";
import { Calendar, Download, Printer, RefreshCw } from "lucide-react";
import { apiFetch } from "../../lib/api";
import { useToast } from "../Toast";
import { LiveSyncBadge, useAdminLiveSync } from "../../context/AdminLiveSyncContext";
import { SectionHeader } from "./ui";
import {
  exportBreakfastCsv,
  getTodayIso,
  type BreakfastItem,
  type BreakfastModeFilter,
  type BreakfastStatusFilter,
  type DailyBreakfastResponse,
} from "./breakfast/breakfastTypes";
import BreakfastStatsSection from "./breakfast/BreakfastStatsSection";
import BreakfastKitchenSummary from "./breakfast/BreakfastKitchenSummary";
import BreakfastTableCard from "./breakfast/BreakfastTableCard";
import BreakfastNotesModal from "./breakfast/BreakfastNotesModal";

export type { BreakfastItem } from "./breakfast/breakfastTypes";

export default function BreakfastTab() {
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState<string>(getTodayIso);
  const [data, setData] = useState<DailyBreakfastResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<BreakfastStatusFilter>("all");
  const [modeFilter, setModeFilter] = useState<BreakfastModeFilter>("all");
  const [search, setSearch] = useState("");
  const [notesModalItem, setNotesModalItem] = useState<BreakfastItem | null>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);

  const loadSchedule = useCallback(async (opts?: { silent?: boolean; dateOverride?: string }) => {
    const target = opts?.dateOverride || selectedDate;
    if (!opts?.silent) setLoading(true);
    try {
      const res = await apiFetch<DailyBreakfastResponse>(`/admin/breakfast/daily?date=${encodeURIComponent(target)}`);
      setData(res);
    } catch (err: any) {
      if (!opts?.silent) toast(err?.message || "Eroare la încărcarea planului de mic dejun.", "error");
    } finally {
      if (!opts?.silent) setLoading(false);
    }
  }, [selectedDate, toast]);

  useEffect(() => { void loadSchedule(); }, [loadSchedule]);

  const { isSyncing, connectionStatus } = useAdminLiveSync({
    topic: "all",
    onSync: () => loadSchedule({ silent: true }),
  });

  const handleStatusUpdate = async (item: BreakfastItem, nextStatus: "pending" | "preparing" | "served") => {
    setBusyKey(item.item_key);
    try {
      await apiFetch("/admin/breakfast/tasks", {
        method: "PATCH",
        body: JSON.stringify({ service_date: item.service_date, item_key: item.item_key, booking_code: item.booking_code, status: nextStatus }),
      });
      await loadSchedule({ silent: true });
      const label = nextStatus === "served" ? "marcat ca servit" : nextStatus === "preparing" ? "trecut în pregătire" : "readus în așteptare";
      toast(`${item.room_label} (${item.guest_name}) — ${label}.`, "success");
    } catch (err: any) {
      toast(err?.message || "Nu am putut actualiza statusul.", "error");
    } finally {
      setBusyKey(null);
    }
  };

  const openNotesModal = (item: BreakfastItem) => { setNotesModalItem(item); setNotesDraft(item.kitchen_notes || ""); };

  const saveKitchenNotes = async () => {
    if (!notesModalItem) return;
    setSavingNotes(true);
    try {
      await apiFetch("/admin/breakfast/tasks", {
        method: "PATCH",
        body: JSON.stringify({
          service_date: notesModalItem.service_date,
          item_key: notesModalItem.item_key,
          booking_code: notesModalItem.booking_code,
          status: notesModalItem.status,
          kitchen_notes: notesDraft,
        }),
      });
      setNotesModalItem(null);
      await loadSchedule({ silent: true });
      toast("Observația pentru bucătărie a fost salvată.", "success");
    } catch (err: any) {
      toast(err?.message || "Eroare la salvarea observației.", "error");
    } finally {
      setSavingNotes(false);
    }
  };

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (data?.items || []).filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (modeFilter !== "all" && item.service_mode !== modeFilter) return false;
      if (!q) return true;
      return [item.room_label, item.room_title, item.guest_name, item.booking_code || "", item.package_title, item.notes || "", item.kitchen_notes || ""].some((f) =>
        f.toLowerCase().includes(q)
      );
    });
  }, [data, statusFilter, modeFilter, search]);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Bucătărie, zi de zi"
        title="Mic dejun"
        description="Lista completă a porțiilor plătite (plan tarifar, suplimente folio, recompense VIP și room service) pentru organizarea zilnică a bucătăriei și recepției."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <LiveSyncBadge status={connectionStatus} isSyncing={isSyncing} />
            <div className="relative">
              <Calendar size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#0d2c5c]" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => { if (e.target.value) setSelectedDate(e.target.value); }}
                className="rounded-xl border border-slate-200 bg-white pl-8 pr-3 py-1.5 text-[12px] font-bold text-slate-800 outline-none focus:border-[#0d2c5c] transition"
              />
            </div>
            <button type="button" onClick={() => data && exportBreakfastCsv(data)} disabled={!data || data.items.length === 0} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-[11px] font-extrabold text-slate-700 transition cursor-pointer disabled:opacity-40">
              <Download size={13} /> CSV
            </button>
            <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-[11px] font-extrabold text-slate-700 transition cursor-pointer">
              <Printer size={13} /> Printează
            </button>
            <button type="button" onClick={() => void loadSchedule()} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-[11px] font-extrabold text-slate-700 transition cursor-pointer">
              <RefreshCw size={13} /> Actualizează
            </button>
          </div>
        }
      />

      <BreakfastStatsSection summary={data?.summary} forecast={data?.forecast || []} selectedDate={selectedDate} onSelectDate={setSelectedDate} />
      <BreakfastKitchenSummary summary={data?.summary} packages={data?.package_breakdown || []} forecast={data?.forecast || []} selectedDate={selectedDate} today={data?.today} onSelectDate={setSelectedDate} />
      <BreakfastTableCard
        items={filteredItems}
        loading={loading}
        summary={data?.summary}
        selectedDate={selectedDate}
        statusFilter={statusFilter}
        modeFilter={modeFilter}
        search={search}
        busyKey={busyKey}
        onStatusFilter={setStatusFilter}
        onModeFilter={setModeFilter}
        onSearch={setSearch}
        onStatusUpdate={(item, next) => void handleStatusUpdate(item, next)}
        onOpenNotes={openNotesModal}
      />
      <BreakfastNotesModal item={notesModalItem} draft={notesDraft} saving={savingNotes} onChangeDraft={setNotesDraft} onClose={() => setNotesModalItem(null)} onSave={() => void saveKitchenNotes()} />
    </div>
  );
}
