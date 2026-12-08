import { useCallback, useEffect, useState } from "react";
import { Plus, Sparkles } from "lucide-react";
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
    () =>
      apiFetch<Offer[]>(`/bookings/${bookingId}/recommendations`).catch(
        () => [] as Offer[],
      ),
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
      await apiFetch(`/bookings/${bookingId}/recommendations/${offer.id}/accept`, {
        method: "POST",
      });
      toast(`${offer.title} a fost adăugat pe nota camerei.`, "success");
      setOffers(await fetchOffers());
      onAdded();
    } catch (err) {
      toast(
        err instanceof Error ? err.message : "Nu am putut adăuga opțiunea.",
        "error",
      );
    } finally {
      setAdding(null);
    }
  };

  if (offers.length === 0) return null;

  return (
    <section className="rounded-[26px] border border-slate-200/85 bg-white p-6 shadow-[0_20px_50px_-26px_rgba(19,52,102,0.16)]">
      <div className="flex items-center gap-2 mb-4">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 border border-sky-200/75 text-[#0284c7]">
          <Sparkles size={15} />
        </span>
        <div>
          <span className="block text-[10px] font-bold tracking-[0.18em] uppercase text-[#0369a1]">
            Recomandări personalizate
          </span>
          <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[16px] font-bold text-[#0f2950] m-0">
            Completează experiența sejurului tău
          </h3>
        </div>
      </div>

      <ul className="grid gap-3.5 sm:grid-cols-3 m-0 p-0 list-none">
        {offers.map((offer) => (
          <li
            key={offer.id}
            className="flex flex-col justify-between rounded-2xl border border-sky-100 bg-sky-50/55 p-4 transition-colors hover:border-sky-300"
          >
            <div>
              <span className="block text-[13.5px] font-bold text-[#0f2950]">
                {offer.title}
              </span>
              <span className="mt-1 block text-[12px] text-slate-500 leading-relaxed">
                {offer.reason}
              </span>
            </div>

            <div className="mt-3.5 pt-3 border-t border-sky-100 flex items-center justify-between gap-2">
              <span className="text-[13px] font-extrabold text-[#0284c7] tabular-nums">
                {offer.total_price} RON
                {offer.quantity > 1 && (
                  <span className="block text-[10.5px] font-medium text-slate-400">
                    {offer.quantity} × {offer.price} RON
                  </span>
                )}
              </span>
              <button
                type="button"
                disabled={adding !== null}
                onClick={() => void add(offer)}
                className="inline-flex items-center gap-1 rounded-xl bg-[#133466] hover:bg-[#0284c7] px-3 py-1.5 text-[11.5px] font-bold text-white transition-colors cursor-pointer disabled:opacity-50 border-none"
              >
                <Plus size={12.5} />
                <span>{adding === offer.id ? "Se adaugă..." : "Adaugă"}</span>
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
