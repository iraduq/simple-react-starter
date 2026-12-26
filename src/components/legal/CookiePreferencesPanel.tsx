import { CheckCircle2 } from "lucide-react";
import { openCookieSettingsModal, type CookieConsentState } from "../CookieConsentBanner";
import CookieAccordionItem, { type CookieItemConfig } from "./CookieAccordionItem";

interface CookiePreferencesPanelProps {
  consent: CookieConsentState | null;
  items: CookieItemConfig[];
  expanded: Record<string, boolean>;
  setExpanded: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  onAcceptSelected: () => void;
  onAcceptAll: () => void;
  onRejectAll: () => void;
}

export default function CookiePreferencesPanel({
  consent,
  items,
  expanded,
  setExpanded,
  onAcceptSelected,
  onAcceptAll,
  onRejectAll,
}: CookiePreferencesPanelProps) {
  return (
    <div className="rounded-2xl border border-[#dce6f2] bg-[#f8fbff] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#132f57]">
          <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
          {consent ? (
            <span>
              Consimțământ actualizat la: <strong>{new Date(consent.updatedAt).toLocaleString("ro-RO")}</strong>
            </span>
          ) : (
            <span>Nu ai salvat încă preferințe personalizate pe acest dispozitiv.</span>
          )}
        </div>
        <button
          type="button"
          onClick={openCookieSettingsModal}
          className="rounded-xl border border-slate-200 bg-white hover:border-[#133466] px-3.5 py-1.5 text-[11.5px] font-semibold text-[#132f57] transition cursor-pointer"
        >
          Deschide în fereastră modală
        </button>
      </div>

      <div className="space-y-2.5">
        {items.map((cat) => (
          <CookieAccordionItem
            key={cat.id}
            item={cat}
            isExpanded={Boolean(expanded[cat.id])}
            onToggleExpand={() => setExpanded((p) => ({ ...p, [cat.id]: !p[cat.id] }))}
          />
        ))}
      </div>

      <div className="pt-3 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={onAcceptSelected}
          className="rounded-xl border border-slate-200 bg-white hover:border-[#133466] px-4 py-2.5 text-[13px] font-semibold text-[#132f57] transition cursor-pointer"
        >
          Acceptă selecția
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRejectAll}
            className="rounded-xl bg-slate-200/75 hover:bg-slate-200 px-4 py-2.5 text-[13px] font-semibold text-slate-700 transition cursor-pointer"
          >
            Refuză toate
          </button>
          <button
            type="button"
            onClick={onAcceptAll}
            className="rounded-xl border-none bg-gradient-to-r from-[#0f2950] via-[#13386e] to-[#0284c7] hover:brightness-110 px-5 py-2.5 text-[13px] font-bold text-white transition cursor-pointer shadow-xs"
          >
            Acceptă toate
          </button>
        </div>
      </div>
    </div>
  );
}
