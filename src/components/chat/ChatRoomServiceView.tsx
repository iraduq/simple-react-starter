import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChefHat,
  CreditCard,
  Loader2,
  Minus,
  Plus,
  Receipt,
  ShoppingBag,
  Truck,
  UtensilsCrossed,
} from "lucide-react";
import { apiFetch } from "../../lib/api";
import { API_URL } from "../../lib/config";
import { hasStoredAuth } from "../../lib/session";
import { type CurrencyCode, formatChatMoney } from "./chatTypes";

type MenuItem = {
  id: string;
  title: string;
  description?: string | null;
  price: number;
  volume_or_weight?: string | null;
  image_url?: string | null;
  is_available?: boolean;
};

type MenuCategory = {
  id: number;
  name: string;
  items: MenuItem[];
};

export type ActiveChatOrder = {
  order_code: string;
  status: string;
  total_price: number;
  location_label?: string | null;
  items_count?: number;
};

const API_BASE = API_URL.replace(/\/$/, "");

function resolveImg(url?: string | null): string | undefined {
  if (!url) return undefined;
  return /^(https?:|data:|blob:)/.test(url)
    ? url
    : `${API_BASE}${url.startsWith("/") ? "" : "/"}${url}`;
}

const ORDER_STEPS = [
  { key: "preparing", label: "În pregătire", Icon: ChefHat },
  { key: "delivering", label: "Pe drum", Icon: Truck },
  { key: "delivered", label: "Livrat", Icon: Check },
] as const;

function stepIndexForStatus(status: string): number {
  const s = (status || "").toLowerCase();
  if (s === "delivered" || s === "completed") return 2;
  if (s === "delivering" || s === "on_the_way" || s === "ready") return 1;
  return 0;
}

export default function ChatRoomServiceView({
  currency,
  defaultRoomNumber,
  bookingId,
  bookingCode,
  initialOrder,
  onOrderCreated,
  onNavigate,
  onClose,
}: {
  currency: CurrencyCode;
  defaultRoomNumber?: string;
  bookingId?: string;
  bookingCode?: string;
  initialOrder?: ActiveChatOrder | null;
  onOrderCreated?: (order: ActiveChatOrder) => void;
  onNavigate: (path: string) => void;
  onClose: () => void;
}) {
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [loadingMenu, setLoadingMenu] = useState(true);
  const [activeCatId, setActiveCatId] = useState<number | "all">("all");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [roomInput, setRoomInput] = useState(defaultRoomNumber || "");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"room_charge" | "card">(
    "room_charge",
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [trackedOrder, setTrackedOrder] = useState<ActiveChatOrder | null>(
    initialOrder || null,
  );

  useEffect(() => {
    let alive = true;
    setLoadingMenu(true);
    fetch(`${API_BASE}/menu/full`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data: MenuCategory[]) => {
        if (!alive) return;
        const clean = (Array.isArray(data) ? data : [])
          .map((cat) => ({
            ...cat,
            items: (cat.items || []).filter((it) => it.is_available !== false),
          }))
          .filter((cat) => cat.items.length > 0);
        setCategories(clean);
      })
      .catch(() => {
        if (alive) setCategories([]);
      })
      .finally(() => {
        if (alive) setLoadingMenu(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  // Poll live status while an active order is tracked in this view
  useEffect(() => {
    if (!trackedOrder?.order_code) return;
    const code = trackedOrder.order_code;
    const poll = () => {
      fetch(`${API_BASE}/orders/track/${encodeURIComponent(code)}`, {
        credentials: "include",
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (!data?.order_code) return;
          setTrackedOrder({
            order_code: data.order_code,
            status: data.status || "pending",
            total_price: Number(data.total_price || 0),
            location_label: data.location_label,
            items_count: Array.isArray(data.items) ? data.items.length : undefined,
          });
        })
        .catch(() => {});
    };
    const timer = window.setInterval(poll, 12_000);
    return () => window.clearInterval(timer);
  }, [trackedOrder?.order_code]);

  const allItems = useMemo(
    () => categories.flatMap((c) => c.items),
    [categories],
  );

  const visibleItems = useMemo(() => {
    if (activeCatId === "all") return allItems;
    return categories.find((c) => c.id === activeCatId)?.items || [];
  }, [activeCatId, allItems, categories]);

  const cartLines = useMemo(
    () =>
      Object.entries(cart)
        .filter(([, qty]) => qty > 0)
        .map(([id, qty]) => {
          const item = allItems.find((x) => x.id === id);
          return item ? { item, qty } : null;
        })
        .filter((x): x is { item: MenuItem; qty: number } => Boolean(x)),
    [cart, allItems],
  );

  const cartCount = cartLines.reduce((acc, l) => acc + l.qty, 0);
  const cartTotal = cartLines.reduce(
    (acc, l) => acc + Number(l.item.price || 0) * l.qty,
    0,
  );

  const setQty = (id: string, delta: number) => {
    setCart((prev) => {
      const next = Math.max(0, Math.min(20, (prev[id] || 0) + delta));
      if (next === 0) {
        const { [id]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [id]: next };
    });
  };

  const placeOrder = async () => {
    if (!cartLines.length) return;
    if (!hasStoredAuth()) {
      onNavigate("/login");
      return;
    }
    const loc = roomInput.trim();
    if (!loc && !bookingId) {
      setError("Introdu numărul camerei pentru livrare.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const created = await apiFetch<{
        order_code: string;
        status: string;
        total_price: number;
        location_label?: string;
      }>("/orders", {
        method: "POST",
        body: JSON.stringify({
          booking_id: bookingId || undefined,
          booking_code: bookingCode || undefined,
          location_label: loc ? `Camera ${loc.replace(/^camera\s+/i, "")}` : undefined,
          items: cartLines.map(({ item, qty }) => ({
            id: item.id,
            title: item.title,
            price: item.price,
            qty,
          })),
          payment_method: paymentMethod,
          notes: notes.trim() || undefined,
        }),
      });

      if (paymentMethod === "card") {
        const payRes = await apiFetch<{ checkout_url: string }>(
          `/orders/${encodeURIComponent(created.order_code)}/checkout-card`,
          { method: "POST" },
        );
        if (payRes?.checkout_url) {
          window.location.href = payRes.checkout_url;
          return;
        }
      }

      const active: ActiveChatOrder = {
        order_code: created.order_code,
        status: created.status || "pending",
        total_price: Number(created.total_price || cartTotal),
        location_label: created.location_label,
        items_count: cartCount,
      };
      setTrackedOrder(active);
      setCart({});
      setNotes("");
      onOrderCreated?.(active);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Nu am putut trimite comanda. Încearcă din nou.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const activeStep = trackedOrder ? stepIndexForStatus(trackedOrder.status) : 0;

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-white">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2 border-b border-sky-100 bg-sky-50/80 px-3.5 py-2.5">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11.5px] font-bold text-[#0f2950] shadow-xs ring-1 ring-sky-200/80 hover:bg-sky-50 cursor-pointer"
        >
          <ArrowLeft size={13} />
          Înapoi la chat
        </button>
        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-extrabold text-[#0f2950]">
          <UtensilsCrossed size={13} className="text-[#0284c7]" />
          Room Service
        </span>
        <button
          type="button"
          onClick={() => onNavigate("/places")}
          title="Deschide pagina completă de meniu"
          className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#0284c7] hover:underline bg-transparent border-none cursor-pointer"
        >
          Meniu <ArrowUpRight size={12} />
        </button>
      </div>

      {/* Live Order Tracking Banner (when an order was placed or is active) */}
      {trackedOrder && (
        <div className="border-b border-sky-100 bg-sky-50/60 px-3.5 py-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11.5px] font-extrabold text-[#0f2950]">
                Comanda #{trackedOrder.order_code}
              </p>
              <p className="text-[10.5px] text-slate-500">
                {trackedOrder.location_label || "Livrare în cameră"} ·{" "}
                <span className="font-semibold text-[#0f2950]">
                  {formatChatMoney(trackedOrder.total_price, currency)}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onNavigate(`/comanda/${encodeURIComponent(trackedOrder.order_code)}`)
              }
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#0f2950] px-2.5 py-1 text-[10.5px] font-bold text-white hover:bg-[#0284c7] transition-colors cursor-pointer border-none"
            >
              Urmărește <ArrowUpRight size={11} />
            </button>
          </div>

          <div className="mt-2.5 grid grid-cols-3 gap-1.5">
            {ORDER_STEPS.map(({ key, label, Icon }, idx) => {
              const reached = idx <= activeStep;
              return (
                <div
                  key={key}
                  className={`flex items-center gap-1 rounded-lg px-2 py-1.5 text-[10.5px] font-bold ${
                    reached
                      ? "bg-white text-[#0f2950] ring-1 ring-sky-200"
                      : "bg-slate-100/80 text-slate-400"
                  }`}
                >
                  <Icon
                    size={12}
                    className={reached ? "text-[#0284c7] shrink-0" : "shrink-0"}
                  />
                  <span className="truncate">{label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Category Filter Strip */}
      {categories.length > 1 && (
        <div className="flex gap-1.5 overflow-x-auto border-b border-slate-100 px-3.5 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button
            type="button"
            onClick={() => setActiveCatId("all")}
            className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer border ${
              activeCatId === "all"
                ? "border-[#0f2950] bg-[#0f2950] text-white"
                : "border-slate-200 bg-white text-slate-600 hover:border-sky-300"
            }`}
          >
            Toate
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCatId(cat.id)}
              className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer border ${
                activeCatId === cat.id
                  ? "border-[#0f2950] bg-[#0f2950] text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-sky-300"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      )}

      {/* Dish List */}
      <div
        className="flex-1 overflow-y-auto overscroll-contain px-3.5 py-3 space-y-2"
        style={{ contain: "layout paint style" }}
      >
        {loadingMenu ? (
          <div className="flex items-center justify-center py-10 text-slate-400 gap-2 text-[12px]">
            <Loader2 size={15} className="animate-spin text-[#0284c7]" />
            Încărcăm meniul…
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 text-center text-[12px] text-slate-500">
            Meniul nu este disponibil momentan. Poți consulta pagina{" "}
            <button
              type="button"
              onClick={() => onNavigate("/places")}
              className="font-bold text-[#0284c7] underline bg-transparent border-none cursor-pointer"
            >
              Restaurant & Bar
            </button>
            .
          </div>
        ) : (
          visibleItems.slice(0, 30).map((item) => {
            const qty = cart[item.id] || 0;
            const img = resolveImg(item.image_url);
            return (
              <div
                key={item.id}
                className="flex items-center gap-2.5 rounded-2xl border border-slate-100 bg-white p-2 shadow-[0_2px_8px_-6px_rgba(15,41,80,0.16)]"
              >
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                  {img ? (
                    <img
                      src={img}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="grid h-full w-full place-items-center bg-sky-50 text-[#0284c7]">
                      <UtensilsCrossed size={18} />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-bold text-[#0f2950]">
                    {item.title}
                  </p>
                  {item.volume_or_weight && (
                    <p className="text-[10.5px] text-slate-400">
                      {item.volume_or_weight}
                    </p>
                  )}
                  <p className="mt-0.5 text-[12px] font-extrabold text-[#0284c7] tabular-nums">
                    {formatChatMoney(Number(item.price || 0), currency)}
                  </p>
                </div>

                {qty === 0 ? (
                  <button
                    type="button"
                    onClick={() => setQty(item.id, 1)}
                    aria-label={`Adaugă ${item.title}`}
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-sky-50 text-[#0f2950] hover:bg-[#0284c7] hover:text-white transition-colors cursor-pointer border-none"
                  >
                    <Plus size={14} strokeWidth={2.5} />
                  </button>
                ) : (
                  <div className="flex shrink-0 items-center gap-1 rounded-xl bg-sky-50 p-1">
                    <button
                      type="button"
                      onClick={() => setQty(item.id, -1)}
                      aria-label={`Scade ${item.title}`}
                      className="grid h-6 w-6 place-items-center rounded-lg bg-white text-[#0f2950] shadow-2xs cursor-pointer border-none"
                    >
                      <Minus size={11} />
                    </button>
                    <span className="min-w-[18px] text-center text-[12px] font-extrabold text-[#0f2950] tabular-nums">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty(item.id, 1)}
                      aria-label={`Crește ${item.title}`}
                      className="grid h-6 w-6 place-items-center rounded-lg bg-[#0f2950] text-white cursor-pointer border-none"
                    >
                      <Plus size={11} />
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Compact Cart Checkout Drawer (only when items selected) */}
      {cartCount > 0 && (
        <div className="border-t border-sky-100 bg-slate-50/90 px-3.5 py-3 space-y-2">
          <div className="grid grid-cols-2 gap-1.5">
            <input
              type="text"
              value={roomInput}
              onChange={(e) => {
                setRoomInput(e.target.value);
                if (error) setError("");
              }}
              placeholder="Nr. cameră (ex. 204)"
              aria-label="Număr cameră"
              className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-[#0f2950] outline-none focus:border-[#0284c7]"
            />
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Notițe (opțional)"
              aria-label="Notițe comandă"
              maxLength={200}
              className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-[#0f2950] outline-none focus:border-[#0284c7]"
            />
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setPaymentMethod("room_charge")}
              className={`inline-flex items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-bold transition-colors cursor-pointer border ${
                paymentMethod === "room_charge"
                  ? "border-[#0284c7] bg-sky-50 text-[#0f2950]"
                  : "border-slate-200 bg-white text-slate-500"
              }`}
            >
              <Receipt size={12} />
              Adaugă la notă
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod("card")}
              className={`inline-flex items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-bold transition-colors cursor-pointer border ${
                paymentMethod === "card"
                  ? "border-[#0284c7] bg-sky-50 text-[#0f2950]"
                  : "border-slate-200 bg-white text-slate-500"
              }`}
            >
              <CreditCard size={12} />
              Plată cu cardul
            </button>
          </div>

          {error && (
            <p className="text-[11px] font-semibold text-rose-600">{error}</p>
          )}

          <button
            type="button"
            disabled={submitting}
            onClick={placeOrder}
            className="flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-[12.5px] font-bold text-white shadow-sm hover:brightness-110 active:scale-[0.99] transition-all cursor-pointer border-none disabled:opacity-60"
            style={{
              background:
                "linear-gradient(135deg, #0b2247 0%, #15407d 58%, #0284c7 100%)",
            }}
          >
            {submitting ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <ShoppingBag size={14} />
            )}
            <span>
              {hasStoredAuth()
                ? `Trimite comanda (${cartCount}) · ${formatChatMoney(cartTotal, currency)}`
                : "Autentifică-te pentru a comanda"}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
