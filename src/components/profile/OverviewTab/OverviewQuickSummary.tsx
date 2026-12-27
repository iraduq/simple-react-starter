import {
  ArrowUpRight,
  BadgeCheck,
  Bell,
  Download,
  Lock,
  Mail,
  Phone,
  Shield,
  ShieldCheck,
  User,
} from "lucide-react";
import type { SessionUser } from "../../../lib/auth";
import { downloadSafeGdprJson } from "../../../lib/gdprExport";
import type { TabKey } from "../../../types/profile";
import { getSavedCookieConsent } from "../../CookieConsentBanner";
import { useToast } from "../../Toast";
import ProfileSpotlightCard from "../ProfileSpotlightCard";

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
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Date de contact */}
        <ProfileSpotlightCard className="h-full">
          <div className="flex h-full flex-col justify-between">
            <div>
              <div className="mb-4 flex items-center justify-between gap-2">
                <div>
                  <div className="inline-flex items-center gap-2">
                    <span className="font-mono text-[11px] font-bold text-[#0284c7]">
                      05 //
                    </span>
                    <span className="text-xs font-bold text-[#0369a1]">
                      Dosar de contact
                    </span>
                  </div>
                  <h3 className="m-0 mt-0.5 text-[18px] font-bold tracking-[-0.02em] text-[#081c3b]">
                    Informațiile contului
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => goToTab("personal")}
                  className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-xl border border-[#c7dcf2] bg-white px-3.5 text-[12.5px] font-semibold text-[#081c3b] transition hover:border-[#0284c7] hover:bg-[#f0f7ff]"
                >
                  <span>Editează</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#0284c7]" />
                </button>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center gap-3 rounded-2xl border border-[#dae7f6] bg-[#f6faff] p-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#d2e3f5] bg-white text-[#0284c7]">
                    <User className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="m-0 text-[11px] font-medium text-slate-400">
                      Nume complet
                    </p>
                    <p className="m-0 truncate text-[13.5px] font-bold text-[#081c3b]">
                      {fullName}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl border border-[#dae7f6] bg-[#f6faff] p-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#d2e3f5] bg-white text-[#0284c7]">
                    <Mail className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="m-0 text-[11px] font-medium text-slate-400">
                      Adresă de email
                    </p>
                    <p className="m-0 flex items-center gap-1.5 truncate text-[13.5px] font-bold text-[#081c3b]">
                      <span className="truncate">{user.email}</span>
                      <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#0284c7]" />
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl border border-[#dae7f6] bg-[#f6faff] p-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#d2e3f5] bg-white text-[#0284c7]">
                    <Phone className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="m-0 text-[11px] font-medium text-slate-400">
                      Telefon
                    </p>
                    <p className="m-0 text-[13.5px] font-bold text-[#081c3b]">
                      {user.phone || "Necompletat"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-[#e5eef8] pt-4 text-xs">
              <span className="text-slate-500">
                Limbă comunicare: <strong className="text-[#081c3b]">Română</strong>
              </span>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700">
                Identitate verificată
              </span>
            </div>
          </div>
        </ProfileSpotlightCard>

        {/* Securitate și preferințe */}
        <ProfileSpotlightCard className="h-full">
          <div className="flex h-full flex-col justify-between">
            <div>
              <div className="mb-4 flex items-center justify-between gap-2">
                <div>
                  <div className="inline-flex items-center gap-2">
                    <span className="font-mono text-[11px] font-bold text-[#0284c7]">
                      06 //
                    </span>
                    <span className="text-xs font-bold text-[#0369a1]">
                      Securitate și notificări
                    </span>
                  </div>
                  <h3 className="m-0 mt-0.5 text-[18px] font-bold tracking-[-0.02em] text-[#081c3b]">
                    Protecția contului
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => goToTab("security")}
                  className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-xl border border-[#c7dcf2] bg-white px-3.5 text-[12.5px] font-semibold text-[#081c3b] transition hover:border-[#0284c7] hover:bg-[#f0f7ff]"
                >
                  <span>Gestionează</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#0284c7]" />
                </button>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between rounded-2xl border border-[#dae7f6] bg-[#f6faff] p-3.5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-200/80 bg-emerald-50 text-emerald-600">
                      <Shield className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="m-0 text-[13.5px] font-bold text-[#081c3b]">
                        Criptare și acces
                      </p>
                      <p className="m-0 text-[11.5px] text-slate-500">
                        Parolă protejată criptografic
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                    Activ
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-[#dae7f6] bg-[#f6faff] p-3.5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#cce3f9] bg-[#eef6ff] text-[#0284c7]">
                      <Lock className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="m-0 text-[13.5px] font-bold text-[#081c3b]">
                        Control sesiuni active
                      </p>
                      <p className="m-0 text-[11.5px] text-slate-500">
                        Monitorizare dispozitive conectate
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-[#cce3f9] bg-[#eef6ff] px-2.5 py-0.5 text-[11px] font-semibold text-[#0f2950]">
                    Monitorizat
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#e5eef8] pt-4">
              <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#081c3b]">
                <Bell className="h-4 w-4 text-[#0284c7]" />
                <span>Notificări SMS și WhatsApp</span>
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
        </ProfileSpotlightCard>
      </div>

      {/* Architectural GDPR Data Vault Strip */}
      <ProfileSpotlightCard innerClassName="!py-4 !px-5 sm:!px-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#c7dcf2] bg-[#eef6ff] text-[#0284c7]">
              <ShieldCheck className="h-4.5 w-4.5" />
            </span>
            <p className="m-0 text-[13px] text-slate-600">
              Datele contului tău sunt protejate conform normelor{" "}
              <strong className="text-[#081c3b]">GDPR</strong> și sincronizate
              în timp real cu recepția Hotel Radu.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportGdpr}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#c7dcf2] bg-white px-4 text-[13px] font-semibold text-[#081c3b] transition hover:border-[#0284c7] hover:bg-[#f0f7ff]"
            >
              <Download className="h-4 w-4 text-[#0284c7]" />
              <span>Export GDPR</span>
            </button>
            <button
              type="button"
              onClick={() =>
                toast("Preferințele profilului au fost salvate!", "success")
              }
              className="inline-flex h-10 cursor-pointer items-center rounded-xl border-none bg-[#081c3b] px-4 text-[13px] font-semibold text-white shadow-[0_10px_20px_-10px_rgba(8,28,59,0.5)] transition hover:bg-[#0284c7]"
            >
              Salvează preferințe
            </button>
          </div>
        </div>
      </ProfileSpotlightCard>
    </div>
  );
}
