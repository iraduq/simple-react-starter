import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Crown, Award, Sparkles, PlusCircle, ShieldCheck, History, TicketPercent, Users, Coins } from "lucide-react";
import { apiFetch } from "../../lib/api";
import { useAdminLiveSync, LiveSyncBadge } from "../../context/AdminLiveSyncContext";
import { useToast } from "../Toast";
import {
  SectionHeader,
  Card,
  PrimaryButton,
  GhostButton,
  SearchInput,
  Modal,
  Field,
  inputCls,
  Pagination,
  usePaged,
} from "./ui";
import { TierPill, type AdminAccountDetails, type AdminLoyaltyAccount } from "./loyalty/loyaltyTypes";
import LoyaltyHistoryModal from "./loyalty/LoyaltyHistoryModal";

const TIER_CARDS = [
  { key: "Platinum", label: "Platinum", icon: Sparkles, iconCls: "bg-indigo-50 text-indigo-700 border-indigo-200", valueCls: "text-indigo-700" },
  { key: "Gold", label: "Gold", icon: Crown, iconCls: "bg-amber-50 text-amber-700 border-amber-200", valueCls: "text-[#c69a3f]" },
  { key: "Silver", label: "Silver", icon: ShieldCheck, iconCls: "bg-blue-50 text-[#003580] border-blue-200", valueCls: "text-[#003580]" },
  { key: "Bronze", label: "Bronze", icon: Award, iconCls: "bg-orange-50 text-orange-700 border-orange-200", valueCls: "text-orange-700" },
] as const;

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

  useEffect(() => {
    void loadAccounts();
  }, [loadAccounts]);

  const openMemberDetails = useCallback(async (acc: AdminLoyaltyAccount, silent = false) => {
    setDetailsTarget(acc);
    if (!silent) {
      setDetailsData(null);
      setSelectedTxId(null);
      setLoadingDetails(true);
    }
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

  const stats = useMemo(() => {
    const count = (t: string) => accounts.filter((a) => a.tier === t).length;
    return {
      totalMembers: accounts.length,
      totalPoints: accounts.reduce((acc, a) => acc + (a.points_balance || 0), 0),
      totalEarned: accounts.reduce((acc, a) => acc + (a.total_points_earned || 0), 0),
      byTier: {
        Platinum: count("Platinum"),
        Gold: count("Gold"),
        Silver: count("Silver"),
        Bronze: count("Bronze"),
      } as Record<string, number>,
    };
  }, [accounts]);

  const filtered = useMemo(() => {
    return accounts.filter((a) => {
      if (tierFilter !== "all" && a.tier !== tierFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          a.user_name.toLowerCase().includes(q) ||
          a.user_email.toLowerCase().includes(q) ||
          a.tier.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [accounts, tierFilter, search]);

  const paged = usePaged(filtered, 10);

  const handleAdjustPoints = async () => {
    if (!adjustTarget) return;
    if (!Number(adjustPoints)) {
      toast("Introdu o valoare de puncte diferită de zero.", "warning");
      return;
    }
    setSavingAdjust(true);
    try {
      await apiFetch("/loyalty/admin/adjust-points", {
        method: "POST",
        body: JSON.stringify({
          user_id: adjustTarget.user_id,
          points: Number(adjustPoints),
          reason: adjustReason.trim() || "Ajustare manuală administrator",
        }),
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

      {/* ── STATISTICI GENERALE ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#f8fafd] border border-[#e1e8f0] text-[#2a3b52] flex items-center justify-center">
              <Users size={18} />
            </span>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99]">Membri club</span>
              <div className="font-['Outfit',sans-serif] text-[26px] font-bold text-[#0d2c5c] leading-tight tabular-nums">
                {stats.totalMembers}
              </div>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-[#c69a3f] flex items-center justify-center">
              <Coins size={18} />
            </span>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99]">Puncte în circulație</span>
              <div className="font-['Outfit',sans-serif] text-[26px] font-bold text-[#c69a3f] leading-tight tabular-nums">
                {stats.totalPoints.toLocaleString("ro-RO")}
              </div>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#e6f2ea] border border-[#1f6b45]/20 text-[#1f6b45] flex items-center justify-center">
              <TicketPercent size={18} />
            </span>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99]">Puncte acordate total</span>
              <div className="font-['Outfit',sans-serif] text-[26px] font-bold text-[#1f6b45] leading-tight tabular-nums">
                {stats.totalEarned.toLocaleString("ro-RO")}
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* ── DISTRIBUȚIE PE NIVELURI ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {TIER_CARDS.map((t) => {
          const Icon = t.icon;
          const n = stats.byTier[t.key] || 0;
          const pct = stats.totalMembers ? Math.round((n / stats.totalMembers) * 100) : 0;
          const active = tierFilter === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTierFilter(active ? "all" : t.key)}
              className="text-left cursor-pointer"
            >
              <Card className={`p-4 transition-colors ${active ? "!border-[#0d2c5c]" : "hover:border-[#0d2c5c]"}`}>
                <div className="flex items-center justify-between">
                  <span className={`w-8 h-8 rounded-lg border flex items-center justify-center ${t.iconCls}`}>
                    <Icon size={15} />
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99]">{pct}%</span>
                </div>
                <div className="mt-3 flex items-end justify-between">
                  <span className="font-['Outfit',sans-serif] text-[13px] font-bold text-[#0d2c5c]">{t.label}</span>
                  <span className={`font-['Outfit',sans-serif] text-[26px] font-bold leading-none mt-1 tabular-nums ${t.valueCls}`}>{n}</span>
                </div>
                <div className="mt-2.5 h-1.5 rounded-full bg-[#eef2f7] overflow-hidden">
                  <div className="h-full rounded-full bg-[#0d2c5c]/80" style={{ width: `${pct}%` }} />
                </div>
              </Card>
            </button>
          );
        })}
      </div>

      {/* ── TABEL MEMBRI ── */}
      <Card className="p-6 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-5">
          <h3 className="font-['Outfit',sans-serif] text-[18px] font-bold text-[#0d2c5c]">
            Membri VIP ({filtered.length})
          </h3>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {["all", "Bronze", "Silver", "Gold", "Platinum"].map((t) => (
                <button
                  key={t}
                  onClick={() => setTierFilter(t)}
                  className={`px-3 py-1.5 rounded-full text-[10.5px] font-bold uppercase tracking-[0.14em] border transition cursor-pointer ${
                    tierFilter === t
                      ? "bg-[#0d2c5c] text-white border-[#0d2c5c]"
                      : "bg-white text-[#6b7c99] border-[#e1e8f0] hover:border-[#0d2c5c] hover:text-[#0d2c5c]"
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
              <tr className="border-b border-[#e1e8f0] bg-[#f8fafd] text-[10px] font-bold uppercase tracking-[0.18em] text-[#6b7c99]">
                <th className="py-3 px-3.5">Membru VIP</th>
                <th className="py-3 px-3.5">Nivel</th>
                <th className="py-3 px-3.5">Sold puncte</th>
                <th className="py-3 px-3.5">Acumulat / cheltuit</th>
                <th className="py-3 px-3.5">Vouchere</th>
                <th className="py-3 px-3.5 text-right">Acțiuni</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f7] text-[13px]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#6b7c99]">Se încarcă membrii VIP...</td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#6b7c99]">Niciun membru găsit pentru criteriile selectate.</td>
                </tr>
              ) : (
                paged.slice.map((acc) => (
                  <tr key={acc.id} className="hover:bg-[#f8fafd]/70 transition-colors">
                    <td className="py-3.5 px-3.5">
                      <p className="font-bold text-[#0d2c5c]">{acc.user_name}</p>
                      <span className="text-[11px] text-[#6b7c99]">{acc.user_email}</span>
                    </td>
                    <td className="py-3.5 px-3.5">
                      <TierPill tier={acc.tier} />
                    </td>
                    <td className="py-3.5 px-3.5">
                      <span className="font-bold text-[#c69a3f] tabular-nums">{acc.points_balance.toLocaleString("ro-RO")}</span>
                      <span className="text-[11px] text-[#6b7c99] ml-1">pct</span>
                    </td>
                    <td className="py-3.5 px-3.5 tabular-nums">
                      <span className="font-bold text-emerald-700">+{acc.total_points_earned}</span>
                      <span className="text-[#94a3b8] mx-1">/</span>
                      <span className="font-bold text-[#6b7c99]">-{acc.total_points_spent}</span>
                    </td>
                    <td className="py-3.5 px-3.5">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#f8fafd] border border-[#e1e8f0] text-[11px] font-semibold text-[#2a3b52]">
                        <TicketPercent size={12} className="text-[#c69a3f]" />
                        {acc.active_coupons_count || 0} cupoane · {acc.redeemed_perks_count || 0} beneficii
                      </span>
                    </td>
                    <td className="py-3.5 px-3.5 text-right whitespace-nowrap space-x-2">
                      <button
                        onClick={() => void openMemberDetails(acc)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#e1e8f0] bg-white hover:border-[#0d2c5c] hover:bg-[#f8fafd] text-[11px] font-bold text-[#2a3b52] transition-colors cursor-pointer"
                      >
                        <History size={13} />
                        Istoric
                      </button>
                      <button
                        onClick={() => {
                          setAdjustTarget(acc);
                          setAdjustPoints(150);
                          setAdjustReason("Bonus de Fidelitate Hotel Radu");
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100/70 text-[11px] font-bold text-amber-800 transition-colors cursor-pointer"
                      >
                        <PlusCircle size={13} />
                        Ajustează puncte
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="mt-4">
          <Pagination
            page={paged.page}
            pages={paged.pages}
            total={paged.total}
            perPage={paged.perPage}
            onPage={paged.setPage}
            onPerPageChange={paged.setPerPage}
          />
        </div>
      </Card>

      <Modal
        open={Boolean(adjustTarget)}
        onClose={() => setAdjustTarget(null)}
        title="Alocare / ajustare puncte VIP"
        subtitle={
          adjustTarget
            ? `Modifici punctele pentru ${adjustTarget.user_name} (sold curent: ${adjustTarget.points_balance} pct)`
            : ""
        }
        footer={
          <>
            <GhostButton onClick={() => setAdjustTarget(null)}>Anulează</GhostButton>
            <PrimaryButton disabled={savingAdjust} onClick={handleAdjustPoints}>
              {savingAdjust ? "Se salvează..." : "Confirmă tranzacția"}
            </PrimaryButton>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {[100, 250, 500, 1000, -100].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAdjustPoints(preset)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold border transition cursor-pointer tabular-nums ${
                  adjustPoints === preset
                    ? "bg-[#0d2c5c] text-white border-[#0d2c5c]"
                    : preset < 0
                    ? "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100/70"
                    : "bg-[#e6f2ea] text-[#1f6b45] border-[#1f6b45]/20 hover:bg-[#d9ecdf]"
                }`}
              >
                {preset > 0 ? `+${preset} pct` : `${preset} pct`}
              </button>
            ))}
          </div>

          <Field label="Valoare puncte (pozitiv pentru acordare, negativ pentru deducere)">
            <input
              type="number"
              className={inputCls}
              value={adjustPoints}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAdjustPoints(Number(e.target.value))}
              placeholder="Ex: 150 sau -50"
            />
          </Field>
          <Field label="Motivul / descrierea tranzacției">
            <input
              type="text"
              className={inputCls}
              value={adjustReason}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAdjustReason(e.target.value)}
              placeholder="Ex: Sejur aniversar, Recompensă specială..."
            />
          </Field>
        </div>
      </Modal>

      <LoyaltyHistoryModal
        detailsTarget={detailsTarget}
        detailsData={detailsData}
        loadingDetails={loadingDetails}
        selectedTxId={selectedTxId}
        setSelectedTxId={setSelectedTxId}
        onClose={() => setDetailsTarget(null)}
      />
    </div>
  );
}
