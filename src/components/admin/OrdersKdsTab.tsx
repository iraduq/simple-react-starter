import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Banknote,
  BedDouble,
  Bike,
  CheckCircle2,
  ChefHat,
  Clock,
  CreditCard,
  Crown,
  History,
  Loader2,
  MessageSquareQuote,
  Plus,
  Receipt,
  RefreshCw,
  Sparkles,
  Trash2,
  User,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import { apiFetch } from "../../lib/api";
import { humanizeError } from "../../lib/errorMessages";
import { useToast } from "../Toast";
import { useAdminLiveSync } from "../../context/AdminLiveSyncContext";
import {
  Field,
  GhostButton,
  Modal,
  PrimaryButton,
  SearchInput,
  SectionHeader,
  Select,
  Textarea,
  TextInput,
} from "./ui";

export interface OrderItem {
  id: string;
  title: string;
  price: number;
  qty: number;
}

export interface RoomServiceOrderItem {
  id: string;
  order_code: string;
  location_type: "room" | string;
  location_label: string;
  booking_code?: string | null;
  guest_name: string;
  guest_phone?: string | null;
  items: OrderItem[];
  subtotal_amount?: number | null;
  discount_percent?: number;
  discount_amount?: number;
  vip_tier?: string | null;
  discount_reason?: string | null;
  total_amount: number;
  payment_method: "room_charge" | "card" | "cash" | string;
  notes?: string | null;
  status: "new" | "preparing" | "delivering" | "delivered" | "cancelled";
  created_at?: string | null;
  updated_at?: string | null;
}

type PaymentFilter = "all" | "room_charge" | "direct";
type ManualPayment = "room_charge" | "card" | "cash";

interface HotelUnitOption {
  unit_id: string;
  unit_number: string;
  room_title: string;
  location_label: string;
}

interface InHouseGuestOption {
  booking_id: string;
  booking_code: string;
  guest_name: string;
  guest_phone: string;
  channel: string;
  is_walk_in: boolean;
  room_title: string;
  unit_number?: string | null;
  location_label: string;
  total_balance_due: number;
}

const STATUS_META: Record<
  RoomServiceOrderItem["status"],
  { label: string; cls: string }
> = {
  new: {
    label: "Nouă",
    cls: "border-sky-200 bg-sky-50 text-[#0369a1]",
  },
  preparing: {
    label: "În preparare",
    cls: "border-amber-200 bg-amber-50 text-amber-800",
  },
  delivering: {
    label: "În livrare",
    cls: "border-indigo-200 bg-indigo-50 text-indigo-700",
  },
  delivered: {
    label: "Livrată",
    cls: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  cancelled: {
    label: "Anulată",
    cls: "border-slate-200 bg-slate-100 text-slate-600",
  },
};

const COLUMNS: {
  key: "new" | "preparing" | "delivering" | "delivered";
  title: string;
  subtitle: string;
  emptyTitle: string;
  emptyHint: string;
  dot: string;
  iconBg: string;
  countBadge: string;
  topLine: string;
  icon: typeof Clock;
}[] = [
  {
    key: "new",
    title: "Comenzi noi",
    subtitle: "Așteaptă preluarea",
    emptyTitle: "Nicio comandă nouă",
    emptyHint: "Comenzile noi ale oaspeților apar live aici.",
    dot: "bg-[#0284c7]",
    iconBg: "bg-sky-50 text-[#0284c7] border border-sky-200/75",
    countBadge: "bg-sky-50 text-[#0369a1] border border-sky-200/80",
    topLine: "from-[#0f2950] to-[#0284c7]",
    icon: Sparkles,
  },
  {
    key: "preparing",
    title: "În preparare",
    subtitle: "Bucătărie room service",
    emptyTitle: "Bucătăria este liberă",
    emptyHint: "Preia o comandă nouă pentru a începe prepararea.",
    dot: "bg-amber-500",
    iconBg: "bg-amber-50 text-amber-700 border border-amber-200/75",
    countBadge: "bg-amber-50 text-amber-800 border border-amber-200/80",
    topLine: "from-amber-400 to-orange-400",
    icon: ChefHat,
  },
  {
    key: "delivering",
    title: "În livrare",
    subtitle: "În drum spre cameră",
    emptyTitle: "Nicio livrare activă",
    emptyHint: "Comenzile pregătite vor apărea aici.",
    dot: "bg-indigo-500",
    iconBg: "bg-indigo-50 text-indigo-600 border border-indigo-200/75",
    countBadge: "bg-indigo-50 text-indigo-700 border border-indigo-200/80",
    topLine: "from-[#133466] to-indigo-500",
    icon: Bike,
  },
  {
    key: "delivered",
    title: "Livrate azi",
    subtitle: "Ultimele 24 de ore",
    emptyTitle: "Nicio livrare recentă",
    emptyHint: "Comenzile mai vechi de 24h trec în «Istoric comenzi».",
    dot: "bg-emerald-500",
    iconBg: "bg-emerald-50 text-emerald-700 border border-emerald-200/75",
    countBadge: "bg-emerald-50 text-emerald-700 border border-emerald-200/80",
    topLine: "from-emerald-500 to-teal-500",
    icon: CheckCircle2,
  },
];

function isWithinLast24h(iso?: string | null): boolean {
  if (!iso) return true;
  const ms = new Date(iso).getTime();
  if (Number.isNaN(ms)) return true;
  return Date.now() - ms <= 24 * 60 * 60 * 1000;
}

function minutesSince(iso?: string | null): number {
  if (!iso) return 0;
  const ms = new Date(iso).getTime();
  if (Number.isNaN(ms)) return 0;
  return Math.max(0, Math.floor((Date.now() - ms) / 60000));
}

function formatElapsed(iso?: string | null): string {
  if (!iso) return "Astăzi";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "Recent";
  const diffMin = Math.max(0, Math.floor((Date.now() - dt.getTime()) / 60000));
  if (diffMin < 1) return "Chiar acum";
  if (diffMin < 60) return `Acum ${diffMin} min`;
  const hrs = Math.floor(diffMin / 60);
  if (hrs < 24) return `Acum ${hrs}h`;
  return dt.toLocaleDateString("ro-RO", { day: "2-digit", month: "short" });
}

function splitLocation(label: string): { main: string; detail: string | null } {
  const dashSplit = label.split(/\s*[—–-]\s*/);
  if (dashSplit.length > 1) {
    return {
      main: dashSplit[0].trim(),
      detail: dashSplit.slice(1).join(" — ").trim(),
    };
  }
  const parenMatch = label.match(/^(.+?)\s*\((.+)\)$/);
  if (parenMatch) {
    return { main: parenMatch[1].trim(), detail: parenMatch[2].trim() };
  }
  return { main: label, detail: null };
}

export default function OrdersKdsTab() {
  const { toast: notify } = useToast();
  const [orders, setOrders] = useState<RoomServiceOrderItem[]>([]);
  const [hotelUnits, setHotelUnits] = useState<HotelUnitOption[]>([]);
  const [inHouseGuests, setInHouseGuests] = useState<InHouseGuestOption[]>([]);
  const [selectedInHouseId, setSelectedInHouseId] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>("all");
  const [viewMode, setViewMode] = useState<"kds" | "history">("kds");
  const [busyId, setBusyId] = useState<string | null>(null);

  const [showModal, setShowModal] = useState(false);
  const [newLocLabel, setNewLocLabel] = useState("");
  const [newBookingCode, setNewBookingCode] = useState("");
  const [newPayment, setNewPayment] = useState<ManualPayment>("room_charge");
  const [newNotes, setNewNotes] = useState("");
  const [newItemsText, setNewItemsText] = useState(
    "2x Mic dejun continental - 68\n1x Platou fructe de mare - 115",
  );

  const fetchOrdersData = useCallback(
    async (opts?: { silent?: boolean }) => {
      if (opts?.silent) setRefreshing(true);
      try {
        const [data, stayInfo, ihList] = await Promise.all([
          apiFetch<RoomServiceOrderItem[]>("/orders"),
          apiFetch<{ hotel_units: HotelUnitOption[] }>("/orders/active-stay-rooms").catch(
            () => ({ hotel_units: [] }),
          ),
          apiFetch<InHouseGuestOption[]>("/bookings/admin/in-house").catch(() => []),
        ]);
        setOrders(Array.isArray(data) ? data : []);
        const units = stayInfo?.hotel_units ?? [];
        setHotelUnits(units);
        setInHouseGuests(Array.isArray(ihList) ? ihList : []);
        if (units.length > 0) {
          setNewLocLabel((prev) => prev || units[0].location_label);
        }
      } catch (err: unknown) {
        if (!opts?.silent) {
          notify(humanizeError(err, "admin").message, "error");
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [notify],
  );

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch<RoomServiceOrderItem[]>("/orders"),
      apiFetch<{ hotel_units: HotelUnitOption[] }>("/orders/active-stay-rooms").catch(
        () => ({ hotel_units: [] }),
      ),
      apiFetch<InHouseGuestOption[]>("/bookings/admin/in-house").catch(() => []),
    ])
      .then(([data, stayInfo, ihList]) => {
        if (!active) return;
        setOrders(Array.isArray(data) ? data : []);
        const units = stayInfo?.hotel_units ?? [];
        setHotelUnits(units);
        setInHouseGuests(Array.isArray(ihList) ? ihList : []);
        if (units.length > 0) {
          setNewLocLabel((prev) => prev || units[0].location_label);
        }
      })
      .catch((err: unknown) => {
        if (active) notify(humanizeError(err, "admin").message, "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [notify]);

  useAdminLiveSync({
    topic: "all",
    onSync: () => void fetchOrdersData({ silent: true }),
  });

  const handleStatusChange = async (orderId: string, nextStatus: string) => {
    setBusyId(orderId);
    try {
      const updated = await apiFetch<RoomServiceOrderItem>(
        `/orders/${orderId}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: nextStatus }),
        },
      );
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      notify(`Status actualizat pentru comanda ${updated.order_code}.`, "success");
    } catch (err: unknown) {
      notify(humanizeError(err, "admin").message, "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteOrder = async (orderId: string, code: string) => {
    try {
      await apiFetch(`/orders/${orderId}`, { method: "DELETE" });
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      notify(`Comanda ${code} a fost ștearsă.`, "success");
    } catch (err: unknown) {
      notify(humanizeError(err, "admin").message, "error");
    }
  };

  const handleCreateManualOrder = async () => {
    const parsedItems: OrderItem[] = newItemsText
      .split("\n")
      .map((line, idx) => {
        const clean = line.trim();
        if (!clean) return null;
        const qtyMatch = clean.match(/^(\d+)\s*[xX*]\s*(.+)$/);
        const qty = qtyMatch ? parseInt(qtyMatch[1], 10) : 1;
        const rest = qtyMatch ? qtyMatch[2] : clean;
        const parts = rest.split("-");
        const pricePart =
          parts.length > 1
            ? parseFloat(parts[parts.length - 1].replace(/[^\d.]/g, ""))
            : 35;
        const titlePart =
          parts.length > 1 ? parts.slice(0, -1).join("-").trim() : rest.trim();
        return {
          id: `manual-${idx}`,
          title: titlePart || "Produs Meniu",
          price: Number.isNaN(pricePart) ? 35 : pricePart,
          qty: Number.isNaN(qty) || qty < 1 ? 1 : qty,
        };
      })
      .filter((x): x is OrderItem => x !== null);

    if (!parsedItems.length) {
      notify("Adaugă cel puțin un produs în comandă.", "error");
      return;
    }

    try {
      const created = await apiFetch<RoomServiceOrderItem>("/orders", {
        method: "POST",
        body: JSON.stringify({
          is_admin_manual: true,
          location_label: newLocLabel || "Camera 101",
          booking_code: newBookingCode || undefined,
          payment_method: newPayment,
          notes: newNotes || undefined,
          items: parsedItems,
        }),
      });
      setOrders((prev) => [created, ...prev]);
      setShowModal(false);
      setNewBookingCode("");
      setNewNotes("");
      notify(`Comanda ${created.order_code} a fost trimisă în bucătărie.`, "success");
    } catch (err: unknown) {
      notify(humanizeError(err, "admin").message, "error");
    }
  };

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (paymentFilter === "room_charge" && o.payment_method !== "room_charge") {
        return false;
      }
      if (paymentFilter === "direct" && o.payment_method === "room_charge") {
        return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchCode = o.order_code.toLowerCase().includes(q);
        const matchLoc = o.location_label.toLowerCase().includes(q);
        const matchGuest = (o.guest_name || "").toLowerCase().includes(q);
        const matchBk = (o.booking_code || "").toLowerCase().includes(q);
        const matchItem = o.items.some((i) => i.title.toLowerCase().includes(q));
        if (!matchCode && !matchLoc && !matchGuest && !matchBk && !matchItem) {
          return false;
        }
      }
      return true;
    });
  }, [orders, search, paymentFilter]);

  const kpi = useMemo(() => {
    const activeOrders = orders.filter((o) =>
      ["new", "preparing", "delivering"].includes(o.status),
    );
    const kitchenCount = orders.filter((o) => o.status === "preparing").length;
    const deliveredCount = orders.filter((o) => o.status === "delivered").length;
    const totalRevenue = orders
      .filter((o) => o.status !== "cancelled")
      .reduce((acc, o) => acc + Number(o.total_amount || 0), 0);
    return {
      active: activeOrders.length,
      kitchen: kitchenCount,
      delivered: deliveredCount,
      revenue: totalRevenue,
    };
  }, [orders]);

  const renderPaymentBadge = (method: string) => {
    if (method === "card") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/80 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
          <CreditCard size={11} />
          POS cameră
        </span>
      );
    }
    if (method === "cash") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
          <Banknote size={11} />
          Numerar
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200/80 bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#0369a1]">
        <Receipt size={11} />
        Pe cont cameră
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Bucătărie (KDS) · Room Service Live"
        title="Comenzi room service"
        description="Panou sincronizat în timp real cu comenzile din camere. Fiecare schimbare de etapă actualizează instant statusul afișat oaspetelui."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={refreshing}
              onClick={() => void fetchOrdersData({ silent: true })}
              aria-label="Actualizează comenzile"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#dce6f2] bg-white px-3.5 py-2.5 text-[12.5px] font-bold text-[#133466] hover:border-[#0284c7] hover:bg-sky-50/60 transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
              <span className="hidden sm:inline">Actualizează</span>
            </button>
            <button
              type="button"
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2 rounded-xl border-none bg-gradient-to-r from-[#0f2950] via-[#13386e] to-[#0284c7] px-4 py-2.5 text-[12.5px] font-bold text-white shadow-[0_12px_24px_-12px_rgba(2,132,199,0.7)] hover:brightness-110 transition cursor-pointer"
            >
              <Plus size={15} className="text-sky-200" />
              <span>Comandă telefonică</span>
            </button>
          </div>
        }
      />

      {/* ── EXECUTIVE COASTAL KPI STRIP ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl border border-[#dce6f2] bg-white p-4 sm:p-5 shadow-[0_10px_24px_-20px_rgba(15,41,80,0.22)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
              Comenzi active
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-[#0284c7]">
              <Clock size={16} />
            </span>
          </div>
          <p className="mt-2 mb-0 text-[28px] font-extrabold text-[#133466] leading-none tabular-nums">
            {kpi.active}
          </p>
          <p className="mt-1.5 mb-0 text-[12px] text-slate-500">
            Noi, în bucătărie sau pe drum
          </p>
        </div>

        <div className="rounded-2xl border border-[#dce6f2] bg-white p-4 sm:p-5 shadow-[0_10px_24px_-20px_rgba(15,41,80,0.22)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
              În bucătărie
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <UtensilsCrossed size={16} />
            </span>
          </div>
          <p className="mt-2 mb-0 text-[28px] font-extrabold text-amber-700 leading-none tabular-nums">
            {kpi.kitchen}
          </p>
          <p className="mt-1.5 mb-0 text-[12px] text-slate-500">
            În curs de preparare acum
          </p>
        </div>

        <div className="rounded-2xl border border-[#dce6f2] bg-white p-4 sm:p-5 shadow-[0_10px_24px_-20px_rgba(15,41,80,0.22)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
              Livrate
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={16} />
            </span>
          </div>
          <p className="mt-2 mb-0 text-[28px] font-extrabold text-emerald-700 leading-none tabular-nums">
            {kpi.delivered}
          </p>
          <p className="mt-1.5 mb-0 text-[12px] text-slate-500">
            Predate în cameră oaspeților
          </p>
        </div>

        <div className="rounded-2xl border border-[#dce6f2] bg-white p-4 sm:p-5 shadow-[0_10px_24px_-20px_rgba(15,41,80,0.22)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
              Volum total
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#f0f7ff] text-[#0f2950]">
              <Wallet size={16} />
            </span>
          </div>
          <p className="mt-2 mb-0 text-[25px] font-extrabold text-[#133466] leading-none tabular-nums">
            {kpi.revenue.toLocaleString("ro-RO")}{" "}
            <span className="text-[13px] font-semibold text-slate-400">RON</span>
          </p>
          <p className="mt-1.5 mb-0 text-[12px] text-slate-500">
            Comenzi confirmate și livrate
          </p>
        </div>
      </div>

      {/* ── UNIFIED VIEW & FILTER BAR ── */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 rounded-2xl border border-[#dce6f2] bg-white p-3 shadow-[0_8px_22px_-18px_rgba(15,41,80,0.18)]">
        <div className="inline-flex rounded-xl border border-[#dce6f2] bg-[#f4f8fd] p-1 gap-1 self-start">
          <button
            type="button"
            onClick={() => setViewMode("kds")}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-[12.5px] font-bold border-none transition cursor-pointer ${
              viewMode === "kds"
                ? "bg-[#0f2950] text-white shadow-xs"
                : "bg-transparent text-slate-600 hover:bg-white/80 hover:text-[#0f2950]"
            }`}
          >
            <ChefHat
              size={14}
              className={viewMode === "kds" ? "text-sky-300" : "text-slate-400"}
            />
            <span>Panou Live (KDS)</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("history")}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-[12.5px] font-bold border-none transition cursor-pointer ${
              viewMode === "history"
                ? "bg-[#0f2950] text-white shadow-xs"
                : "bg-transparent text-slate-600 hover:bg-white/80 hover:text-[#0f2950]"
            }`}
          >
            <History
              size={14}
              className={viewMode === "history" ? "text-sky-300" : "text-slate-400"}
            />
            <span>Istoric ({orders.length})</span>
          </button>
        </div>

        <div className="w-full xl:max-w-sm">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Caută după #ORD, #BK, oaspete, cameră…"
          />
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#dce6f2] bg-[#f4f8fd] p-1 self-start xl:self-auto">
          {(
            [
              { key: "all", label: "Toate plățile" },
              { key: "room_charge", label: "Pe cont cameră" },
              { key: "direct", label: "Card / Numerar" },
            ] as const
          ).map((f) => {
            const active = paymentFilter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setPaymentFilter(f.key)}
                className={`rounded-lg px-3 py-1.5 text-[12px] font-bold border-none transition cursor-pointer ${
                  active
                    ? "bg-white text-[#133466] shadow-2xs"
                    : "bg-transparent text-slate-500 hover:text-[#0f2950]"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── KANBAN BOARD OR HISTORY TABLE ── */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-[420px] rounded-[22px] bg-white border border-[#dce6f2] animate-pulse p-4"
            />
          ))}
        </div>
      ) : viewMode === "history" ? (
        <div className="overflow-hidden rounded-[22px] bg-white border border-[#dce6f2] shadow-[0_12px_30px_-24px_rgba(15,41,80,0.2)]">
          <div className="px-6 py-4 border-b border-[#edf3fa] bg-[#f7fbff] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="m-0 text-[15.5px] font-bold text-[#133466]">
                Istoric complet Room Service ({filtered.length})
              </h3>
              <p className="m-0 mt-0.5 text-[12px] text-slate-500">
                Toate comenzile înregistrate, păstrate pentru evidență și audit.
              </p>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="p-10 text-center text-[13.5px] text-slate-500">
              Nicio comandă nu corespunde filtrelor selectate.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#edf3fa] bg-[#f8fbff] text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    <th className="py-3 px-4">Comandă</th>
                    <th className="py-3 px-4">Cameră / Oaspete</th>
                    <th className="py-3 px-4">Produse</th>
                    <th className="py-3 px-4">Plată</th>
                    <th className="py-3 px-4">Total</th>
                    <th className="py-3 px-4">Stare</th>
                    <th className="py-3 px-4 text-right">Acțiuni</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((order) => {
                    const loc = splitLocation(order.location_label);
                    const st = STATUS_META[order.status] ?? STATUS_META.new;
                    return (
                      <tr
                        key={order.id}
                        className="hover:bg-[#f7fbff] transition-colors"
                      >
                        <td className="py-3.5 px-4 align-top">
                          <span className="font-mono text-[11.5px] font-bold text-[#133466] bg-[#f0f6fd] border border-[#dce6f2] px-2 py-0.5 rounded-md">
                            #{order.order_code}
                          </span>
                          <div className="text-[11px] text-slate-400 mt-1">
                            {formatElapsed(order.created_at)}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 align-top">
                          <div className="font-bold text-[#133466] text-[13px]">
                            {loc.main}
                          </div>
                          {loc.detail && (
                            <div className="text-[11.5px] text-slate-500">
                              {loc.detail}
                            </div>
                          )}
                          <div className="text-[12px] text-slate-500 mt-0.5">
                            {order.guest_name || "Oaspete"}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 align-top max-w-xs">
                          <div className="space-y-1">
                            {order.items.map((it, idx) => (
                              <div key={idx} className="text-[12.5px] text-slate-700">
                                <span className="font-bold text-[#133466]">
                                  {it.qty}×
                                </span>{" "}
                                {it.title}
                              </div>
                            ))}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 align-top">
                          {renderPaymentBadge(order.payment_method)}
                        </td>
                        <td className="py-3.5 px-4 align-top font-bold text-[14px] text-[#133466] tabular-nums">
                          {Number(order.total_amount || 0).toFixed(2)} RON
                        </td>
                        <td className="py-3.5 px-4 align-top">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${st.cls}`}
                          >
                            {st.label}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right align-top">
                          <button
                            type="button"
                            onClick={() =>
                              void handleDeleteOrder(order.id, order.order_code)
                            }
                            title="Șterge comanda"
                            aria-label={`Șterge comanda ${order.order_code}`}
                            className="w-8 h-8 rounded-xl border border-transparent bg-transparent text-slate-400 hover:border-rose-200 hover:text-rose-600 hover:bg-rose-50 inline-flex items-center justify-center transition cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
          {COLUMNS.map((col) => {
            const ColIcon = col.icon;
            const colOrders = filtered.filter((o) => {
              if (o.status !== col.key) return false;
              if (col.key === "delivered") {
                return isWithinLast24h(o.updated_at || o.created_at);
              }
              return true;
            });
            const colTotal = colOrders.reduce(
              (sum, o) => sum + Number(o.total_amount || 0),
              0,
            );

            return (
              <div
                key={col.key}
                className="overflow-hidden rounded-[22px] border border-[#dce6f2] bg-[#f7fafd] flex flex-col min-h-[420px] shadow-[0_10px_26px_-22px_rgba(15,41,80,0.22)]"
              >
                <div className={`h-1 w-full bg-gradient-to-r ${col.topLine}`} />

                {/* Column Header */}
                <div className="bg-white px-4 py-3.5 border-b border-[#e6eff8] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${col.iconBg}`}
                    >
                      <ColIcon size={15} />
                    </span>
                    <div className="min-w-0">
                      <h3 className="m-0 font-bold text-[14.5px] text-[#133466] leading-tight truncate">
                        {col.title}
                      </h3>
                      <p className="m-0 text-[11px] text-slate-400 truncate">
                        {col.subtitle}
                        {colOrders.length > 0 ? ` · ${colTotal.toFixed(0)} RON` : ""}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold tabular-nums shrink-0 ${col.countBadge}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${col.dot}`} />
                    {colOrders.length}
                  </span>
                </div>

                {/* Column Body */}
                <div className="p-3 flex-1 flex flex-col gap-3">
                  {colOrders.length === 0 ? (
                    <div className="flex-1 rounded-2xl border border-dashed border-[#d8e4f2] bg-white/75 flex flex-col items-center justify-center text-center p-6">
                      <span
                        className={`w-10 h-10 rounded-xl ${col.iconBg} flex items-center justify-center mb-2.5`}
                      >
                        <ColIcon size={18} />
                      </span>
                      <p className="m-0 text-[13.5px] font-bold text-[#133466]">
                        {col.emptyTitle}
                      </p>
                      <p className="m-0 text-[12px] text-slate-400 mt-1 max-w-[200px] leading-relaxed">
                        {col.emptyHint}
                      </p>
                    </div>
                  ) : (
                    colOrders.map((order) => {
                      const loc = splitLocation(order.location_label);
                      const waitMins = minutesSince(order.created_at);
                      const isDelayed =
                        order.status !== "delivered" && waitMins >= 20;
                      const isBusy = busyId === order.id;

                      return (
                        <div
                          key={order.id}
                          className={`rounded-2xl bg-white border p-4 shadow-[0_8px_22px_-18px_rgba(15,41,80,0.25)] hover:border-sky-300 transition-all flex flex-col gap-3 ${
                            isDelayed ? "border-amber-300" : "border-[#dce6f2]"
                          }`}
                        >
                          {/* Top Meta Row */}
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-mono text-[11px] font-bold text-[#133466] bg-[#f0f6fd] border border-[#dce6f2] px-2 py-0.5 rounded-md">
                                #{order.order_code}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                  isDelayed
                                    ? "bg-amber-50 text-amber-800 border border-amber-200"
                                    : "text-slate-400"
                                }`}
                              >
                                <Clock size={11} />
                                {formatElapsed(order.created_at)}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                void handleDeleteOrder(order.id, order.order_code)
                              }
                              title="Șterge comanda"
                              aria-label={`Șterge comanda ${order.order_code}`}
                              className="w-7 h-7 rounded-lg border-none bg-transparent text-slate-400 hover:text-rose-600 hover:bg-rose-50 inline-flex items-center justify-center transition cursor-pointer shrink-0"
                            >
                              <Trash2 size={13.5} />
                            </button>
                          </div>

                          {/* Location + Guest */}
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <BedDouble
                                    size={15}
                                    className="text-[#0284c7] shrink-0"
                                  />
                                  <h4 className="m-0 font-bold text-[15.5px] text-[#133466] leading-tight truncate">
                                    {loc.main}
                                  </h4>
                                </div>
                                {loc.detail && (
                                  <p className="m-0 text-[11.5px] text-slate-500 font-medium mt-0.5 pl-5 truncate">
                                    {loc.detail}
                                  </p>
                                )}
                              </div>

                              {order.booking_code && (
                                <span className="shrink-0 px-2 py-0.5 rounded-full bg-[#f4f8fd] text-[#133466] border border-[#dce6f2] text-[10px] font-mono font-bold">
                                  #{order.booking_code.replace(/^#/, "")}
                                </span>
                              )}
                            </div>

                            {order.guest_name && (
                              <div className="mt-1.5 inline-flex items-center gap-1.5 text-[12px] font-medium text-slate-600">
                                <User size={13} className="text-slate-400" />
                                <span>{order.guest_name}</span>
                              </div>
                            )}
                          </div>

                          {/* Ordered Items Receipt */}
                          <div className="rounded-xl bg-[#f8fbff] border border-[#e6eff8] px-3 py-2.5 space-y-1.5">
                            {order.items.map((item, idx) => (
                              <div
                                key={idx}
                                className="flex items-baseline justify-between gap-2 text-[12.5px]"
                              >
                                <div className="flex items-baseline gap-1.5 min-w-0">
                                  <span className="inline-flex items-center justify-center min-w-[22px] px-1 py-0.5 rounded-md bg-white border border-[#dce6f2] font-mono text-[10.5px] font-bold text-[#133466] shrink-0">
                                    {item.qty}×
                                  </span>
                                  <span className="font-medium text-[#133466] leading-snug">
                                    {item.title}
                                  </span>
                                </div>
                                <span className="font-bold text-slate-500 tabular-nums shrink-0">
                                  {(item.price * item.qty).toFixed(0)} lei
                                </span>
                              </div>
                            ))}
                            {order.discount_amount && order.discount_amount > 0 ? (
                              <div
                                title={order.discount_reason || undefined}
                                className="pt-1.5 mt-1 border-t border-[#e6eff8] flex items-center justify-between gap-2 text-[11px]"
                              >
                                <span className="inline-flex items-center gap-1 font-semibold text-[#133466]">
                                  <Crown size={11} className="text-amber-500" />
                                  VIP {order.vip_tier || ""} (-
                                  {order.discount_percent || 0}%)
                                </span>
                                <span className="font-bold text-emerald-700 tabular-nums">
                                  -{Number(order.discount_amount).toFixed(2)} lei
                                </span>
                              </div>
                            ) : null}
                          </div>

                          {/* Guest Notes */}
                          {order.notes && (
                            <div className="flex items-start gap-2 text-[12px] bg-[#f4f8fd] border border-[#dce6f2] text-slate-700 rounded-xl px-3 py-2 font-medium leading-snug">
                              <MessageSquareQuote
                                size={13}
                                className="text-[#0284c7] shrink-0 mt-0.5"
                              />
                              <span>„{order.notes}”</span>
                            </div>
                          )}

                          {/* Payment & Total */}
                          <div className="flex items-center justify-between pt-2.5 border-t border-slate-100">
                            {renderPaymentBadge(order.payment_method)}
                            <div className="text-right tabular-nums">
                              {order.discount_amount &&
                              order.discount_amount > 0 &&
                              order.subtotal_amount ? (
                                <span className="text-[11px] text-slate-400 line-through mr-1.5">
                                  {Number(order.subtotal_amount).toFixed(0)}
                                </span>
                              ) : null}
                              <span className="font-extrabold text-[17px] text-[#133466]">
                                {order.total_amount.toFixed(0)}
                              </span>
                              <span className="text-[11px] font-bold text-slate-500 ml-1">
                                RON
                              </span>
                            </div>
                          </div>

                          {/* Action Button */}
                          <div>
                            {order.status === "new" && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  void handleStatusChange(order.id, "preparing")
                                }
                                className="w-full py-2.5 px-4 rounded-xl border-none bg-gradient-to-r from-[#0f2950] via-[#13386e] to-[#0284c7] hover:brightness-110 text-white text-[12.5px] font-bold shadow-[0_10px_20px_-12px_rgba(2,132,199,0.75)] flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
                              >
                                {isBusy ? (
                                  <Loader2 size={14} className="animate-spin" />
                                ) : (
                                  <ChefHat size={14} className="text-sky-200" />
                                )}
                                <span>Preia în bucătărie</span>
                                <ArrowRight size={14} className="text-sky-200" />
                              </button>
                            )}
                            {order.status === "preparing" && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  void handleStatusChange(order.id, "delivering")
                                }
                                className="w-full py-2.5 px-4 rounded-xl border-none bg-gradient-to-r from-[#b45309] to-[#d97706] hover:brightness-110 text-white text-[12.5px] font-bold shadow-[0_10px_20px_-12px_rgba(217,119,6,0.65)] flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
                              >
                                {isBusy ? (
                                  <Loader2 size={14} className="animate-spin" />
                                ) : (
                                  <Bike size={14} />
                                )}
                                <span>Trimite spre cameră</span>
                                <ArrowRight size={14} />
                              </button>
                            )}
                            {order.status === "delivering" && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  void handleStatusChange(order.id, "delivered")
                                }
                                className="w-full py-2.5 px-4 rounded-xl border-none bg-gradient-to-r from-[#0369a1] to-[#0284c7] hover:brightness-110 text-white text-[12.5px] font-bold shadow-[0_10px_20px_-12px_rgba(2,132,199,0.7)] flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
                              >
                                {isBusy ? (
                                  <Loader2 size={14} className="animate-spin" />
                                ) : (
                                  <CheckCircle2 size={14} />
                                )}
                                <span>Marchează livrată</span>
                              </button>
                            )}
                            {order.status === "delivered" && (
                              <div className="w-full py-2 px-3 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-[11.5px] font-bold flex items-center justify-center gap-1.5">
                                <CheckCircle2 size={14} />
                                <span>Predată oaspetelui</span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Comandă Telefonică la Cameră */}
      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title="Adaugă o comandă de room service"
        subtitle="Selectează una dintre camerele disponibile din hotel și trimite comanda direct în bucătărie."
        footer={
          <>
            <GhostButton onClick={() => setShowModal(false)}>Anulează</GhostButton>
            <PrimaryButton onClick={() => void handleCreateManualOrder()}>
              Trimite în bucătărie
            </PrimaryButton>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {inHouseGuests.length > 0 && (
            <div className="sm:col-span-2">
              <Field label="Oaspete cazat acum (recepție walk-in sau online)">
                <Select
                  value={selectedInHouseId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setSelectedInHouseId(id);
                    const g = inHouseGuests.find((x) => x.booking_id === id);
                    if (g) {
                      setNewLocLabel(g.location_label);
                      setNewBookingCode(g.booking_code);
                    }
                  }}
                >
                  <option value="">Alege un oaspete cazat acum (completează automat numele și camera)...</option>
                  {inHouseGuests.map((g) => (
                    <option key={g.booking_id} value={g.booking_id}>
                      {g.unit_number ? `Camera ${g.unit_number}` : g.room_title} · {g.guest_name}{" "}
                      {g.is_walk_in ? "(Recepție / fără cont)" : "(Online)"} · #{g.booking_code}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
          )}

          <Field label="Selectează camera disponibilă">
            <Select
              value={newLocLabel}
              onChange={(e) => setNewLocLabel(e.target.value)}
            >
              {hotelUnits.map((u) => (
                <option key={u.unit_id} value={u.location_label}>
                  {u.location_label}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Cod rezervare #BK (opțional)">
            <TextInput
              value={newBookingCode}
              onChange={(e) => setNewBookingCode(e.target.value)}
              placeholder="ex: BK-88412"
            />
          </Field>

          <div className="sm:col-span-2">
            <Field label="Metodă de plată">
              <Select
                value={newPayment}
                onChange={(e) =>
                  setNewPayment(e.target.value as ManualPayment)
                }
              >
                <option value="room_charge">Trecut pe contul camerei</option>
                <option value="card">Card la livrare în cameră (POS)</option>
                <option value="cash">Numerar la livrare în cameră</option>
              </Select>
            </Field>
          </div>

          <div className="sm:col-span-2">
            <Field label="Produse comandate (câte unul pe rând: cantitate x nume - preț RON)">
              <Textarea
                rows={4}
                value={newItemsText}
                onChange={(e) => setNewItemsText(e.target.value)}
                placeholder={
                  "2x Mic dejun continental - 68\n1x Platou fructe de mare - 115"
                }
              />
            </Field>
          </div>

          <div className="sm:col-span-2">
            <Field label="Mențiuni speciale">
              <TextInput
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder="ex: Fără zahăr, tacâmuri pentru 2 persoane"
              />
            </Field>
          </div>
        </div>
      </Modal>
    </div>
  );
}
