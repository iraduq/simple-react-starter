import React from "react";
import { TrendingDown, TrendingUp } from "lucide-react";

export const MONTHS = [
  "Ianuarie", "Februarie", "Martie", "Aprilie", "Mai", "Iunie",
  "Iulie", "August", "Septembrie", "Octombrie", "Noiembrie", "Decembrie",
];
export const YEARS = [2024, 2025, 2026, 2027];

export const formatRon = (v?: number | null) =>
  `${new Intl.NumberFormat("ro-RO", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(v ?? 0))} RON`;

export const formatNum = (v?: number | null) =>
  new Intl.NumberFormat("ro-RO").format(Number(v ?? 0));

export const periodLabel = (p?: string) => {
  if (!p) return "—";
  const m = p.match(/^(\d{4})-(\d{1,2})/);
  return m ? `${MONTHS[Number(m[2]) - 1]} ${m[1]}` : p;
};

export function GrowthBadge({ pct }: { pct?: number | null }) {
  const v = Number(pct ?? 0);
  const up = v >= 0;
  const Icon = up ? TrendingUp : TrendingDown;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
        up
          ? "border-emerald-200/80 bg-emerald-50 text-emerald-700"
          : "border-rose-200/80 bg-rose-50 text-rose-700"
      }`}
    >
      <Icon size={12} />
      {up ? "+" : ""}
      {v.toLocaleString("ro-RO", { maximumFractionDigits: 1 })}% vs luna precedentă
    </span>
  );
}

// Map English hotel revenue acronyms to intuitive Romanian definitions
const ACRONYMS_MAP: Record<string, string> = {
  RevPAR: "Venit mediu per cameră disponibilă (RevPAR)",
  ADR: "Tarif mediu zilnic realizat (ADR)",
  DOS: "Durată medie a sejurului (zile)",
  MLOS: "Ședere minimă obligatorie (MLOS)",
  "F&B": "Restaurant și bar (F&B)",
};

function enrichAndFormatInlineText(raw: string): React.ReactNode[] {
  // Strip any raw UUIDs so users never see cryptic IDs
  let formatted = raw.replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, "Cameră");

  // Replace known acronyms if not already formatted
  Object.entries(ACRONYMS_MAP).forEach(([acronym, fullMeaning]) => {
    // Only replace standalone acronym if not already followed by full text
    const regex = new RegExp(`\\b${acronym}\\b(?!\\s*[-–:]?\\s*${fullMeaning.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&')})`, 'g');
    formatted = formatted.replace(regex, fullMeaning);
  });

  // Bold **text** / __text__ și italic *text* / _text_ → evidențiere fără caractere de markdown
  const parts = formatted.split(/(\*\*[^*]+\*\*|__[^_]+__|\*[^*\s][^*]*?\*|\b_[^_\s][^_]*?_\b)/g);
  return parts.map((part, idx) => {
    const bold = part.match(/^\*\*(.+)\*\*$|^__(.+)__$/);
    if (bold) {
      return (
        <strong key={idx} className="font-bold text-[#0d2c5c]">
          {(bold[1] || bold[2]).trim()}
        </strong>
      );
    }
    const italic = part.match(/^\*(.+)\*$|^_(.+)_$/);
    if (italic) {
      return (
        <span key={idx} className="font-semibold text-[#0d2c5c]">
          {(italic[1] || italic[2]).trim()}
        </span>
      );
    }
    return <span key={idx}>{stripMarkdownLeftovers(part)}</span>;
  });
}

function stripMarkdownLeftovers(s: string): string {
  return s.replace(/`([^`]*)`/g, "$1").replace(/[*#`]+/g, "").replace(/\s{2,}/g, " ");
}

export function AiText({ text }: { text?: string }) {
  if (!text) {
    return <p className="text-sm text-[#6b7c99]">Nu există analiză disponibilă pentru perioada selectată.</p>;
  }

  // Split lines and parse markdown cleanly
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);

  return (
    <div className="space-y-3 text-[13.5px] leading-relaxed text-[#2a3b52]">
      {lines.map((line, idx) => {
        // Heading detection (e.g. **1. Evaluare Financiară** or **Briefing Strategic**)
        const isHeader =
          (line.startsWith("**") && line.endsWith("**") && !line.includes("* **")) ||
          line.startsWith("#") ||
          /^\*\*\d+\./.test(line);

        if (isHeader) {
          const cleanHeader = line.replace(/^#+\s*/, "").replace(/^\*\*/, "").replace(/\*\*$/, "").trim();
          return (
            <div key={idx} className="pt-2 first:pt-0">
              <h4 className="text-[14.5px] font-bold text-slate-900 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-indigo-500 shrink-0" />
                <span>{cleanHeader}</span>
              </h4>
            </div>
          );
        }

        // Bullet point detection (e.g. * **Implementare...** or - ...)
        const isBullet = /^[*\-•+]\s+/.test(line);
        if (isBullet) {
          const cleanBullet = line.replace(/^[*\-•+]\s+/, "").trim();
          return (
            <div key={idx} className="flex items-start gap-2.5 pl-2 py-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 shrink-0 mt-2" />
              <div className="leading-relaxed flex-1">
                {enrichAndFormatInlineText(cleanBullet)}
              </div>
            </div>
          );
        }

        // Regular paragraph with inline formatting
        return (
          <p key={idx} className="leading-relaxed">
            {enrichAndFormatInlineText(line)}
          </p>
        );
      })}
    </div>
  );
}
