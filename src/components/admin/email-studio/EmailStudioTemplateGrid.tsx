import React from "react";
import { Check, Mail } from "lucide-react";
import { Card } from "../ui";
import { CATEGORIES, TEMPLATE_METAS, type EmailTemplateItem } from "./emailStudioTypes";

export default function EmailStudioTemplateGrid(props: {
  templates: EmailTemplateItem[];
  selectedSlug: string;
  onSelectSlug: (slug: string) => void;
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
}) {
  const { templates, selectedSlug, onSelectSlug, selectedCategory, onSelectCategory } = props;

  const filteredTemplates = templates.filter((t) => {
    if (selectedCategory === "all") return true;
    return TEMPLATE_METAS[t.slug]?.category === selectedCategory;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={`rounded-xl px-3.5 py-1.5 text-[12px] font-bold border transition cursor-pointer ${
                  active
                    ? "bg-[#0d2c5c] text-white border-[#0d2c5c] shadow-xs"
                    : "bg-white border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-900"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
        <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400">
          {filteredTemplates.length} modele automate disponibile
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredTemplates.map((t) => {
          const isSelected = t.slug === selectedSlug;
          const meta = TEMPLATE_METAS[t.slug] || {
            category: "stay" as const,
            categoryLabel: "General",
            tileCls: "",
            pillCls: "bg-indigo-50 text-indigo-700 border border-indigo-200",
            ringActiveCls: "",
            accentBarCls: "",
            borderHex: "#4f46e5",
            linkCls: "text-slate-700",
            icon: Mail,
            triggerWhen: t.description || "Trimis automat la eveniment",
          };
          const IconComponent = meta.icon;

          return (
            <Card
              key={t.slug}
              className={`p-5 border-slate-200/80 shadow-xs flex flex-col justify-between transition-all cursor-pointer ${
                isSelected ? "border-indigo-400 ring-4 ring-indigo-500/10" : "hover:border-slate-300 hover:shadow-[0_12px_28px_rgba(13,44,92,0.07)]"
              }`}
            >
              <div onClick={() => onSelectSlug(t.slug)}>
                <div className="flex items-center justify-between gap-2 mb-3.5">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200/80 text-indigo-600 flex items-center justify-center shrink-0">
                    <IconComponent size={18} />
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold ${meta.pillCls}`}>
                    {meta.categoryLabel}
                  </span>
                </div>

                <h4 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[15px] font-extrabold text-slate-900 leading-snug line-clamp-1">
                  {t.name}
                </h4>
                <p className="text-xs text-slate-500 line-clamp-2 mt-1.5 leading-relaxed">
                  {meta.triggerWhen}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onSelectSlug(t.slug)}
                className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
              >
                <span className="truncate max-w-[170px]">{isSelected ? "Model selectat" : "Editează modelul →"}</span>
                {isSelected && (
                  <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0">
                    <Check size={11} strokeWidth={3} />
                  </span>
                )}
              </button>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
