import React from "react";
import { Award, Check, Coins, Crown, ShieldCheck, Sparkles, TicketPercent, Users } from "lucide-react";
import { Badge, Card } from "../ui";
import type { AdminLoyaltyAccount } from "./loyaltyTypes";

const TIER_META = [
  { key: "Platinum", label: "Platinum", sub: "2.0x puncte · Elite VIP", icon: Sparkles, barCls: "bg-indigo-500", iconCls: "bg-indigo-50 text-indigo-700 border-indigo-200/80", pillCls: "bg-indigo-50 text-indigo-700 border-indigo-200/80", valueCls: "text-indigo-700", ringCls: "border-indigo-400/70 ring-4 ring-indigo-500/10" },
  { key: "Gold", label: "Gold", sub: "1.5x puncte · Prioritar", icon: Crown, barCls: "bg-[#c69a3f]", iconCls: "bg-amber-50 text-amber-700 border-amber-200/80", pillCls: "bg-amber-50 text-amber-800 border-amber-200/80", valueCls: "text-[#c69a3f]", ringCls: "border-amber-400/80 ring-4 ring-amber-500/10" },
  { key: "Silver", label: "Silver", sub: "1.25x puncte · Avantaj", icon: ShieldCheck, barCls: "bg-[#003580]", iconCls: "bg-blue-50 text-[#003580] border-blue-200/80", pillCls: "bg-blue-50 text-[#003580] border-blue-200/80", valueCls: "text-[#003580]", ringCls: "border-blue-400/70 ring-4 ring-blue-500/10" },
  { key: "Bronze", label: "Bronze", sub: "1.0x puncte · Membru", icon: Award, barCls: "bg-orange-500", iconCls: "bg-orange-50 text-orange-700 border-orange-200/80", pillCls: "bg-orange-50 text-orange-800 border-orange-200/80", valueCls: "text-orange-700", ringCls: "border-orange-400/70 ring-4 ring-orange-500/10" },
] as const;

function SummaryStatCard({
  icon: Icon,
  iconCls,
  title,
  subtitle,
  badge,
  rows,
  footerLeft,
  footerRight,
  footerRightCls = "text-slate-700",
}: {
  icon: typeof Users;
  iconCls: string;
  title: string;
  subtitle: string;
  badge: React.ReactNode;
  rows: Array<{ label: string; value: string | number; valueCls?: string }>;
  footerLeft: string;
  footerRight: string;
  footerRightCls?: string;
}) {
  return (
    <Card className="p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${iconCls}`}>
              <Icon size={18} />
            </div>
            <div className="min-w-0">
              <div className="!font-['Plus_Jakarta_Sans',sans-serif] text-[15px] font-extrabold text-slate-900 leading-tight truncate">{title}</div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block truncate">{subtitle}</span>
            </div>
          </div>
          {badge}
        </div>
        <div className="space-y-2.5 mt-3 text-[13px]">
          {rows.map((r) => (
            <div key={r.label} className="flex items-center justify-between gap-2">
              <span className="text-slate-500">{r.label}</span>
              <span className={`font-bold tabular-nums ${r.valueCls || "text-slate-900"}`}>{r.value}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
        <span>{footerLeft}</span>
        <span className={footerRightCls}>{footerRight}</span>
      </div>
    </Card>
  );
}

export default function LoyaltyStatsSection({
  accounts,
  tierFilter,
  onSelectTier,
}: {
  accounts: AdminLoyaltyAccount[];
  tierFilter: string;
  onSelectTier: (tier: string) => void;
}) {
  const totalMembers = accounts.length;
  const totalPoints = accounts.reduce((acc, a) => acc + (a.points_balance || 0), 0);
  const totalEarned = accounts.reduce((acc, a) => acc + (a.total_points_earned || 0), 0);
  const totalSpent = accounts.reduce((acc, a) => acc + (a.total_points_spent || 0), 0);
  const totalCoupons = accounts.reduce((acc, a) => acc + (a.active_coupons_count || 0), 0);
  const totalPerks = accounts.reduce((acc, a) => acc + (a.redeemed_perks_count || 0), 0);

  const countTier = (t: string) => accounts.filter((a) => a.tier === t).length;
  const pointsTier = (t: string) => accounts.filter((a) => a.tier === t).reduce((acc, a) => acc + (a.points_balance || 0), 0);

  const eliteCount = countTier("Platinum") + countTier("Gold");
  const standardCount = countTier("Silver") + countTier("Bronze");
  const avgPoints = totalMembers > 0 ? Math.round(totalPoints / totalMembers) : 0;
  const spendRate = totalEarned > 0 ? Math.round((totalSpent / totalEarned) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SummaryStatCard
          icon={Users}
          iconCls="bg-slate-100 border-slate-200/70 text-[#0d2c5c]"
          title="Membri Club VIP"
          subtitle="Conturi Active Program"
          badge={<Badge tone="green"><span className="w-1.5 h-1.5 rounded-full bg-[#1f6b45] animate-pulse inline-block mr-1" />{totalMembers} total</Badge>}
          rows={[
            { label: "Statut Elite (Gold & Platinum):", value: eliteCount, valueCls: "text-[#c69a3f]" },
            { label: "Statut Standard (Silver & Bronze):", value: standardCount },
            { label: "Medie sold / membru:", value: `${avgPoints.toLocaleString("ro-RO")} pct`, valueCls: "text-[#003580]" },
          ]}
          footerLeft="Status club loialitate"
          footerRight="Activ live"
          footerRightCls="text-[#1f6b45]"
        />

        <SummaryStatCard
          icon={Coins}
          iconCls="bg-amber-50 border-amber-200/80 text-[#c69a3f]"
          title="Puncte în Circulație"
          subtitle="Sold Disponibil Oaspeți"
          badge={<Badge tone="gold">{totalPoints.toLocaleString("ro-RO")} pct</Badge>}
          rows={[
            { label: "Sold disponibil acum:", value: `${totalPoints.toLocaleString("ro-RO")} pct`, valueCls: "font-extrabold text-[#c69a3f]" },
            { label: "Puncte revendicate (cheltuite):", value: `${totalSpent.toLocaleString("ro-RO")} pct` },
            { label: "Rată utilizare recompense:", value: `${spendRate}%`, valueCls: "text-[#003580]" },
          ]}
          footerLeft="Conversie directă"
          footerRight="Vouchere & upgrade-uri"
          footerRightCls="text-[#c69a3f]"
        />

        <SummaryStatCard
          icon={TicketPercent}
          iconCls="bg-[#e6f2ea] border-[#1f6b45]/20 text-[#1f6b45]"
          title="Puncte Acordate Total"
          subtitle="Recompense & Beneficii"
          badge={<Badge tone="green">{totalEarned.toLocaleString("ro-RO")} pct</Badge>}
          rows={[
            { label: "Total puncte emise:", value: `${totalEarned.toLocaleString("ro-RO")} pct`, valueCls: "font-extrabold text-[#1f6b45]" },
            { label: "Cupoane active emise:", value: `${totalCoupons} cupoane` },
            { label: "Beneficii revendicate:", value: `${totalPerks} beneficii` },
          ]}
          footerLeft="Alocare automată"
          footerRight="Sincronizat PMS"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {TIER_META.map((t) => {
          const Icon = t.icon;
          const n = countTier(t.key);
          const pts = pointsTier(t.key);
          const pct = totalMembers ? Math.round((n / totalMembers) * 100) : 0;
          const active = tierFilter === t.key;
          return (
            <button key={t.key} type="button" onClick={() => onSelectTier(active ? "all" : t.key)} className="text-left cursor-pointer group">
              <Card className={`relative overflow-hidden transition-all ${active ? t.ringCls : "hover:border-slate-300"}`}>
                <div className={`h-1 w-full ${t.barCls}`} />
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${t.iconCls}`}>
                        <Icon size={16} />
                      </span>
                      <div className="min-w-0">
                        <div className="!font-['Plus_Jakarta_Sans',sans-serif] text-[14px] font-extrabold text-slate-900 leading-tight">{t.label}</div>
                        <span className="text-[10.5px] font-medium text-slate-400 block truncate">{t.sub}</span>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full border text-[10.5px] font-extrabold tabular-nums shrink-0 ${t.pillCls}`}>{pct}%</span>
                  </div>

                  <div className="mt-4 flex items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-1.5">
                      <span className={`!font-['Plus_Jakarta_Sans',sans-serif] text-[26px] font-extrabold leading-none tabular-nums ${t.valueCls}`}>{n}</span>
                      <span className="text-xs font-semibold text-slate-400">{n === 1 ? "membru" : "membri"}</span>
                    </div>
                    <span className="text-[11px] font-bold text-slate-500 tabular-nums">{pts.toLocaleString("ro-RO")} pct</span>
                  </div>

                  <div className="mt-3 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className={`h-full rounded-full transition-all duration-500 ${t.barCls}`} style={{ width: `${pct}%` }} />
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider">
                    <span className={active ? t.valueCls : "text-slate-400 group-hover:text-slate-700"}>{active ? "Filtru activ" : "Filtrează nivelul →"}</span>
                    {active && <span className={`w-4 h-4 rounded-full text-white flex items-center justify-center ${t.barCls}`}><Check size={10} strokeWidth={3} /></span>}
                  </div>
                </div>
              </Card>
            </button>
          );
        })}
      </div>
    </div>
  );
}
