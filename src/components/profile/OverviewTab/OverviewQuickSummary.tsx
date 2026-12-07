import { BadgeCheck, Shield, Lock, Download } from "lucide-react";
import type { SessionUser } from "../../../lib/auth";
import type { TabKey } from "../../../types/profile";
import { useToast } from "../../Toast";

interface OverviewQuickSummaryProps {
  user: NonNullable<SessionUser>;
  fullName: string;
  notificationsEnabled: boolean;
  onToggleNotifications: () => void;
  goToTab: (t: TabKey) => void;
}

export default function OverviewQuickSummary({
  user,
  fullName,
  notificationsEnabled,
  onToggleNotifications,
  goToTab,
}: OverviewQuickSummaryProps) {
  const { toast } = useToast();

  const handleExportGdpr = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(user, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `gdpr_data_${user.email}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    toast("Datele GDPR au fost exportate cu succes.", "success");
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Date Personale Contact */}
        <div className="bg-white rounded-2xl p-6 shadow-xs border border-slate-200/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#c69a3f] m-0">
                Date de contact
              </p>
              <button
                type="button"
                onClick={() => goToTab("personal")}
                className="text-[12.5px] font-bold text-[#0d2c5c] hover:text-[#c69a3f] transition-colors cursor-pointer bg-transparent border-none p-0"
              >
                Editează →
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 m-0">
                  Nume complet
                </p>
                <p className="text-[15.5px] font-bold text-[#0d2c5c] mt-0.5 m-0">
                  {fullName}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 m-0">
                  Adresă de email
                </p>
                <p className="text-[14px] text-[#0d2c5c] mt-0.5 flex items-center gap-1.5 truncate font-semibold m-0">
                  <span className="truncate">{user.email}</span>
                  <BadgeCheck size={14} className="text-[#c69a3f] shrink-0" />
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 m-0">
                  Telefon
                </p>
                <p className="text-[14px] text-[#0d2c5c] mt-0.5 font-semibold m-0">
                  {(user as any).phone || "Necompletat"}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-[12px]">
            <span className="text-slate-500">
              Limba: <strong className="text-[#0d2c5c]">Română</strong>
            </span>
            <span className="text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full font-semibold">
              ✓ Cont verificat
            </span>
          </div>
        </div>

        {/* Securitate și setări cont */}
        <div className="bg-white rounded-2xl p-6 shadow-xs border border-slate-200/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#c69a3f] m-0">
                Securitate & preferințe
              </p>
              <button
                type="button"
                onClick={() => goToTab("security")}
                className="text-[12.5px] font-bold text-[#0d2c5c] hover:text-[#c69a3f] transition-colors cursor-pointer bg-transparent border-none p-0"
              >
                Gestionează →
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50/80 border border-slate-200/70">
                <div className="flex items-center gap-2.5">
                  <Shield size={15} className="text-[#c69a3f]" />
                  <div>
                    <p className="text-[13px] font-bold text-[#0d2c5c] m-0">Protecție cont</p>
                    <p className="text-[11.5px] text-slate-500 m-0">Parolă criptată securizat</p>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full">
                  Activ
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50/80 border border-slate-200/70">
                <div className="flex items-center gap-2.5">
                  <Lock size={15} className="text-[#c69a3f]" />
                  <div>
                    <p className="text-[13px] font-bold text-[#0d2c5c] m-0">Sesiuni conectate</p>
                    <p className="text-[11.5px] text-slate-500 m-0">Dispozitive autorizate</p>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-[#9c7624] bg-[#f8f6f1] border border-[#e7dfd0] px-2.5 py-0.5 rounded-full">
                  Activă
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[12.5px] font-semibold text-[#0d2c5c]">
              Notificări SMS / WhatsApp
            </span>
            <button
              type="button"
              onClick={onToggleNotifications}
              aria-label="Comută notificări"
              className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
                notificationsEnabled ? "bg-[#0d2c5c]" : "bg-slate-300"
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  notificationsEnabled ? "translate-x-5" : ""
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom GDPR & Preferences Bar */}
      <div className="bg-white rounded-2xl px-6 py-4 shadow-xs border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-[12.5px] text-slate-500 m-0">
          Datele contului tău sunt protejate conform normelor GDPR și sincronizate automat.
        </p>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleExportGdpr}
            className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[12px] font-semibold text-[#0d2c5c] transition-colors cursor-pointer"
          >
            <Download size={13} className="text-[#c69a3f]" />
            <span>Export GDPR</span>
          </button>
          <button
            type="button"
            onClick={() => toast("Preferințele profilului au fost salvate!", "success")}
            className="px-4 h-9 rounded-xl bg-[#0d2c5c] hover:bg-[#143c7a] text-white text-[12.5px] font-bold transition-colors cursor-pointer"
          >
            Salvează preferințe
          </button>
        </div>
      </div>
    </div>
  );
}
