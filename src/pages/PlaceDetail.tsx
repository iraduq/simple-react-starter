import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import PlaceMenu from "../components/PlaceMenu";
import WaveDivider from "../components/WaveDivider";
import CoastalLightBackdrop from "../components/CoastalLightBackdrop";
import type { MenuCategory, Place } from "../types/places";
import {
  getFullMenu,
  getPlace,
  menuForPlace,
  placeDescription,
  placeImage,
} from "../services/placesService";
import { getCategoryMeta } from "../types/placesCategory";

export default function PlaceDetail() {
  const { placeId } = useParams();
  const [place, setPlace] = useState<Place | null>(null);
  const [menu, setMenu] = useState<MenuCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!placeId) return;
    Promise.allSettled([getPlace(placeId), getFullMenu()]).then(([p, m]) => {
      if (p.status === "fulfilled") setPlace(p.value);
      if (m.status === "fulfilled") setMenu(m.value);
      setLoading(false);
    });
  }, [placeId]);

  if (loading)
    return (
      <div className="flex min-h-screen items-center justify-center bg-white text-[#0284c7]">
        <Loader2 className="animate-spin" size={30} />
      </div>
    );

  if (!place)
    return (
      <div className="min-h-screen bg-white pt-40 px-4 text-center text-[#081c3b]">
        <p className="!font-['Plus_Jakarta_Sans',sans-serif] text-2xl sm:text-3xl font-extrabold tracking-[-0.025em]">
          Locația nu a fost găsită
        </p>
        <Link
          to="/places"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0f2950] hover:bg-[#0284c7] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-white no-underline transition"
        >
          <ArrowLeft size={14} className="text-sky-200" /> Înapoi la locații
        </Link>
      </div>
    );

  const meta = getCategoryMeta(place.category);
  const Icon = meta.icon;
  const img = placeImage(place) || meta.fallback;

  return (
    <div className="min-h-screen bg-white text-[#081c3b] overflow-x-hidden">
      <section className="relative bg-[#081c3b] overflow-hidden px-4 sm:px-6 lg:px-10 pb-28 sm:pb-36 pt-28 sm:pt-36">
        {img && (
          <img
            src={img}
            alt={place.title}
            className="absolute inset-0 h-full w-full object-cover opacity-40"
          />
        )}
        <div className="absolute inset-0 bg-[#081c3b]/55 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#061630]/85 via-[#081c3b]/60 to-[#081c3b]/95" />

        <div className="relative z-10 mx-auto max-w-[1040px]">
          <Link
            to="/places"
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-sky-100 no-underline hover:bg-white hover:text-[#081c3b] transition"
          >
            <ArrowLeft size={13.5} className="text-[#38bdf8]" /> Toate locațiile
          </Link>

          <div className="mb-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#7dd3fc]">
              <Icon size={13} /> {meta.label}
            </span>
          </div>

          <h1 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2rem,4.5vw,3.5rem)] font-extrabold tracking-[-0.03em] leading-[1.08] text-white m-0">
            {place.title}
          </h1>
          {placeDescription(place) && (
            <p className="mt-3.5 max-w-2xl text-[15px] sm:text-[16px] text-white/80 leading-relaxed font-light">
              {placeDescription(place)}
            </p>
          )}
        </div>

        <WaveDivider to="white" variant="a" />
      </section>

      <section className="relative bg-white pt-12 sm:pt-16 pb-32 lg:pb-44 overflow-hidden">
        <CoastalLightBackdrop idPrefix="placeDetailPage" />
        <div className="relative z-10 mx-auto max-w-[1040px] px-4 sm:px-6 lg:px-10">
          <PlaceMenu categories={menuForPlace(menu, place)} />
        </div>
        <WaveDivider to="dark" variant="c" />
      </section>
    </div>
  );
}
