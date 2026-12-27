import { Monitor, Smartphone } from "lucide-react";
import type { SessionItem } from "../../types/profile";
import ProfileSpotlightCard from "./ProfileSpotlightCard";

interface ActiveSessionsSectionProps {
  sessions: SessionItem[];
  loadingSessions: boolean;
  onRefresh?: () => void;
  onRevokeSession: (id: string) => void;
  onRevokeAllOther: () => void;
}

function fmtSessionDate(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("ro-RO", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ActiveSessionsSection({
  sessions,
  loadingSessions,
  onRevokeSession,
  onRevokeAllOther,
}: ActiveSessionsSectionProps) {
  const hasOtherSessions = sessions.some((s) => !s.is_current);

  return (
    <ProfileSpotlightCard>
      <div className="mb-5 flex flex-col justify-between gap-3 border-b border-[#e4edf8] pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="m-0 mb-1 text-xs font-bold text-[#0369a1]">
            Radar dispozitive conectate
          </p>
          <h2 className="m-0 text-[22px] font-bold leading-tight tracking-[-0.025em] text-[#081c3b] sm:text-[25px]">
            Sesiuni active
          </h2>
          <p className="m-0 mt-1 text-[13.5px] text-slate-600">
            Fiecare dispozitiv distinct autorizat pe contul tău Hotel Radu.
          </p>
        </div>
        {hasOtherSessions && (
          <button
            type="button"
            onClick={onRevokeAllOther}
            className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-rose-200 bg-rose-50 px-4 text-[13px] font-semibold text-rose-700 transition hover:bg-rose-100"
          >
            Deconectează celelalte
          </button>
        )}
      </div>

      {loadingSessions ? (
        <div className="grid animate-pulse grid-cols-1 gap-3 md:grid-cols-2">
          <div className="h-20 rounded-2xl bg-slate-100" />
          <div className="h-20 rounded-2xl bg-slate-100" />
        </div>
      ) : sessions.length === 0 ? (
        <p className="m-0 text-[13px] text-slate-500">
          Nicio sesiune activă raportată.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {sessions.map((s) => {
            const isMobile =
              (s.device_type || "").toLowerCase() === "mobile" ||
              (s.os_family || "").toLowerCase().includes("android") ||
              (s.os_family || "").toLowerCase().includes("ios");
            const DeviceIcon = isMobile ? Smartphone : Monitor;
            const dateLabel = fmtSessionDate(s.created_at);

            return (
              <div
                key={s.id}
                className={`flex items-center justify-between gap-3 rounded-2xl border p-4 transition-colors ${
                  s.is_current
                    ? "border-emerald-200/90 bg-gradient-to-r from-emerald-50/70 to-white"
                    : "border-[#dae7f6] bg-[#f6faff] hover:border-[#0284c7]/40"
                }`}
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border shadow-2xs ${
                      s.is_current
                        ? "border-emerald-200 bg-white text-emerald-600"
                        : "border-[#d2e3f5] bg-white text-[#0284c7]"
                    }`}
                  >
                    <DeviceIcon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="m-0 truncate text-[13.5px] font-bold text-[#081c3b]">
                        {s.browser_family || "Browser"} ·{" "}
                        {s.os_family || "Dispozitiv"}
                      </p>
                      {s.is_current && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-100/80 px-2.5 py-0.5 text-[10.5px] font-semibold text-emerald-800">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          Acest dispozitiv
                        </span>
                      )}
                    </div>
                    <p className="m-0 mt-0.5 truncate font-mono text-[11.5px] text-slate-500">
                      IP: {s.ip_address || "—"}
                      {dateLabel ? ` · ${dateLabel}` : ""}
                    </p>
                  </div>
                </div>
                {!s.is_current && (
                  <button
                    type="button"
                    onClick={() => onRevokeSession(s.id)}
                    className="inline-flex h-10 shrink-0 cursor-pointer items-center rounded-xl border border-rose-200/85 bg-white px-3.5 text-[12.5px] font-semibold text-rose-600 transition hover:bg-rose-50"
                  >
                    Deconectează
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </ProfileSpotlightCard>
  );
}
