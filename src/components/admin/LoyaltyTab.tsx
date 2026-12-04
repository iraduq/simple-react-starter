import React, { useCallback, useEffect, useMemo, useState } from "react";
import { History, PlusCircle, TicketPercent } from "lucide-react";
import { apiFetch } from "../../lib/api";
import { LiveSyncBadge, useAdminLiveSync } from "../../context/AdminLiveSyncContext";
import { useToast } from "../Toast";
import { Card, Pagination, SearchInput, SectionHeader, usePaged } from "./ui";
import { TierPill, type AdminAccountDetails, type AdminLoyaltyAccount } from "./loyalty/loyaltyTypes";
import LoyaltyHistoryModal from "./loyalty/LoyaltyHistoryModal";
import LoyaltyStatsSection from "./loyalty/LoyaltyStatsSection";
import LoyaltyAdjustModal from "./loyalty/LoyaltyAdjustModal";

export default function LoyaltyTab() {
  const { toast } = useToast();
  const [accounts, setAccounts] = useState<AdminLoyaltyAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [tierFilter, setTierFilter] = useState<string>("all");

  const [adjustTarget, setAdjustTarget] = useState<AdminLoyaltyAccount | null>(null);
  const [adjustPoints, setAdjustPoints] = useState<number>(150);
  const [adjustReason, setAdjustReason] = useState<string>("Bonus de Fidelitate Hotel Radu");
  const [savingAdjust, setSavingAdjust] = useState(false);

  const [detailsTarget, setDetailsTarget] = useState<AdminLoyaltyAccount | null>(null);
  const [detailsData, setDetailsData] = useState<AdminAccountDetails | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [selectedTxId, setSelectedTxId] = useState<number | null>(null);

  const loadAccounts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch<AdminLoyaltyAccount[]>("/loyalty/admin/accounts");
      setAccounts(Array.isArray(data) ? data : []);
    } catch (err: any) {
      toast(err?.message || "Eroare la încărcarea membrilor VIP.", "error");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => { void loadAccounts(); }, [loadAccounts]);

  const openMemberDetails = useCallback(async (acc: AdminLoyaltyAccount, silent = false) => {
    setDetailsTarget(acc);
    if (!silent) { setDetailsData(null); setSelectedTxId(null); setLoadingDetails(true); }
    try {
      const data = await apiFetch<AdminAccountDetails>(`/loyalty/admin/accounts/${acc.user_id}/transactions`);
      setDetailsData(data);
    } catch (err: any) {
      if (!silent) toast(err?.message || "Nu s-a putut încărca istoricul membrului.", "error");
    } finally {
      if (!silent) setLoadingDetails(false);
    }
  }, [toast]);

  const { isSyncing, connectionStatus } = useAdminLiveSync({
    topic: "loyalty",
    onSync: () => {
      void loadAccounts();
      if (detailsTarget) void openMemberDetails(detailsTarget, true);
    },
  });

  const filtered = useMemo(() => accounts.filter((a) => {
    if (tierFilter !== "all" && a.tier !== tierFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return a.user_name.toLowerCase().includes(q) || a.user_email.toLowerCase().includes(q) || a.tier.toLowerCase().includes(q);
  }), [accounts, tierFilter, search]);

  const paged = usePaged(filtered, 10);

  const handleAdjustPoints = async () => {
    if (!adjustTarget) return;
    if (!Number(adjustPoints)) { toast("Introdu o valoare de puncte diferită de zero.", "warning"); return; }
    setSavingAdjust(true);
    try {
      await apiFetch("/loyalty/admin/adjust-points", {
        method: "POST",
        body: JSON.stringify({ user_id: adjustTarget.user_id, points: Number(adjustPoints), reason: adjustReason.trim() || "Ajustare manuală administrator" }),
      });
      toast(`Punctele pentru ${adjustTarget.user_name} au fost actualizate!`, "success");
      setAdjustTarget(null);
      void loadAccounts();
    } catch (err: any) {
      toast(err?.message || "Nu s-au putut ajusta punctele.", "error");
    } finally {
      setSavingAdjust(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Fidelizare și oaspeți VIP"
        title="Clubul de privilegii Hotel Radu și statutul VIP"
        description="Gestionează membrii clubului de fidelitate, nivelurile de loialitate (Bronze, Silver, Gold, Platinum), voucherele revendicate și alocarea punctelor bonus."
        action={<LiveSyncBadge isSyncing={isSyncing} status={connectionStatus} />}
      />

      <LoyaltyStatsSection accounts={accounts} tierFilter={tierFilter} onSelectTier={setTierFilter} />

      <Card className="p-6 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-5">
          <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-extrabold text-slate-900">
            Membri VIP ({filtered.length})
          </h3>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {["all", "Bronze", "Silver", "Gold", "Platinum"].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTierFilter(t)}
                  className={`px-3 py-1.5 rounded-full text-[10.5px] font-extrabold uppercase tracking-wider border transition cursor-pointer ${
                    tierFilter === t ? "bg-[#e6f2ea] text-[#1f6b45] border-[#1f6b45]/25" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {t === "all" ? `Toți (${accounts.length})` : t}
                </button>
              ))}
            </div>
            <div className="w-full sm:w-64">
              <SearchInput value={search} onChange={setSearch} placeholder="Caută după nume sau email..." />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-3.5">Membru VIP</th>
                <th className="py-3 px-3.5 text-[#003580]">Nivel</th>
                <th className="py-3 px-3.5 text-[#c69a3f]">Sold puncte</th>
                <th className="py-3 px-3.5 text-[#1f6b45]">Acumulat / cheltuit</th>
                <th className="py-3 px-3.5">Vouchere</th>
                <th className="py-3 px-3.5 text-right">Acțiuni</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13px]">
              {loading ? (
                <tr><td colSpan={6} className="py-8 text-center text-slate-500">Se încarcă membrii VIP...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="py-8 text-center text-slate-500">Niciun membru găsit pentru criteriile selectate.</td></tr>
              ) : (
                paged.slice.map((acc) => (
                  <tr key={acc.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-3.5">
                      <p className="font-bold text-slate-900">{acc.user_name}</p>
                      <span className="text-[11px] text-slate-500">{acc.user_email}</span>
                    </td>
                    <td className="py-3.5 px-3.5"><TierPill tier={acc.tier} /></td>
                    <td className="py-3.5 px-3.5">
                      <span className="font-extrabold text-[#c69a3f] tabular-nums">{acc.points_balance.toLocaleString("ro-RO")}</span>
                      <span className="text-[11px] text-slate-400 ml-1">pct</span>
                    </td>
                    <td className="py-3.5 px-3.5 tabular-nums">
                      <span className="font-bold text-[#1f6b45]">+{acc.total_points_earned}</span>
                      <span className="text-slate-300 mx-1">/</span>
                      <span className="font-bold text-slate-500">-{acc.total_points_spent}</span>
                    </td>
                    <td className="py-3.5 px-3.5">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/80 text-[11px] font-semibold text-slate-700">
                        <TicketPercent size={12} className="text-[#c69a3f]" />
                        {acc.active_coupons_count || 0} cupoane · {acc.redeemed_perks_count || 0} beneficii
                      </span>
                    </td>
                    <td className="py-3.5 px-3.5 text-right whitespace-nowrap space-x-2">
                      <button type="button" onClick={() => void openMemberDetails(acc)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-extrabold text-slate-700 transition cursor-pointer">
                        <History size={13} /> Istoric
                      </button>
                      <button type="button" onClick={() => { setAdjustTarget(acc); setAdjustPoints(150); setAdjustReason("Bonus de Fidelitate Hotel Radu"); }} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100/70 text-[11px] font-extrabold text-amber-800 transition cursor-pointer">
                        <PlusCircle size={13} /> Ajustează puncte
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="mt-4">
          <Pagination page={paged.page} pages={paged.pages} total={paged.total} perPage={paged.perPage} onPage={paged.setPage} onPerPageChange={paged.setPerPage} />
        </div>
      </Card>

      <LoyaltyAdjustModal target={adjustTarget} points={adjustPoints} setPoints={setAdjustPoints} reason={adjustReason} setReason={setAdjustReason} saving={savingAdjust} onClose={() => setAdjustTarget(null)} onConfirm={handleAdjustPoints} />
      <LoyaltyHistoryModal detailsTarget={detailsTarget} detailsData={detailsData} loadingDetails={loadingDetails} selectedTxId={selectedTxId} setSelectedTxId={setSelectedTxId} onClose={() => setDetailsTarget(null)} />
    </div>
  );
}
