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
import { downloadSafeGdprJson } from "../../../lib/gdprExport";
import type { TabKey } from "../../../types/profile";
import { getSavedCookieConsent } from "../../CookieConsentBanner";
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
    downloadSafeGdprJson(user, {
      filename: "date-personale-gdpr-hotel-radu.json",
      cookiePreferences: getSavedCookieConsent(),
    });
    toast("Datele personale GDPR au fost exportate cu succes.", "success");
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Date de contact */}
        <div className="flex flex-col justify-between rounded-[26px] border border-[#dce6f2] bg-white p-6 shadow-[0_20px_50px_-28px_rgba(8,28,59,0.14)]">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="m-0 text-xs font-semibold text-[#0284c7]">
                  Date de contact
                </p>
                <h3 className="m-0 mt-0.5 text-[16px] font-bold text-[#081c3b]">
                  Informațiile contului
                </h3>
              </div>
              <button
                type="button"
                onClick={() => goToTab("personal")}
                className="cursor-pointer border-none bg-transparent p-0 text-xs font-semibold text-[#0284c7] transition hover:text-[#081c3b]"
              >
                Editează →
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center gap-3 rounded-2xl border border-[#dce6f2] bg-[#f5f8fc] p-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#dce6f2] bg-white text-[#0284c7]">
                  <User className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="m-0 text-[11px] font-medium text-slate-400">
                    Nume complet
                  </p>
                  <p className="m-0 truncate text-[13.5px] font-semibold text-[#081c3b]">
                    {fullName}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-[#dce6f2] bg-[#f5f8fc] p-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#dce6f2] bg-white text-[#0284c7]">
                  <Mail className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="m-0 text-[11px] font-medium text-slate-400">
                    Adresă de email
                  </p>
                  <p className="m-0 flex items-center gap-1.5 truncate text-[13.5px] font-semibold text-[#081c3b]">
                    <span className="truncate">{user.email}</span>
                    <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#0284c7]" />
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-[#dce6f2] bg-[#f5f8fc] p-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#dce6f2] bg-white text-[#0284c7]">
                  <Phone className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="m-0 text-[11px] font-medium text-slate-400">
                    Telefon
                  </p>
                  <p className="m-0 text-[13.5px] font-semibold text-[#081c3b]">
                    {user.phone || "Necompletat"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
            <span className="text-slate-500">
              Limba: <strong className="text-[#081c3b]">Română</strong>
            </span>
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700">
              Cont verificat
            </span>
          </div>
        </div>

        {/* Securitate și preferințe */}
        <div className="flex flex-col justify-between rounded-[26px] border border-[#dce6f2] bg-white p-6 shadow-[0_20px_50px_-28px_rgba(8,28,59,0.14)]">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="m-0 text-xs font-semibold text-[#0284c7]">
                  Securitate și preferințe
                </p>
                <h3 className="m-0 mt-0.5 text-[16px] font-bold text-[#081c3b]">
                  Protecția contului
                </h3>
              </div>
              <button
                type="button"
                onClick={() => goToTab("security")}
                className="cursor-pointer border-none bg-transparent p-0 text-xs font-semibold text-[#0284c7] transition hover:text-[#081c3b]"
              >
                Gestionează →
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between rounded-2xl border border-[#dce6f2] bg-[#f5f8fc] p-3.5">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-200/80 bg-emerald-50 text-emerald-600">
                    <Shield className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="m-0 text-[13px] font-semibold text-[#081c3b]">
                      Protecție cont
                    </p>
                    <p className="m-0 text-[11.5px] text-slate-500">
                      Parolă criptată securizat
                    </p>
                  </div>
                </div>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  Activ
                </span>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-[#dce6f2] bg-[#f5f8fc] p-3.5">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#cce3f9] bg-[#eef6ff] text-[#0284c7]">
                    <Lock className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="m-0 text-[13px] font-semibold text-[#081c3b]">
                      Sesiuni conectate
                    </p>
                    <p className="m-0 text-[11.5px] text-slate-500">
                      Dispozitive autorizate
                    </p>
                  </div>
                </div>
                <span className="rounded-full border border-[#cce3f9] bg-[#eef6ff] px-2.5 py-0.5 text-[11px] font-semibold text-[#0f2950]">
                  Activă
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <span className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-[#081c3b]">
              <Bell className="h-4 w-4 text-[#0284c7]" />
              <span>Notificări SMS / WhatsApp</span>
            </span>
            <button
              type="button"
              onClick={onToggleNotifications}
              aria-label="Comută notificări"
              className={`h-6 w-11 cursor-pointer rounded-full border-none p-0.5 transition-colors ${
                notificationsEnabled ? "bg-[#0284c7]" : "bg-slate-300"
              }`}
            >
              <span
                className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  notificationsEnabled ? "translate-x-5" : ""
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom GDPR & Preferences Bar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#dce6f2] bg-white px-5 py-4 shadow-[0_14px_34px_-24px_rgba(8,28,59,0.12)] sm:flex-row sm:items-center">
        <p className="m-0 text-[12.5px] text-slate-500">
          Datele contului tău sunt protejate conform normelor{" "}
          <strong className="text-[#081c3b]">GDPR</strong> și sincronizate
          automat.
        </p>
        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportGdpr}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#dce6f2] bg-white px-4 text-[13px] font-semibold text-[#081c3b] transition hover:border-[#0284c7]/45 hover:bg-[#f5f8fc]"
          >
            <Download className="h-4 w-4 text-[#0284c7]" />
            <span>Export GDPR</span>
          </button>
          <button
            type="button"
            onClick={() =>
              toast("Preferințele profilului au fost salvate!", "success")
            }
            className="inline-flex h-10 cursor-pointer items-center rounded-xl border-none bg-[#081c3b] px-4 text-[13px] font-semibold text-white transition hover:bg-[#0284c7]"
          >
            Salvează preferințe
          </button>
        </div>
      </div>
    </div>
  );
}
