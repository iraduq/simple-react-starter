import React from "react";
import { ArrowRight, BedDouble, ChefHat, Sparkles, Utensils } from "lucide-react";
import { Badge, Card } from "../ui";
import {
  formatReadableDate,
  type BreakfastSummary,
  type ForecastDay,
  type PackageBreakdown,
} from "./breakfastTypes";

export default function BreakfastKitchenSummary({
  summary,
  packages,
  forecast,
  selectedDate,
  today,
  onSelectDate,
}: {
  summary?: BreakfastSummary;
  packages: PackageBreakdown[];
  forecast: ForecastDay[];
  selectedDate: string;
  today?: string;
  onSelectDate: (date: string) => void;
}) {
  const showArrivingBanner = Boolean(summary && summary.arriving_today_count > 0);
  const showPackages = packages.length > 0;
  if (!showArrivingBanner && !showPackages) return null;

  return (
    <div className="space-y-4">
      {showArrivingBanner && summary && (
        <Card className="p-4 sm:px-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-200/80 bg-amber-50 text-[#c69a3f]">
              <Sparkles size={18} />
            </span>
            <div className="min-w-0">
              <p className="!font-['Plus_Jakarta_Sans',sans-serif] text-[14px] font-extrabold text-slate-900">
                {summary.arriving_today_count}{" "}
                {summary.arriving_today_count === 1 ? "cameră sosește" : "camere sosesc"}{" "}
                {selectedDate === today ? "în cursul zilei de azi" : "în această zi"} cu mic dejun inclus / plătit
              </p>
              <p className="text-[12px] text-slate-500 mt-0.5">
                Totalul de{" "}
                <strong className="font-extrabold text-[#c69a3f]">
                  {summary.arriving_today_portions}{" "}
                  {summary.arriving_today_portions === 1 ? "porție" : "porții"}
                </strong>{" "}
                intră automat la servire în dimineața următoare check-in-ului.
              </p>
            </div>
          </div>
          {forecast.length > 1 && selectedDate === today && (
            <button
              type="button"
              onClick={() => onSelectDate(forecast[1].date)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100/70 px-3.5 py-2 text-[11.5px] font-extrabold text-amber-800 transition cursor-pointer shrink-0"
            >
              Vezi lista de mâine
              <ArrowRight size={13} />
            </button>
          )}
        </Card>
      )}

      {showPackages && (
        <Card className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200/70 bg-slate-100 text-[#0d2c5c]">
                <ChefHat size={18} />
              </span>
              <div className="min-w-0">
                <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[16px] font-extrabold text-slate-900 leading-tight">
                  Necesar de pregătit la bucătărie · {formatReadableDate(selectedDate)}
                </h3>
                <p className="text-[12px] text-slate-500 mt-0.5">
                  Centralizatorul automat al pachetelor de mic dejun plătite, VIP și comenzi room service
                </p>
              </div>
            </div>
            {summary && summary.special_notes_count > 0 && (
              <Badge tone="gold">
                {summary.special_notes_count}{" "}
                {summary.special_notes_count === 1 ? "mențiune specială" : "mențiuni speciale"}
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {packages.map((pkg) => {
              const isInRoom = pkg.service_mode === "in_room";
              return (
                <div
                  key={`${pkg.title}-${pkg.service_mode}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 transition-colors hover:border-slate-300"
                >
                  <div className="min-w-0">
                    <p
                      className="truncate text-[13px] font-bold text-slate-900"
                      title={pkg.title}
                    >
                      {pkg.title}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                          isInRoom
                            ? "border-amber-200/80 bg-amber-50 text-amber-800"
                            : "border-blue-200/80 bg-blue-50 text-[#003580]"
                        }`}
                      >
                        {isInRoom ? <BedDouble size={10} /> : <Utensils size={10} />}
                        {isInRoom ? "În cameră" : "Bufet"}
                      </span>
                      <span className="text-[11px] font-medium text-slate-400">
                        {pkg.tasks_count} {pkg.tasks_count === 1 ? "rezervare" : "rezervări"}
                      </span>
                    </div>
                  </div>

                  <div
                    className={`shrink-0 rounded-xl border px-3 py-1.5 text-center ${
                      isInRoom
                        ? "border-amber-200/80 bg-amber-50/60"
                        : "border-slate-200/80 bg-slate-50"
                    }`}
                  >
                    <span
                      className={`!font-['Plus_Jakarta_Sans',sans-serif] block text-[18px] font-extrabold leading-none tabular-nums ${
                        isInRoom ? "text-[#c69a3f]" : "text-[#0d2c5c]"
                      }`}
                    >
                      {pkg.portions}
                    </span>
                    <span className="text-[9.5px] font-extrabold uppercase tracking-wider text-slate-400">
                      {pkg.portions === 1 ? "porție" : "porții"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
