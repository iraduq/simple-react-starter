import { useState } from "react";
import { Award, FileX2, ShieldAlert, Trash2, UserX } from "lucide-react";
import { API_URL } from "../../lib/config";
import { ensureFreshSession } from "../../lib/api";
import { humanizeError } from "../../lib/errorMessages";
import { Banner, ConfirmDialog } from "../feedback";
import ProfileSpotlightCard from "./ProfileSpotlightCard";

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
    <ProfileSpotlightCard tone="danger">
      <div className="space-y-6">
        <div className="border-b border-rose-100 pb-5">
          <div className="mb-1 inline-flex items-center gap-2">
            <span className="font-mono text-[11px] font-bold text-rose-500">
              05 //
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600">
              <ShieldAlert className="h-3.5 w-3.5" />
              Zonă de siguranță și închidere cont
            </span>
          </div>
          <h2 className="m-0 text-[24px] font-bold leading-tight tracking-[-0.025em] text-rose-800 sm:text-[28px]">
            Ștergere definitivă a contului
          </h2>
          <p className="m-0 mt-1 text-[14px] leading-relaxed text-slate-600">
            Această operațiune este permanentă și ireversibilă. Verifică mai jos
            datele care vor fi eliminate definitiv din sistemul Hotel Radu.
          </p>
        </div>

        {/* 3 Architectural Impact Chambers */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <div className="rounded-2xl border border-rose-100 bg-rose-50/40 p-4">
            <span className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl border border-rose-200/80 bg-white text-rose-600">
              <UserX className="h-4.5 w-4.5" />
            </span>
            <p className="m-0 text-[13.5px] font-bold text-[#081c3b]">
              Profil și autentificare
            </p>
            <p className="m-0 mt-1 text-[12px] leading-relaxed text-slate-600">
              Datele personale, fotografia și sesiunile active sunt revocate
              instantaneu.
            </p>
          </div>

          <div className="rounded-2xl border border-rose-100 bg-rose-50/40 p-4">
            <span className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl border border-rose-200/80 bg-white text-rose-600">
              <FileX2 className="h-4.5 w-4.5" />
            </span>
            <p className="m-0 text-[13.5px] font-bold text-[#081c3b]">
              Arhivă sejururi online
            </p>
            <p className="m-0 mt-1 text-[12px] leading-relaxed text-slate-600">
              Accesul online la istoricul rezervărilor și permisele QR este
              dezactivat.
            </p>
          </div>

          <div className="rounded-2xl border border-rose-100 bg-rose-50/40 p-4">
            <span className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl border border-rose-200/80 bg-white text-rose-600">
              <Award className="h-4.5 w-4.5" />
            </span>
            <p className="m-0 text-[13.5px] font-bold text-[#081c3b]">
              Statut și puncte VIP
            </p>
            <p className="m-0 mt-1 text-[12px] leading-relaxed text-slate-600">
              Punctele Privilège acumulate și voucherele nefolosite se anulează
              definitiv.
            </p>
          </div>
        </div>

        {/* Action Vault Box */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-rose-200/90 bg-gradient-to-r from-rose-50/75 to-white p-5 sm:flex-row sm:items-center">
          <div>
            <p className="m-0 text-[15px] font-bold text-rose-950">
              Elimină definitiv contul tău Hotel Radu
            </p>
            <p className="m-0 mt-1 max-w-[500px] text-[13px] text-rose-900/75">
              Dacă dorești doar o copie a datelor tale personale, folosește mai
              întâi opțiunea Export GDPR din Date personale.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setWord("");
              setErr("");
              setConfirmOpen(true);
            }}
            className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border-none bg-rose-600 px-5 text-[13px] font-semibold text-white shadow-[0_10px_22px_-10px_rgba(225,29,72,0.55)] transition-colors hover:bg-rose-700"
          >
            <Trash2 size={14} />
            <span>Șterge contul definitiv</span>
          </button>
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
                <strong className="font-mono font-black text-rose-700">
                  ȘTERGE
                </strong>{" "}
                pentru confirmare:
                <input
                  type="text"
                  value={word}
                  onChange={(e) => setWord(e.target.value)}
                  placeholder="ȘTERGE"
                  className="mt-2 block w-full rounded-xl border border-rose-300 bg-white px-3.5 py-2.5 font-mono text-[14px] text-rose-900 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/15"
                />
              </label>
              {err && (
                <Banner
                  variant="error"
                  title="Nu am putut șterge contul"
                  message={err}
                />
              )}
            </div>
          }
        />
      </div>
    </ProfileSpotlightCard>
  );
}
