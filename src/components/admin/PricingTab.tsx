import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import {
  BedDouble,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Lock,
  Trash2,
  Sliders,
  Flame,
} from "lucide-react";
import {
  Card,
  SectionHeader,
  Button,
  EmptyState,
  Modal,
  Field,
  inputCls,
  Skeleton,
} from "./ui";
import {
  get,
  post,
  list,
  money,
  errMsg,
  type Room,
  del,
} from "../../lib/admin";
import { useToast } from "../Toast";
import { useAdminLiveSync } from "../../context/AdminLiveSyncContext";
import PricingDemandCalendar from "./PricingDemandCalendar";

type CalendarDay = {
  date: string;
  price?: number | null;
  price_override?: number | null;
  custom_price?: number | null;
  rate?: number | null;
  available?: boolean | null;
  is_available?: boolean | null;
  blocked?: boolean | null;
  is_blocked?: boolean | null;
  min_stay?: number | null;
  is_override?: boolean | null;
};

const ovKey = (roomId: string) => `casaesy_price_overrides_${roomId}`;

const readOverrides = (roomId: string): Set<string> => {
  if (!roomId) return new Set();
  try {
    const raw = localStorage.getItem(ovKey(roomId));
    const arr = raw ? (JSON.parse(raw) as string[]) : [];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
};

const writeOverrides = (roomId: string, set: Set<string>) => {
  try {
    localStorage.setItem(ovKey(roomId), JSON.stringify([...set]));
  } catch {
    /* storage indisponibil */
  }
};

const eachDate = (start: string, end: string) => {
  const out: string[] = [];
  const d = new Date(`${start}T00:00:00Z`);
  const last = new Date(`${end}T00:00:00Z`);
  while (d <= last) {
    out.push(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return out;
};

const roomLabel = (r: Room) =>
  r.name || r.title || `Cameră ${String(r.id).slice(0, 6)}`;

type RuleForm = {
  start_date: string;
  end_date: string;
  price_override: number | null;
  is_blocked: boolean;
  closed_to_arrival: boolean;
  closed_to_departure: boolean;
  min_stay: number | null;
};

export default function PricingTab() {
  const { toast } = useToast();
  useAdminLiveSync({
    topic: "pricing",
    onSync: () => {
      void loadCalendar(true);
    },
  });
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<string>("");
  const [calendar, setCalendar] = useState<CalendarDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [calLoading, setCalLoading] = useState(false);
  const [monthOffset, setMonthOffset] = useState(0);
  const [pricingView, setPricingView] = useState<"demand" | "rules">("demand");
  const [roomMenuOpen, setRoomMenuOpen] = useState(false);
  const roomMenuRef = useRef<HTMLDivElement>(null);
  const [ruleOpen, setRuleOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [selectedDay, setSelectedDay] = useState<CalendarDay | null>(null);
  const [actionModalOpen, setActionModalOpen] = useState(false);

  const [rule, setRule] = useState<RuleForm>({
    start_date: "",
    end_date: "",
    price_override: null,
    is_blocked: false,
    closed_to_arrival: false,
    closed_to_departure: false,
    min_stay: null,
  });
  const [ruleErr, setRuleErr] = useState<Record<string, string>>({});
  const [overrides, setOverrides] = useState<Set<string>>(new Set());

  useEffect(() => {
    setOverrides(readOverrides(selectedRoom));
  }, [selectedRoom]);

  useEffect(() => {
    if (!roomMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (roomMenuRef.current && !roomMenuRef.current.contains(e.target as Node)) {
        setRoomMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setRoomMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [roomMenuOpen]);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const data = await get<unknown>("/rooms");
        if (!active) return;
        const all = list<Room>(data);
        setRooms(all);
        if (all.length > 0) setSelectedRoom(String(all[0].id));
      } catch (e) {
        if (!active) return;
        toast(errMsg(e), "error");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [toast]);

  const monthDate = useMemo(() => {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() + monthOffset);
    return d;
  }, [monthOffset]);

  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();

  const loadCalendar = useCallback(async (silent = false) => {
    if (!selectedRoom) return;
    if (!silent) setCalLoading(true);
    try {
      const pad = (n: number) => String(n).padStart(2, "0");
      const firstDay = `${year}-${pad(month + 1)}-01`;
      const lastDay = `${year}-${pad(month + 1)}-${pad(new Date(year, month + 1, 0).getDate())}`;
      const data = await get<unknown>(
        `/rooms/${selectedRoom}/calendar?start_date=${firstDay}&end_date=${lastDay}`,
      );

      const raw =
        data &&
        typeof data === "object" &&
        Array.isArray((data as { entries?: unknown }).entries)
          ? (data as { entries: CalendarDay[] }).entries
          : list<CalendarDay>(data);

      setCalendar(
        raw.map((d) => {
          const resolvedPrice =
            d.price_override ?? d.custom_price ?? d.price ?? d.rate ?? null;
          return {
            ...d,
            date: String(d.date).slice(0, 10),
            price: resolvedPrice != null ? Number(resolvedPrice) : null,
            available: d.available ?? d.is_available,
            blocked: d.blocked ?? d.is_blocked,
            is_override: Boolean(d.is_override),
          };
        }),
      );
    } catch (e) {
      toast(errMsg(e), "error");
      setCalendar([]);
    } finally {
      setCalLoading(false);
    }
  }, [selectedRoom, year, month, toast]);

  useEffect(() => {
    if (selectedRoom) void loadCalendar();
  }, [selectedRoom, monthOffset, loadCalendar]);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;

  const roomBase = rooms.find((r) => String(r.id) === selectedRoom)?.base_price;

  const isOverrideDay = (dateStr: string, cal: CalendarDay | null) => {
    if (!cal) return overrides.has(dateStr);
    if (cal.is_override) return true;
    if (overrides.has(dateStr)) return true;
    if (cal.price_override != null || cal.custom_price != null) return true;
    if (cal.price != null && roomBase != null)
      return Number(cal.price) !== Number(roomBase);
    return false;
  };

  const getDay = (day: number): CalendarDay | null => {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return calendar.find((c) => c.date === dateStr) || null;
  };

  const handleDayClick = (dayNum: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
    const existing = getDay(dayNum);

    setSelectedDay({
      ...existing,
      date: dateStr,
      is_override: isOverrideDay(dateStr, existing),
    });

    if (isOverrideDay(dateStr, existing) || existing?.blocked) {
      setActionModalOpen(true);
    } else {
      openRule(dateStr);
    }
  };

  const openRule = (startDate?: string) => {
    setActionModalOpen(false);
    setRuleErr({});
    setRule({
      start_date: startDate || "",
      end_date: startDate || "",
      price_override: null,
      is_blocked: false,
      closed_to_arrival: false,
      closed_to_departure: false,
      min_stay: null,
    });
    setRuleOpen(true);
  };

  const removeOverrideForDate = async (dateStr: string) => {
    setSaving(true);
    try {
      await del(`/rooms/${selectedRoom}/pricing-rules?date=${dateStr}`);
      const next = new Set(overrides);
      next.delete(dateStr);
      setOverrides(next);
      writeOverrides(selectedRoom, next);
      toast("Regulă ștersă cu succes.", "success");
      setActionModalOpen(false);
      await loadCalendar();
    } catch (e) {
      toast(errMsg(e), "error");
    } finally {
      setSaving(false);
    }
  };

  const submitRule = async () => {
    const errs: Record<string, string> = {};
    if (!rule.start_date) errs.start_date = "Obligatoriu";
    if (!rule.end_date) errs.end_date = "Obligatoriu";
    if (rule.start_date && rule.end_date && rule.start_date > rule.end_date)
      errs.end_date = "Invalid";

    if (
      !rule.is_blocked &&
      !rule.closed_to_arrival &&
      !rule.closed_to_departure &&
      rule.min_stay === null &&
      (rule.price_override === null || rule.price_override < 0)
    ) {
      errs.general = "Introduceți o regulă validă.";
    }

    setRuleErr(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      await post(`/rooms/${selectedRoom}/pricing-rules`, {
        start_date: rule.start_date,
        end_date: rule.end_date,
        price_override: rule.is_blocked
          ? null
          : rule.price_override !== null
            ? Number(rule.price_override)
            : null,
        is_blocked: rule.is_blocked,
        closed_to_arrival: rule.closed_to_arrival,
        closed_to_departure: rule.closed_to_departure,
        min_stay: rule.min_stay !== null ? Number(rule.min_stay) : 1,
      });
      const next = new Set(overrides);
      for (const d of eachDate(rule.start_date, rule.end_date)) next.add(d);
      setOverrides(next);
      writeOverrides(selectedRoom, next);
      toast("Regulă salvată.", "success");
      setRuleOpen(false);
      await loadCalendar();
    } catch (e) {
      toast(errMsg(e), "error");
    } finally {
      setSaving(false);
    }
  };

  const monthName = monthDate.toLocaleDateString("ro-RO", {
    month: "long",
    year: "numeric",
  });
  const selectedRoomObj = rooms.find((r) => String(r.id) === selectedRoom);
  const basePrice = selectedRoomObj?.base_price;

  if (loading) {
    return (
      <div className="w-full space-y-4">
          <SectionHeader eyebrow="Tarife" title="Prețuri și calendar" />
          <Card className="p-5 bg-white border border-[#e1e8f0] rounded-2xl">
            <Skeleton className="h-10 w-48 bg-[#0d2c5c]/5" />
            <div className="mt-4 grid grid-cols-7 gap-2">
              {Array.from({ length: 35 }).map((_, i) => (
                <Skeleton key={i} className="h-16 bg-[#0d2c5c]/5" />
              ))}
            </div>
          </Card>
        </div>
    );
  }

  return (
    <div className="w-full space-y-6">
        <SectionHeader
          eyebrow="Tarife și revenue"
          title="Prețuri și calendar"
          description="Administrează tarifele dinamice în funcție de sezon, sărbători și grad de ocupare sau aplică blocări și prețuri manuale."
        />

        {rooms.length === 0 ? (
          <Card className="p-8">
            <EmptyState title="Nicio cameră" hint="Adaugă camere mai întâi." />
          </Card>
        ) : (
          <>
            <Card className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-100/90 p-1 border border-slate-200/70 w-fit">
                <button
                  type="button"
                  onClick={() => setPricingView("demand")}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-[12px] font-bold transition cursor-pointer ${
                    pricingView === "demand"
                      ? "bg-gradient-to-r from-[#0f2950] to-[#0284c7] text-white shadow-xs"
                      : "text-slate-600 hover:text-[#0f2950] hover:bg-white/80"
                  }`}
                >
                  <Flame size={14} className={pricingView === "demand" ? "text-sky-200" : "text-[#0284c7]"} />
                  Tarif dinamic și sărbători
                </button>
                <button
                  type="button"
                  onClick={() => setPricingView("rules")}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-[12px] font-bold transition cursor-pointer ${
                    pricingView === "rules"
                      ? "bg-gradient-to-r from-[#0f2950] to-[#0284c7] text-white shadow-xs"
                      : "text-slate-600 hover:text-[#0f2950] hover:bg-white/80"
                  }`}
                >
                  <Sliders size={14} className={pricingView === "rules" ? "text-sky-200" : "text-[#0284c7]"} />
                  Reguli și blocări manuale
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* Custom Coastal Room Dropdown */}
                <div ref={roomMenuRef} className="relative min-w-[245px]">
                  <button
                    type="button"
                    aria-haspopup="listbox"
                    aria-expanded={roomMenuOpen}
                    onClick={() => setRoomMenuOpen((open) => !open)}
                    className={`w-full flex items-center justify-between gap-3 rounded-2xl border bg-white px-3.5 py-2 text-left transition-all cursor-pointer ${
                      roomMenuOpen
                        ? "border-[#0284c7] ring-2 ring-[#0284c7]/15 shadow-sm"
                        : "border-slate-200/90 hover:border-sky-300 shadow-2xs"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-50 border border-sky-200/80 text-[#0284c7]">
                        <BedDouble size={15} />
                      </span>
                      <div className="min-w-0">
                        <span className="block text-[9.5px] font-bold uppercase tracking-[0.16em] text-slate-400 leading-none">
                          Cameră selectată
                        </span>
                        <span className="block mt-1 text-[13px] font-extrabold text-[#0f2950] truncate leading-tight">
                          {selectedRoomObj ? roomLabel(selectedRoomObj) : "Alege camera"}
                        </span>
                      </div>
                    </div>
                    <ChevronDown
                      size={16}
                      className={`shrink-0 text-slate-400 transition-transform duration-200 ${
                        roomMenuOpen ? "rotate-180 text-[#0284c7]" : ""
                      }`}
                    />
                  </button>

                  {roomMenuOpen && (
                    <div
                      role="listbox"
                      className="absolute right-0 left-0 sm:left-auto sm:w-[310px] z-40 mt-2 rounded-2xl border border-slate-200/90 bg-white p-2 shadow-[0_24px_56px_-16px_rgba(8,28,59,0.24)] animate-in fade-in zoom-in-95 duration-150"
                    >
                      <div className="px-2.5 py-1.5 flex items-center justify-between border-b border-slate-100 mb-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#0369a1]">
                          Categorii de camere
                        </span>
                        <span className="text-[10.5px] font-semibold text-slate-400">
                          {rooms.length} disponibile
                        </span>
                      </div>
                      <div className="max-h-72 overflow-y-auto space-y-1">
                        {rooms.map((r) => {
                          const isActive = String(r.id) === selectedRoom;
                          const cap =
                            (r as any).max_guests_adults != null
                              ? `${(r as any).max_guests_adults} adulți${
                                  (r as any).max_guests_children
                                    ? ` + ${(r as any).max_guests_children} copii`
                                    : ""
                                }`
                              : r.capacity
                              ? `max ${r.capacity} pers.`
                              : null;
                          return (
                            <button
                              key={r.id}
                              type="button"
                              role="option"
                              aria-selected={isActive}
                              onClick={() => {
                                setSelectedRoom(String(r.id));
                                setRoomMenuOpen(false);
                              }}
                              className={`w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-all cursor-pointer border ${
                                isActive
                                  ? "border-sky-200/90 bg-sky-50/85 shadow-2xs"
                                  : "border-transparent bg-white hover:bg-slate-50/90 hover:border-slate-200/70"
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span
                                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors ${
                                    isActive
                                      ? "bg-gradient-to-br from-[#0f2950] to-[#0284c7] text-white shadow-xs"
                                      : "bg-slate-100 text-slate-500"
                                  }`}
                                >
                                  <BedDouble size={14} />
                                </span>
                                <div className="min-w-0">
                                  <span
                                    className={`block text-[13px] font-bold truncate ${
                                      isActive ? "text-[#0f2950]" : "text-slate-800"
                                    }`}
                                  >
                                    {roomLabel(r)}
                                  </span>
                                  <span className="block text-[11px] font-medium text-slate-500 tabular-nums">
                                    {r.base_price != null ? `${money(Number(r.base_price))} / noapte` : "Tarif standard"}
                                    {cap ? ` · ${cap}` : ""}
                                  </span>
                                </div>
                              </div>
                              {isActive && (
                                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0284c7] text-white">
                                  <Check size={12} strokeWidth={3} />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {basePrice != null && (
                  <span className="inline-flex items-center gap-1.5 rounded-2xl border border-sky-200/80 bg-sky-50/80 px-3.5 py-2.5 text-[12px] font-extrabold text-[#0f2950] tabular-nums">
                    Bază: {money(Number(basePrice))}{" "}
                    <span className="font-semibold text-[#0369a1]">/ noapte</span>
                  </span>
                )}
              </div>
            </Card>

            {pricingView === "demand" ? (
              <PricingDemandCalendar roomId={selectedRoom} />
            ) : (
            <Card className="p-5 sm:p-6">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setMonthOffset((m) => m - 1)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[17px] font-extrabold capitalize text-slate-900">
                    {monthName}
                  </h3>
                  <button
                    onClick={() => setMonthOffset((m) => m + 1)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] font-semibold text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <span className="h-3 w-5 rounded-md bg-white border border-slate-200" /> Standard
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-3 w-5 rounded-md border border-indigo-300 bg-indigo-50" /> Modificat manual
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-3 w-5 rounded-md bg-rose-600" /> Blocat
                  </span>
                </div>
              </div>

              {calLoading ? (
                <div className="grid grid-cols-7 gap-2">
                  {Array.from({ length: 35 }).map((_, i) => (
                    <Skeleton key={i} className="h-16 bg-slate-100 rounded-xl" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-7 gap-2">
                  {["Lu", "Ma", "Mi", "Jo", "Vi", "Sâ", "Du"].map((d) => (
                    <div key={d} className="text-center text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400 py-2">
                      {d}
                    </div>
                  ))}
                  {Array.from({ length: firstWeekday }).map((_, i) => (
                    <div key={`empty-${i}`} />
                  ))}
                  {Array.from({ length: daysInMonth }).map((_, i) => {
                    const day = i + 1;
                    const cal = getDay(day);
                    const blocked = cal?.blocked || cal?.available === false;
                    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                    const isOverride = isOverrideDay(dateStr, cal);
                    const rawPrice = cal?.price ?? cal?.price_override ?? cal?.custom_price;
                    const dayPrice = rawPrice != null ? Number(rawPrice) : Number(basePrice || 0);

                    return (
                      <button
                        key={day}
                        onClick={() => handleDayClick(day)}
                        className={`relative flex h-[54px] flex-col items-center justify-center gap-0.5 rounded-xl border px-1 transition-all cursor-pointer sm:h-[68px] sm:gap-1 ${
                          blocked
                            ? "border-rose-600 bg-rose-600 text-white shadow-xs"
                            : isOverride
                              ? "border-indigo-300 bg-indigo-50/75 text-[#0d2c5c] font-bold"
                              : "border-slate-200/80 bg-white text-slate-800 hover:border-indigo-300 hover:bg-slate-50"
                        }`}
                      >
                        {isOverride && !blocked && (
                          <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-indigo-600" title="Modificat manual" />
                        )}
                        <span className="text-[12px] font-extrabold leading-none">{day}</span>
                        {blocked ? (
                          <Lock size={12} className="text-white/80 mt-0.5" />
                        ) : (
                          <span className={`w-full truncate text-center text-[10px] font-bold leading-none tabular-nums ${isOverride ? "text-indigo-700" : "text-slate-500"}`}>
                            {Math.round(dayPrice)} RON
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </Card>
            )}
          </>
        )}

                <Modal
          open={actionModalOpen}
          title={`Ziua: ${selectedDay?.date || ""}`}
          onClose={() => setActionModalOpen(false)}
          width="max-w-sm"
        >
          <div className="space-y-4">
            <p className="text-sm text-[#4f6280]">
              Această zi are o regulă sau un preț personalizat.
            </p>
            <div className="flex flex-col gap-2.5 pt-1">
              {selectedDay?.is_override && (
                <button
                  disabled={saving}
                  onClick={() => void removeOverrideForDate(selectedDay.date)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-[#8c2f39]/10 py-2.5 text-[11px] font-bold uppercase tracking-wider text-[#8c2f39] transition-all hover:bg-red-100 disabled:opacity-50 cursor-pointer"
                >
                  <Trash2 size={14} /> Resetează prețul
                </button>
              )}
              <button
                onClick={() => openRule(selectedDay?.date)}
                className="flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#0d2c5c] to-[#1a3a6e] py-2.5 text-[11px] font-bold uppercase tracking-wider text-white shadow-md transition-all hover:shadow-lg hover:from-[#07203f] hover:to-[#0d2c5c] cursor-pointer"
              >
                Editează regula
              </button>
            </div>
          </div>
        </Modal>

        <Modal
          open={ruleOpen}
          title="Setează prețul și restricțiile"
          onClose={() => setRuleOpen(false)}
          width="max-w-md"
        >
          <div className="space-y-4">
            {ruleErr.general && (
              <div className="rounded-xl bg-[#8c2f39]/10 p-3 text-xs font-medium text-[#8c2f39] border border-red-100">
                {ruleErr.general}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <Field label="Data start" error={ruleErr.start_date}>
                <input
                  type="date"
                  className={inputCls}
                  value={rule.start_date}
                  onChange={(e) =>
                    setRule({ ...rule, start_date: e.target.value })
                  }
                />
              </Field>
              <Field label="Data sfârșit" error={ruleErr.end_date}>
                <input
                  type="date"
                  className={inputCls}
                  value={rule.end_date}
                  onChange={(e) =>
                    setRule({ ...rule, end_date: e.target.value })
                  }
                />
              </Field>
            </div>

            <Field
              label="Preț nou (RON / noapte)"
              error={ruleErr.price_override}
            >
              <input
                type="number"
                min={0}
                className={inputCls}
                value={rule.price_override ?? ""}
                onChange={(e) =>
                  setRule({
                    ...rule,
                    price_override:
                      e.target.value === "" ? null : Number(e.target.value),
                  })
                }
                disabled={rule.is_blocked}
                placeholder={rule.is_blocked ? "Blocat" : "ex: 450"}
              />
            </Field>

            <Field label="Ședere minimă (nopți)" error={ruleErr.min_stay}>
              <input
                type="number"
                min={1}
                className={inputCls}
                value={rule.min_stay ?? ""}
                onChange={(e) =>
                  setRule({
                    ...rule,
                    min_stay:
                      e.target.value === "" ? null : Number(e.target.value),
                  })
                }
                placeholder="ex: 2"
              />
            </Field>

            <div className="space-y-2.5 pt-3 border-t border-slate-100">
              <label
                className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 cursor-pointer text-[13px] font-semibold transition-colors ${
                  rule.is_blocked
                    ? "border-rose-300 bg-rose-50/75 text-rose-800"
                    : "border-slate-200/90 bg-slate-50/60 text-[#0f2950] hover:border-sky-300"
                }`}
              >
                <input
                  type="checkbox"
                  checked={rule.is_blocked}
                  onChange={(e) =>
                    setRule({ ...rule, is_blocked: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-slate-300 accent-rose-600"
                />
                Blochează camera (Indisponibil)
              </label>

              <label
                className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 cursor-pointer text-[13px] font-semibold transition-colors ${
                  rule.closed_to_arrival
                    ? "border-sky-300 bg-sky-50/75 text-[#0f2950]"
                    : "border-slate-200/90 bg-slate-50/60 text-[#0f2950] hover:border-sky-300"
                }`}
              >
                <input
                  type="checkbox"
                  checked={rule.closed_to_arrival}
                  onChange={(e) =>
                    setRule({
                      ...rule,
                      closed_to_arrival: e.target.checked,
                    })
                  }
                  className="h-4 w-4 rounded border-slate-300 accent-[#0284c7]"
                />
                Fără Check-in în aceste zile (CTA)
              </label>

              <label
                className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 cursor-pointer text-[13px] font-semibold transition-colors ${
                  rule.closed_to_departure
                    ? "border-sky-300 bg-sky-50/75 text-[#0f2950]"
                    : "border-slate-200/90 bg-slate-50/60 text-[#0f2950] hover:border-sky-300"
                }`}
              >
                <input
                  type="checkbox"
                  checked={rule.closed_to_departure}
                  onChange={(e) =>
                    setRule({
                      ...rule,
                      closed_to_departure: e.target.checked,
                    })
                  }
                  className="h-4 w-4 rounded border-slate-300 accent-[#0284c7]"
                />
                Fără Check-out în aceste zile (CTD)
              </label>
            </div>

            <div className="mt-5 flex justify-end gap-2.5 border-t border-slate-100 pt-4">
              <Button variant="ghost" onClick={() => setRuleOpen(false)}>
                Anulează
              </Button>
              <Button disabled={saving} onClick={() => void submitRule()}>
                {saving ? "Se aplică…" : "Salvează regula"}
              </Button>
            </div>
          </div>
        </Modal>
      </div>
  );
}
