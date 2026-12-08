import {
  BadgeCheck,
  Bell,
  Download,
  Lock,
  Mail,
  Phone,
  Shield,
  User,
} from "lucide-react";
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
    const dataStr =
      "data:text/json;charset=utf-8," +
      encodeURIComponent(JSON.stringify(user, null, 2));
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
        {/* ── DATE DE CONTACT ── */}
        <div className="rounded-[26px] bg-white p-6 shadow-[0_20px_50px_-26px_rgba(19,52,102,0.16)] border border-slate-200/85 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <div className="inline-flex items-center gap-2">
                <span className="h-[2px] w-4 rounded-full bg-[#0284c7]" />
                <p className="text-[10.5px] font-bold tracking-[0.18em] uppercase text-[#0369a1] m-0">
                  Date de contact
                </p>
              </div>
              <button
                type="button"
                onClick={() => goToTab("personal")}
                className="text-[12px] font-bold text-[#0284c7] hover:text-[#0f2950] transition-colors cursor-pointer bg-transparent border-none p-0"
              >
                Editează →
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center gap-3 rounded-2xl bg-sky-50/60 border border-sky-100 p-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white border border-sky-100 text-[#0284c7] shadow-2xs">
                  <User size={15} />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 m-0">
                    Nume complet
                  </p>
                  <p className="text-[14px] font-bold text-[#0f2950] truncate m-0">
                    {fullName}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl bg-sky-50/60 border border-sky-100 p-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white border border-sky-100 text-[#0284c7] shadow-2xs">
                  <Mail size={15} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 m-0">
                    Adresă de email
                  </p>
                  <p className="text-[13.5px] text-[#0f2950] flex items-center gap-1.5 truncate font-semibold m-0">
                    <span className="truncate">{user.email}</span>
                    <BadgeCheck
                      size={14}
                      className="text-[#0284c7] shrink-0"
                    />
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl bg-sky-50/60 border border-sky-100 p-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white border border-sky-100 text-[#0284c7] shadow-2xs">
                  <Phone size={15} />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 m-0">
                    Telefon
                  </p>
                  <p className="text-[13.5px] text-[#0f2950] font-semibold m-0">
                    {(user as any).phone || "Necompletat"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-[12px]">
            <span className="text-slate-500">
              Limba: <strong className="text-[#0f2950]">Română</strong>
            </span>
            <span className="text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full font-bold">
              ✓ Cont verificat
            </span>
          </div>
        </div>

        {/* ── SECURITATE ȘI SETĂRI CONT ── */}
        <div className="rounded-[26px] bg-white p-6 shadow-[0_20px_50px_-26px_rgba(19,52,102,0.16)] border border-slate-200/85 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <div className="inline-flex items-center gap-2">
                <span className="h-[2px] w-4 rounded-full bg-[#0284c7]" />
                <p className="text-[10.5px] font-bold tracking-[0.18em] uppercase text-[#0369a1] m-0">
                  Securitate & preferințe
                </p>
              </div>
              <button
                type="button"
                onClick={() => goToTab("security")}
                className="text-[12px] font-bold text-[#0284c7] hover:text-[#0f2950] transition-colors cursor-pointer bg-transparent border-none p-0"
              >
                Gestionează →
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50/85 border border-slate-200/75">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-200/70 text-emerald-600">
                    <Shield size={15.5} />
                  </span>
                  <div>
                    <p className="text-[13px] font-bold text-[#0f2950] m-0">
                      Protecție cont
                    </p>
                    <p className="text-[11.5px] text-slate-500 m-0">
                      Parolă criptată securizat
                    </p>
                  </div>
                </div>
                <span className="text-[10.5px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full">
                  Activ
                </span>
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50/85 border border-slate-200/75">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 border border-sky-200/70 text-[#0284c7]">
                    <Lock size={15.5} />
                  </span>
                  <div>
                    <p className="text-[13px] font-bold text-[#0f2950] m-0">
                      Sesiuni conectate
                    </p>
                    <p className="text-[11.5px] text-slate-500 m-0">
                      Dispozitive autorizate
                    </p>
                  </div>
                </div>
                <span className="text-[10.5px] font-bold text-[#0369a1] bg-sky-50 border border-sky-200/80 px-2.5 py-0.5 rounded-full">
                  Activă
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-[#0f2950]">
              <Bell size={14} className="text-[#0284c7]" />
              <span>Notificări SMS / WhatsApp</span>
            </span>
            <button
              type="button"
              onClick={onToggleNotifications}
              aria-label="Comută notificări"
              className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer border-none ${
                notificationsEnabled
                  ? "bg-gradient-to-r from-[#133466] to-[#0284c7]"
                  : "bg-slate-300"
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
      <div className="rounded-[22px] bg-white px-6 py-4 shadow-[0_16px_40px_-24px_rgba(19,52,102,0.14)] border border-slate-200/85 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-[12.5px] text-slate-500 m-0">
          Datele contului tău sunt protejate conform normelor{" "}
          <strong className="text-[#0f2950]">GDPR</strong> și sincronizate
          automat.
        </p>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportGdpr}
            className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl border border-slate-200 bg-white hover:bg-sky-50 hover:border-sky-300 text-[12px] font-semibold text-[#0f2950] transition-colors cursor-pointer"
          >
            <Download size={13} className="text-[#0284c7]" />
            <span>Export GDPR</span>
          </button>
          <button
            type="button"
            onClick={() =>
              toast("Preferințele profilului au fost salvate!", "success")
            }
            className="px-4 h-9 rounded-xl bg-gradient-to-r from-[#0f2950] to-[#133466] hover:from-[#133466] hover:to-[#0284c7] text-white text-[12px] font-bold transition-all cursor-pointer border-none"
          >
            Salvează preferințe
          </button>
        </div>
      </div>
    </div>
  );
}
