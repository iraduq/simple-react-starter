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
    <section className="rounded-[26px] border border-[#dce6f2] bg-white p-6 shadow-[0_20px_50px_-28px_rgba(8,28,59,0.14)]">
      <div className="mb-4 flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#cce3f9] bg-[#eef6ff] text-[#0284c7]">
          <Sparkles size={15} />
        </span>
        <div>
          <span className="block text-xs font-semibold text-[#0284c7]">
            Recomandări personalizate
          </span>
          <h3 className="m-0 text-[16px] font-bold text-[#081c3b]">
            Completează experiența sejurului tău
          </h3>
        </div>
      </div>

      <ul className="m-0 grid list-none gap-3.5 p-0 sm:grid-cols-3">
        {offers.map((offer) => (
          <li
            key={offer.id}
            className="flex flex-col justify-between rounded-2xl border border-[#dce6f2] bg-[#f5f8fc] p-4 transition-colors hover:border-[#0284c7]/45"
          >
            <div>
              <span className="block text-[13.5px] font-bold text-[#081c3b]">
                {offer.title}
              </span>
              <span className="mt-1 block text-[12px] leading-relaxed text-slate-500">
                {offer.reason}
              </span>
            </div>

            <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[#dce6f2] pt-3">
              <span className="text-[13px] font-bold text-[#0284c7] tabular-nums">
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
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl border-none bg-[#081c3b] px-3 py-1.5 text-[11.5px] font-semibold text-white transition-colors hover:bg-[#0284c7] disabled:opacity-50"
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
