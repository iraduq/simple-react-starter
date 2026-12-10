import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import type { Place, MenuCategory } from "../../types/places";
import {
  placeDescription,
  placeImage,
  menuForPlace,
} from "../../services/placesService";
import PlaceMenu from "../PlaceMenu";
import { getCategoryMeta } from "../../types/placesCategory";

interface PlaceSlideOverModalProps {
  open: Place;
  menu: MenuCategory[];
  onClose: () => void;
}

export default function PlaceSlideOverModal({
  open,
  menu,
  onClose,
}: PlaceSlideOverModalProps) {
  const m = getCategoryMeta(open.category);
  const Icon = m.icon;

  const modalContent = (
    <motion.div
      className="fixed inset-0 z-[9990] flex justify-end bg-[#041024]/70 backdrop-blur-md"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.aside
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 32, stiffness: 280 }}
        onClick={(e) => e.stopPropagation()}
        className="relative h-full w-full max-w-3xl overflow-y-auto bg-white shadow-2xl flex flex-col"
      >
        <div className="relative h-48 sm:h-64 shrink-0 bg-[#081c3b] overflow-hidden">
          <img
            src={placeImage(open) || m.fallback}
            alt={open.title}
            className="h-full w-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#081c3b] via-[#081c3b]/45 to-[#061630]/40" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Închide meniul"
            className="absolute right-4 top-4 sm:right-5 sm:top-5 flex h-10 w-10 items-center justify-center rounded-xl border border-white/25 bg-[#081c3b]/70 text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#081c3b] active:scale-95 cursor-pointer"
          >
            <X size={18} />
          </button>

          <div className="absolute bottom-6 left-4 right-4 sm:bottom-8 sm:left-8 sm:right-8">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 backdrop-blur-sm border border-sky-200/25 px-3 py-1 text-[10px] sm:text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#7dd3fc]">
              <Icon size={12} />
              {m.label}
            </span>
            <h2 className="mt-2 !font-['Plus_Jakarta_Sans',sans-serif] text-[24px] sm:text-[34px] font-extrabold tracking-[-0.03em] leading-tight text-white m-0 break-words">
              {open.title}
            </h2>
          </div>

          <svg
            viewBox="0 0 1440 50"
            preserveAspectRatio="none"
            className="absolute bottom-0 left-0 h-4 sm:h-5 w-full text-white pointer-events-none"
          >
            <path
              d="M0,26 C360,52 1080,0 1440,26 L1440,50 L0,50 Z"
              fill="currentColor"
            />
          </svg>
        </div>

        <div className="flex-1 px-4 pt-4 pb-6 sm:px-8 sm:pt-7 sm:pb-8">
          {placeDescription(open) && (
            <p className="mb-5 sm:mb-6 text-[13.5px] sm:text-[14.5px] leading-relaxed text-slate-600 m-0">
              {placeDescription(open)}
            </p>
          )}
          <PlaceMenu
            categories={menuForPlace(menu, open)}
            onOrderRedirect={onClose}
          />
        </div>
      </motion.aside>
    </motion.div>
  );

  if (typeof document === "undefined") return modalContent;
  return createPortal(modalContent, document.body);
}
