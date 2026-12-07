import { ClipboardList, TrendingUp } from "lucide-react";
import { Skeleton, Card } from "../admin/ui";
import { AiText } from "./shared";

function ReportCard({
  icon: Icon,
  badge,
  title,
  subtitle,
  text,
  loading,
  bar,
  iconCls,
  badgeCls,
}: {
  icon: typeof ClipboardList;
  badge: string;
  title: string;
  subtitle: string;
  text?: string;
  loading: boolean;
  bar: string;
  iconCls: string;
  badgeCls: string;
}) {
  return (
    <Card className="relative overflow-hidden flex flex-col justify-between border-slate-200/80 shadow-xs transition-all hover:border-slate-300 hover:shadow-[0_12px_30px_rgba(13,44,92,0.07)]">
      <div className={`h-1 w-full bg-gradient-to-r ${bar}`} />
      <div className="p-6 flex-1 flex flex-col">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${iconCls}`}>
              <Icon size={19} />
            </span>
            <div>
              <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-extrabold text-slate-900 leading-tight">
                {title}
              </h3>
              <p className="text-[12.5px] text-slate-500 mt-0.5">{subtitle}</p>
            </div>
          </div>
          <span className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-bold ${badgeCls}`}>
            {badge}
          </span>
        </div>

        {loading ? (
          <div className="space-y-2.5 py-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        ) : (
          <div className="mt-1 flex-1 rounded-xl bg-slate-50/70 border border-slate-200/70 p-4">
            <AiText text={text} />
          </div>
        )}
      </div>
    </Card>
  );
}

export default function AiBriefCards({
  brief,
  narrative,
  loading,
}: {
  brief?: string;
  narrative?: string;
  loading: boolean;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <ReportCard
        icon={ClipboardList}
        badge="Sinteză Lunară"
        title="Raport de activitate"
        subtitle="Analiza performanței veniturilor și a gradului de ocupare"
        text={brief}
        loading={loading}
        bar="from-indigo-500 to-blue-500"
        iconCls="bg-indigo-50 border-indigo-200/80 text-indigo-600"
        badgeCls="bg-indigo-50 border-indigo-200/80 text-indigo-700"
      />
      <ReportCard
        icon={TrendingUp}
        badge="Comparație"
        title="Evoluție pe sezoane"
        subtitle="Comparație cu luna anterioară și măsuri recomandate"
        text={narrative}
        loading={loading}
        bar="from-emerald-500 to-teal-500"
        iconCls="bg-emerald-50 border-emerald-200/80 text-emerald-600"
        badgeCls="bg-emerald-50 border-emerald-200/80 text-emerald-700"
      />
    </div>
  );
}
