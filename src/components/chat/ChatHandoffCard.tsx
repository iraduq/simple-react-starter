import { useState } from "react";
import { CheckCircle2, Headphones, Loader2, Send, X } from "lucide-react";
import { motion } from "framer-motion";
import { API_URL } from "../../lib/config";

export default function ChatHandoffCard({
  sessionId,
  transcript,
  onClose,
}: {
  sessionId: string;
  transcript: { role: "user" | "model"; text: string }[];
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);
  const [doneCode, setDoneCode] = useState<string | null>(null);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError("");
    try {
      const res = await fetch(`${API_URL.replace(/\/$/, "")}/api/chat/handoff`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: sessionId,
          guest_name: name.trim() || undefined,
          guest_contact: contact.trim() || undefined,
          note: note.trim() || undefined,
          transcript: transcript.slice(-12),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.detail || "Nu am putut trimite solicitarea către recepție.");
        return;
      }
      setDoneCode(data.ticket_code || "RCP");
    } catch {
      setError("Eroare de conexiune. Încearcă din nou.");
    } finally {
      setSending(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className="mt-3 w-full overflow-hidden rounded-[22px] border border-sky-200 bg-white/95 backdrop-blur-md shadow-[0_18px_36px_-16px_rgba(8,28,59,0.28)]"
    >
      <div className="flex items-center justify-between bg-gradient-to-r from-[#081c3b] to-[#0284c7] px-4 py-3 text-white">
        <span className="inline-flex items-center gap-2 text-[12.5px] font-bold">
          <Headphones size={15} className="text-sky-200" />
          Vorbește cu recepția Hotel Radu
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Închide"
          className="grid h-6 w-6 place-items-center rounded-full bg-white/12 text-white hover:bg-white/25 cursor-pointer border-none"
        >
          <X size={13} />
        </button>
      </div>

      <div className="p-3.5 text-[12.5px]">
        {doneCode ? (
          <div className="py-3 text-center space-y-2">
            <div className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600">
              <CheckCircle2 size={22} />
            </div>
            <p className="font-extrabold text-[#0f2950]">
              Conversație preluată de recepție (#{doneCode})
            </p>
            <p className="text-[11.5px] text-slate-500">
              Transcriptul conversației a fost trimis automat colegilor noștri. Îți răspundem în câteva minute.
            </p>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-2.5">
            <p className="text-[11.5px] text-slate-500 leading-snug">
              Trimitem automat istoricul conversației către recepție ca să nu repeți nimic.
            </p>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Numele tău (opțional)"
              maxLength={120}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-[12.5px] text-[#0f2950] outline-none focus:border-[#0284c7] focus:bg-white"
            />
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="Telefon sau email pentru răspuns"
              maxLength={160}
              required
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-[12.5px] text-[#0f2950] outline-none focus:border-[#0284c7] focus:bg-white"
            />
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Cu ce te putem ajuta? (opțional)"
              maxLength={800}
              className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-[12.5px] text-[#0f2950] outline-none focus:border-[#0284c7] focus:bg-white"
            />
            {error && <p className="text-[11.5px] font-medium text-rose-600">{error}</p>}
            <button
              type="submit"
              disabled={sending || !contact.trim()}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0f2950] to-[#0284c7] py-2.5 text-[12px] font-bold text-white shadow-sm disabled:opacity-50 cursor-pointer border-none"
            >
              {sending ? <Loader2 size={14} className="animate-spin" /> : <Send size={13} />}
              <span>{sending ? "Se trimite..." : "Trimite la recepție cu transcript"}</span>
            </button>
          </form>
        )}
      </div>
    </motion.div>
  );
}
