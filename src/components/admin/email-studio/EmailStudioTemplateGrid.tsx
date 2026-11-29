import React from "react";
import { Check, Mail } from "lucide-react";
import { Badge, Card } from "../ui";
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
                className={`rounded-full px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-wider border transition cursor-pointer ${
                  active
                    ? "bg-[#e6f2ea] text-[#1f6b45] border-[#1f6b45]/25"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
        <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400">
          Alege șablonul pe care vrei să-l personalizezi ({filteredTemplates.length})
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredTemplates.map((t) => {
          const isSelected = t.slug === selectedSlug;
          const meta = TEMPLATE_METAS[t.slug] || {
            category: "stay" as const,
            categoryLabel: "General",
            badgeTone: "muted" as const,
            iconColorCls: "text-[#0d2c5c]",
            icon: Mail,
            triggerWhen: t.description || "Trimis automat la eveniment",
          };
          const IconComponent = meta.icon;

          return (
            <Card
              key={t.slug}
              className={`p-5 flex flex-col justify-between transition-all cursor-pointer ${
                isSelected ? "border-blue-500/60 ring-4 ring-blue-500/10" : "hover:border-slate-300"
              }`}
            >
              <div onClick={() => onSelectSlug(t.slug)}>
                <div className="flex items-center justify-between gap-2 mb-3.5">
                  <div className={`w-10 h-10 rounded-xl bg-slate-100 border border-slate-200/70 flex items-center justify-center shrink-0 ${meta.iconColorCls}`}>
                    <IconComponent size={18} />
                  </div>
                  <Badge tone={meta.badgeTone}>{meta.categoryLabel}</Badge>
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
                className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[10.5px] font-extrabold uppercase tracking-wider text-[#c69a3f] hover:underline cursor-pointer"
              >
                <span className="truncate max-w-[170px]">{isSelected ? "Model selectat" : "Editează modelul →"}</span>
                {isSelected && (
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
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
