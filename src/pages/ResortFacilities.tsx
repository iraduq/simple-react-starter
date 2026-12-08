import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { LayoutGrid } from "lucide-react";
import { RESORT_FACILITIES } from "../types/resortFacilities";
import ResortFacilitiesHero from "../components/facilities/ResortFacilitiesHero";
import ResortFacilityRow from "../components/facilities/ResortFacilityRow";
import WaveDivider from "../components/WaveDivider";
import CoastalLightBackdrop from "../components/CoastalLightBackdrop";

export default function ResortFacilities() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const activeSlug = searchParams.get("item") || "all";
  const [selectedSlug, setSelectedSlug] = useState<string>(activeSlug);

  useEffect(() => {
    const v = videoRef.current;
    if (v) {
      v.play().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const item = searchParams.get("item");
    if (item) {
      setSelectedSlug(item);
      const el = document.getElementById(`facility-${item}`);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 120);
      }
    } else {
      setSelectedSlug("all");
    }
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-white text-[#132f57] overflow-x-hidden">
      <ResortFacilitiesHero videoRef={videoRef} />

      <section className="relative bg-white pt-14 sm:pt-20 pb-32 lg:pb-44 z-10 overflow-hidden">
        <CoastalLightBackdrop idPrefix="resortFacilities" />
        <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
          {/* Header + Quick-Jump Tabs */}
          <div className="mb-12 sm:mb-14 flex flex-col gap-6">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2.5 mb-3">
                  <span className="h-px w-8 bg-[#c69a3f]" />
                  <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#9c7624]">
                    Resort · Hotel Radu Mamaia
                  </span>
                </div>
                <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(1.85rem,3.4vw,2.75rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#132f57] m-0">
                  Totul pregătit pentru{" "}
                  <span className="text-[#c69a3f]">confortul tău</span>
                </h2>
              </div>
              <p className="max-w-[420px] text-[14.5px] text-slate-500 leading-relaxed m-0">
                Selectează oricare dintre zonele de mai jos pentru a vedea
                programul, beneficiile incluse și modalitatea de acces.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-slate-200/80">
              <button
                type="button"
                onClick={() => setSearchParams({})}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-[12.5px] font-bold tracking-[0.02em] transition-all duration-200 cursor-pointer ${
                  selectedSlug === "all"
                    ? "bg-[#133466] text-white border-[#133466] shadow-[0_10px_24px_-10px_rgba(19,52,102,0.45)]"
                    : "bg-white border-slate-200 text-slate-600 hover:border-[#133466]/40 hover:text-[#132f57]"
                }`}
              >
                <LayoutGrid
                  size={14}
                  className={
                    selectedSlug === "all" ? "text-[#e2be70]" : "text-[#9c7624]"
                  }
                />
                <span>Toate facilitățile</span>
              </button>

              {RESORT_FACILITIES.map((f) => {
                const Icon = f.icon;
                const isSelected = selectedSlug === f.slug;
                return (
                  <button
                    key={f.slug}
                    type="button"
                    onClick={() => setSearchParams({ item: f.slug })}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-[12.5px] font-bold tracking-[0.02em] transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? "bg-[#133466] text-white border-[#133466] shadow-[0_10px_24px_-10px_rgba(19,52,102,0.45)]"
                        : "bg-white border-slate-200 text-slate-600 hover:border-[#133466]/40 hover:text-[#132f57]"
                    }`}
                  >
                    <Icon
                      size={14}
                      className={
                        isSelected ? "text-[#e2be70]" : "text-[#9c7624]"
                      }
                    />
                    <span>{f.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Facilities Cards */}
          <div className="space-y-8 lg:space-y-10">
            {RESORT_FACILITIES.map((f, index) => (
              <ResortFacilityRow
                key={f.slug}
                facility={f}
                index={index}
                isSelected={selectedSlug === f.slug}
              />
            ))}
          </div>
        </div>

        {/* Fluid wave transition into dark Footer */}
        <WaveDivider to="dark" variant="c" />
      </section>
    </div>
  );
}
