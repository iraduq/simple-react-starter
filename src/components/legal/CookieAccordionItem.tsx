import { ChevronDown, ChevronUp } from "lucide-react";

export interface CookieItemConfig {
  id: string;
  title: string;
  description: string;
  locked?: boolean;
  checked?: boolean;
  onToggle?: () => void;
}

interface CookieAccordionItemProps {
  item: CookieItemConfig;
  isExpanded: boolean;
  onToggleExpand: () => void;
}

export default function CookieAccordionItem({
  item,
  isExpanded,
  onToggleExpand,
}: CookieAccordionItemProps) {
  return (
    <div className="rounded-xl overflow-hidden border border-slate-200/85 bg-white">
      <div
        className={`flex items-center justify-between gap-3 px-4 py-3.5 transition-colors ${
          isExpanded ? "bg-[#eef6ff]/75" : "hover:bg-[#f8fbff]"
        }`}
      >
        <button
          type="button"
          onClick={onToggleExpand}
          className="flex items-center gap-3 text-left flex-1 min-w-0 bg-transparent border-0 p-0 cursor-pointer"
        >
          {isExpanded ? (
            <ChevronUp size={16} className="text-[#0284c7] shrink-0" />
          ) : (
            <ChevronDown size={16} className="text-slate-400 shrink-0" />
          )}
          <span className="text-[14.5px] font-bold text-[#0f2950] truncate">
            {item.title}
          </span>
        </button>

        <button
          type="button"
          role="switch"
          aria-label={item.title}
          aria-checked={item.checked}
          disabled={item.locked}
          onClick={() => {
            if (!item.locked && item.onToggle) item.onToggle();
          }}
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 border-none ${
            item.locked
              ? "bg-[#0284c7]/40 cursor-not-allowed"
              : item.checked
                ? "bg-[#0284c7] cursor-pointer"
                : "bg-slate-300 cursor-pointer"
          }`}
        >
          <span
            className={`inline-block h-5 w-5 rounded-full bg-white shadow-xs transition-transform duration-200 ${
              item.checked ? "translate-x-5" : "translate-x-0"
            }`}
          />
        </button>
      </div>

      {isExpanded && (
        <div className="px-4 py-3.5 text-[13.5px] leading-relaxed text-slate-600 bg-white border-t border-slate-100">
          {item.description}
        </div>
      )}
    </div>
  );
}
