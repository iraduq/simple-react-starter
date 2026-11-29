import React from "react";
import { Check, Mail, Sparkles } from "lucide-react";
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
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-extrabold border transition-all cursor-pointer ${
                  active ? cat.activeCls : cat.idleCls
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${active ? "bg-white" : cat.dot}`} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200/80 px-3 py-1 text-[11px] font-extrabold text-amber-800">
          <Sparkles size={12} className="text-amber-500" />
          <span>{filteredTemplates.length} modele automate disponibile</span>
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredTemplates.map((t) => {
          const isSelected = t.slug === selectedSlug;
          const meta = TEMPLATE_METAS[t.slug] || {
            category: "stay" as const,
            categoryLabel: "General",
            tileCls: "bg-gradient-to-br from-[#003580] to-blue-600 text-white shadow-sm",
            pillCls: "bg-blue-50 text-[#003580] border border-blue-200",
            ringActiveCls: "border-[#003580] ring-2 ring-[#003580]/15 bg-blue-50/15",
            accentBarCls: "bg-gradient-to-r from-[#003580] to-blue-600",
            borderHex: "#003580",
            linkCls: "text-[#003580]",
            icon: Mail,
            triggerWhen: t.description || "Trimis automat la eveniment",
          };
          const IconComponent = meta.icon;

          return (
            <Card
              key={t.slug}
              className={`relative overflow-hidden p-5 flex flex-col justify-between transition-all cursor-pointer ${
                isSelected ? meta.ringActiveCls : "hover:border-slate-300 hover:shadow-md"
              }`}
            >
              {isSelected && <div className={`absolute top-0 left-0 right-0 h-1 ${meta.accentBarCls}`} />}
              <div onClick={() => onSelectSlug(t.slug)}>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${meta.tileCls}`}>
                    <IconComponent size={19} />
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${meta.pillCls}`}>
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
                className={`mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[10.5px] font-extrabold uppercase tracking-wider cursor-pointer ${meta.linkCls}`}
              >
                <span className="truncate max-w-[170px]">{isSelected ? "✓ Model activ în editor" : "Personalizează →"}</span>
                <div
                  className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                    isSelected
                      ? "bg-emerald-500 border-emerald-500 text-white"
                      : "border-slate-200 bg-white text-transparent"
                  }`}
                >
                  <Check size={11} strokeWidth={3} />
                </div>
              </button>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
