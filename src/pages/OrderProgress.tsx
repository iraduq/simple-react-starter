import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, Sparkles, Clock, MapPin, Hash } from "lucide-react";
import { apiFetch } from "../lib/api";
import { WS_URL } from "../lib/config";
import { useToast } from "../components/Toast";

import {
  STEPS,
  DEMO_ORDER_7783,
  parseLocationDisplay,
  formatOrderTime,
  type OrderData,
} from "../types/orderProgress";
import OrderProgressTimeline from "../components/orders/progress/OrderProgressTimeline";
import OrderItemsCard from "../components/orders/progress/OrderItemsCard";
import OrderPaymentSummary from "../components/orders/progress/OrderPaymentSummary";

export default function OrderProgress() {
  const { orderCode = "" } = useParams<{ orderCode: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { toast } = useToast();
  const [order, setOrder] = useState<OrderData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [payingWithCard, setPayingWithCard] = useState(false);
  const [previewStepIdx, setPreviewStepIdx] = useState<number | null>(null);
  const prevStatusRef = useRef<string | null>(null);
  const confirmedSessionRef = useRef<string | null>(null);

  const cleanCode = orderCode.replace(/^#/, "").trim().toUpperCase();

  const fetchOrder = useCallback(async () => {
    if (!cleanCode) return;
    try {
      const data = await apiFetch<OrderData>(`/orders/track/${encodeURIComponent(cleanCode)}`);
      setOrder(data);
      window.dispatchEvent(new CustomEvent("casa-esy-active-order-changed"));

      if (prevStatusRef.current && prevStatusRef.current !== data.status) {
        if (data.status === "preparing") toast("Bucătăria a început prepararea comenzii tale!", "info");
        else if (data.status === "ready") toast("Comanda ta este gata și este în curs de livrare!", "success");
        else if (data.status === "delivered") toast("Comanda a fost livrată! Poftă bună!", "success");
      }
      prevStatusRef.current = data.status;
      setError("");
    } catch (err: any) {
      if (cleanCode === "ORD-7783") {
        setOrder(DEMO_ORDER_7783);
        setError("");
      } else {
        setError(err?.message || "Nu am putut găsi comanda.");
      }
    } finally {
      setLoading(false);
    }
  }, [cleanCode, toast]);

  useEffect(() => {
    fetchOrder();
    const interval = setInterval(fetchOrder, 6000);
    let ws: WebSocket | null = null;
    try {
      ws = new WebSocket(WS_URL);
      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.event === "REFRESH_ORDERS") fetchOrder();
        } catch {}
      };
    } catch {}
    return () => {
      clearInterval(interval);
      if (ws) ws.close();
    };
  }, [fetchOrder]);

  useEffect(() => {
    const paymentState = searchParams.get("payment");
    const sessionId = searchParams.get("session_id");
    if (paymentState === "success" && sessionId && confirmedSessionRef.current !== sessionId) {
      confirmedSessionRef.current = sessionId;
      apiFetch(`/orders/confirm-stripe-session?session_id=${encodeURIComponent(sessionId)}`, { method: "POST" })
        .then(() => {
          toast("Plata comenzii Room Service a fost confirmată cu succes!", "success");
          fetchOrder();
          setSearchParams({}, { replace: true });
        })
        .catch(() => { fetchOrder(); });
    } else if (paymentState === "cancelled") {
      toast("Plata cu cardul a fost anulată. Comanda rămâne activă pe cameră.", "info");
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams, fetchOrder, toast]);

  const handlePayWithCard = async () => {
    if (!order) return;
    setPayingWithCard(true);
    try {
      const res = await apiFetch<{ checkout_url: string }>(
        `/orders/${encodeURIComponent(order.order_code)}/create-checkout-session`,
        { method: "POST" },
      );
      if (res.checkout_url) window.location.href = res.checkout_url;
    } catch (err: any) {
      toast(err?.message || "Eroare la inițierea plății cu cardul prin Stripe.", "error");
      setPayingWithCard(false);
    }
  };

  const normalizedStatus = order?.status === "received" ? "new" : order?.status;
  const isCancelled = normalizedStatus === "cancelled";
  const realStepIdx = order ? Math.max(0, STEPS.findIndex((s) => s.key === normalizedStatus)) : 0;
  const currentStepIdx = previewStepIdx !== null ? previewStepIdx : realStepIdx;
  const progressPct = isCancelled ? 0 : ((currentStepIdx + 1) / STEPS.length) * 100;
  const isCardPaid = Boolean(
    order?.payment_status === "paid" ||
      (order?.payment_method === "card" && order?.notes?.includes("Stripe")),
  );
  const loc = parseLocationDisplay(order?.location_label || "");
  const activeStep = STEPS[currentStepIdx] || STEPS[0];
  const orderTime = formatOrderTime(order?.created_at);

  return (
    <div className="min-h-screen w-full bg-white text-slate-900 pt-22 sm:pt-26 pb-16 font-['Plus_Jakarta_Sans',sans-serif]">
      <div className="w-full max-w-[1520px] mx-auto px-4 sm:px-8 lg:px-12">
        {/* Top Full-Width Modern Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-3.5">
            <Link
              to="/places"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-slate-300 hover:bg-slate-50 transition no-underline shadow-2xs"
            >
              <ArrowLeft size={14} className="text-slate-500" />
              Meniu
            </Link>

            <div className="h-5 w-px bg-slate-200 hidden sm:block" />

            <div className="flex items-center gap-3">
              <h1 className="!font-['Plus_Jakarta_Sans',sans-serif] text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums leading-none">
                Comanda <span className="text-amber-600">#{cleanCode}</span>
              </h1>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                Live KDS
              </span>
            </div>
          </div>

          {order && (
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2">
                <MapPin size={14} className="text-amber-600 shrink-0" />
                <span className="font-bold text-slate-900">{loc.primary}</span>
                {loc.secondary ? <span className="text-slate-400">· {loc.secondary}</span> : null}
              </span>
              {order.booking_code && (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50/70 border border-amber-200/70 px-3.5 py-2 text-amber-900 tabular-nums">
                  <Sparkles size={13} className="text-amber-500" />
                  Sejur #{order.booking_code.replace(/^#/, "")}
                </span>
              )}
              {orderTime && (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2 tabular-nums">
                  <Clock size={14} className="text-slate-400" />
                  {orderTime}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Full-Width Dashboard Content */}
        <div className="mt-6">
          {loading ? (
            <div className="rounded-3xl border border-slate-200/80 bg-white p-14 text-center">
              <div className="h-7 w-56 mx-auto rounded-full bg-slate-100 animate-pulse mb-3" />
              <div className="h-4 w-80 mx-auto rounded-full bg-slate-50 animate-pulse" />
            </div>
          ) : error || !order ? (
            <div className="rounded-3xl border border-slate-200/80 bg-white p-14 text-center">
              <Hash size={32} className="mx-auto text-slate-300 mb-3" />
              <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-2xl font-extrabold text-slate-900">
                {error || "Comanda nu a fost găsită"}
              </h2>
              <p className="mt-2 text-sm text-slate-500">Verifică codul comenzii sau întoarce-te la meniul Room Service.</p>
              <Link to="/places" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white no-underline hover:bg-slate-800 transition">
                <ArrowLeft size={14} /> Înapoi la Meniu
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* Coloana Principală (8/12 pe widescreen): Scena Live + Stepper + Produse */}
              <div className="xl:col-span-8 space-y-6">
                <OrderProgressTimeline
                  loc={loc}
                  orderTime={orderTime}
                  isCancelled={isCancelled}
                  activeStep={activeStep}
                  currentStepIdx={currentStepIdx}
                  progressPct={progressPct}
                  onSelectStep={(idx) => setPreviewStepIdx(idx === realStepIdx ? null : idx)}
                />
                <OrderItemsCard order={order} />
              </div>

              {/* Sidebar Dreapta (4/12 pe widescreen): Sumar Financiar, Plată & Concierge */}
              <div className="xl:col-span-4 xl:sticky xl:top-24">
                <OrderPaymentSummary
                  order={order}
                  loc={loc}
                  isCardPaid={isCardPaid}
                  isCancelled={isCancelled}
                  payingWithCard={payingWithCard}
                  onPayWithCard={handlePayWithCard}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
