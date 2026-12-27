import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Banknote,
  BedDouble,
  CheckCircle2,
  ChefHat,
  Clock,
  ConciergeBell,
  Copy,
  CreditCard,
  FileText,
  KeyRound,
  LogOut,
  Mail,
  Minus,
  Phone,
  Plus,
  Receipt,
  Search,
  ShieldCheck,
  Trash2,
  UtensilsCrossed,
  Wrench,
  X,
} from "lucide-react";
import {
  downloadBookingInvoicePdf,
  errMsg,
  get,
  money,
  post,
} from "../../../lib/admin";
import { useToast } from "../../Toast";
import { formatRoShortDate } from "./walkInTypes";

interface FolioOrderLine {
  id: string;
  title: string;
  price: number;
  qty: number;
}

interface FolioOrder {
  id: string;
  order_code: string;
  location_label: string;
  guest_name: string;
  items: FolioOrderLine[];
  total_amount: number;
  payment_method: string;
  payment_status: string;
  status: string;
  notes?: string | null;
  created_at?: string | null;
}

interface FolioAddon {
  id: string;
  title: string;
  quantity: number;
  total_price: number;
  status: string;
}

interface FolioTicket {
  id: string;
  title: string;
  category: string;
  status: string;
  priority: string;
  created_at?: string | null;
}

interface BookingFolioResponse {
  booking: {
    id: string;
    booking_code: string;
    guest_name: string;
    guest_phone: string;
    guest_email: string;
    channel: string;
    is_walk_in: boolean;
    external_reference?: string | null;
    status: string;
    payment_status: string;
    rate_plan_code: string;
    check_in: string | null;
    check_out: string | null;
    nights: number;
    guests_adults: number;
    guests_children: number;
    room_id: string;
    room_title: string;
    room_unit_id?: string | null;
    unit_number?: string | null;
    access_pin?: string | null;
    is_checked_in: boolean;
    self_checkin_completed_at?: string | null;
    notes: string;
    created_at?: string | null;
  };
  orders: FolioOrder[];
  addons: FolioAddon[];
  tickets: FolioTicket[];
  summary: {
    accommodation_total: number;
    accommodation_paid: number;
    accommodation_due: number;
    orders_count: number;
    orders_total: number;
    orders_room_charge_total: number;
    orders_paid: number;
    orders_due: number;
    addons_total: number;
    addons_due: number;
    grand_total: number;
    total_paid: number;
    balance_due: number;
  };
}

interface MenuCategoryDto {
  id: string;
  name: string;
  items: Array<{
    id: string;
    title: string;
    price: number;
    is_available?: boolean;
  }>;
}

interface CartEntry {
  key: string;
  menu_item_id?: string;
  title: string;
  price: number;
  qty: number;
}

const ORDER_STATUS_LABELS: Record<string, { label: string; cls: string }> = {
  new: { label: "Nouă (KDS)", cls: "bg-sky-50 text-[#0369a1] border-sky-200" },
  preparing: { label: "În preparare", cls: "bg-amber-50 text-amber-800 border-amber-200" },
  delivering: { label: "În livrare", cls: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  delivered: { label: "Livrată", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  cancelled: { label: "Anulată", cls: "bg-slate-100 text-slate-500 border-slate-200" },
};

function fmtTime(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("ro-RO", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

export default function GuestFolioModal({
  bookingId,
  onClose,
  onUpdated,
}: {
  bookingId: string | null;
  onClose: () => void;
  onUpdated: () => Promise<void>;
}) {
  const { toast } = useToast();
  const reducedMotion = useReducedMotion();

  const [folio, setFolio] = useState<BookingFolioResponse | null>(null);
  const [loadedForId, setLoadedForId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Room service phone order composer
  const [orderOpen, setOrderOpen] = useState(false);
  const [menuCats, setMenuCats] = useState<MenuCategoryDto[]>([]);
  const [menuSearch, setMenuSearch] = useState("");
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [customTitle, setCustomTitle] = useState("");
  const [customPrice, setCustomPrice] = useState("");
  const [orderPayment, setOrderPayment] = useState<"room_charge" | "card" | "cash">("room_charge");
  const [orderNotes, setOrderNotes] = useState("");
  const [sendingOrder, setSendingOrder] = useState(false);

  // Desk action & PDF busy flags
  const [actionBusy, setActionBusy] = useState<string | null>(null);
  const [pdfBusy, setPdfBusy] = useState(false);

  const loading = Boolean(bookingId) && loadedForId !== bookingId;

  const fetchFolio = useCallback(
    async (id: string) => {
      try {
        const res = await get<BookingFolioResponse>(`/bookings/admin/${id}/folio`);
        setFolio(res);
        setError(null);
      } catch (e) {
        setError(errMsg(e));
      } finally {
        setLoadedForId(id);
      }
    },
    [],
  );

  useEffect(() => {
    if (!bookingId) return;
    let active = true;
    get<BookingFolioResponse>(`/bookings/admin/${bookingId}/folio`)
      .then((res) => {
        if (!active) return;
        setFolio(res);
        setError(null);
        setLoadedForId(bookingId);
      })
      .catch((e) => {
        if (!active) return;
        setError(errMsg(e));
        setLoadedForId(bookingId);
      });
    return () => {
      active = false;
    };
  }, [bookingId]);

  useEffect(() => {
    if (!bookingId || !orderOpen || menuCats.length > 0) return;
    let active = true;
    get<MenuCategoryDto[]>("/menu")
      .then((res) => {
        if (active && Array.isArray(res)) setMenuCats(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [bookingId, orderOpen, menuCats.length]);

  useEffect(() => {
    if (!bookingId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [bookingId, onClose]);

  const flatMenuItems = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();
    const out: Array<{ id: string; title: string; price: number; category: string }> = [];
    for (const c of menuCats) {
      for (const it of c.items || []) {
        if (it.is_available === false) continue;
        if (!q || it.title.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)) {
          out.push({ id: String(it.id), title: it.title, price: Number(it.price || 0), category: c.name });
        }
      }
    }
    return out;
  }, [menuCats, menuSearch]);

  const cartTotal = useMemo(
    () => cart.reduce((s, item) => s + item.price * item.qty, 0),
    [cart],
  );

  const addMenuItemToCart = (item: { id: string; title: string; price: number }) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.key === item.id);
      if (existing) {
        return prev.map((c) => (c.key === item.id ? { ...c, qty: c.qty + 1 } : c));
      }
      return [...prev, { key: item.id, menu_item_id: item.id, title: item.title, price: item.price, qty: 1 }];
    });
  };

  const addCustomToCart = () => {
    const t = customTitle.trim();
    const p = Number(customPrice.replace(",", "."));
    if (!t || !Number.isFinite(p) || p < 0) {
      toast("Introdu numele și prețul produsului personalizat.", "error");
      return;
    }
    const key = `custom-${Date.now()}`;
    setCart((prev) => [...prev, { key, title: t, price: p, qty: 1 }]);
    setCustomTitle("");
    setCustomPrice("");
  };

  const updateCartQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.key === key ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0),
    );
  };

  const handleSendRoomServiceOrder = async () => {
    if (!bookingId || cart.length === 0) return;
    setSendingOrder(true);
    try {
      const res = await post<{ order: FolioOrder; folio: BookingFolioResponse }>(
        `/bookings/admin/${bookingId}/room-service`,
        {
          items: cart.map((c) => ({
            menu_item_id: c.menu_item_id ?? null,
            title: c.title,
            price: c.price,
            qty: c.qty,
          })),
          payment_method: orderPayment,
          notes: orderNotes.trim() || null,
        },
      );
      setFolio(res.folio);
      setCart([]);
      setOrderNotes("");
      setOrderOpen(false);
      toast(`Comanda #${res.order.order_code} a fost trimisă în bucătărie (KDS) și trecută pe fișa camerei.`, "success");
      await onUpdated();
    } catch (e) {
      toast(errMsg(e), "error");
    } finally {
      setSendingOrder(false);
    }
  };

  const runDeskAction = async (action: "checkin_now" | "mark_paid" | "checkout_settle") => {
    if (!bookingId) return;
    setActionBusy(action);
    try {
      const updated = await post<BookingFolioResponse>(
        `/bookings/admin/${bookingId}/desk-action`,
        { action, settle_orders: true },
      );
      setFolio(updated);
      if (action === "checkin_now") {
        toast("Check-in finalizat și PIN Smart Lock generat.", "success");
      } else if (action === "mark_paid") {
        toast("Cazarea și comenzile pe cameră au fost marcate ca încasate.", "success");
      } else {
        toast("Check-out finalizat, sold decontat și camera trimisă la curățenie.", "success");
      }
      await onUpdated();
    } catch (e) {
      toast(errMsg(e), "error");
    } finally {
      setActionBusy(null);
    }
  };

  const handleCopy = (val: string, label: string) => {
    navigator.clipboard.writeText(val);
    toast(`${label} copiat!`, "success");
  };

  const handleDownloadPdf = async () => {
    if (!folio) return;
    setPdfBusy(true);
    try {
      await downloadBookingInvoicePdf(folio.booking.booking_code, folio.booking.booking_code);
    } catch (e) {
      toast(errMsg(e), "error");
    } finally {
      setPdfBusy(false);
    }
  };

  if (typeof document === "undefined") return null;

  const bk = folio?.booking;
  const summary = folio?.summary;
  const isCancelled = bk?.status === "cancelled";
  const isCompleted = bk?.status === "completed";

  return createPortal(
    <AnimatePresence>
      {bookingId && (
        <motion.div
          key="guest-folio-backdrop"
          initial={reducedMotion ? undefined : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[125] flex items-center justify-center bg-[#06142c]/68 backdrop-blur-md p-2.5 sm:p-5"
        >
          <motion.div
            key={`guest-folio-dialog-${bookingId}`}
            initial={reducedMotion ? undefined : { opacity: 0, y: 16, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: 10, scale: 0.985 }}
            transition={{ type: "spring", stiffness: 360, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[1160px] h-[90vh] max-h-[840px] overflow-hidden rounded-[28px] bg-white shadow-[0_32px_95px_-18px_rgba(8,28,59,0.6)] ring-1 ring-white/20 flex flex-col"
          >
            {/* TOP HEADER */}
            <div className="shrink-0 bg-gradient-to-r from-[#081c3b] via-[#0f2950] to-[#133466] px-5 sm:px-7 py-4 text-white flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#0284c7]/25 border border-sky-300/30 text-sky-300">
                  <Receipt size={19} />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11.5px] font-semibold text-sky-300">
                      Fișa sejurului și a camerei
                    </span>
                    {bk?.is_walk_in && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/12 px-2 py-0.5 text-[10.5px] font-semibold text-sky-100">
                        <ShieldCheck size={10} /> Recepție · fără cont online
                      </span>
                    )}
                    {bk?.booking_code && (
                      <button
                        type="button"
                        onClick={() => handleCopy(bk.booking_code, "Cod rezervare")}
                        className="inline-flex items-center gap-1 rounded-lg bg-white/10 hover:bg-white/20 px-2 py-0.5 font-mono text-[11px] font-bold text-white cursor-pointer"
                      >
                        #{bk.booking_code}
                        <Copy size={10} />
                      </button>
                    )}
                  </div>
                  <h2 className="text-[18px] sm:text-[20px] font-extrabold tracking-tight leading-tight truncate">
                    {bk ? bk.guest_name : "Se încarcă fișa sejurului..."}
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {bk && (
                  <button
                    type="button"
                    disabled={pdfBusy}
                    onClick={() => void handleDownloadPdf()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 hover:bg-white/20 border border-white/15 px-3.5 py-2 text-[12px] font-bold text-white transition disabled:opacity-50 cursor-pointer"
                  >
                    <FileText size={14} className="text-sky-300" />
                    <span>{pdfBusy ? "Se generează..." : "Factură PDF"}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Închide"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* BODY */}
            {loading ? (
              <div className="flex-1 p-8 space-y-4 animate-pulse">
                <div className="h-24 rounded-2xl bg-slate-100" />
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <div className="lg:col-span-7 h-72 rounded-2xl bg-slate-100" />
                  <div className="lg:col-span-5 h-72 rounded-2xl bg-slate-100" />
                </div>
              </div>
            ) : error || !folio || !bk || !summary ? (
              <div className="flex-1 p-8 flex flex-col items-center justify-center text-center gap-3">
                <p className="text-[15px] font-bold text-[#081c3b]">
                  Nu am putut încărca fișa sejurului
                </p>
                <p className="text-[13px] text-slate-500">{error || "Eroare necunoscută"}</p>
                <button
                  type="button"
                  onClick={() => bookingId && void fetchFolio(bookingId)}
                  className="rounded-xl bg-[#081c3b] px-4 py-2 text-[12.5px] font-bold text-white cursor-pointer"
                >
                  Încearcă din nou
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 min-h-0 flex-1 overflow-y-auto lg:overflow-hidden">
                {/* LEFT COLUMN — ACCESS + ROOM SERVICE ORDERS + TICKETS */}
                <div className="lg:col-span-7 xl:col-span-8 bg-white lg:overflow-y-auto px-5 sm:px-7 py-5 space-y-5">
                  {/* Guest & Room Overview Strip */}
                  <div className="rounded-2xl border border-slate-200/85 bg-[#f7fafe] p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="flex items-start gap-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white border border-slate-200/80 text-[#0284c7]">
                        <BedDouble size={16} />
                      </span>
                      <div className="min-w-0">
                        <span className="block text-[11px] font-semibold text-slate-400">Cameră</span>
                        <p className="text-[13.5px] font-bold text-[#081c3b] truncate">{bk.room_title}</p>
                        <span className="text-[12px] font-semibold text-[#0284c7]">
                          {bk.unit_number ? `Camera ${bk.unit_number}` : "Alocare automată"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white border border-slate-200/80 text-[#0284c7]">
                        <Clock size={16} />
                      </span>
                      <div className="min-w-0">
                        <span className="block text-[11px] font-semibold text-slate-400">Perioadă</span>
                        <p className="text-[13px] font-bold text-[#081c3b]">
                          {formatRoShortDate(bk.check_in || "")} → {formatRoShortDate(bk.check_out || "")}
                        </p>
                        <span className="text-[12px] text-slate-500">
                          {bk.nights} {bk.nights === 1 ? "noapte" : "nopți"} · {bk.guests_adults} adulți
                          {bk.guests_children > 0 ? ` și ${bk.guests_children} copii` : ""}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white border border-slate-200/80 text-[#0284c7]">
                        <ConciergeBell size={16} />
                      </span>
                      <div className="min-w-0">
                        <span className="block text-[11px] font-semibold text-slate-400">Contact oaspete</span>
                        {bk.guest_phone ? (
                          <button
                            type="button"
                            onClick={() => handleCopy(bk.guest_phone, "Telefon")}
                            className="flex items-center gap-1 text-[13px] font-bold text-[#081c3b] hover:text-[#0284c7] cursor-pointer"
                          >
                            <Phone size={12} /> {bk.guest_phone}
                          </button>
                        ) : (
                          <span className="text-[12.5px] text-slate-400">Fără telefon</span>
                        )}
                        {bk.guest_email && (
                          <span className="flex items-center gap-1 text-[11.5px] text-slate-500 truncate mt-0.5">
                            <Mail size={11} /> {bk.guest_email}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Smart Lock PIN & Check-in Status */}
                  <div className="rounded-2xl border border-[#dceaf8] bg-gradient-to-r from-[#f5faff] to-white p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          bk.access_pin
                            ? "bg-[#081c3b] text-[#38bdf8]"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        <KeyRound size={18} />
                      </span>
                      <div>
                        <p className="text-[13.5px] font-bold text-[#081c3b]">
                          {bk.access_pin
                            ? "Acces Smart Lock activ"
                            : isCompleted
                              ? "Sejur finalizat (check-out efectuat)"
                              : isCancelled
                                ? "Rezervare anulată"
                                : "Check-in neefectuat încă"}
                        </p>
                        <p className="text-[12px] text-slate-500">
                          {bk.access_pin
                            ? "Codul din 6 cifre se tastează urmat de # pe clanța camerei."
                            : "Poți efectua check-in la recepție acum pentru a genera PIN-ul camerei."}
                        </p>
                      </div>
                    </div>

                    {bk.access_pin ? (
                      <div className="flex items-center gap-2">
                        <span className="rounded-xl bg-[#081c3b] px-3.5 py-2 font-mono text-[18px] font-black tracking-[0.2em] text-white">
                          {bk.access_pin}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(bk.access_pin || "", "PIN Smart Lock")}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[12px] font-bold text-[#081c3b] hover:border-[#0284c7] cursor-pointer"
                        >
                          <Copy size={13} /> Copiază
                        </button>
                      </div>
                    ) : !isCancelled && !isCompleted ? (
                      <button
                        type="button"
                        disabled={actionBusy !== null}
                        onClick={() => void runDeskAction("checkin_now")}
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#081c3b] to-[#0284c7] px-4 py-2.5 text-[12.5px] font-bold text-white shadow-sm hover:opacity-95 disabled:opacity-50 cursor-pointer"
                      >
                        <KeyRound size={14} />
                        <span>{actionBusy === "checkin_now" ? "Se activează..." : "Check-in acum și emite PIN"}</span>
                      </button>
                    ) : null}
                  </div>

                  {/* ROOM SERVICE & RESTAURANT ORDERS FOR THIS GUEST */}
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <UtensilsCrossed size={16} className="text-[#0284c7]" />
                        <h3 className="text-[15px] font-extrabold text-[#081c3b]">
                          Comenzi Room Service și restaurant ({folio.orders.length})
                        </h3>
                      </div>

                      {!isCancelled && !isCompleted && (
                        <button
                          type="button"
                          onClick={() => setOrderOpen((v) => !v)}
                          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[12px] font-bold transition cursor-pointer ${
                            orderOpen
                              ? "border border-slate-200 bg-slate-100 text-[#081c3b]"
                              : "bg-[#081c3b] text-white hover:bg-[#0284c7]"
                          }`}
                        >
                          {orderOpen ? <X size={13} /> : <Plus size={14} />}
                          <span>{orderOpen ? "Închide formularul" : "Comandă Room Service (pe cameră)"}</span>
                        </button>
                      )}
                    </div>

                    {/* INTEGRATED PHONE ORDER COMPOSER */}
                    {orderOpen && (
                      <div className="rounded-2xl border border-[#bae6fd] bg-[#f5faff] p-4 space-y-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[13px] font-bold text-[#081c3b]">
                            Preluare comandă telefonică pentru {bk.guest_name}{" "}
                            {bk.unit_number ? `(Camera ${bk.unit_number})` : ""}
                          </span>
                          <span className="text-[11.5px] font-semibold text-[#0284c7]">
                            Intră live în bucătărie (KDS) și pe factura camerei
                          </span>
                        </div>

                        {/* Search in real hotel menu */}
                        <div className="relative">
                          <Search size={14} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                          <input
                            type="text"
                            value={menuSearch}
                            onChange={(e) => setMenuSearch(e.target.value)}
                            placeholder="Caută în meniul hotelului (ex. espresso, limonadă, burger, papanași)..."
                            className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3.5 py-2 text-[13px] font-medium text-[#081c3b] outline-none focus:border-[#0284c7]"
                          />
                        </div>

                        {flatMenuItems.length > 0 && (
                          <div className="max-h-40 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5 pr-1">
                            {flatMenuItems.slice(0, 24).map((m) => (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => addMenuItemToCart(m)}
                                className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white hover:border-[#0284c7] hover:bg-[#eef6ff]/60 px-3 py-2 text-left transition cursor-pointer"
                              >
                                <div className="min-w-0">
                                  <span className="block text-[12.5px] font-bold text-[#081c3b] truncate">
                                    {m.title}
                                  </span>
                                  <span className="block text-[10.5px] text-slate-400 truncate">
                                    {m.category}
                                  </span>
                                </div>
                                <span className="inline-flex items-center gap-1 shrink-0 text-[12px] font-extrabold text-[#0284c7] tabular-nums">
                                  {money(m.price)}
                                  <Plus size={12} />
                                </span>
                              </button>
                            ))}
                          </div>
                        )}

                        {/* Quick custom item row */}
                        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                          <input
                            type="text"
                            value={customTitle}
                            onChange={(e) => setCustomTitle(e.target.value)}
                            placeholder="Sau produs personalizat (ex. Apă plată 2L)"
                            className="flex-1 min-w-[180px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-[12.5px] font-medium text-[#081c3b] outline-none focus:border-[#0284c7]"
                          />
                          <input
                            type="number"
                            min={0}
                            step="0.5"
                            value={customPrice}
                            onChange={(e) => setCustomPrice(e.target.value)}
                            placeholder="Preț RON"
                            className="w-28 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[12.5px] font-bold text-[#081c3b] outline-none focus:border-[#0284c7]"
                          />
                          <button
                            type="button"
                            onClick={addCustomToCart}
                            className="inline-flex items-center gap-1 rounded-xl border border-[#0284c7] bg-white px-3 py-2 text-[12px] font-bold text-[#0284c7] hover:bg-[#0284c7] hover:text-white transition cursor-pointer"
                          >
                            <Plus size={13} /> Adaugă
                          </button>
                        </div>

                        {/* Current order cart */}
                        {cart.length > 0 && (
                          <div className="rounded-xl bg-white border border-slate-200/90 p-3 space-y-2">
                            {cart.map((c) => (
                              <div key={c.key} className="flex items-center justify-between gap-2 text-[12.5px]">
                                <span className="font-bold text-[#081c3b] truncate flex-1">{c.title}</span>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => updateCartQty(c.key, -1)}
                                    className="flex h-6 w-6 items-center justify-center rounded-lg border border-slate-200 text-[#081c3b] hover:border-[#0284c7] cursor-pointer"
                                  >
                                    <Minus size={11} />
                                  </button>
                                  <span className="w-5 text-center font-bold tabular-nums">{c.qty}</span>
                                  <button
                                    type="button"
                                    onClick={() => updateCartQty(c.key, 1)}
                                    className="flex h-6 w-6 items-center justify-center rounded-lg border border-slate-200 text-[#081c3b] hover:border-[#0284c7] cursor-pointer"
                                  >
                                    <Plus size={11} />
                                  </button>
                                </div>
                                <span className="w-20 text-right font-extrabold text-[#081c3b] tabular-nums">
                                  {money(c.price * c.qty)}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateCartQty(c.key, -c.qty)}
                                  className="text-slate-400 hover:text-rose-600 cursor-pointer"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            ))}
                            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[13px] font-extrabold text-[#081c3b]">
                              <span>Total comandă</span>
                              <span className="tabular-nums">{money(cartTotal)}</span>
                            </div>
                          </div>
                        )}

                        {/* Payment method + notes + send */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          {[
                            { key: "room_charge" as const, label: "Pe nota camerei", sub: "Achită la check-out", Icon: Receipt },
                            { key: "card" as const, label: "Card POS", sub: "Încasat acum", Icon: CreditCard },
                            { key: "cash" as const, label: "Numerar", sub: "Încasat cash", Icon: Banknote },
                          ].map(({ key, label, sub, Icon }) => (
                            <button
                              key={key}
                              type="button"
                              onClick={() => setOrderPayment(key)}
                              className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition cursor-pointer ${
                                orderPayment === key
                                  ? "border-[#0284c7] bg-white ring-2 ring-[#0284c7]/15"
                                  : "border-slate-200/80 bg-white/70 hover:border-sky-300"
                              }`}
                            >
                              <Icon size={15} className={orderPayment === key ? "text-[#0284c7]" : "text-slate-400"} />
                              <div>
                                <span className="block text-[12px] font-bold text-[#081c3b]">{label}</span>
                                <span className="block text-[10.5px] text-slate-500">{sub}</span>
                              </div>
                            </button>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            value={orderNotes}
                            onChange={(e) => setOrderNotes(e.target.value)}
                            maxLength={400}
                            placeholder="Mențiuni pentru bucătărie (ex. fără zahăr, tacâmuri pentru 2 persoane)"
                            className="flex-1 min-w-[200px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-[12.5px] text-[#081c3b] outline-none focus:border-[#0284c7]"
                          />
                          <button
                            type="button"
                            disabled={sendingOrder || cart.length === 0}
                            onClick={() => void handleSendRoomServiceOrder()}
                            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#081c3b] to-[#0284c7] px-4 py-2.5 text-[12.5px] font-bold text-white shadow-sm hover:opacity-95 disabled:opacity-40 cursor-pointer"
                          >
                            <ChefHat size={14} />
                            <span>{sendingOrder ? "Se trimite..." : "Trimite la bucătărie (KDS)"}</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Orders List */}
                    {folio.orders.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-6 text-center">
                        <p className="text-[13px] font-semibold text-slate-500">
                          Nicio comandă Room Service înregistrată pentru acest oaspete.
                        </p>
                        <p className="text-[11.5px] text-slate-400 mt-0.5">
                          Când oaspetele sună din cameră, apasă butonul de mai sus pentru a trimite comanda direct în KDS și pe factura camerei.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {folio.orders.map((ord) => {
                          const st = ORDER_STATUS_LABELS[ord.status] || {
                            label: ord.status,
                            cls: "bg-slate-100 text-slate-600 border-slate-200",
                          };
                          const isRoomCharge = ["room_charge", "room", "folio"].includes(ord.payment_method);
                          return (
                            <div
                              key={ord.id}
                              className="rounded-2xl border border-slate-200/85 bg-white p-3.5 space-y-2"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-[12px] font-extrabold text-[#081c3b]">
                                    #{ord.order_code}
                                  </span>
                                  <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${st.cls}`}>
                                    {st.label}
                                  </span>
                                  <span className="text-[11.5px] text-slate-400">
                                    {fmtTime(ord.created_at)}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                      ord.payment_status === "paid"
                                        ? "bg-emerald-50 text-emerald-700"
                                        : isRoomCharge
                                          ? "bg-amber-50 text-amber-800"
                                          : "bg-slate-100 text-slate-600"
                                    }`}
                                  >
                                    {ord.payment_status === "paid"
                                      ? "Achitat"
                                      : isRoomCharge
                                        ? "Pe nota camerei"
                                        : "Neachitat"}
                                  </span>
                                  <span className="text-[14px] font-black text-[#081c3b] tabular-nums">
                                    {money(ord.total_amount)}
                                  </span>
                                </div>
                              </div>

                              <div className="flex flex-wrap gap-1.5">
                                {ord.items.map((it, i) => (
                                  <span
                                    key={`${ord.id}-${i}`}
                                    className="rounded-lg bg-[#f5f8fc] px-2.5 py-1 text-[11.5px] font-semibold text-[#0f2950]"
                                  >
                                    {it.qty}× {it.title} ({money(it.price * it.qty)})
                                  </span>
                                ))}
                              </div>

                              {ord.notes && (
                                <p className="text-[11.5px] text-slate-500 m-0">{ord.notes}</p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Maintenance tickets if any */}
                  {folio.tickets.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Wrench size={15} className="text-[#0284c7]" />
                        <h3 className="text-[14px] font-bold text-[#081c3b]">
                          Tichete mentenanță recente pe această cameră
                        </h3>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {folio.tickets.map((t) => (
                          <div
                            key={t.id}
                            className="rounded-xl border border-slate-200/80 bg-[#f8fbff] px-3 py-2 text-[12px]"
                          >
                            <p className="font-bold text-[#081c3b] truncate m-0">{t.title}</p>
                            <span className="text-[11px] text-slate-500">
                              Status: {t.status} · Prioritate: {t.priority}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {bk.notes && (
                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3">
                      <span className="block text-[11px] font-semibold text-slate-400">
                        Observații interne rezervare
                      </span>
                      <p className="text-[12.5px] font-medium text-[#0f2950] mt-0.5 m-0 whitespace-pre-line">
                        {bk.notes}
                      </p>
                    </div>
                  )}
                </div>

                {/* RIGHT COLUMN — FINANCIAL FOLIO & CHECK-OUT SETTLEMENT */}
                <div className="lg:col-span-5 xl:col-span-4 bg-gradient-to-b from-[#081c3b] via-[#0d254b] to-[#113163] text-white p-6 flex flex-col justify-between overflow-y-auto">
                  <div className="space-y-4">
                    <div>
                      <span className="text-[11.5px] font-semibold text-sky-300">
                        Decontare sejur și facturare
                      </span>
                      <h3 className="text-[18px] font-extrabold text-white mt-0.5">
                        Sumar financiar Folio
                      </h3>
                    </div>

                    <div className="rounded-2xl bg-white/[0.07] border border-white/12 p-4 space-y-3 text-[13px]">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="block font-semibold text-white">
                            Cazare ({bk.nights} {bk.nights === 1 ? "noapte" : "nopți"})
                          </span>
                          <span
                            className={`text-[11px] font-semibold ${
                              summary.accommodation_due === 0 ? "text-emerald-300" : "text-amber-300"
                            }`}
                          >
                            {summary.accommodation_due === 0 ? "Încasată" : "De achitat"}
                          </span>
                        </div>
                        <span className="font-bold tabular-nums">{money(summary.accommodation_total)}</span>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="block font-semibold text-white">
                            Room Service pe cameră
                          </span>
                          <span className="text-[11px] text-sky-200/75">
                            {summary.orders_count} {summary.orders_count === 1 ? "comandă activă" : "comenzi active"}
                            {summary.orders_due > 0 ? ` · ${money(summary.orders_due)} neachitat` : ""}
                          </span>
                        </div>
                        <span className="font-bold tabular-nums">{money(summary.orders_room_charge_total)}</span>
                      </div>

                      {summary.addons_total > 0 && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-white">Servicii extra</span>
                          <span className="font-bold tabular-nums">{money(summary.addons_total)}</span>
                        </div>
                      )}

                      <div className="h-px bg-white/12" />

                      <div className="flex items-center justify-between text-[13.5px]">
                        <span className="text-sky-200/80">Total general Folio</span>
                        <span className="font-extrabold tabular-nums">{money(summary.grand_total)}</span>
                      </div>
                      <div className="flex items-center justify-between text-[13px]">
                        <span className="text-sky-200/80">Încasat până acum</span>
                        <span className="font-bold text-emerald-300 tabular-nums">
                          {money(summary.total_paid)}
                        </span>
                      </div>
                    </div>

                    {/* Balance Due Highlight */}
                    <div
                      className={`rounded-2xl border p-4 flex items-center justify-between gap-3 ${
                        summary.balance_due === 0
                          ? "bg-emerald-500/15 border-emerald-400/35"
                          : "bg-[#0284c7]/25 border-sky-300/35"
                      }`}
                    >
                      <div>
                        <span className="block text-[11.5px] font-semibold text-sky-100/80">
                          Rest de plată la check-out
                        </span>
                        <span className="text-[11px] text-sky-200/70">
                          {summary.balance_due === 0
                            ? "Totul este achitat integral"
                            : "Include cazare și comenzi pe cameră"}
                        </span>
                      </div>
                      <span className="text-[26px] font-black tracking-tight tabular-nums text-white">
                        {money(summary.balance_due)}
                      </span>
                    </div>
                  </div>

                  {/* Desk Financial Actions */}
                  <div className="mt-6 space-y-2.5">
                    {!isCancelled && !isCompleted && summary.balance_due > 0 && (
                      <button
                        type="button"
                        disabled={actionBusy !== null}
                        onClick={() => void runDeskAction("mark_paid")}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 px-4 py-3 text-[13px] font-bold text-white transition disabled:opacity-50 cursor-pointer"
                      >
                        <CheckCircle2 size={15} className="text-emerald-300" />
                        <span>
                          {actionBusy === "mark_paid"
                            ? "Se înregistrează încasarea..."
                            : "Marchează tot încasat acum"}
                        </span>
                      </button>
                    )}

                    {!isCancelled && !isCompleted && (
                      <button
                        type="button"
                        disabled={actionBusy !== null}
                        onClick={() => void runDeskAction("checkout_settle")}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#0284c7] to-[#38bdf8] px-5 py-3.5 text-[13.5px] font-extrabold text-[#06142c] shadow-[0_14px_34px_-10px_rgba(56,189,248,0.65)] hover:brightness-105 transition disabled:opacity-50 cursor-pointer"
                      >
                        <LogOut size={15} />
                        <span>
                          {actionBusy === "checkout_settle"
                            ? "Se finalizează check-out..."
                            : summary.balance_due > 0
                              ? "Încasează tot și finalizează check-out"
                              : "Finalizează check-out și eliberează camera"}
                        </span>
                        <ArrowRight size={15} />
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={pdfBusy}
                      onClick={() => void handleDownloadPdf()}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white/8 hover:bg-white/15 border border-white/12 px-4 py-2.5 text-[12.5px] font-bold text-sky-100 transition disabled:opacity-50 cursor-pointer"
                    >
                      <FileText size={14} className="text-sky-300" />
                      <span>
                        {pdfBusy ? "Se generează PDF..." : "Descarcă factura PDF completă"}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
