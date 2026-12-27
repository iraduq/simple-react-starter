import { useCallback, useEffect, useState } from "react";
import { Plus, Sparkles } from "lucide-react";
import { apiFetch } from "../../lib/api";
import { useToast } from "../Toast";
import ProfileSpotlightCard from "../profile/ProfileSpotlightCard";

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
    } catch (err: unknown) {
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
    <ProfileSpotlightCard asSection>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#c3daf2] bg-[#eef6ff] text-[#0284c7]">
            <Sparkles size={17} />
          </span>
          <div>
            <div className="inline-flex items-center gap-2">
              <span className="font-mono text-[11px] font-bold text-[#0284c7]">
                CONCIERGE //
              </span>
              <span className="text-xs font-bold text-[#0369a1]">
                Recomandări personalizate pentru sejur
              </span>
            </div>
            <h3 className="m-0 mt-0.5 text-[18px] font-bold tracking-[-0.02em] text-[#081c3b]">
              Completează experiența ta la mare
            </h3>
          </div>
        </div>
      </div>

      <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-3">
        {offers.map((offer, idx) => (
          <li
            key={offer.id}
            className="flex flex-col justify-between rounded-2xl border border-[#d6e6f6] bg-gradient-to-b from-[#f7fbff] to-white p-4.5 transition-all hover:-translate-y-0.5 hover:border-[#0284c7]/50 hover:shadow-[0_14px_30px_-18px_rgba(8,28,59,0.2)]"
          >
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="rounded-md bg-[#eef6ff] px-2 py-0.5 font-mono text-[10.5px] font-bold text-[#0284c7]">
                  0{idx + 1}
                </span>
                {offer.quantity > 1 && (
                  <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                    {offer.quantity} × {offer.price} RON
                  </span>
                )}
              </div>
              <span className="block text-[14.5px] font-bold text-[#081c3b]">
                {offer.title}
              </span>
              <span className="mt-1 block text-[12.5px] leading-relaxed text-slate-600">
                {offer.reason}
              </span>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#e5eef8] pt-3.5">
              <span className="text-[15px] font-bold text-[#081c3b] tabular-nums">
                {offer.total_price} RON
              </span>
              <button
                type="button"
                disabled={adding !== null}
                onClick={() => void add(offer)}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border-none bg-[#081c3b] px-3.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#0284c7] disabled:opacity-50"
              >
                <Plus size={14} className="text-sky-300" />
                <span>{adding === offer.id ? "Se adaugă…" : "Adaugă"}</span>
              </button>
            </div>
          </li>
        ))}
      </ul>
    </ProfileSpotlightCard>
  );
}
