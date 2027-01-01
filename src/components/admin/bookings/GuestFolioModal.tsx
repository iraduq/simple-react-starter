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
  Scale,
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
import { getFullMenu } from "../../../services/placesService";
import type { MenuCategory } from "../../../types/places";
import { useToast } from "../../Toast";
import { formatRoShortDate } from "./walkInTypes";
import BookingFinancialLegalSection, {
  type BookingFinancialLegal,
} from "./BookingFinancialLegalSection";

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
  financial_legal?: BookingFinancialLegal | null;
}

interface CartEntry {
  key: string;
  menu_item_id: string;
  title: string;
  price: number;
  qty: number;
}

function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function isOneEditMatch(needle: string, haystackWord: string): boolean {
  if (needle.length < 4) return false;
  const prefix = haystackWord.slice(0, needle.length);
  if (prefix.length < needle.length - 1) return false;
  let diffs = 0;
  const len = Math.min(needle.length, prefix.length);
  for (let i = 0; i < len; i++) {
    if (needle[i] !== prefix[i]) {
      diffs += 1;
      if (diffs > 1) return false;
    }
  }
  return diffs <= 1;
}

function matchesMenuQuery(query: string, fields: string[]): boolean {
  const tokens = normalizeSearchText(query).split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;
  const normalizedFields = fields.map(normalizeSearchText);
  const fullText = normalizedFields.join(" ");
  const words = fullText.split(/[^a-z0-9]+/).filter(Boolean);

  return tokens.every((token) => {
    if (fullText.includes(token)) return true;
    return words.some((word) => isOneEditMatch(token, word));
  });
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
  const [menuCats, setMenuCats] = useState<MenuCategory[]>([]);
  const [menuStatus, setMenuStatus] = useState<"idle" | "loaded" | "error">("idle");
  const [menuError, setMenuError] = useState<string | null>(null);
  const [menuSearch, setMenuSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [orderPayment, setOrderPayment] = useState<"room_charge" | "card" | "cash">("room_charge");
  const [orderNotes, setOrderNotes] = useState("");
  const [sendingOrder, setSendingOrder] = useState(false);

  const menuLoading = Boolean(bookingId && orderOpen && menuStatus === "idle");

  // Tab intern curat: Sejur & Room Service vs. Dosar fiscal & legal
  const [folioTab, setFolioTab] = useState<"stay" | "fiscal">("stay");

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
    setFolioTab("stay");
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

  const retryMenuCatalog = useCallback(() => {
    setMenuError(null);
    setMenuStatus("idle");
  }, []);

  useEffect(() => {
    if (!bookingId || !orderOpen || menuStatus !== "idle") return;
    let active = true;
    getFullMenu()
      .then((categories) => {
        if (!active) return;
        setMenuCats(categories);
        setMenuError(null);
        setMenuStatus("loaded");
      })
      .catch((e) => {
        if (!active) return;
        setMenuError(errMsg(e));
        setMenuStatus("error");
      });
    return () => {
      active = false;
    };
  }, [bookingId, orderOpen, menuStatus]);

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

  const activeCategories = useMemo(() => {
    return menuCats
      .map((c) => {
        const availableItems = (c.items || []).filter((it) => it.is_available !== false);
        return { id: String(c.id), name: c.name, count: availableItems.length };
      })
      .filter((c) => c.count > 0);
  }, [menuCats]);

  const flatMenuItems = useMemo(() => {
    const out: Array<{
      id: string;
      title: string;
      price: number;
      category: string;
      categoryId: string;
      volume?: string | null;
    }> = [];
    for (const c of menuCats) {
      const catId = String(c.id);
      if (selectedCategory !== "all" && catId !== selectedCategory) continue;
      for (const it of c.items || []) {
        if (it.is_available === false) continue;
        if (
          matchesMenuQuery(menuSearch, [
            it.title,
            c.name,
            it.description || "",
            it.ingredients || "",
          ])
        ) {
          out.push({
            id: String(it.id),
            title: it.title,
            price: Number(it.price || 0),
            category: c.name,
            categoryId: catId,
            volume: it.volume_or_weight,
          });
        }
      }
    }
    return out;
  }, [menuCats, menuSearch, selectedCategory]);

  const cartQtyById = useMemo(() => {
    const map = new Map<string, number>();
    for (const entry of cart) {
      map.set(entry.key, entry.qty);
    }
    return map;
  }, [cart]);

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

  const runDeskAction = async (
    action: "checkin_now" | "mark_paid" | "checkout_settle",
    opts?: { mark_paid?: boolean },
  ) => {
    if (!bookingId) return;
    const busyKey =
      action === "checkout_settle" && opts?.mark_paid === false
        ? "checkout_unpaid"
        : action;
    setActionBusy(busyKey);
    try {
      const updated = await post<BookingFolioResponse>(
        `/bookings/admin/${bookingId}/desk-action`,
        {
          action,
          settle_orders: true,
          mark_paid: opts?.mark_paid ?? true,
        },
      );
      setFolio(updated);
      if (action === "checkin_now") {
        toast("Check-in finalizat și PIN Smart Lock generat.", "success");
      } else if (action === "mark_paid") {
        toast("Toate sumele au fost marcate achitate. Soldul oaspetelui este 0 RON.", "success");
      } else if (opts?.mark_paid === false) {
        toast("Check-out finalizat cu restanță. Datoria rămâne vizibilă pe contul oaspetelui.", "info");
      } else {
        toast("Check-out finalizat, sold decontat (0 RON) și camera trimisă la curățenie.", "success");
      }
      await onUpdated();
    } catch (e) {
      toast(errMsg(e), "error");
    } finally {
      setActionBusy(null);
    }
  };

  const toggleItemPayment = async (
    targetType: "accommodation" | "order" | "addon",
    targetId: string | null,
    nextPaid: boolean,
  ) => {
    if (!bookingId) return;
    const busyKey = `toggle:${targetType}:${targetId || "acc"}`;
    setActionBusy(busyKey);
    try {
      const updated = await post<BookingFolioResponse>(
        `/bookings/admin/${bookingId}/desk-action`,
        {
          action: "toggle_item_payment",
          target_type: targetType,
          target_id: targetId,
          paid: nextPaid,
        },
      );
      setFolio(updated);
      toast(
        nextPaid
          ? "Element marcat ca achitat."
          : "Element marcat ca neachitat (apare ca restanță).",
        "success",
      );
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
                {/* LEFT COLUMN — STICKY TAB BAR + CLEAN CONTENT */}
                <div className="lg:col-span-7 xl:col-span-8 bg-[#fbfdff] lg:overflow-y-auto flex flex-col">
                  {/* Sticky Tab Bar */}
                  <div className="sticky top-0 z-10 border-b border-[#e3eef9] bg-white/95 backdrop-blur-md px-5 sm:px-7 py-3 flex items-center justify-between gap-3">
                    <div className="inline-flex rounded-xl border border-[#dce7f4] bg-[#f4f9ff] p-1 gap-1">
                      <button
                        type="button"
                        onClick={() => setFolioTab("stay")}
                        className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-[12.5px] font-bold transition cursor-pointer border-none ${
                          folioTab === "stay"
                            ? "bg-[#081c3b] text-white shadow-xs"
                            : "bg-transparent text-slate-600 hover:text-[#081c3b]"
                        }`}
                      >
                        <BedDouble size={14} />
                        <span>Sejur și Room Service</span>
                      </button>
                      {folio.financial_legal && (
                        <button
                          type="button"
                          onClick={() => setFolioTab("fiscal")}
                          className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-[12.5px] font-bold transition cursor-pointer border-none ${
                            folioTab === "fiscal"
                              ? "bg-[#081c3b] text-white shadow-xs"
                              : "bg-transparent text-slate-600 hover:text-[#081c3b]"
                          }`}
                        >
                          <Scale size={14} />
                          <span>Dosar fiscal și legal</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="px-5 sm:px-7 py-5 space-y-5 flex-1">
                  {folioTab === "fiscal" && folio.financial_legal ? (
                    <BookingFinancialLegalSection
                      bookingCode={bk.booking_code}
                      guestName={bk.guest_name}
                      data={folio.financial_legal}
                    />
                  ) : (
                    <>
                  {/* Guest & Room Overview Strip */}
                  <div className="rounded-2xl border border-slate-200/85 bg-[#f7fafe] p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="flex items-start gap-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white border border-slate-200/80 text-[#0284c7]">
                        <BedDouble size={16} />
                      </span>
                      <div className="min-w-0">
                        <span className="block text-[11px] font-semibold text-slate-400">Cameră</span>
                        <p className="text-[13.5px] font-bold text-[#081c3b] leading-snug m-0">{bk.room_title}</p>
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
                            : isCancelled
                              ? bk.payment_status === "refunded"
                                ? "Sumă rambursată integral prin Stripe. Unitatea fizică a fost eliberată."
                                : "Rezervare anulată fără obligații de plată. Unitatea fizică a fost eliberată."
                              : isCompleted
                                ? "Oaspetele a efectuat check-out; camera a fost eliberată."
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

                  {/* ACCOMMODATION PAYMENT STATUS ROW */}
                  <div className="rounded-2xl border border-slate-200/85 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          isCancelled
                            ? "bg-slate-100 text-slate-500"
                            : summary.accommodation_due === 0
                              ? "bg-[#eef6ff] text-[#0284c7]"
                              : "bg-[#fff4f2] text-[#a93c34]"
                        }`}
                      >
                        <BedDouble size={16} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-bold text-[#081c3b] m-0">
                          Cazare · {bk.room_title} ({bk.nights} {bk.nights === 1 ? "noapte" : "nopți"})
                        </p>
                        <p className="text-[11.5px] text-slate-500 m-0">
                          {isCancelled
                            ? bk.payment_status === "refunded"
                              ? "Stornată și rambursată integral pe card (Stripe) — fără datorie"
                              : "Anulată — nu apare ca restanță pe fișa oaspetelui"
                            : summary.accommodation_due === 0
                              ? "Achitată integral — fără restanță de cazare"
                              : "Neachitată — apare ca datorie pe fișa oaspetelui"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                          isCancelled
                            ? "border-[#cce3f9] bg-[#eef6ff] text-[#0f2950]"
                            : summary.accommodation_due === 0
                              ? "border-[#cce3f9] bg-[#eef6ff] text-[#0284c7]"
                              : "border-[#f3c5bf] bg-[#fff4f2] text-[#a93c34]"
                        }`}
                      >
                        {isCancelled
                          ? bk.payment_status === "refunded"
                            ? "Rambursat Stripe"
                            : "Anulată"
                          : summary.accommodation_due === 0
                            ? "Achitat"
                            : "Neachitat"}
                      </span>
                      <span
                        className={`text-[14px] font-black tabular-nums ${
                          isCancelled ? "text-slate-400 line-through" : "text-[#081c3b]"
                        }`}
                      >
                        {money(summary.accommodation_total)}
                      </span>
                      {!isCancelled && (
                        <button
                          type="button"
                          disabled={actionBusy !== null}
                          onClick={() =>
                            void toggleItemPayment(
                              "accommodation",
                              null,
                              summary.accommodation_due > 0,
                            )
                          }
                          className={`rounded-xl border px-3 py-1.5 text-[11.5px] font-bold transition disabled:opacity-50 cursor-pointer ${
                            summary.accommodation_due > 0
                              ? "border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700"
                              : "border-slate-200 bg-white text-slate-600 hover:border-amber-400 hover:text-amber-800"
                          }`}
                        >
                          {actionBusy === "toggle:accommodation:acc"
                            ? "..."
                            : summary.accommodation_due > 0
                              ? "Marchează achitat"
                              : "Marchează neachitat"}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* ROOM SERVICE & RESTAURANT ORDERS FOR THIS GUEST */}
                  {(!isCancelled || folio.orders.length > 0) && (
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
                            className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-9 py-2.5 text-[13px] font-medium text-[#081c3b] outline-none focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/15"
                          />
                          {menuSearch && (
                            <button
                              type="button"
                              onClick={() => setMenuSearch("")}
                              aria-label="Șterge căutarea"
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-[#081c3b] cursor-pointer"
                            >
                              <X size={13} />
                            </button>
                          )}
                        </div>

                        {/* Category pills */}
                        {activeCategories.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedCategory("all")}
                              className={`rounded-full px-3 py-1 text-[11.5px] font-semibold transition cursor-pointer ${
                                selectedCategory === "all"
                                  ? "bg-[#081c3b] text-white"
                                  : "border border-slate-200 bg-white text-slate-600 hover:border-[#0284c7] hover:text-[#081c3b]"
                              }`}
                            >
                              Toate produsele
                            </button>
                            {activeCategories.map((cat) => (
                              <button
                                key={cat.id}
                                type="button"
                                onClick={() => setSelectedCategory(cat.id)}
                                className={`rounded-full px-3 py-1 text-[11.5px] font-semibold transition cursor-pointer ${
                                  selectedCategory === cat.id
                                    ? "bg-[#081c3b] text-white"
                                    : "border border-slate-200 bg-white text-slate-600 hover:border-[#0284c7] hover:text-[#081c3b]"
                                }`}
                              >
                                {cat.name}
                                <span className="ml-1 opacity-65">({cat.count})</span>
                              </button>
                            ))}
                          </div>
                        )}

                        {/* Live menu products list */}
                        {menuLoading ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 animate-pulse">
                            {[0, 1, 2, 3].map((idx) => (
                              <div key={idx} className="h-14 rounded-xl bg-white/80 border border-slate-200/70" />
                            ))}
                          </div>
                        ) : menuError ? (
                          <div className="rounded-xl border border-rose-200 bg-white px-4 py-3 flex items-center justify-between gap-3">
                            <span className="text-[12.5px] text-rose-700">
                              Nu am putut încărca meniul: {menuError}
                            </span>
                            <button
                              type="button"
                              onClick={retryMenuCatalog}
                              className="shrink-0 rounded-lg bg-[#081c3b] px-3 py-1.5 text-[11.5px] font-bold text-white cursor-pointer"
                            >
                              Reîncearcă
                            </button>
                          </div>
                        ) : flatMenuItems.length > 0 ? (
                          <div className="max-h-56 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5 pr-1">
                            {flatMenuItems.map((m) => {
                              const inCartQty = cartQtyById.get(m.id) ?? 0;
                              return (
                                <button
                                  key={m.id}
                                  type="button"
                                  onClick={() => addMenuItemToCart(m)}
                                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition cursor-pointer ${
                                    inCartQty > 0
                                      ? "border-[#0284c7] bg-[#eef6ff]"
                                      : "border-slate-200/80 bg-white hover:border-[#0284c7] hover:bg-[#eef6ff]/60"
                                  }`}
                                >
                                  <div className="min-w-0">
                                    <span className="block text-[12.5px] font-bold text-[#081c3b] truncate">
                                      {m.title}
                                    </span>
                                    <span className="block text-[10.5px] text-slate-500 truncate">
                                      {m.category}
                                      {m.volume ? ` · ${m.volume}` : ""}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <span className="text-[12px] font-extrabold text-[#0284c7] tabular-nums">
                                      {money(m.price)}
                                    </span>
                                    {inCartQty > 0 ? (
                                      <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#081c3b] px-1.5 text-[10.5px] font-bold text-white tabular-nums">
                                        {inCartQty}
                                      </span>
                                    ) : (
                                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#eef6ff] text-[#0284c7]">
                                        <Plus size={12} />
                                      </span>
                                    )}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="rounded-xl border border-dashed border-slate-200 bg-white/80 px-4 py-4 text-center">
                            <p className="text-[12.5px] font-semibold text-slate-600">
                              {menuSearch.trim()
                                ? `Niciun produs găsit pentru „${menuSearch.trim()}”.`
                                : "Nu există produse active în această categorie."}
                            </p>
                            {(menuSearch.trim() || selectedCategory !== "all") && (
                              <button
                                type="button"
                                onClick={() => {
                                  setMenuSearch("");
                                  setSelectedCategory("all");
                                }}
                                className="mt-2 inline-flex items-center gap-1 rounded-lg border border-[#cce3f9] bg-[#eef6ff] px-3 py-1 text-[11.5px] font-semibold text-[#0f2950] hover:bg-sky-100 cursor-pointer"
                              >
                                Arată toate produsele
                              </button>
                            )}
                          </div>
                        )}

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
                      !isCancelled && (
                        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-6 text-center">
                          <p className="text-[13px] font-semibold text-slate-500">
                            Nicio comandă Room Service înregistrată pentru acest oaspete.
                          </p>
                          <p className="text-[11.5px] text-slate-400 mt-0.5">
                            Când oaspetele sună din cameră, apasă butonul de mai sus pentru a trimite comanda direct în KDS și pe factura camerei.
                          </p>
                        </div>
                      )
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
                                <div className="flex flex-wrap items-center gap-2">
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
                                        ? "Pe nota camerei · neachitat"
                                        : "Neachitat"}
                                  </span>
                                  <span className="text-[14px] font-black text-[#081c3b] tabular-nums">
                                    {money(ord.total_amount)}
                                  </span>
                                  {!isCancelled && ord.status !== "cancelled" && (
                                    <button
                                      type="button"
                                      disabled={actionBusy !== null}
                                      onClick={() =>
                                        void toggleItemPayment(
                                          "order",
                                          ord.id,
                                          ord.payment_status !== "paid",
                                        )
                                      }
                                      className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition disabled:opacity-50 cursor-pointer ${
                                        ord.payment_status !== "paid"
                                          ? "border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700"
                                          : "border-slate-200 bg-white text-slate-500 hover:border-amber-400 hover:text-amber-800"
                                      }`}
                                    >
                                      {actionBusy === `toggle:order:${ord.id}`
                                        ? "..."
                                        : ord.payment_status !== "paid"
                                          ? "Achitat"
                                          : "Neachitat"}
                                    </button>
                                  )}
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
                  )}

                  {/* Extra services / addons with individual paid toggle */}
                  {folio.addons.length > 0 && (
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2">
                        <Receipt size={15} className="text-[#0284c7]" />
                        <h3 className="text-[14px] font-bold text-[#081c3b]">
                          Servicii extra și suplimente ({folio.addons.length})
                        </h3>
                      </div>
                      <div className="space-y-2">
                        {folio.addons.map((addon) => {
                          const addonPaid = addon.status === "paid";
                          return (
                            <div
                              key={addon.id}
                              className="rounded-xl border border-slate-200/85 bg-white px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <p className="text-[13px] font-bold text-[#081c3b] m-0 truncate">
                                  {addon.quantity > 1 ? `${addon.quantity}× ` : ""}
                                  {addon.title}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                    addonPaid
                                      ? "bg-emerald-50 text-emerald-700"
                                      : "bg-amber-50 text-amber-800"
                                  }`}
                                >
                                  {addonPaid ? "Achitat" : "Neachitat"}
                                </span>
                                <span className="text-[13.5px] font-black text-[#081c3b] tabular-nums">
                                  {money(addon.total_price)}
                                </span>
                                {!isCancelled && (
                                  <button
                                    type="button"
                                    disabled={actionBusy !== null}
                                    onClick={() =>
                                      void toggleItemPayment("addon", addon.id, !addonPaid)
                                    }
                                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition disabled:opacity-50 cursor-pointer ${
                                      !addonPaid
                                        ? "border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700"
                                        : "border-slate-200 bg-white text-slate-500 hover:border-amber-400 hover:text-amber-800"
                                    }`}
                                  >
                                    {actionBusy === `toggle:addon:${addon.id}`
                                      ? "..."
                                      : !addonPaid
                                        ? "Achitat"
                                        : "Neachitat"}
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Maintenance tickets if any */}
                  {!isCancelled && folio.tickets.length > 0 && (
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
                    </>
                  )}
                  </div>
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
                              isCancelled
                                ? "text-sky-300"
                                : summary.accommodation_due === 0
                                  ? "text-sky-300"
                                  : "text-sky-200/75"
                            }`}
                          >
                            {isCancelled
                              ? bk.payment_status === "refunded"
                                ? "Stornată · rambursată Stripe"
                                : "Anulată"
                              : summary.accommodation_due === 0
                                ? "Încasată"
                                : "De achitat"}
                          </span>
                        </div>
                        <span className={`font-bold tabular-nums ${isCancelled ? "text-sky-200/50 line-through" : ""}`}>
                          {money(summary.accommodation_total)}
                        </span>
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
                        <span className="font-bold text-sky-300 tabular-nums">
                          {money(summary.total_paid)}
                        </span>
                      </div>
                    </div>

                    {/* Balance Due Highlight */}
                    <div
                      className={`rounded-2xl border p-4 flex items-center justify-between gap-3 ${
                        summary.balance_due === 0
                          ? "bg-white/[0.08] border-sky-300/30"
                          : "bg-[#0284c7]/25 border-sky-300/40"
                      }`}
                    >
                      <div>
                        <span className="block text-[11.5px] font-semibold text-sky-100/80">
                          Rest de plată la check-out
                        </span>
                        <span className="text-[11px] text-sky-200/70">
                          {isCancelled
                            ? bk.payment_status === "refunded"
                              ? "Rezervare anulată · sumă rambursată pe card"
                              : "Rezervare anulată · fără restanțe"
                            : summary.balance_due === 0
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
                    {isCompleted && (
                      <div
                        className={`rounded-xl border px-3.5 py-2.5 text-[11.5px] leading-snug ${
                          summary.balance_due === 0
                            ? "border-emerald-400/30 bg-emerald-500/15 text-emerald-100"
                            : "border-amber-300/35 bg-amber-400/15 text-amber-100"
                        }`}
                      >
                        {summary.balance_due === 0
                          ? "Sejur finalizat · Sold 0 RON (achitat integral pe profilul oaspetelui)."
                          : "Check-out efectuat cu restanță — datoria rămâne activă în contul oaspetelui până marchezi achitarea."}
                      </div>
                    )}

                    {!isCancelled && summary.balance_due > 0 && (
                      <button
                        type="button"
                        disabled={actionBusy !== null}
                        onClick={() => void runDeskAction("mark_paid")}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-4 py-3 text-[13px] font-extrabold text-[#06142c] shadow-sm transition disabled:opacity-50 cursor-pointer"
                      >
                        <CheckCircle2 size={15} />
                        <span>
                          {actionBusy === "mark_paid"
                            ? "Se înregistrează încasarea..."
                            : "Marchează tot achitat (sold 0 RON)"}
                        </span>
                      </button>
                    )}

                    {!isCancelled && !isCompleted && (
                      <>
                        <button
                          type="button"
                          disabled={actionBusy !== null}
                          onClick={() => void runDeskAction("checkout_settle", { mark_paid: true })}
                          className="w-full inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white hover:bg-sky-50 px-5 text-[13px] font-extrabold text-[#081c3b] shadow-[0_12px_28px_-10px_rgba(2,8,20,0.45)] transition disabled:opacity-50 cursor-pointer border-none whitespace-nowrap"
                        >
                          <LogOut size={14} className="text-[#0284c7]" />
                          <span>
                            {actionBusy === "checkout_settle"
                              ? "Se finalizează..."
                              : summary.balance_due > 0
                                ? "Încasează și finalizează check-out"
                                : "Finalizează check-out"}
                          </span>
                          <ArrowRight size={14} className="text-[#0284c7]" />
                        </button>

                        {summary.balance_due > 0 && (
                          <button
                            type="button"
                            disabled={actionBusy !== null}
                            onClick={() => void runDeskAction("checkout_settle", { mark_paid: false })}
                            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-amber-300/35 bg-amber-400/12 hover:bg-amber-400/20 px-4 py-2.5 text-[12px] font-bold text-amber-100 transition disabled:opacity-50 cursor-pointer"
                          >
                            <span>
                              {actionBusy === "checkout_unpaid"
                                ? "Se finalizează check-out..."
                                : "Check-out fără încasare (păstrează restanța)"}
                            </span>
                          </button>
                        )}
                      </>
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
