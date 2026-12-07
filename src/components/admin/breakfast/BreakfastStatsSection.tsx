import React from "react";
import { BedDouble, CheckCircle2, Users } from "lucide-react";
import { Badge, Card } from "../ui";
import {
  formatReadableDate,
  type BreakfastSummary,
  type ForecastDay,
} from "./breakfastTypes";
import BreakfastForecastStrip from "./BreakfastForecastStrip";

function StatSummaryCard({
  barCls,
  icon: Icon,
  iconCls,
  title,
  subtitle,
  badge,
  rows,
  progressPct,
  footerLeft,
  footerRight,
  footerRightCls = "text-slate-700",
}: {
  barCls: string;
  icon: typeof Users;
  iconCls: string;
  title: string;
  subtitle: string;
  badge: React.ReactNode;
  rows: Array<{ label: string; value: string | number; valueCls?: string }>;
  progressPct?: number;
  footerLeft: string;
  footerRight: React.ReactNode;
  footerRightCls?: string;
}) {
  return (
    <Card className="relative overflow-hidden border-slate-200/80 shadow-xs flex flex-col justify-between">
      <div className={`h-1 w-full bg-gradient-to-r ${barCls}`} />
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${iconCls}`}>
                <Icon size={18} />
              </div>
              <div className="min-w-0">
                <div className="!font-['Plus_Jakarta_Sans',sans-serif] text-[15px] font-extrabold text-slate-900 leading-tight truncate">
                  {title}
                </div>
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 block truncate">
                  {subtitle}
                </span>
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
          {typeof progressPct === "number" && (
            <div className="mt-3.5 h-1.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          )}
        </div>
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
          <span>{footerLeft}</span>
          <span className={footerRightCls}>{footerRight}</span>
        </div>
      </div>
    </Card>
  );
}

export default function BreakfastStatsSection({
  summary,
  forecast,
  selectedDate,
  onSelectDate,
}: {
  summary?: BreakfastSummary;
  forecast: ForecastDay[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
}) {
  const totalPortions = summary?.total_portions ?? 0;
  const totalTasks = summary?.total_tasks ?? 0;
  const servedCount = summary?.served_count ?? 0;
  const buffetPortions = summary?.buffet_portions ?? 0;
  const inRoomPortions = summary?.in_room_portions ?? 0;
  const completionPct = totalTasks > 0 ? Math.round((servedCount / totalTasks) * 100) : 0;
  const buffetPct = totalPortions > 0 ? Math.round((buffetPortions / totalPortions) * 100) : 0;
  const readableDay = formatReadableDate(selectedDate);
  const weekdayLabel = readableDay ? readableDay.split(",")[0] : selectedDate;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatSummaryCard
          barCls="from-indigo-500 to-blue-500"
          icon={Users}
          iconCls="bg-indigo-50 border-indigo-200/80 text-indigo-600"
          title="Volum Mic Dejun"
          subtitle={`Program · ${weekdayLabel}`}
          badge={
            <Badge tone="green">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block mr-1" />
              {totalPortions} {totalPortions === 1 ? "porție" : "porții"}
            </Badge>
          }
          rows={[
            { label: "Adulți și copii:", value: `${summary?.total_adults ?? 0} adulți · ${summary?.total_children ?? 0} copii` },
            { label: "Servicii / camere active:", value: `${totalTasks} ${totalTasks === 1 ? "serviciu" : "servicii"}`, valueCls: "text-indigo-700" },
            { label: "Mențiuni speciale & alergii:", value: summary?.special_notes_count ?? 0, valueCls: (summary?.special_notes_count ?? 0) > 0 ? "text-orange-600" : "text-slate-500" },
          ]}
          footerLeft="Program mic dejun"
          footerRight="07:30 – 10:30"
          footerRightCls="text-indigo-700"
        />

        <StatSummaryCard
          barCls="from-sky-500 to-cyan-500"
          icon={BedDouble}
          iconCls="bg-sky-50 border-sky-200/80 text-sky-600"
          title="Distribuție Servire"
          subtitle="Bufet vs. În Cameră"
          badge={<span className="inline-flex items-center rounded-full border border-sky-200/80 bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold text-sky-700 tabular-nums">{buffetPct}% bufet</span>}
          rows={[
            { label: "Bufet Restaurant:", value: `${buffetPortions} ${buffetPortions === 1 ? "porție" : "porții"}`, valueCls: "font-extrabold text-sky-700" },
            { label: "În cameră (Royal, VIP, Room Service):", value: `${inRoomPortions} ${inRoomPortions === 1 ? "porție" : "porții"}`, valueCls: "font-extrabold text-orange-600" },
            { label: "Sosiri azi (servire de mâine):", value: `${summary?.arriving_today_count ?? 0} cam. (${summary?.arriving_today_portions ?? 0}p)` },
          ]}
          footerLeft="Flux operațional"
          footerRight="Restaurant & Etaje"
          footerRightCls="text-sky-700"
        />

        <StatSummaryCard
          barCls="from-emerald-500 to-teal-500"
          icon={CheckCircle2}
          iconCls="bg-emerald-50 border-emerald-200/80 text-emerald-600"
          title="Execuție Bucătărie"
          subtitle="Status Servire"
          badge={<Badge tone="green">{completionPct}% servit</Badge>}
          rows={[
            { label: "De pregătit (Pending):", value: summary?.pending_count ?? 0, valueCls: "text-indigo-700" },
            { label: "În preparare acum:", value: summary?.preparing_count ?? 0, valueCls: "text-orange-600" },
            { label: "Servite finalizate:", value: `${servedCount} / ${totalTasks}`, valueCls: "font-extrabold text-emerald-700" },
          ]}
          progressPct={completionPct}
          footerLeft="Sincronizare bucătărie"
          footerRight="Actualizat automat"
          footerRightCls="text-emerald-700"
        />
      </div>

      <BreakfastForecastStrip
        forecast={forecast}
        selectedDate={selectedDate}
        onSelectDate={onSelectDate}
      />
    </div>
  );
}
