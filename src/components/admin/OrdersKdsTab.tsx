import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BedDouble,
  Clock,
  CheckCircle2,
  ChefHat,
  Bike,
  Plus,
  Trash2,
  CreditCard,
  Banknote,
  Receipt,
  Sparkles,
  User,
  MessageSquareQuote,
  ArrowRight,
  UtensilsCrossed,
  Wallet,
  Crown,
  History,
} from "lucide-react";
import { apiFetch } from "../../lib/api";
import { useToast } from "../Toast";
import { useAdminLiveSync } from "../../context/AdminLiveSyncContext";
import {
  SectionHeader,
  PrimaryButton,
  GhostButton,
  SearchInput,
  Modal,
  Field,
  TextInput,
  Select,
  Textarea,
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

const isWithinLast24h = (iso?: string | null) => {
  if (!iso) return true;
  const ms = new Date(iso).getTime();
  if (isNaN(ms)) return true;
  return Date.now() - ms <= 24 * 60 * 60 * 1000;
};

interface HotelUnitOption {
  unit_id: string;
  unit_number: string;
  room_title: string;
  location_label: string;
}

const COLUMNS: {
  key: "new" | "preparing" | "delivering" | "delivered";
  title: string;
  subtitle: string;
  emptyTitle: string;
  emptyHint: string;
  iconBg: string;
  countBadge: string;
  accentBar: string;
  emptyIconBg: string;
  icon: typeof Clock;
}[] = [
  {
    key: "new",
    title: "Comenzi noi",
    subtitle: "Așteaptă preluarea",
    emptyTitle: "Nicio comandă în așteptare",
    emptyHint: "Comenzile noi ale oaspeților apar instant aici.",
    iconBg: "bg-sky-50 text-sky-600 border border-sky-200/80",
    countBadge: "bg-sky-50 text-sky-700 border border-sky-200/80",
    accentBar: "bg-gradient-to-r from-sky-500 to-blue-500",
    emptyIconBg: "bg-sky-50 text-sky-600 border border-sky-200/80",
    icon: Sparkles,
  },
  {
    key: "preparing",
    title: "În preparare",
    subtitle: "Bucătărie room service",
    emptyTitle: "Bucătăria este liberă",
    emptyHint: "Preia o comandă nouă pentru a începe prepararea.",
    iconBg: "bg-orange-50 text-orange-600 border border-orange-200/80",
    countBadge: "bg-orange-50 text-orange-700 border border-orange-200/80",
    accentBar: "bg-gradient-to-r from-amber-500 to-orange-500",
    emptyIconBg: "bg-orange-50 text-orange-600 border border-orange-200/80",
    icon: ChefHat,
  },
  {
    key: "delivering",
    title: "În livrare",
    subtitle: "În drum spre cameră",
    emptyTitle: "Nicio livrare activă",
    emptyHint: "Comenzile gata de servire vor apărea aici.",
    iconBg: "bg-indigo-50 text-indigo-600 border border-indigo-200/80",
    countBadge: "bg-indigo-50 text-indigo-700 border border-indigo-200/80",
    accentBar: "bg-gradient-to-r from-indigo-500 to-violet-500",
    emptyIconBg: "bg-indigo-50 text-indigo-600 border border-indigo-200/80",
    icon: Bike,
  },
  {
    key: "delivered",
    title: "Livrate în cameră",
    subtitle: "Curățate automat după 24h",
    emptyTitle: "Nicio livrare în ultimele 24h",
    emptyHint: "Comenzile mai vechi de 24h se mută automat în «Istoric comenzi».",
    iconBg: "bg-emerald-50 text-emerald-600 border border-emerald-200/80",
    countBadge: "bg-emerald-50 text-emerald-700 border border-emerald-200/80",
    accentBar: "bg-gradient-to-r from-emerald-500 to-teal-500",
    emptyIconBg: "bg-emerald-50 text-emerald-600 border border-emerald-200/80",
    icon: CheckCircle2,
  },
];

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
    return { main: dashSplit[0].trim(), detail: dashSplit.slice(1).join(" — ").trim() };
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
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [paymentFilter, setPaymentFilter] = useState<"all" | "room_charge" | "direct">("all");
  const [viewMode, setViewMode] = useState<"kds" | "history">("kds");
  const [busyId, setBusyId] = useState<string | null>(null);

  const [showModal, setShowModal] = useState(false);
  const [newLocLabel, setNewLocLabel] = useState("");
  const [newBookingCode, setNewBookingCode] = useState("");
  const [newPayment, setNewPayment] = useState<"room_charge" | "card" | "cash">("room_charge");
  const [newNotes, setNewNotes] = useState("");
  const [newItemsText, setNewItemsText] = useState(
    "2x Mic dejun continental - 68\n1x Platou fructe de mare - 115"
  );

  const loadOrders = useCallback(
    async (opts?: { silent?: boolean }) => {
      if (!opts?.silent) setLoading(true);
      try {
        const [data, stayInfo] = await Promise.all([
          apiFetch<RoomServiceOrderItem[]>("/orders"),
          apiFetch<{ hotel_units: HotelUnitOption[] }>("/orders/active-stay-rooms").catch(() => ({
            hotel_units: [],
          })),
        ]);
        setOrders(Array.isArray(data) ? data : []);
        const units = stayInfo?.hotel_units || [];
        setHotelUnits(units);
        if (units.length > 0 && !newLocLabel) {
          setNewLocLabel(units[0].location_label);
        }
      } catch (err) {
        if (!opts?.silent) notify((err as Error)?.message || "Eroare la încărcarea comenzilor.", "error");
      } finally {
        if (!opts?.silent) setLoading(false);
      }
    },
    [notify, newLocLabel]
  );

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  useAdminLiveSync({
    topic: "all",
    onSync: () => loadOrders({ silent: true }),
  });

  const handleStatusChange = async (orderId: string, nextStatus: string) => {
    setBusyId(orderId);
    try {
      const updated = await apiFetch<RoomServiceOrderItem>(`/orders/${orderId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      notify(`Status actualizat pentru comanda ${updated.order_code}`, "success");
    } catch (err) {
      notify((err as Error)?.message || "Nu am putut actualiza statusul comenzii.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteOrder = async (orderId: string, code: string) => {
    try {
      await apiFetch(`/orders/${orderId}`, { method: "DELETE" });
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      notify(`Comanda ${code} a fost ștearsă.`, "success");
    } catch (err) {
      notify((err as Error)?.message || "Nu am putut șterge comanda.", "error");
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
          parts.length > 1 ? parseFloat(parts[parts.length - 1].replace(/[^\d.]/g, "")) : 35;
        const titlePart = parts.length > 1 ? parts.slice(0, -1).join("-").trim() : rest.trim();
        return {
          id: `manual-${idx}`,
          title: titlePart || "Produs Meniu",
          price: isNaN(pricePart) ? 35 : pricePart,
          qty: isNaN(qty) || qty < 1 ? 1 : qty,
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
      notify(`Comanda ${created.order_code} a fost trimisă în KDS!`, "success");
    } catch (err) {
      notify((err as Error)?.message || "Eroare la crearea comenzii.", "error");
    }
  };

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (paymentFilter === "room_charge" && o.payment_method !== "room_charge") return false;
      if (paymentFilter === "direct" && o.payment_method === "room_charge") return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchCode = o.order_code.toLowerCase().includes(q);
        const matchLoc = o.location_label.toLowerCase().includes(q);
        const matchGuest = (o.guest_name || "").toLowerCase().includes(q);
        const matchBk = (o.booking_code || "").toLowerCase().includes(q);
        const matchItem = o.items.some((i) => i.title.toLowerCase().includes(q));
        if (!matchCode && !matchLoc && !matchGuest && !matchBk && !matchItem) return false;
      }
      return true;
    });
  }, [orders, search, paymentFilter]);

  const kpi = useMemo(() => {
    const activeOrders = orders.filter((o) =>
      ["new", "preparing", "delivering"].includes(o.status)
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
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/80 text-[10.5px] font-bold">
          <CreditCard className="w-3 h-3" />
          POS cameră
        </span>
      );
    }
    if (method === "cash") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[10.5px] font-bold">
          <Banknote className="w-3 h-3" />
          Numerar
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200/80 text-[10.5px] font-bold">
        <Receipt className="w-3 h-3" />
        Pe contul camerei
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Sistem bucătărie (KDS) și room service"
        title="Comenzi de room service în cameră"
        description="Panou sincronizat în timp real prin WebSockets cu comenzile plasate de oaspeți. Orice schimbare de etapă este reflectată instantaneu pe ecranele din resort."
        actions={
          <PrimaryButton onClick={() => setShowModal(true)}>
            <Plus className="w-4 h-4" />
            <span>Comandă telefonică</span>
          </PrimaryButton>
        }
      />

      {/* ── CARDURI STATISTICI KDS ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-xs">
          <div className="h-1 w-full bg-gradient-to-r from-indigo-500 to-blue-500" />
          <div className="p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Comenzi în curs
              </p>
              <p className="!font-['Plus_Jakarta_Sans',sans-serif] text-[26px] font-extrabold text-indigo-700 leading-tight mt-1 tabular-nums">
                {kpi.active}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200/80 text-indigo-600 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-xs">
          <div className="h-1 w-full bg-gradient-to-r from-amber-500 to-orange-500" />
          <div className="p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                În bucătărie acum
              </p>
              <p className="!font-['Plus_Jakarta_Sans',sans-serif] text-[26px] font-extrabold text-orange-600 leading-tight mt-1 tabular-nums">
                {kpi.kitchen}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-200/80 text-orange-600 flex items-center justify-center shrink-0">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-xs">
          <div className="h-1 w-full bg-gradient-to-r from-emerald-500 to-teal-500" />
          <div className="p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Livrate în cameră
              </p>
              <p className="!font-['Plus_Jakarta_Sans',sans-serif] text-[26px] font-extrabold text-emerald-700 leading-tight mt-1 tabular-nums">
                {kpi.delivered}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-xs">
          <div className="h-1 w-full bg-gradient-to-r from-sky-500 to-cyan-500" />
          <div className="p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Volum Room Service
              </p>
              <p className="!font-['Plus_Jakarta_Sans',sans-serif] text-[24px] font-extrabold text-sky-700 leading-tight mt-1 tabular-nums">
                {kpi.revenue.toLocaleString("ro-RO")} <span className="text-xs font-semibold text-slate-400">RON</span>
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200/80 text-sky-600 flex items-center justify-center shrink-0">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      {/* ── BARĂ FILTRE ȘI CĂUTARE ── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="inline-flex rounded-2xl border border-slate-200/80 bg-slate-100/90 p-1.5 gap-1">
          <button
            type="button"
            onClick={() => setViewMode("kds")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-[12px] font-bold transition cursor-pointer ${
              viewMode === "kds"
                ? "bg-[#0d2c5c] text-white shadow-xs"
                : "text-slate-600 hover:bg-white/80 hover:text-slate-900"
            }`}
          >
            <ChefHat className={`w-4 h-4 ${viewMode === "kds" ? "text-sky-300" : "text-slate-400"}`} />
            <span>Panou Live (KDS)</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("history")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-[12px] font-bold transition cursor-pointer ${
              viewMode === "history"
                ? "bg-[#0d2c5c] text-white shadow-xs"
                : "text-slate-600 hover:bg-white/80 hover:text-slate-900"
            }`}
          >
            <History className={`w-4 h-4 ${viewMode === "history" ? "text-sky-300" : "text-slate-400"}`} />
            <span>Istoric comenzi ({orders.length})</span>
          </button>
        </div>

        <div className="w-full lg:max-w-sm">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Caută după #ORD, #BK, oaspete, cameră..."
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { key: "all", label: "Toate plățile" },
            { key: "room_charge", label: "Pe cont cameră" },
            { key: "direct", label: "Card / Numerar" },
          ].map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setPaymentFilter(f.key as any)}
              className={`px-3.5 py-1.5 rounded-xl text-[12px] font-bold border transition cursor-pointer ${
                paymentFilter === f.key
                  ? "bg-[#0d2c5c] text-white border-[#0d2c5c] shadow-xs"
                  : "bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-900"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── KANBAN BOARD SAU TABEL ISTORIC ── */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-[520px] rounded-2xl bg-[#f0f4f9] border border-[#e1e8f0] animate-pulse p-4"
            />
          ))}
        </div>
      ) : viewMode === "history" ? (
        <div className="rounded-2xl bg-white border border-[#e1e8f0] shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-[#e1e8f0] bg-[#f8fafd] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-['Outfit',sans-serif] text-[16px] font-bold text-[#0d2c5c]">
                Arhivă și istoric complet Room Service ({filtered.length})
              </h3>
              <p className="text-[12px] text-[#6b7c99] mt-0.5">
                Comenzile livrate sunt păstrate pentru audit și evidență financiară.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#e1e8f0] bg-[#f8fafd] text-[10px] font-bold uppercase tracking-[0.18em] text-[#6b7c99]">
                  <th className="py-3 px-4">Comandă</th>
                  <th className="py-3 px-4">Cameră / Oaspete</th>
                  <th className="py-3 px-4">Produse comandate</th>
                  <th className="py-3 px-4">Plată</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Stare</th>
                  <th className="py-3 px-4 text-right">Acțiuni</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef2f7]">
                {filtered.map((order) => {
                  const loc = splitLocation(order.location_label);
                  return (
                    <tr key={order.id} className="hover:bg-[#f8fafd] transition-colors">
                      <td className="py-3.5 px-4 align-top">
                        <span className="font-mono text-[11px] font-bold text-[#0d2c5c] bg-[#eef2f7] px-2 py-0.5 rounded-md">
                          #{order.order_code}
                        </span>
                        <div className="text-[11px] text-[#6b7c99] mt-1">
                          {formatElapsed(order.created_at)}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <div className="font-bold text-[#0d2c5c] text-[13px]">{loc.main}</div>
                        {loc.detail && <div className="text-[11.5px] text-[#4f6280]">{loc.detail}</div>}
                        <div className="text-[12px] text-[#4f6280] mt-0.5">{order.guest_name || "Oaspete"}</div>
                      </td>
                      <td className="py-3.5 px-4 align-top max-w-xs">
                        <div className="space-y-1">
                          {order.items.map((it, idx) => (
                            <div key={idx} className="text-[12.5px] text-[#2a3b52]">
                              <span className="font-bold text-[#0d2c5c]">{it.qty}×</span> {it.title}
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        {renderPaymentBadge(order.payment_method)}
                      </td>
                      <td className="py-3.5 px-4 align-top font-['Outfit',sans-serif] font-bold text-[14px] text-[#0d2c5c]">
                        {Number(order.total_amount || 0).toFixed(2)} RON
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <span className="inline-block rounded-full bg-[#eef2f7] text-[#0d2c5c] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em]">
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right align-top">
                        <button
                          type="button"
                          onClick={() => handleDeleteOrder(order.id, order.order_code)}
                          title="Șterge comanda"
                          className="w-7 h-7 rounded-full text-[#6b7c99] hover:text-[#8c2f39] hover:bg-[#8c2f39]/10 inline-flex items-center justify-center transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* KANBAN COLS */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-stretch">
          {COLUMNS.map((col) => {
            const ColIcon = col.icon;
            const colOrders = filtered.filter((o) => {
              if (o.status !== col.key) return false;
              if (col.key === "delivered") {
                return isWithinLast24h(o.updated_at || o.created_at);
              }
              return true;
            });
            const colTotal = colOrders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

            return (
              <div
                key={col.key}
                className="rounded-2xl bg-slate-50/90 border border-slate-200/80 shadow-2xs overflow-hidden flex flex-col min-h-[560px]"
              >
                {/* Accent line */}
                <div className={`h-1 w-full ${col.accentBar}`} />

                {/* Column Header */}
                <div className="bg-white px-4 py-3.5 border-b border-[#e1e8f0] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${col.iconBg}`}
                    >
                      <ColIcon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-['Outfit',sans-serif] font-bold text-[15px] text-[#0d2c5c] leading-tight truncate">
                        {col.title}
                      </h3>
                      <p className="text-[11px] text-[#6b7c99] truncate">
                        {col.subtitle}
                        {colOrders.length > 0 ? ` · ${colTotal.toFixed(0)} RON` : ""}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-[0.14em] shrink-0 ${col.countBadge}`}
                  >
                    {colOrders.length}
                  </span>
                </div>

                {/* Column Body */}
                <div className="p-3.5 flex-1 flex flex-col gap-3">
                  {colOrders.length === 0 ? (
                    <div className="flex-1 rounded-2xl border border-[#e1e8f0] bg-white/60 flex flex-col items-center justify-center text-center p-6">
                      <span
                        className={`w-10 h-10 rounded-full ${col.emptyIconBg} flex items-center justify-center mb-2.5`}
                      >
                        <ColIcon className="w-5 h-5" />
                      </span>
                      <p className="font-['Outfit',sans-serif] text-[13.5px] font-bold text-[#0d2c5c]">
                        {col.emptyTitle}
                      </p>
                      <p className="text-[11.5px] text-[#6b7c99] mt-1 max-w-[200px] leading-relaxed">
                        {col.emptyHint}
                      </p>
                    </div>
                  ) : (
                    colOrders.map((order) => {
                      const loc = splitLocation(order.location_label);
                      return (
                        <div
                          key={order.id}
                          className="rounded-2xl bg-white border border-[#e1e8f0] p-4 shadow-xs hover:shadow-md transition-all flex flex-col gap-3"
                        >
                          {/* Top Meta Row */}
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-[11px] font-bold text-[#0d2c5c] bg-[#eef2f7] px-2.5 py-0.5 rounded-md">
                                #{order.order_code}
                              </span>
                              <span className="text-[11px] font-medium text-[#6b7c99] flex items-center gap-1">
                                <Clock className="w-3 h-3 text-[#6b7c99]" />
                                {formatElapsed(order.created_at)}
                              </span>
                            </div>

                            <button
                              onClick={() => handleDeleteOrder(order.id, order.order_code)}
                              title="Șterge comanda"
                              className="w-7 h-7 rounded-full text-[#6b7c99] hover:text-[#8c2f39] hover:bg-[#8c2f39]/10 inline-flex items-center justify-center transition cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Location + Guest */}
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <BedDouble className="w-4 h-4 text-[#0d2c5c] shrink-0" />
                                  <h4 className="font-['Outfit',sans-serif] font-bold text-[16px] text-[#0d2c5c] leading-tight truncate">
                                    {loc.main}
                                  </h4>
                                </div>
                                {loc.detail && (
                                  <p className="text-[11.5px] text-[#4f6280] font-medium mt-0.5 pl-5.5 truncate">
                                    {loc.detail}
                                  </p>
                                )}
                              </div>

                              {order.booking_code && (
                                <span className="shrink-0 px-2 py-0.5 rounded-full bg-[#eef2f7] text-[#0d2c5c] border border-[#e1e8f0] text-[10px] font-mono font-bold">
                                  #{order.booking_code.replace(/^#/, "")}
                                </span>
                              )}
                            </div>

                            {order.guest_name && (
                              <div className="mt-1.5 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#2a3b52]">
                                <User className="w-3.5 h-3.5 text-[#6b7c99]" />
                                <span>{order.guest_name}</span>
                              </div>
                            )}
                          </div>

                          {/* Ordered Items Box */}
                          <div className="rounded-xl bg-[#f8fafd] border border-[#e1e8f0] px-3 py-2.5 space-y-1.5">
                            {order.items.map((item, idx) => (
                              <div key={idx} className="flex items-baseline justify-between gap-2 text-[12.5px]">
                                <div className="flex items-baseline gap-1.5 min-w-0">
                                  <span className="inline-flex items-center justify-center min-w-[22px] px-1 py-0.5 rounded-md bg-white border border-[#e1e8f0] font-mono text-[10.5px] font-bold text-[#0d2c5c] shrink-0">
                                    {item.qty}×
                                  </span>
                                  <span className="font-medium text-[#0d2c5c] leading-snug">
                                    {item.title}
                                  </span>
                                </div>
                                <span className="font-['Outfit',sans-serif] font-bold text-[#4f6280] tabular-nums shrink-0">
                                  {(item.price * item.qty).toFixed(0)} lei
                                </span>
                              </div>
                            ))}
                            {order.discount_amount && order.discount_amount > 0 ? (
                              <div
                                title={order.discount_reason || undefined}
                                className="pt-1.5 mt-1 border-t border-[#e1e8f0] flex items-center justify-between gap-2 text-[11px]"
                              >
                                <span className="inline-flex items-center gap-1 font-semibold text-[#0d2c5c]">
                                  <Crown className="w-3 h-3 text-[#0d2c5c]" />
                                  VIP {order.vip_tier || ""} (-{order.discount_percent || 0}%)
                                </span>
                                <span className="font-['Outfit',sans-serif] font-bold text-[#1f6b45] tabular-nums">
                                  -{Number(order.discount_amount).toFixed(2)} lei
                                </span>
                              </div>
                            ) : null}
                          </div>

                          {/* Guest Notes */}
                          {order.notes && (
                            <div className="flex items-start gap-2 text-[12px] bg-[#f0f4f9] border border-[#e1e8f0] text-[#2a3b52] rounded-xl px-3 py-2 font-medium leading-snug">
                              <MessageSquareQuote className="w-3.5 h-3.5 text-[#6b7c99] shrink-0 mt-0.5" />
                              <span>„{order.notes}”</span>
                            </div>
                          )}

                          {/* Payment & Total Row */}
                          <div className="flex items-center justify-between pt-2.5 border-t border-[#eef2f7]">
                            {renderPaymentBadge(order.payment_method)}
                            <div className="text-right">
                              {order.discount_amount && order.discount_amount > 0 && order.subtotal_amount ? (
                                <span className="text-[11px] text-[#94a3b8] line-through mr-1.5 tabular-nums">
                                  {Number(order.subtotal_amount).toFixed(0)}
                                </span>
                              ) : null}
                              <span className="font-['Outfit',sans-serif] font-bold text-[17px] text-[#0d2c5c] tabular-nums">
                                {order.total_amount.toFixed(0)}
                              </span>
                              <span className="text-[11px] font-bold text-[#0d2c5c] ml-1">RON</span>
                            </div>
                          </div>

                          {/* Action Footer Button */}
                          <div>
                            {order.status === "new" && (
                              <button
                                disabled={busyId === order.id}
                                onClick={() => handleStatusChange(order.id, "preparing")}
                                className="w-full py-2.5 px-4 rounded-full bg-[#0d2c5c] hover:bg-[#123a72] text-white text-[10.5px] font-semibold uppercase tracking-[0.14em] shadow-xs flex items-center justify-center gap-2 transition active:scale-[0.99] cursor-pointer disabled:opacity-50"
                              >
                                <ChefHat className="w-3.5 h-3.5 text-white" />
                                <span>Preia în bucătărie</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {order.status === "preparing" && (
                              <button
                                disabled={busyId === order.id}
                                onClick={() => handleStatusChange(order.id, "delivering")}
                                className="w-full py-2.5 px-4 rounded-full bg-[#d97706] hover:bg-[#b45309] text-white text-[10.5px] font-semibold uppercase tracking-[0.14em] shadow-xs flex items-center justify-center gap-2 transition active:scale-[0.99] cursor-pointer disabled:opacity-50"
                              >
                                <Bike className="w-3.5 h-3.5 text-white" />
                                <span>Trimite spre cameră</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {order.status === "delivering" && (
                              <button
                                disabled={busyId === order.id}
                                onClick={() => handleStatusChange(order.id, "delivered")}
                                className="w-full py-2.5 px-4 rounded-full bg-[#4f46e5] hover:bg-[#4338ca] text-white text-[10.5px] font-semibold uppercase tracking-[0.14em] shadow-xs flex items-center justify-center gap-2 transition active:scale-[0.99] cursor-pointer disabled:opacity-50"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Marchează livrată</span>
                              </button>
                            )}
                            {order.status === "delivered" && (
                              <div className="w-full py-2 px-3 rounded-full bg-[#e6f2ea] border border-[#1f6b45]/20 text-[#1f6b45] text-[10px] font-bold uppercase tracking-[0.14em] flex items-center justify-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Predată cu succes oaspetelui</span>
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
            <PrimaryButton onClick={handleCreateManualOrder}>Trimite în bucătărie</PrimaryButton>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
              <Select value={newPayment} onChange={(e) => setNewPayment(e.target.value as any)}>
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
                placeholder={"2x Mic dejun continental - 68\n1x Platou fructe de mare - 115"}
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
