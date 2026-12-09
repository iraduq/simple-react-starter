import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Loader2, X } from "lucide-react";
import { motion } from "framer-motion";
import { API_URL } from "../../lib/config";
import { trackChatFunnelStep } from "../../lib/chatApi";
import ChatBookingCard, { type BookingProposal } from "../ChatBookingCard";
import ChatMiniCalendar from "./ChatMiniCalendar";
import ChatGuestSelector from "./ChatGuestSelector";
import ChatUpsellPicker from "./ChatUpsellPicker";
import {
  type ChatRoomCard,
  type CurrencyCode,
  FALLBACK_EXTRAS,
  computeExtraLineTotal,
  formatChatMoney,
} from "./chatTypes";

type StepKey = "dates" | "extras" | "pay";

const STEPS: { key: StepKey; label: string }[] = [
  { key: "dates", label: "Date" },
  { key: "extras", label: "Extra" },
  { key: "pay", label: "Plată" },
];

export default function ChatBookingFlow({
  room,
  sessionId,
  currency,
  language,
  onClose,
  onDraftTotalChange,
}: {
  room: ChatRoomCard;
  sessionId: string;
  currency: CurrencyCode;
  language?: string;
  onClose: () => void;
  onDraftTotalChange?: (totalRon: number) => void;
}) {
  const roomId = String(room.room_id ?? room.id ?? "");
  const [step, setStep] = useState<StepKey>("dates");
  const [checkIn, setCheckIn] = useState(room.check_in || "");
  const [checkOut, setCheckOut] = useState(room.check_out || "");
  const [adults, setAdults] = useState(Math.min(2, room.capacity ?? room.max_guests ?? 2));
  const [children, setChildren] = useState(0);
  const [pets, setPets] = useState(0);
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  const [proposal, setProposal] = useState<BookingProposal | null>(null);
  const [loadingOffer, setLoadingOffer] = useState(false);
  const [offerError, setOfferError] = useState("");

  const nights =
    checkIn && checkOut
      ? Math.max(
          1,
          Math.round(
            (Date.parse(`${checkOut}T00:00:00`) -
              Date.parse(`${checkIn}T00:00:00`)) /
              86400000,
          ),
        )
      : room.nights || 1;

  const extrasEstimate = FALLBACK_EXTRAS.filter((e) =>
    selectedExtras.includes(e.id),
  ).reduce((acc, e) => acc + computeExtraLineTotal(e, nights, adults), 0);

  const toggleExtra = (id: string) => {
    setSelectedExtras((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const buildOfferAndProceed = async () => {
    if (!checkIn || !checkOut) {
      setOfferError("Alege data de sosire și data de plecare din calendar.");
      return;
    }
    setLoadingOffer(true);
    setOfferError("");
    try {
      const res = await fetch(`${API_URL.replace(/\/$/, "")}/api/chat/offer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          room_id: roomId,
          check_in: checkIn,
          check_out: checkOut,
          adults,
          children,
          session_id: sessionId,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setOfferError(
          data?.detail || "Camera nu este disponibilă în perioada aleasă.",
        );
        return;
      }
      setProposal(data as BookingProposal);
      onDraftTotalChange?.(Number(data.total_price || 0) + extrasEstimate);
      setStep("pay");
    } catch {
      setOfferError("Nu am putut verifica disponibilitatea. Încearcă din nou.");
    } finally {
      setLoadingOffer(false);
    }
  };

  const stepIndex = STEPS.findIndex((s) => s.key === step);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className="mt-3 w-full overflow-hidden rounded-[22px] border border-sky-200/90 bg-white/95 backdrop-blur-md shadow-[0_18px_38px_-16px_rgba(8,28,59,0.25)]"
    >
      {/* Thin Progress Stepper: Camera → Date → Extra → Plată */}
      <div className="border-b border-sky-100 bg-sky-50/75 px-3.5 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[10.5px] font-bold">
            <span className="inline-flex items-center gap-1 text-emerald-700">
              <Check size={11} strokeWidth={3} />
              Camera
            </span>
            {STEPS.map((s, idx) => {
              const done = idx < stepIndex;
              const current = idx === stepIndex;
              return (
                <span key={s.key} className="inline-flex items-center gap-1">
                  <span className="text-slate-300">→</span>
                  <span
                    className={
                      done
                        ? "text-emerald-700"
                        : current
                          ? "text-[#0284c7]"
                          : "text-slate-400"
                    }
                  >
                    {s.label}
                  </span>
                </span>
              );
            })}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Închide fluxul de rezervare"
            className="grid h-6 w-6 place-items-center rounded-full bg-white text-slate-500 hover:text-[#0f2950] border border-slate-200 cursor-pointer"
          >
            <X size={12} />
          </button>
        </div>

        {/* Thin progress fill bar */}
        <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-sky-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#0f2950] to-[#0284c7] transition-all duration-300"
            style={{ width: `${((stepIndex + 2) / 4) * 100}%` }}
          />
        </div>
      </div>

      <div className="p-3.5 space-y-3">
        {step === "dates" && (
          <>
            <div>
              <p className="text-[13px] font-extrabold text-[#0f2950]">
                {room.title || room.name}
              </p>
              <p className="text-[11px] text-slate-500">
                Alege datele direct din calendar și numărul de oaspeți.
              </p>
            </div>

            <ChatMiniCalendar
              roomId={roomId}
              checkIn={checkIn}
              checkOut={checkOut}
              currency={currency}
              onSelectRange={(ci, co) => {
                setCheckIn(ci);
                setCheckOut(co);
                setOfferError("");
              }}
            />

            <ChatGuestSelector
              adults={adults}
              childrenCount={children}
              pets={pets}
              maxAdults={room.capacity ?? room.max_guests ?? 4}
              onChange={({ adults: a, children: c, pets: p }) => {
                setAdults(a);
                setChildren(c);
                setPets(p);
              }}
            />

            {offerError && (
              <p className="text-[11.5px] font-medium text-rose-600">
                {offerError}
              </p>
            )}

            <button
              type="button"
              disabled={!checkIn || !checkOut}
              onClick={() => {
                trackChatFunnelStep("dates_selected", roomId);
                setStep("extras");
              }}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0f2950] to-[#0284c7] py-2.5 text-[12px] font-bold text-white shadow-sm disabled:opacity-45 cursor-pointer border-none"
            >
              <span>Continuă la extra-opțiuni ({nights} {nights === 1 ? "noapte" : "nopți"})</span>
              <ArrowRight size={14} className="text-sky-200" />
            </button>
          </>
        )}

        {step === "extras" && (
          <>
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[13px] font-extrabold text-[#0f2950]">
                  Personalizează sejurul
                </p>
                <p className="text-[11px] text-slate-500">
                  Opțional · adaugi cu un tap în rezumat.
                </p>
              </div>
              {extrasEstimate > 0 && (
                <span className="rounded-full bg-sky-50 border border-sky-200 px-2.5 py-0.5 text-[11px] font-extrabold text-[#0369a1] tabular-nums">
                  +{formatChatMoney(extrasEstimate, currency)}
                </span>
              )}
            </div>

            <ChatUpsellPicker
              selectedIds={selectedExtras}
              nights={nights}
              adults={adults}
              currency={currency}
              onToggle={toggleExtra}
            />

            {offerError && (
              <p className="text-[11.5px] font-medium text-rose-600">
                {offerError}
              </p>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStep("dates")}
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[12px] font-bold text-[#0f2950] cursor-pointer"
              >
                <ArrowLeft size={13} />
                Înapoi
              </button>
              <button
                type="button"
                disabled={loadingOffer}
                onClick={() => void buildOfferAndProceed()}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0f2950] to-[#0284c7] py-2.5 text-[12px] font-bold text-white shadow-sm disabled:opacity-55 cursor-pointer border-none"
              >
                {loadingOffer ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Blocăm camera...</span>
                  </>
                ) : (
                  <>
                    <span>Vezi rezumat & plată</span>
                    <ArrowRight size={14} className="text-sky-200" />
                  </>
                )}
              </button>
            </div>
          </>
        )}

        {step === "pay" && proposal && (
          <div className="-m-3.5">
            <div className="px-3.5 pt-2">
              <button
                type="button"
                onClick={() => setStep("extras")}
                className="inline-flex items-center gap-1 bg-transparent border-none p-0 text-[11px] font-bold text-slate-500 hover:text-[#0f2950] cursor-pointer"
              >
                <ArrowLeft size={12} /> Modifică datele sau extra-opțiunile
              </button>
            </div>
            <div className="px-2 pb-2">
              <ChatBookingCard
                proposal={proposal}
                language={language}
                currency={currency}
                initialExtras={selectedExtras}
                pets={pets}
                onTotalChange={onDraftTotalChange}
              />
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
