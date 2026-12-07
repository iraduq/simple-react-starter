import { useCallback, useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { apiFetch } from "../../lib/api";
import { useToast } from "../Toast";

interface Offer {
  id: string;
  title: string;
  reason: string;
  price: number;
  per_unit: string;
  quantity: number;
  total_price: number;
}

export default function UpsellSuggestions({
  bookingId,
  onAdded,
}: {
  bookingId: string;
  onAdded: () => void;
}) {
  const { toast } = useToast();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [adding, setAdding] = useState<string | null>(null);

  const fetchOffers = useCallback(
    () => apiFetch<Offer[]>(`/bookings/${bookingId}/recommendations`).catch(() => [] as Offer[]),
    [bookingId],
  );

  useEffect(() => {
    let active = true;
    void fetchOffers().then((result) => {
      if (active) setOffers(result);
    });
    return () => {
      active = false;
    };
  }, [fetchOffers]);

  const add = async (offer: Offer) => {
    setAdding(offer.id);
    try {
      await apiFetch(`/bookings/${bookingId}/recommendations/${offer.id}/accept`, { method: "POST" });
      toast(`${offer.title} a fost adăugat pe nota camerei.`, "success");
      setOffers(await fetchOffers());
      onAdded();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Nu am putut adăuga opțiunea.", "error");
    } finally {
      setAdding(null);
    }
  };

  if (offers.length === 0) return null;

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
      <h3 className="flex items-center gap-2 text-[14px] font-extrabold text-[#0d2c5c] mb-3">
        <Sparkles size={15} /> Recomandate pentru sejurul dumneavoastră
      </h3>
      <ul className="grid gap-3 sm:grid-cols-3">
        {offers.map((offer) => (
          <li key={offer.id} className="flex flex-col rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
            <span className="text-[13px] font-bold text-slate-800">{offer.title}</span>
            <span className="mt-1 text-[12px] text-slate-500 leading-relaxed">{offer.reason}</span>
            <span className="mt-2 text-[12px] text-slate-700 tabular-nums">
              {offer.total_price} RON
              {offer.quantity > 1 && ` (${offer.quantity} × ${offer.price} RON)`}
            </span>
            <button
              type="button"
              disabled={adding !== null}
              onClick={() => void add(offer)}
              className="mt-3 self-start rounded-full bg-[#0d2c5c] px-3.5 py-1.5 text-[11px] font-bold text-white transition cursor-pointer disabled:opacity-50"
            >
              {adding === offer.id ? "Se adaugă..." : "Adaugă pe notă"}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
