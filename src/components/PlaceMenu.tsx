import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  UtensilsCrossed,
  Plus,
  Minus,
  ShoppingBag,
  BedDouble,
  Trash2,
  Lock,
  CalendarX,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Crown,
} from "lucide-react";
import type { MenuCategory } from "../types/places";
import { lei } from "../services/placesService";
import { apiFetch, getCachedUser, hasSession } from "../lib/auth";
import { useCart } from "../context/CartContext";
import { useToast } from "./Toast";
import {
  classifyMenuItemVat,
  computeCartVatBreakdown,
  useFiscalSettings,
} from "../lib/fiscalSettings";

interface ActiveStayRoom {
  booking_id: string;
  booking_code: string;
  room_id: string;
  room_title: string;
  unit_id?: string | null;
  unit_number?: string | null;
  location_label: string;
}

export default function PlaceMenu({
  categories,
  placeCategory,
  onOrderRedirect,
}: {
  categories: MenuCategory[];
  placeCategory?: string;
  onOrderRedirect?: () => void;
}) {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { settings: fiscalSettings } = useFiscalSettings();

  const withItems = categories.filter((c) => (c.items?.length ?? 0) > 0);
  const [active, setActive] = useState<number | null>(null);
  const current = withItems.find((c) => c.id === active) ?? withItems[0];

  const isNonFoodVenue = placeCategory
    ? ["spa", "plaja", "plajă", "beach", "wellness"].includes(placeCategory.toLowerCase())
    : withItems.length > 0 &&
      withItems.every((c) => {
        const norm = `${c.name} ${c.description || ""}`
          .normalize("NFKD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase();
        return /(spa|masaj|wellness|sauna|terapi|plaja|sezlong|baldachin|beach|solarium)/.test(norm);
      });

  const {
    cart,
    cartLines,
    totalCount,
    subtotalAmount,
    addItem,
    decItem,
    removeItem,
    clearCart,
  } = useCart();
  const [cartViewOpen, setCartViewOpen] = useState(false);

  // Active stay rooms fetched from backend
  const [checkingRooms, setCheckingRooms] = useState(false);
  const [activeRooms, setActiveRooms] = useState<ActiveStayRoom[]>([]);
  const [selectedBookingId, setSelectedBookingId] = useState<string>("");
  const [eligibilityMsg, setEligibilityMsg] = useState<string | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<"room_charge" | "card_online" | "card" | "cash">("room_charge");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [vipBenefit, setVipBenefit] = useState<{
    tier: string;
    discount_percent: number;
    reason?: string | null;
    points_balance?: number;
  } | null>(null);
  const [vipPointsBalance, setVipPointsBalance] = useState<number>(0);
  const [useLoyaltyPoints, setUseLoyaltyPoints] = useState<boolean>(false);

  useEffect(() => {
    if (!hasSession()) {
      setVipBenefit(null);
      setVipPointsBalance(0);
      return;
    }
    apiFetch<{
      tier: string;
      points_balance?: number;
      order_discount_percent?: number;
      order_discount_reason?: string | null;
    }>("/loyalty/my-account")
      .then((acc) => {
        if (typeof acc?.points_balance === "number") {
          setVipPointsBalance(acc.points_balance);
        }
        const pct = Number(acc?.order_discount_percent || 0);
        if (acc?.tier && pct > 0) {
          setVipBenefit({
            tier: acc.tier,
            discount_percent: pct,
            points_balance: acc.points_balance,
            reason:
              acc.order_discount_reason ||
              `Reducere automată ${pct}% aplicată deoarece ai statutul VIP ${acc.tier}`,
          });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!cartViewOpen) return;
    if (!hasSession()) {
      setActiveRooms([]);
      setEligibilityMsg("Autentifică-te în contul tău pentru a verifica rezervarea activă de astăzi.");
      return;
    }
    setCheckingRooms(true);
    apiFetch<{
      eligible: boolean;
      active_rooms: ActiveStayRoom[];
      vip_benefit?: { tier: string; discount_percent: number; reason?: string | null; points_balance?: number };
      message?: string | null;
    }>("/orders/active-stay-rooms")
      .then((res) => {
        if (typeof res?.vip_benefit?.points_balance === "number") {
          setVipPointsBalance(res.vip_benefit.points_balance);
        }
        if (res?.vip_benefit && Number(res.vip_benefit.discount_percent || 0) > 0) {
          setVipBenefit(res.vip_benefit);
        }
        const list = res?.active_rooms || [];
        setActiveRooms(list);
        if (list.length > 0) {
          setSelectedBookingId(list[0].booking_id);
          setEligibilityMsg(null);
        } else {
          setSelectedBookingId("");
          setEligibilityMsg(
            res?.message ||
              "Nu ai o cameră activă în ziua de astăzi. Comenzile Room Service sunt permise doar oaspeților cazați în prezent.",
          );
        }
      })
      .catch(() => {
        setActiveRooms([]);
        setEligibilityMsg("Nu am putut verifica rezervările active. Te rugăm să te autentifici din nou.");
      })
      .finally(() => setCheckingRooms(false));
  }, [cartViewOpen]);

  const vipDiscountPercent = vipBenefit?.discount_percent ?? 0;
  const vipDiscountAmount =
    vipDiscountPercent > 0
      ? Math.round(subtotalAmount * (vipDiscountPercent / 100) * 100) / 100
      : 0;
  const afterVipAmount = Math.max(0, Math.round((subtotalAmount - vipDiscountAmount) * 100) / 100);
  const maxPointsDiscountRon = Math.round((vipPointsBalance / 10) * 100) / 100;
  const pointsDiscountRon = useLoyaltyPoints
    ? Math.min(afterVipAmount, maxPointsDiscountRon)
    : 0;
  const pointsUsed = useLoyaltyPoints
    ? Math.min(vipPointsBalance, Math.round(pointsDiscountRon * 10))
    : 0;
  const totalAmount = Math.max(0, Math.round((afterVipAmount - pointsDiscountRon) * 100) / 100);

  const selectedRoomObj = activeRooms.find((r) => r.booking_id === selectedBookingId) || activeRooms[0];

  const handlePlaceOrder = async () => {
    if (!cartLines.length || !selectedRoomObj) return;
    setSubmitting(true);
    try {
      const res = await apiFetch<{ order_code: string }>("/orders", {
        method: "POST",
        body: JSON.stringify({
          booking_id: selectedRoomObj.booking_id,
          booking_code: selectedRoomObj.booking_code,
          location_label: selectedRoomObj.location_label,
          payment_method: paymentMethod,
          use_loyalty_points: useLoyaltyPoints,
          notes: notes.trim() || undefined,
          items: cartLines.map((l) => ({
            id: l.id,
            title: l.title,
            price: l.price,
            qty: l.qty,
          })),
        }),
      });
      clearCart({ skipServer: true });
      setNotes("");
      setCartViewOpen(false);
      try {
        localStorage.setItem("casa_esy_active_order_code", res.order_code);
        localStorage.setItem(
          "casa_esy_active_order_owner",
          (getCachedUser()?.email || "guest").toLowerCase()
        );
        window.dispatchEvent(
          new CustomEvent("casa-esy-active-order-changed", { detail: { order_code: res.order_code } })
        );
      } catch {}
      if (paymentMethod === "card_online" && totalAmount > 0) {
        try {
          const stripeRes = await apiFetch<{ checkout_url: string }>(
            `/orders/${encodeURIComponent(res.order_code)}/checkout-card`,
            { method: "POST" }
          );
          if (stripeRes.checkout_url) {
            window.location.href = stripeRes.checkout_url;
            return;
          }
        } catch (err: unknown) {
          toast(err instanceof Error ? err.message : "Eroare inițiere plată Stripe.", "error");
        }
      }

      if (onOrderRedirect) onOrderRedirect();
      toast(`Comanda ${res.order_code} a fost trimisă!`, "success");
      navigate(`/comanda/${res.order_code}`);
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : "Eroare la trimiterea comenzii.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (withItems.length === 0) {
    return (
      <div className="py-14 text-center">
        <UtensilsCrossed className="mx-auto mb-3 text-[#0284c7]" size={26} strokeWidth={1.5} />
        <p className="text-[15.5px] font-bold text-[#081c3b]">Meniul nu este disponibil încă</p>
        <p className="mt-1 text-[13.5px] text-slate-500">Revino curând pentru oferta acestei locații.</p>
      </div>
    );
  }

  /* ── VEDERE COȘ & FINALIZARE COMANDĂ DIRECT ÎN MODALUL DIN DREAPTA ── */
  if (cartViewOpen) {
    return (
      <div className="flex flex-col space-y-6 text-[#081c3b] pb-4">
        {/* Header de întoarcere la meniu */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#0369a1]">
              <Sparkles size={12} className="text-[#0284c7]" /> Room Service · Hotel Radu
            </span>
            <h3 className="mt-1 !font-['Plus_Jakarta_Sans',sans-serif] text-[20px] sm:text-[26px] font-extrabold tracking-[-0.025em] leading-tight text-[#081c3b] m-0">
              Coșul tău — Livrare în cameră
            </h3>
          </div>

          <button
            type="button"
            onClick={() => setCartViewOpen(false)}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-[11.5px] font-bold uppercase tracking-wider text-[#081c3b] hover:border-[#0284c7] hover:text-[#0284c7] transition cursor-pointer shrink-0"
          >
            <ArrowLeft size={14} /> Înapoi la meniu
          </button>
        </div>

        {/* 1. Produsele din Coș */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#0284c7]">
              1. Produsele din coșul tău ({totalCount})
            </span>
            {cartLines.length > 0 && (
              <button
                type="button"
                onClick={() => clearCart()}
                className="text-xs font-semibold text-rose-700 hover:underline cursor-pointer"
              >
                Golește coșul
              </button>
            )}
          </div>

          {cartLines.length === 0 ? (
            <div className="rounded-2xl border border-[#e2e8f0] bg-[#f8fafc] p-6 text-center text-sm text-[#475569]">
              {isNonFoodVenue
                ? "Coșul tău este gol. Apasă pe „Înapoi la meniu” pentru a adăuga servicii."
                : "Coșul tău este gol. Apasă pe „Înapoi la meniu” pentru a adăuga produse."}
            </div>
          ) : (
            <div className="rounded-2xl border border-[#e2e8f0] bg-[#f8fafc] divide-y divide-[#e2e8f0]">
              {cartLines.map((line) => (
                <div
                  key={line.id}
                  className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3"
                >
                  <div className="min-w-0 flex-1 flex items-baseline justify-between gap-2 sm:block">
                    <div className="font-bold text-[14px] text-[#0d2c5c] truncate">
                      {line.title}
                    </div>
                    <div className="text-[12px] text-[#475569] shrink-0">
                      {lei(line.price)} / buc.
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-2.5">
                    <div className="inline-flex items-center gap-1 rounded-xl bg-white p-1 border border-sky-200/90 shadow-2xs">
                      <button
                        type="button"
                        aria-label={`Scade cantitatea pentru ${line.title}`}
                        onClick={() => decItem(line.id)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-[#0d2c5c] hover:bg-rose-50 hover:text-rose-600 cursor-pointer bg-transparent border-none"
                      >
                        <Minus size={13} />
                      </button>
                      <span className="text-xs font-extrabold text-[#0d2c5c] min-w-[22px] text-center tabular-nums">
                        {line.qty}
                      </span>
                      <button
                        type="button"
                        aria-label={`Crește cantitatea pentru ${line.title}`}
                        onClick={() => addItem(line, line.category)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-[#0d2c5c] hover:bg-sky-50 hover:text-[#0284c7] cursor-pointer bg-transparent border-none"
                      >
                        <Plus size={13} />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-[14px] text-[#0d2c5c] tabular-nums">
                        {lei(line.price * line.qty)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItem(line.id)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#64748b] hover:bg-rose-50 hover:text-rose-600 cursor-pointer bg-transparent border-none"
                        title="Elimină produsul"
                        aria-label={`Elimină ${line.title}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              <div className="p-4 bg-white rounded-b-2xl space-y-2.5">
                {vipBenefit && vipDiscountAmount > 0 && (
                  <>
                    <div className="flex items-center justify-between text-xs font-semibold text-[#475569]">
                      <span>{isNonFoodVenue ? "Subtotal servicii" : "Subtotal produse"}</span>
                      <span>{lei(subtotalAmount)}</span>
                    </div>
                    <div className="rounded-xl border border-sky-200/90 bg-sky-50/80 px-3 py-2 flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2 min-w-0">
                        <Crown size={14} className="text-[#0284c7] shrink-0 mt-0.5" />
                        <div className="text-xs leading-snug">
                          <div className="font-bold text-[#0f2950]">
                            Reducere automată VIP {vipBenefit.tier} (-{vipDiscountPercent}%)
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {vipBenefit.reason ||
                              `Aplicată automat deoarece deții statutul VIP ${vipBenefit.tier}`}
                          </div>
                        </div>
                      </div>
                      <span className="font-bold text-xs text-emerald-700 shrink-0 tabular-nums">
                        -{lei(vipDiscountAmount)}
                      </span>
                    </div>
                  </>
                )}

                {(() => {
                  const cartVatBuckets = computeCartVatBreakdown(
                    cartLines.map((l) => ({
                      title: l.title,
                      category: l.category,
                      price: l.price,
                      qty: l.qty,
                    })),
                    totalAmount,
                    fiscalSettings,
                  );
                  if (cartVatBuckets.length === 0) return null;
                  return (
                    <div className="rounded-xl border border-[#cce3f9] bg-[#eef6ff]/60 px-3 py-2 space-y-1 text-[11px] tabular-nums">
                      <div className="font-bold uppercase tracking-wider text-[10px] text-[#0f2950]">
                        TVA inclus conform Cod Fiscal (Art. 291)
                      </div>
                      {cartVatBuckets.map((bk) => (
                        <div
                          key={bk.vat_rate_percent}
                          className="flex items-center justify-between gap-2 text-slate-600"
                        >
                          <span>
                            <strong className="text-[#0f2950]">{bk.label}</strong>{" "}
                            ({bk.description})
                          </span>
                          <span className="font-bold text-[#0f2950]">
                            {lei(bk.vat_amount)}
                          </span>
                        </div>
                      ))}
                    </div>
                  );
                })()}

                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#475569]">
                    Total de plată
                  </span>
                  <div className="flex items-baseline gap-2">
                    {vipDiscountAmount > 0 && (
                      <span className="text-xs font-semibold text-[#94a3b8] line-through">
                        {lei(subtotalAmount)}
                      </span>
                    )}
                    <span className="text-xl sm:text-2xl font-extrabold tracking-[-0.02em] text-[#081c3b] tabular-nums">
                      {lei(totalAmount)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 2. Verificare Cameră Activă */}
        <div>
          <span className="block text-[11px] font-bold uppercase tracking-[0.18em] text-[#0284c7] mb-3">
            2. Camera ta activă (cazare curentă)
          </span>

          {!hasSession() ? (
            <div className="rounded-2xl border border-sky-200/80 bg-sky-50/55 p-5 text-center space-y-3">
              <Lock className="mx-auto text-[#0284c7]" size={24} />
              <div className="!font-['Plus_Jakarta_Sans',sans-serif] text-lg font-extrabold tracking-[-0.02em] text-[#081c3b]">
                Autentificare necesară pentru Room Service
              </div>
              <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                Comenzile în cameră sunt disponibile exclusiv oaspeților cazați în prezent la Hotel Radu. Autentifică-te pentru a-ți selecta automat camera activă de astăzi.
              </p>
              <Link
                to="/login"
                onClick={() => {
                  setCartViewOpen(false);
                  if (onOrderRedirect) onOrderRedirect();
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-[#081c3b] text-white px-6 py-2.5 text-xs font-bold uppercase tracking-wider no-underline hover:bg-[#143c7a] transition"
              >
                Autentifică-te în cont
              </Link>
            </div>
          ) : checkingRooms ? (
            <div className="rounded-2xl border border-slate-200 bg-[#f8fafc] p-6 text-center text-xs text-slate-600">
              Se verifică camerele tale active pentru ziua de astăzi...
            </div>
          ) : activeRooms.length === 0 ? (
            <div className="rounded-2xl border border-sky-200/80 bg-sky-50/55 p-5 text-center space-y-3">
              <CalendarX className="mx-auto text-[#0284c7]" size={24} />
              <div className="!font-['Plus_Jakarta_Sans',sans-serif] text-lg font-extrabold tracking-[-0.02em] text-[#081c3b]">
                Nicio cameră cu sejur activ astăzi
              </div>
              <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                {eligibilityMsg}
              </p>
              <Link
                to="/rezervarile-mele"
                onClick={() => {
                  setCartViewOpen(false);
                  if (onOrderRedirect) onOrderRedirect();
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-[#081c3b] text-[#081c3b] px-5 py-2 text-xs font-bold uppercase tracking-wider no-underline hover:bg-[#081c3b] hover:text-white transition"
              >
                Vezi Rezervările Mele
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-2.5">
                {activeRooms.map((r) => {
                  const isSelected = r.booking_id === (selectedRoomObj?.booking_id ?? "");
                  return (
                    <button
                      key={r.booking_id}
                      type="button"
                      onClick={() => setSelectedBookingId(r.booking_id)}
                      className={`w-full text-left p-4 rounded-2xl border transition flex items-center justify-between gap-3 cursor-pointer ${
                        isSelected
                          ? "border-[#0284c7] bg-sky-50/75 ring-2 ring-sky-500/15"
                          : "border-slate-200 bg-white hover:border-sky-300"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#0f2950] text-sky-200 flex items-center justify-center shrink-0">
                          <BedDouble size={18} />
                        </div>
                        <div>
                          <div className="font-bold text-sm text-[#0d2c5c]">
                            {r.location_label}
                          </div>
                          <div className="text-xs text-[#475569]">
                            Sejur activ confirmat · Cod #{r.booking_code}
                          </div>
                        </div>
                      </div>
                      <span className="rounded-full bg-emerald-100 text-emerald-800 px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider">
                        Cazat Azi
                      </span>
                    </button>
                  );
                })}
              </div>

              {vipPointsBalance > 0 && (
                <div className="rounded-2xl border border-sky-200/90 bg-sky-50/75 p-4 space-y-2">
                  <label className="flex items-center justify-between gap-3 cursor-pointer">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#0369a1]">
                        Puncte VIP disponibile: {vipPointsBalance} pct
                      </p>
                      <p className="text-xs text-[#0f2950] font-medium mt-0.5">
                        Folosește punctele pentru reducere automată (10 pct = 1 leu)
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={useLoyaltyPoints}
                      onChange={(e) => setUseLoyaltyPoints(e.target.checked)}
                      className="h-5 w-5 accent-[#0284c7] rounded cursor-pointer"
                    />
                  </label>
                  {useLoyaltyPoints && pointsUsed > 0 && (
                    <div className="pt-2 border-t border-sky-200/70 text-xs font-bold text-[#0f2950]">
                      {totalAmount === 0
                        ? `Comandă gratuită! Achitată integral cu ${pointsUsed} puncte VIP (${lei(0)}).`
                        : `Plătești doar ${lei(totalAmount)} pentru că ai folosit ${pointsUsed} puncte VIP (-${lei(pointsDiscountRon)}).`}
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-3.5">
                {totalAmount > 0 && (
                  <div>
                    <label className="block text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#475569] mb-2">
                      Metodă de plată (livrare în cameră)
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(
                        [
                          { id: "room_charge", label: "Contul camerei", sub: "Room Folio (sau Card)" },
                          { id: "card_online", label: "Card Online (Stripe)", sub: "Plătește direct online" },
                          { id: "card", label: "Card la livrare", sub: "POS Mobil în cameră" },
                          { id: "cash", label: "Numerar la livrare", sub: "Cash la recepționare" },
                        ] as const
                      ).map((opt) => {
                        const active = paymentMethod === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setPaymentMethod(opt.id)}
                            className={`rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer ${
                              active
                                ? "border-[#0284c7] bg-sky-50/75 ring-2 ring-sky-500/15"
                                : "border-slate-200 bg-slate-50/70 hover:bg-white hover:border-sky-300"
                            }`}
                          >
                            <span className="block text-xs font-bold text-[#0d2c5c]">{opt.label}</span>
                            <span className="block text-[10.5px] text-[#6b7c99]">{opt.sub}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#475569] mb-1.5">
                    {isNonFoodVenue
                      ? "Mențiuni pentru recepție / echipă (opțional)"
                      : "Mențiuni pentru bucătărie (opțional)"}
                  </label>
                  <input
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={
                      isNonFoodVenue
                        ? "Ex: ora preferată, preferințe șezlong sau masaj..."
                        : "Ex: fără zahăr, tacâmuri pt. 2 persoane..."
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-[#0f2950] focus:border-[#0284c7] focus:bg-white focus:ring-2 focus:ring-sky-500/15 outline-none transition-all"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer sticky chiar în josul modalului din dreapta */}
        <div className="sticky bottom-0 z-20 -mx-4 sm:-mx-8 px-4 sm:px-8 pt-3.5 pb-4 bg-white/95 backdrop-blur-md border-t border-slate-200 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => setCartViewOpen(false)}
            className="w-full sm:w-auto min-h-[44px] rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#081c3b] hover:border-[#081c3b] cursor-pointer transition"
          >
            Continuă răsfoirea
          </button>

          <button
            type="button"
            disabled={submitting || cartLines.length === 0 || !selectedRoomObj}
            onClick={handlePlaceOrder}
            className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl text-white px-6 py-2.5 text-xs font-bold tracking-[0.04em] transition hover:brightness-110 cursor-pointer border-none disabled:opacity-40 disabled:cursor-not-allowed shadow-[0_12px_26px_-10px_rgba(2,132,199,0.5)]"
            style={{
              background:
                "linear-gradient(135deg, #0b2247 0%, #15407d 56%, #0284c7 100%)",
            }}
          >
            {submitting
              ? "Se trimite comanda..."
              : `Trimite comanda (${lei(totalAmount)})`}
            <ArrowRight size={14} className="text-sky-200" />
          </button>
        </div>
      </div>
    );
  }

  /* ── VEDERE MENIU ÎN MODALUL DIN DREAPTA ── */
  return (
    <div className="relative pb-6">
      {vipBenefit && vipBenefit.discount_percent > 0 && (
        <div className="mb-4 rounded-2xl border border-sky-200/90 bg-sky-50/80 px-4 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0f2950] text-sky-200">
              <Crown size={15} />
            </span>
            <div className="text-xs leading-snug">
              <span className="font-bold text-[#0f2950]">
                Statut VIP {vipBenefit.tier} activ:
              </span>{" "}
              <span className="text-slate-600 font-medium">
                ai automat -{vipBenefit.discount_percent}% reducere la fiecare comandă.
              </span>
            </div>
          </div>
          <span className="shrink-0 rounded-full bg-[#0f2950] text-sky-200 px-2.5 py-1 text-[10.5px] font-extrabold uppercase tracking-wider">
            -{vipBenefit.discount_percent}% VIP
          </span>
        </div>
      )}

      {/* Category Pills — sticky & hidden scrollbar for clean mobile swipe */}
      <div className="sticky top-0 z-20 -mx-4 sm:-mx-8 px-4 sm:px-8 py-2.5 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {withItems.map((c) => {
            const on = c.id === current?.id;
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={on}
                onClick={() => setActive(c.id)}
                className={`shrink-0 rounded-full border px-3.5 py-2 text-[12px] font-bold tracking-[0.01em] transition-all cursor-pointer whitespace-nowrap ${
                  on
                    ? "bg-[#0f2950] !text-white border-[#0f2950] shadow-[0_6px_16px_-6px_rgba(15,41,80,0.45)]"
                    : "bg-[#eef6ff] !text-[#0f2950] border-[#cce3f9] hover:bg-[#dceeff] hover:border-[#0284c7]"
                }`}
              >
                <span>{c.name}</span>
                <span className={`ml-1.5 tabular-nums ${on ? "text-[#cce3f9]" : "text-[#0284c7]"}`}>
                  {c.items?.length}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {current?.description && (
        <p className="mt-3.5 text-[13.5px] sm:text-[14px] leading-relaxed text-slate-500 m-0">
          {current.description}
        </p>
      )}

      {/* Listă meniu modernă — carduri tactile curate pe mobil și desktop */}
      <ul className="mt-4 space-y-3 list-none p-0 m-0">
        {current?.items?.map((it) => {
          const inCartQty = cart[String(it.id)]?.qty || 0;
          return (
            <li
              key={it.id}
              className={`group rounded-2xl border border-slate-200/85 bg-white p-3.5 sm:p-4 shadow-[0_8px_24px_-18px_rgba(8,28,59,0.14)] transition-all hover:border-sky-200 ${
                it.is_available ? "" : "opacity-55"
              }`}
            >
              <div className="flex items-start gap-3.5 sm:gap-4">
                <div className="relative h-[78px] w-[78px] sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-2xl border border-slate-200/70 bg-[#f8fafc] shadow-2xs">
                  {it.image_url ? (
                    <img
                      src={it.image_url}
                      alt={it.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <UtensilsCrossed className="absolute inset-0 m-auto text-slate-400" size={22} />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[15px] sm:text-[17px] font-extrabold tracking-[-0.02em] leading-snug text-[#081c3b] m-0 break-words">
                      {it.title}
                    </h4>
                    <span className="shrink-0 text-[14.5px] sm:text-[16.5px] font-extrabold tracking-[-0.02em] text-[#0284c7] tabular-nums whitespace-nowrap">
                      {lei(it.price)}
                    </span>
                  </div>
                  {it.description && (
                    <p className="mt-1 text-[12.5px] sm:text-[13.5px] leading-snug text-slate-600 m-0">
                      {it.description}
                    </p>
                  )}
                  {it.ingredients && (
                    <p className="mt-1 text-[11.5px] sm:text-[12px] leading-snug text-slate-500 m-0">
                      <span className="font-bold text-[#0f2950]">Ingrediente:</span>{" "}
                      <span>{it.ingredients}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Clean bottom bar: volume/status left, tactile CTA or stepper right */}
              <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  {it.volume_or_weight && (
                    <span className="rounded-lg bg-sky-50 border border-sky-200/80 px-2 py-0.5 text-[10.5px] font-bold text-[#0f2950] whitespace-nowrap">
                      {it.volume_or_weight}
                    </span>
                  )}
                  <span className="rounded-lg bg-[#f5f8fc] border border-slate-200/80 px-2 py-0.5 text-[10px] font-bold text-slate-500 whitespace-nowrap">
                    {classifyMenuItemVat(it.title, current?.name, fiscalSettings).shortLabel}
                  </span>
                  {it.is_available ? (
                    <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-emerald-700 whitespace-nowrap">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" /> Disponibil
                    </span>
                  ) : (
                    <span className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-rose-700 whitespace-nowrap">
                      Indisponibil
                    </span>
                  )}
                </div>

                {it.is_available && (
                  <div className="shrink-0">
                    {inCartQty === 0 ? (
                      <button
                        type="button"
                        onClick={() => addItem(it, current?.name)}
                        className="inline-flex items-center gap-1.5 min-h-[36px] rounded-xl bg-[#0f2950] hover:bg-[#0284c7] active:scale-[0.97] text-white px-3.5 py-1.5 text-[11.5px] font-bold tracking-[0.02em] transition-all cursor-pointer border-none shadow-2xs"
                      >
                        <Plus size={13} className="text-sky-200" />
                        <span>Adaugă</span>
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-1 rounded-xl bg-sky-50 p-1 border border-sky-200">
                        <button
                          type="button"
                          aria-label={`Scade cantitatea pentru ${it.title}`}
                          onClick={() => decItem(it.id)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#0f2950] hover:text-rose-600 cursor-pointer border border-sky-100 shadow-2xs"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="text-[12.5px] font-extrabold text-[#0f2950] min-w-[24px] text-center tabular-nums">
                          {inCartQty}
                        </span>
                        <button
                          type="button"
                          aria-label={`Crește cantitatea pentru ${it.title}`}
                          onClick={() => addItem(it, current?.name)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0f2950] text-white hover:bg-[#0284c7] cursor-pointer border-none shadow-2xs"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {/* Bară Coș Room Service — compact single-row docked cleanly at bottom with opaque backdrop */}
      {totalCount > 0 && (
        <div className="sticky bottom-0 z-30 -mx-4 sm:-mx-8 px-4 sm:px-8 pt-4 pb-3 mt-5 bg-gradient-to-t from-white via-white to-white/0">
          <div
            className="rounded-2xl text-white p-3 sm:p-3.5 shadow-[0_18px_40px_-10px_rgba(4,14,32,0.5)] border border-sky-300/30 flex items-center justify-between gap-2.5"
            style={{
              background:
                "linear-gradient(135deg, #081c3b 0%, #12386e 60%, #026cac 100%)",
            }}
          >
            <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
              <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 border border-white/20 text-sky-200">
                <ShoppingBag size={17} />
                <span className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-white text-[#081c3b] text-[11px] font-extrabold flex items-center justify-center shadow tabular-nums">
                  {totalCount}
                </span>
              </div>
              <div className="min-w-0">
                <div className="text-[9.5px] sm:text-[10.5px] font-bold uppercase tracking-[0.12em] text-sky-200 truncate">
                  Coș Room Service
                  {vipBenefit && vipDiscountPercent > 0 && ` · -${vipDiscountPercent}%`}
                </div>
                <div className="text-[15.5px] sm:text-base font-extrabold leading-tight flex items-baseline gap-1.5 tabular-nums">
                  <span>{lei(totalAmount)}</span>
                  {vipDiscountAmount > 0 && (
                    <span className="text-[11px] font-normal text-white/60 line-through">
                      {lei(subtotalAmount)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCartViewOpen(true)}
              className="rounded-xl bg-white hover:bg-sky-50 active:scale-[0.98] text-[#0f2950] px-3.5 sm:px-5 py-2.5 text-[12px] font-extrabold tracking-[0.02em] transition cursor-pointer inline-flex items-center gap-1.5 shrink-0 border-none shadow-sm whitespace-nowrap"
            >
              <span>Vezi coșul</span>
              <ArrowRight size={14} className="text-[#0284c7]" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
