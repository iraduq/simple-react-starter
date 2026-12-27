import { useState } from "react";
import { Trash2 } from "lucide-react";
import { API_URL } from "../../lib/config";
import { ensureFreshSession } from "../../lib/api";
import { humanizeError } from "../../lib/errorMessages";
import { Banner, ConfirmDialog } from "../feedback";

export default function DangerTab({ onDeleted }: { onDeleted: () => void }) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [word, setWord] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const canDelete = word === "ȘTERGE";

  const doDelete = async () => {
    if (!canDelete || busy) return;
    setBusy(true);
    setErr("");
    try {
      await ensureFreshSession();
      const res = await fetch(`${API_URL}/users/me`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.ok) {
        setConfirmOpen(false);
        onDeleted();
      } else {
        const body: unknown = await res.json().catch(() => null);
        setErr(humanizeError({ status: res.status, body }, "profile").message);
      }
    } catch (e: unknown) {
      setErr(humanizeError(e, "profile").message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <p className="text-[14px] font-bold text-[#081c3b] m-0">
          Ștergere definitivă a contului
        </p>
        <p className="text-[13px] text-slate-600 mt-0.5 m-0">
          Acțiune ireversibilă: elimină definitiv datele tale personale, rezervările și punctele VIP.
        </p>
      </div>
      <button
        type="button"
        onClick={() => {
          setWord("");
          setErr("");
          setConfirmOpen(true);
        }}
        className="inline-flex h-10 items-center justify-center gap-2 px-5 rounded-xl border border-rose-200 bg-white hover:bg-rose-600 text-rose-700 hover:text-white hover:border-rose-600 text-[13px] font-semibold transition-colors shrink-0 cursor-pointer"
      >
        <Trash2 size={14} />
        Șterge contul
      </button>

      <ConfirmDialog
        open={confirmOpen}
        tone="destructive"
        icon={Trash2}
        title="Ștergi definitiv contul tău?"
        description="Toate datele personale, istoricul rezervărilor și punctele VIP vor fi eliminate permanent și nu mai pot fi recuperate."
        confirmLabel={busy ? "Se șterge…" : "Confirmă ștergerea"}
        cancelLabel="Păstrează contul"
        confirmDisabled={!canDelete || busy}
        onConfirm={() => void doDelete()}
        onCancel={() => {
          setConfirmOpen(false);
          setWord("");
          setErr("");
        }}
        extraContent={
          <div className="space-y-3">
            <label className="block text-[12.5px] font-semibold text-[#0f2950]">
              Tastează cuvântul{" "}
              <strong className="font-mono text-rose-700 font-black">ȘTERGE</strong>{" "}
              pentru confirmare:
              <input
                type="text"
                value={word}
                onChange={(e) => setWord(e.target.value)}
                placeholder="ȘTERGE"
                className="mt-2 block w-full px-3.5 py-2.5 rounded-xl border border-rose-300 bg-white text-rose-900 font-mono text-[14px] outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/15"
              />
            </label>
            {err && (
              <Banner variant="error" title="Nu am putut șterge contul" message={err} />
            )}
          </div>
        }
      />
    </div>
  );
}
