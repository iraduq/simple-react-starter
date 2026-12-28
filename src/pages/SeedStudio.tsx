import { useCallback, useEffect, useState } from "react";
import {
  BedDouble,
  Bot,
  CalendarCheck,
  CheckCircle2,
  Database,
  Globe,
  Loader2,
  MapPin,
  Play,
  ShieldCheck,
  Sparkles,
  Tag,
  Umbrella,
  Users,
  Wrench,
} from "lucide-react";
import { apiFetch } from "../lib/api";
import { useToast } from "../components/Toast";
import WaveDivider from "../components/WaveDivider";

interface SeedStatus {
  tables: Record<string, number>;
  hygiene: {
    users_without_password_hash: number;
    invalid_chat_sessions: number;
    invalid_chat_messages: number;
    invalid_chat_events: number;
    loyalty_tx_missing_booking_id: number;
    maintenance_missing_unit: number;
    recovery_missing_booking: number;
    reviews_missing_user: number;
    joke_places_found?: number;
  };
}

interface SeedStepDef {
  id: string;
  index: string;
  title: string;
  description: string;
  tables: string[];
  icon: typeof Users;
}

const SEED_STEPS: SeedStepDef[] = [
  {
    id: "bootstrap",
    index: "01",
    title: "Bootstrap admin, RBAC și igienă DB",
    description:
      "Configurează rolurile și permisiunile, setează contul raduivan2003@yahoo.ro ca admin, elimină locațiile de test („la mișto”) și sesiunile chat non-UUID, și repară toate legăturile FK.",
    tables: ["roles", "permissions", "system_settings", "rate_plans", "loyalty_rewards"],
    icon: ShieldCheck,
  },
  {
    id: "users",
    index: "02",
    title: "Oaspeți reali, conturi VIP și securitate",
    description:
      "Creează oaspeți români realiști și personal hotelier cu parole bcrypt, conturi Privilège, abonați newsletter, IP-uri blocate și evenimente de securitate.",
    tables: ["users", "loyalty_accounts", "newsletter_subscribers", "blocked_ips", "security_events"],
    icon: Users,
  },
  {
    id: "rooms",
    index: "03",
    title: "Camere, facilități, unități și poze reale HD",
    description:
      "Populează facilitățile, camerele reale, unitățile fizice (101–306) și încarcă imagini reale HD de hotel/mare în room_images.",
    tables: ["facilities", "rooms", "room_units", "room_images"],
    icon: BedDouble,
  },
  {
    id: "pricing",
    index: "04",
    title: "Tarife dinamice, cupoane și propuneri AI",
    description:
      "Generează calendarul de tarife pe 14 zile, reguli weekend, cupoane promoționale (VARA2026), propuneri AI de preț, snapshot-uri ocupare și curba pace_history.",
    tables: ["rate_calendar", "room_pricing_calendar", "price_proposals", "promo_coupons", "occupancy_snapshot", "pace_history"],
    icon: Tag,
  },
  {
    id: "places_menu",
    index: "05",
    title: "Locații reale cu poze HD, meniu și Room Service",
    description:
      "Populează locațiile Hotelului Radu și împrejurimile cu poze reale HD, categorii și preparate în meniul restaurantului plus comenzi Room Service.",
    tables: ["places", "place_images", "menu_categories", "menu_items", "room_service_orders"],
    icon: MapPin,
  },
  {
    id: "bookings",
    index: "06",
    title: "Rezervări reale, check-in azi și mic dejun",
    description:
      "Generează rezervări reale pe conturile oaspeților (inclusiv check-in azi cu PIN Smart Lock), suplimente folio, taskuri mic dejun, upsell și puncte VIP cu booking_id.",
    tables: ["bookings", "booking_addons", "daily_breakfast_tasks", "loyalty_transactions", "upsell_events"],
    icon: CalendarCheck,
  },
  {
    id: "beach",
    index: "07",
    title: "Plajă privată: șezlonguri și rezervări",
    description:
      "Configurează harta plajei (rândurile 1–3, șezlonguri și baldachine VIP) și populează rezervări reale legate la oaspeți.",
    tables: ["beach_spots", "beach_reservations"],
    icon: Umbrella,
  },
  {
    id: "reviews_ops",
    index: "08",
    title: "Recenzii, mentenanță, recovery și Lost & Found",
    description:
      "Populează recenzii verificate cu sentiment AI, feedback de sejur, tehnicieni mentenanță, tichete SLA, cazuri recovery și obiecte pierdute.",
    tables: ["room_reviews", "stay_feedback", "maintenance_technicians", "maintenance_tickets", "recovery_cases", "lost_found_items"],
    icon: Wrench,
  },
  {
    id: "channels_comms",
    index: "09",
    title: "Channel Manager, broadcast și mesaje proactive",
    description:
      "Conectează canalele OTA (Booking.com, Airbnb, Expedia) cu loguri de sincronizare, anunțuri broadcast active și mesaje proactive pre-sosire.",
    tables: ["channel_connections", "channel_sync_logs", "broadcast_notifications", "proactive_messages"],
    icon: Globe,
  },
  {
    id: "ai_chat",
    index: "10",
    title: "Chat AI strict UUID, funnel și învățare AI",
    description:
      "Generează conversații AI cu UUID v4 strict, feedback chat, funnel complet, acțiuni copilot și date de învățare AI (insight_feedback și insight_state).",
    tables: ["chat_sessions", "chat_messages", "chat_events", "chat_feedback", "chat_funnel_events", "copilot_actions", "insight_feedback", "insight_state"],
    icon: Bot,
  },
];

export default function SeedStudio() {
  const { toast } = useToast();
  const [status, setStatus] = useState<SeedStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [runningStep, setRunningStep] = useState<string | null>(null);
  const [runningAll, setRunningAll] = useState(false);
  const [lastLog, setLastLog] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadStatus = useCallback(async () => {
    try {
      const data = await apiFetch<SeedStatus>("/api/seed/status");
      setStatus(data);
      setError(null);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Autentifică-te cu un cont de administrator pentru a accesa Seed Studio.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  const runStep = async (stepId: string, label: string) => {
    setRunningStep(stepId);
    try {
      const res = await apiFetch<{ status: SeedStatus }>(`/api/seed/run/${stepId}`, {
        method: "POST",
      });
      if (res.status) setStatus(res.status);
      setLastLog(`Executat cu succes: ${label}`);
      toast(`Pasul „${label}” a fost executat cu succes.`, "success");
    } catch (err: unknown) {
      toast(
        err instanceof Error ? err.message : "Eroare la rularea pasului de seed.",
        "error",
      );
    } finally {
      setRunningStep(null);
    }
  };

  const runAllSteps = async () => {
    setRunningAll(true);
    let currentStep: SeedStepDef | null = null;
    try {
      for (const step of SEED_STEPS) {
        currentStep = step;
        setRunningStep(step.id);
        setLastLog(`Se execută etapa ${step.index}/10: ${step.title}…`);
        const res = await apiFetch<{ status: SeedStatus }>(`/api/seed/run/${step.id}`, {
          method: "POST",
        });
        if (res.status) setStatus(res.status);
      }
      setLastLog("Scenariul complet (01 → 10) a fost executat cu succes.");
      toast("Scenariul complet (01 → 10) a fost executat cu succes.", "success");
    } catch (err: unknown) {
      const prefix = currentStep ? `Etapa ${currentStep.index} (${currentStep.title}): ` : "";
      const msg = err instanceof Error ? err.message : "Eroare la rularea scenariului de seed.";
      setLastLog(`${prefix}${msg}`);
      toast(`${prefix}${msg}`, "error");
    } finally {
      setRunningStep(null);
      setRunningAll(false);
    }
  };

  const hygieneIssues = status
    ? Object.values(status.hygiene).reduce((acc, v) => acc + (v || 0), 0)
    : 0;

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#f7faff] font-sans text-[#081c3b]">
      {/* Coastal Header */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#06152d] via-[#081c3b] to-[#0f2d5e] pt-32 pb-24 sm:pt-36 sm:pb-28 text-white">
        <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-sky-300/25 bg-white/[0.06] px-3 py-1 text-xs font-semibold text-sky-200">
                <Database className="h-3.5 w-3.5 text-sky-300" />
                Hotel Radu · Bootstrap complet și populare date reale
              </span>
              <h1 className="m-0 mt-3 text-[clamp(2rem,3.6vw,3rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white">
                Studio Seed și igienă bază de date
              </h1>
              <p className="m-0 mt-2.5 text-[15px] leading-relaxed text-sky-100/80">
                Configurează totul de la zero sau incremental: roluri RBAC, admin pe raduivan2003@yahoo.ro, camere cu poze reale HD, tarife dinamice, locații, plajă, rezervări, Channel Manager și date AI.
              </p>
            </div>

            <button
              type="button"
              disabled={runningStep !== null || runningAll || Boolean(error)}
              onClick={() => void runAllSteps()}
              className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border-none bg-[#0284c7] px-6 text-[13.5px] font-semibold text-white shadow-[0_14px_30px_-10px_rgba(2,132,199,0.65)] transition hover:bg-[#0ea5e9] disabled:opacity-50"
            >
              {runningAll ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              <span>
                {runningAll
                  ? "Se execută etapele (01 → 10)…"
                  : "Rulează scenariul complet (01 → 10)"}
              </span>
            </button>
          </div>
        </div>
        <WaveDivider to="white" variant="a" goldAccent={false} />
      </section>

      <section className="relative bg-white py-10 pb-28">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10 space-y-8">
          {loading ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 animate-pulse">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-44 rounded-2xl bg-slate-100" />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-800">
              <p className="m-0 text-base font-bold">Acces restricționat</p>
              <p className="m-0 mt-1 text-sm">{error}</p>
            </div>
          ) : (
            <>
              {/* Hygiene Status Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#cde0f3] bg-[#f4f9ff] p-5">
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                      hygieneIssues === 0
                        ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
                        : "bg-[#eef6ff] text-[#0284c7] border border-[#bfd7f0]"
                    }`}
                  >
                    <CheckCircle2 className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="m-0 text-[15px] font-bold text-[#081c3b]">
                      {hygieneIssues === 0
                        ? "Baza de date este curată — 0 anomalii detectate"
                        : `${hygieneIssues} câmpuri sau înregistrări necesită curățare / completare`}
                    </p>
                    <p className="m-0 text-xs text-slate-600">
                      {lastLog || "Apasă pe etapa 01 pentru bootstrap și igienă sau rulează scenariul complet (01 → 10)."}
                    </p>
                  </div>
                </div>
                {status && (
                  <div className="flex flex-wrap gap-2 text-xs font-semibold">
                    <span className="rounded-full border border-[#c7dcf2] bg-white px-3 py-1 text-[#081c3b] tabular-nums">
                      Fără password_hash: {status.hygiene.users_without_password_hash}
                    </span>
                    <span className="rounded-full border border-[#c7dcf2] bg-white px-3 py-1 text-[#081c3b] tabular-nums">
                      Chat non-UUID: {status.hygiene.invalid_chat_sessions + status.hygiene.invalid_chat_events}
                    </span>
                    <span className="rounded-full border border-[#c7dcf2] bg-white px-3 py-1 text-[#081c3b] tabular-nums">
                      Locații test: {status.hygiene.joke_places_found ?? 0}
                    </span>
                    <span className="rounded-full border border-[#c7dcf2] bg-white px-3 py-1 text-[#081c3b] tabular-nums">
                      FK-uri lipsă: {status.hygiene.loyalty_tx_missing_booking_id + status.hygiene.maintenance_missing_unit + status.hygiene.recovery_missing_booking + status.hygiene.reviews_missing_user}
                    </span>
                  </div>
                )}
              </div>

              {/* 10 Step Cards */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {SEED_STEPS.map((step) => {
                  const Icon = step.icon;
                  const busy = runningStep === step.id;
                  return (
                    <div
                      key={step.id}
                      className="flex flex-col justify-between rounded-[24px] border border-[#cde0f3] bg-white p-6 shadow-[0_18px_40px_-26px_rgba(8,28,59,0.16)]"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#c7dcf2] bg-[#eef6ff] text-[#0284c7]">
                              <Icon className="h-4.5 w-4.5" />
                            </span>
                            <span className="font-mono text-xs font-bold text-[#0284c7]">
                              ETAPA {step.index}
                            </span>
                          </div>
                        </div>

                        <h2 className="m-0 mt-3 text-[18px] font-bold text-[#081c3b]">
                          {step.title}
                        </h2>
                        <p className="m-0 mt-1.5 text-[13.5px] leading-relaxed text-slate-600">
                          {step.description}
                        </p>

                        {status && (
                          <div className="mt-4 flex flex-wrap gap-1.5">
                            {step.tables.map((tbl) => (
                              <span
                                key={tbl}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce8f5] bg-[#f6faff] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#081c3b]"
                              >
                                <span>{tbl}</span>
                                <strong className="text-[#0284c7] tabular-nums">
                                  {status.tables[tbl] ?? 0}
                                </strong>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="mt-5 flex justify-end border-t border-[#ebf2fa] pt-4">
                        <button
                          type="button"
                          disabled={runningStep !== null || runningAll}
                          onClick={() => void runStep(step.id, step.title)}
                          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border-none bg-[#081c3b] px-4 text-[13px] font-semibold text-white transition hover:bg-[#0284c7] disabled:opacity-50"
                        >
                          {busy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Play className="h-3.5 w-3.5 text-sky-300" />
                          )}
                          <span>{busy ? "Se execută…" : "Execută etapa"}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
