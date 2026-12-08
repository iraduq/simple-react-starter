import { Monitor } from "lucide-react";
import type { SessionItem } from "../../types/profile";

interface ActiveSessionsSectionProps {
  sessions: SessionItem[];
  loadingSessions: boolean;
  onRefresh?: () => void;
  onRevokeSession: (id: string) => void;
  onRevokeAllOther: () => void;
}

export default function ActiveSessionsSection({
  sessions,
  loadingSessions,
  onRevokeSession,
  onRevokeAllOther,
}: ActiveSessionsSectionProps) {
  return (
    <div className="bg-white rounded-[28px] p-6 sm:p-8 shadow-[0_22px_54px_-26px_rgba(19,52,102,0.16)] border border-slate-200/85">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 border-b border-slate-100 mb-5">
        <div>
          <div className="inline-flex items-center gap-2 mb-2">
            <span className="h-[2px] w-4 rounded-full bg-[#0284c7]" />
            <p className="text-[10.5px] font-bold tracking-[0.2em] uppercase text-[#0369a1] m-0">
              Dispozitive conectate
            </p>
          </div>
          <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.025em] text-[24px] sm:text-[28px] font-extrabold text-[#0f2950] leading-tight m-0">
            Sesiuni active
          </h2>
          <p className="text-[13px] text-slate-500 mt-1 m-0">
            Gestionează dispozitivele conectate la contul tău Hotel Radu.
          </p>
        </div>
        {sessions.some((s) => !s.is_current) && (
          <button
            type="button"
            onClick={onRevokeAllOther}
            className="px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-[12px] font-bold transition-colors cursor-pointer shrink-0"
          >
            Deconectează celelalte
          </button>
        )}
      </div>

      {loadingSessions ? (
        <p className="text-[13px] text-slate-500 m-0">Se încarcă dispozitivele…</p>
      ) : sessions.length === 0 ? (
        <p className="text-[13px] text-slate-500 m-0">Nicio sesiune activă raportată.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {sessions.map((s) => (
            <div
              key={s.id}
              className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${
                s.is_current
                  ? "bg-emerald-50/65 border-emerald-200/80 text-emerald-950"
                  : "bg-sky-50/50 border-sky-100"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    s.is_current
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-white border border-sky-100 text-[#0284c7]"
                  }`}
                >
                  <Monitor size={17} />
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-bold text-[#0f2950] truncate m-0">
                    {s.browser_family || "Browser"} · {s.os_family || "Dispozitiv"}
                  </p>
                  <p className="text-[11.5px] text-slate-500 truncate m-0">
                    IP: {s.ip_address || "—"} {s.is_current && "· Acest dispozitiv"}
                  </p>
                </div>
              </div>
              {!s.is_current && (
                <button
                  type="button"
                  onClick={() => onRevokeSession(s.id)}
                  className="text-[12px] text-rose-600 hover:underline font-bold cursor-pointer shrink-0 bg-transparent border-none"
                >
                  Deconectează
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
