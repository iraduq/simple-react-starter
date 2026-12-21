import { useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Link2,
  Loader2,
  Play,
  Send,
  Unlink,
  Wrench,
} from "lucide-react";
import { apiFetch } from "../../../lib/api";
import { humanizeError } from "../../../lib/errorMessages";
import { useToast } from "../../Toast";
import { TOOL_CATALOG, type CopilotCapabilities } from "./copilotMeta";

interface TelegramLinkStatus {
  linked: boolean;
  linked_at: string | null;
}

interface TelegramLinkCode {
  code: string;
  expires_at: string;
  instructions: string;
}

interface CopilotToolsPanelProps {
  capabilities: CopilotCapabilities | null;
  onRunPrompt: (prompt: string) => void;
}

const DEPT_ORDER = ["Management", "Recepție", "Housekeeping", "Mentenanță", "Bucătărie"] as const;

export default function CopilotToolsPanel({
  capabilities,
  onRunPrompt,
}: CopilotToolsPanelProps) {
  const { toast } = useToast();
  const [tgStatus, setTgStatus] = useState<TelegramLinkStatus | null>(null);
  const [linkCode, setLinkCode] = useState<TelegramLinkCode | null>(null);
  const [tgBusy, setTgBusy] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch<TelegramLinkStatus>("/staff-copilot/telegram-link")
      .then((res) => {
        if (active) setTgStatus(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const generateLinkCode = async () => {
    setTgBusy(true);
    try {
      const res = await apiFetch<TelegramLinkCode>("/staff-copilot/telegram-link-code", {
        method: "POST",
      });
      setLinkCode(res);
      toast("Codul de conectare Telegram a fost generat (valabil 10 minute).", "success");
    } catch (err: unknown) {
      toast(humanizeError(err, "admin").message, "error");
    } finally {
      setTgBusy(false);
    }
  };

  const unlinkTelegram = async () => {
    setTgBusy(true);
    try {
      await apiFetch("/staff-copilot/telegram-link", { method: "DELETE" });
      setTgStatus({ linked: false, linked_at: null });
      setLinkCode(null);
      toast("Contul Telegram a fost deconectat.", "info");
    } catch (err: unknown) {
      toast(humanizeError(err, "admin").message, "error");
    } finally {
      setTgBusy(false);
    }
  };

  const copyCommand = async (code: string) => {
    try {
      await navigator.clipboard.writeText(`/link ${code}`);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {}
  };

  const toolsList = capabilities?.tools ?? [];
  const grouped = DEPT_ORDER.map((dept) => ({
    dept,
    items: toolsList
      .map((code) => TOOL_CATALOG[code] ?? {
        code,
        label: code,
        department: "Management" as const,
        samplePrompt: `Folosește unealta ${code} pentru azi`,
      })
      .filter((entry) => entry.department === dept),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="space-y-7">
      {/* Telegram Staff Pairing Card */}
      <div className="rounded-2xl border border-sky-200/85 bg-gradient-to-br from-[#f2f8ff] via-white to-[#eef6ff] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0f2950] to-[#0284c7] text-white shadow-xs">
              <Send size={18} />
            </span>
            <div className="min-w-0">
              <h4 className="m-0 text-[15.5px] font-extrabold text-[#0f2950]">
                Copilot AI pe Telegram (Personal mobil)
              </h4>
              <p className="m-0 mt-1 text-[13px] text-slate-500 leading-relaxed">
                Conectează-ți contul de Telegram și vorbește cu același Copilot direct de pe telefon.
              </p>
            </div>
          </div>

          {tgStatus?.linked ? (
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-[12px] font-bold text-emerald-700">
                <CheckCircle2 size={13} /> Conectat
              </span>
              <button
                type="button"
                disabled={tgBusy}
                onClick={() => void unlinkTelegram()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-[12.5px] font-bold text-rose-700 hover:bg-rose-50 cursor-pointer disabled:opacity-50"
              >
                <Unlink size={13} /> Deconectează
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={tgBusy}
              onClick={() => void generateLinkCode()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0f2950] px-4 py-2.5 text-[13px] font-bold text-white border-none hover:bg-[#133466] transition cursor-pointer disabled:opacity-50"
            >
              {tgBusy ? <Loader2 size={14} className="animate-spin" /> : <Link2 size={14} />}
              Generează cod conectare
            </button>
          )}
        </div>

        {linkCode && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-200 bg-white px-5 py-3.5">
            <div className="text-[13.5px] text-slate-600">
              Trimite botului Telegram comanda:{" "}
              <code className="rounded-lg bg-sky-50 border border-sky-200 px-2.5 py-1 font-mono text-[14px] font-extrabold text-[#0f2950]">
                /link {linkCode.code}
              </code>
              <span className="ml-2 text-[12px] text-slate-400">(valabil 10 min)</span>
            </div>
            <button
              type="button"
              onClick={() => void copyCommand(linkCode.code)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-[12.5px] font-bold text-[#0f2950] hover:border-sky-300 cursor-pointer"
            >
              {copiedCode ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
              {copiedCode ? "Copiat!" : "Copiază comanda"}
            </button>
          </div>
        )}
      </div>

      {/* RBAC Tools grouped by department */}
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11.5px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
            Catalog unelte RBAC autorizate ({toolsList.length})
          </span>
          <span className="text-[12.5px] font-semibold text-[#0284c7]">
            Apasă pe orice unealtă pentru a o testa live
          </span>
        </div>

        <div className="space-y-5">
          {grouped.map((g) => (
            <div key={g.dept} className="space-y-2.5">
              <span className="block text-[12.5px] font-extrabold text-[#0f2950]">{g.dept}</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {g.items.map((tool) => (
                  <button
                    key={tool.code}
                    type="button"
                    onClick={() => onRunPrompt(tool.samplePrompt)}
                    className="group flex items-center justify-between gap-3 rounded-2xl border border-[#e3ebf4] bg-white p-4 text-left hover:border-sky-300 hover:bg-[#f6faff] hover:-translate-y-0.5 transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-[#0284c7] border border-sky-100">
                        <Wrench size={15} />
                      </span>
                      <div className="min-w-0">
                        <span className="block text-[13.5px] font-bold text-[#0f2950] truncate">
                          {tool.label}
                        </span>
                        <code className="block mt-0.5 text-[11px] text-slate-400 truncate">
                          {tool.code}
                        </code>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1 text-[11px] font-bold text-[#0369a1] opacity-80 group-hover:opacity-100 shrink-0">
                      <Play size={10} /> Rulează
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
