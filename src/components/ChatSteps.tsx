import { Check, Loader2, TriangleAlert } from "lucide-react";
import type { ChatStep } from "../lib/chatApi";

/** Ce face asistentul chiar acum: fiecare unealtă folosită, cu starea ei. */
export default function ChatSteps({ steps }: { steps: ChatStep[] }) {
  if (!steps.length) return null;
  return (
    <ul aria-label="Pașii asistentului" className="m-0 my-1.5 flex list-none flex-col gap-1 p-0">
      {steps.map((s) => (
        <li key={s.id} className="flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-500">
          {s.state === "running" ? (
            <Loader2 size={12} className="animate-spin text-[#0284c7]" />
          ) : s.state === "done" ? (
            <Check size={12} className="text-emerald-600" />
          ) : (
            <TriangleAlert size={12} className="text-amber-600" />
          )}
          {s.label}
          {s.state === "running" ? "…" : ""}
        </li>
      ))}
    </ul>
  );
}
