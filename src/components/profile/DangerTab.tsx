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
    <div className="bg-white rounded-[28px] p-6 sm:p-8 shadow-[0_22px_54px_-26px_rgba(225,29,72,0.14)] border border-rose-200/85 space-y-6">
      <div className="pb-5 border-b border-rose-100">
        <div className="inline-flex items-center gap-2 mb-2">
          <span className="h-[2px] w-4 rounded-full bg-rose-500" />
          <p className="text-[10.5px] font-bold tracking-[0.2em] uppercase text-rose-600 m-0">
            Zonă de siguranță cont
          </p>
        </div>
        <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.025em] text-[24px] sm:text-[28px] font-extrabold text-rose-700 leading-tight m-0">
          Ștergere definitivă a contului
        </h2>
        <p className="text-[13.5px] text-slate-500 mt-1 leading-relaxed m-0">
          Această acțiune este ireversibilă. Toate datele tale, rezervările și punctele de loialitate vor fi eliminate definitiv din sistemul Hotel Radu.
        </p>
      </div>

      <div className="p-5 rounded-2xl border border-rose-200/80 bg-rose-50/45">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h4 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[14.5px] font-bold text-rose-950 m-0">
              Elimină definitiv contul tău Hotel Radu
            </h4>
            <p className="text-[12.5px] text-rose-900/75 mt-1 max-w-[500px] m-0">
              Vei fi delogat imediat de pe toate dispozitivele și nu vei mai putea recupera contul sau istoricul de sejururi.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setWord("");
              setErr("");
              setConfirmOpen(true);
            }}
            className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[12.5px] font-bold transition-colors shrink-0 cursor-pointer border-none inline-flex items-center justify-center gap-2"
          >
            <Trash2 size={14} />
            Șterge contul definitiv
          </button>
        </div>
      </div>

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
