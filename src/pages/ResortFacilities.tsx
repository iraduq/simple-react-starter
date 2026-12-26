import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { LayoutGrid } from "lucide-react";
import { RESORT_FACILITIES } from "../types/resortFacilities";
import ResortFacilitiesHero from "../components/facilities/ResortFacilitiesHero";
import ResortFacilityRow from "../components/facilities/ResortFacilityRow";
import WaveDivider from "../components/WaveDivider";
import CoastalLightBackdrop from "../components/CoastalLightBackdrop";
import CoastalSideMargins from "../components/delight/CoastalSideMargins";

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

      <section className="relative bg-white pt-8 sm:pt-16 pb-20 sm:pb-28 lg:pb-40 z-10 overflow-x-clip">
        <CoastalLightBackdrop idPrefix="resortFacilities" />
        <CoastalSideMargins theme="facilities" />
        <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
          {/* Header + Quick-Jump Tabs */}
          <div className="mb-8 sm:mb-14 flex flex-col gap-5 sm:gap-6">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3.5 sm:gap-4">
              <div>
                <div className="inline-flex items-center gap-2.5 mb-2.5 sm:mb-3">
                  <span className="h-px w-7 sm:w-8 bg-[#0284c7]" />
                  <span className="text-[10.5px] sm:text-[11px] font-bold tracking-[0.2em] sm:tracking-[0.22em] uppercase text-[#0369a1]">
                    Resort · Hotel Radu Eforie Nord
                  </span>
                </div>
                <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(1.7rem,6.5vw,2.75rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#132f57] m-0">
                  Totul pregătit pentru{" "}
                  <span className="text-[#0284c7]">confortul tău</span>
                </h2>
              </div>
              <p className="max-w-[420px] text-[14px] sm:text-[14.5px] text-slate-500 leading-relaxed m-0">
                Selectează oricare dintre zonele de mai jos pentru a vedea
                programul, beneficiile incluse și modalitatea de acces.
              </p>
            </div>

            <div className="flex sm:flex-wrap items-center gap-2 sm:gap-2.5 pt-4 border-t border-slate-200/80 overflow-x-auto sm:overflow-visible pb-1 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <button
                type="button"
                onClick={() => setSearchParams({})}
                className={`shrink-0 inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full sm:rounded-xl border text-[12px] sm:text-[12.5px] font-bold tracking-[0.02em] transition-all duration-200 cursor-pointer whitespace-nowrap ${
                  selectedSlug === "all"
                    ? "bg-gradient-to-r from-[#0b2247] via-[#13386e] to-[#0284c7] text-white border-transparent shadow-[0_8px_20px_-10px_rgba(2,132,199,0.55)]"
                    : "bg-white border-slate-200/90 text-slate-600 hover:border-sky-300 hover:text-[#0f2950]"
                }`}
              >
                <LayoutGrid
                  size={14}
                  className={
                    selectedSlug === "all" ? "text-[#7dd3fc]" : "text-[#0284c7]"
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
                    className={`shrink-0 inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full sm:rounded-xl border text-[12px] sm:text-[12.5px] font-bold tracking-[0.02em] transition-all duration-200 cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? "bg-gradient-to-r from-[#0b2247] via-[#13386e] to-[#0284c7] text-white border-transparent shadow-[0_8px_20px_-10px_rgba(2,132,199,0.55)]"
                        : "bg-white border-slate-200/90 text-slate-600 hover:border-sky-300 hover:text-[#0f2950]"
                    }`}
                  >
                    <Icon
                      size={14}
                      className={isSelected ? "text-[#7dd3fc]" : "text-[#0284c7]"}
                    />
                    <span>{f.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Facilities Cards */}
          <div className="space-y-6 sm:space-y-8 lg:space-y-10">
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

        {/* Fluid coastal wave transition into dark Footer */}
        <WaveDivider to="dark" variant="c" goldAccent={false} />
      </section>
    </div>
  );
}
