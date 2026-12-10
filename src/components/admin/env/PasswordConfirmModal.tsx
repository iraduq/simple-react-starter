import { useState, type FormEvent } from "react";
import { apiFetch } from "../../../lib/api";
import { GhostButton, Modal, PrimaryButton } from "../ui";

/** Serverul arată cheile secrete doar după ce parola e introdusă din nou. */
export default function PasswordConfirmModal({ onDone }: { onDone: (confirmed: boolean) => void }) {
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!password) return;
    setBusy(true);
    setError(null);
    try {
      await apiFetch("/admin/env/confirm-password", { method: "POST", body: JSON.stringify({ password }) });
      onDone(true);
    } catch (err) {
      setError((err as Error)?.message || "Nu am putut verifica parola.");
      setBusy(false);
    }
  };

  return (
    <Modal open title="Confirmă parola" subtitle="Valorile secrete rămân deblocate 5 minute." onClose={() => onDone(false)} width="max-w-md">
      <form onSubmit={(e) => void submit(e)} className="space-y-4">
        <label className="block">
          <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500 mb-2">Parola contului</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            autoFocus
            required
            className="w-full rounded-xl border border-slate-200/90 bg-white px-4 py-3 text-[14px] text-[#0f2950] outline-none focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/15"
          />
        </label>
        {error && (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[12.5px] text-rose-900 m-0">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <GhostButton type="button" onClick={() => onDone(false)}>Renunță</GhostButton>
          <PrimaryButton type="submit" disabled={busy}>Confirmă parola</PrimaryButton>
        </div>
      </form>
    </Modal>
  );
}
