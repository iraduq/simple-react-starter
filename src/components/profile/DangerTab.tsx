import { useState } from "react";
import { Trash2 } from "lucide-react";
import { API_URL } from "../../lib/config";

export default function DangerTab({ onDeleted }: { onDeleted: () => void }) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [word, setWord] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const canDelete = word === "ȘTERGE";

  const doDelete = async () => {
    setBusy(true);
    setErr("");
    try {
      const res = await fetch(`${API_URL}/users/me`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.ok) {
        onDeleted();
      } else {
        setErr("Nu am putut șterge contul. Încearcă din nou.");
      }
    } catch {
      setErr("Problemă de conexiune cu serverul.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 sm:p-7 shadow-xs border border-rose-200/80 space-y-6">
      <div className="pb-5 border-b border-rose-100">
        <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-rose-600 mb-1.5 m-0">
          Zonă de siguranță cont
        </p>
        <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.02em] text-[28px] sm:text-[32px] font-semibold text-rose-700 leading-tight m-0">
          Ștergere definitivă a contului
        </h2>
        <p className="text-[13.5px] text-slate-500 mt-1 leading-relaxed m-0">
          Această acțiune este ireversibilă. Toate datele tale, rezervările și punctele de loialitate vor fi eliminate definitiv din sistemul Hotel Radu.
        </p>
      </div>

      <div className="p-5 rounded-xl border border-rose-200/80 bg-rose-50/40">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h4 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[14.5px] font-bold text-rose-950 m-0">
              Elimină definitiv contul tău Hotel Radu
            </h4>
            <p className="text-[12.5px] text-rose-900/75 mt-1 max-w-[500px] m-0">
              Vei fi delogat imediat de pe toate dispozitivele și nu vei mai putea recupera contul sau istoricul de sejururi.
            </p>
          </div>
          {!confirmOpen && (
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[12.5px] font-bold transition-colors shrink-0 cursor-pointer"
            >
              Șterge contul definitiv
            </button>
          )}
        </div>

        {confirmOpen && (
          <div className="mt-5 pt-5 border-t border-rose-200 space-y-4">
            <p className="text-[12.5px] font-semibold text-rose-900 m-0">
              Pentru a confirma ștergerea definitivă, tastează cuvântul{" "}
              <b className="font-mono text-rose-700 font-black">ȘTERGE</b> mai jos:
            </p>
            <input
              type="text"
              value={word}
              onChange={(e) => setWord(e.target.value)}
              placeholder="ȘTERGE"
              className="w-full sm:w-[260px] px-4 py-2.5 rounded-xl border border-rose-300 bg-white text-rose-900 font-mono text-[14px] outline-none focus:border-rose-500"
            />
            {err && <p className="text-[12px] font-semibold text-rose-600 m-0">{err}</p>}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setConfirmOpen(false);
                  setWord("");
                  setErr("");
                }}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-[12.5px] font-semibold text-[#0d2c5c] hover:bg-slate-50 cursor-pointer"
              >
                Renunță
              </button>
              <button
                type="button"
                disabled={!canDelete || busy}
                onClick={doDelete}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[12.5px] font-bold transition-colors disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 size={13} />
                <span>{busy ? "Se șterge…" : "Confirmă ștergerea"}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
