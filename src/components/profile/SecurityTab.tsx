import { useState, useEffect } from "react";
import { apiFetch } from "../../lib/api";
import { type SessionUser } from "../../lib/auth";
import { useToast } from "../Toast";
import type { SessionItem } from "../../types/profile";
import ActiveSessionsSection from "./ActiveSessionsSection";

const fieldCls =
  "w-full px-4 py-3 rounded-xl border border-slate-200/90 bg-white text-[13.5px] text-[#0f2950] outline-none transition focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/15";

export default function SecurityTab({
  user: _user,
  onLogout: _onLogout,
}: {
  user: NonNullable<SessionUser>;
  onLogout: () => void;
}) {
  const { toast } = useToast();
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [pwd, setPwd] = useState({ current: "", next: "", confirm: "" });
  const [savingPwd, setSavingPwd] = useState(false);

  const loadSessions = () => {
    setLoadingSessions(true);
    apiFetch<SessionItem[]>("/users/me/sessions")
      .then((d: any) => setSessions(Array.isArray(d) ? d : []))
      .catch(() => setSessions([]))
      .finally(() => setLoadingSessions(false));
  };

  useEffect(() => {
    loadSessions();
  }, []);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwd.next !== pwd.confirm) {
      toast("Parolele noi nu coincid.", "error");
      return;
    }
    setSavingPwd(true);
    try {
      await apiFetch("/users/me", {
        method: "PATCH",
        body: JSON.stringify({ current_password: pwd.current, new_password: pwd.next }),
      });
      toast("Parola a fost actualizată cu succes!", "success");
      setPwd({ current: "", next: "", confirm: "" });
    } catch (err: any) {
      toast(err?.message || "Eroare la schimbarea parolei.", "error");
    } finally {
      setSavingPwd(false);
    }
  };

  const handleRevokeSession = async (id: string) => {
    try {
      await apiFetch(`/users/me/sessions/${id}`, { method: "DELETE" });
      setSessions((cur) => cur.filter((s) => s.id !== id));
      toast("Sesiunea a fost revocată.", "success");
    } catch {
      toast("Eroare la revocarea sesiunii.", "error");
    }
  };

  const handleRevokeAllOther = async () => {
    try {
      await apiFetch("/users/me/sessions", { method: "DELETE" });
      setSessions((cur) => cur.filter((s) => s.is_current));
      toast("Toate celelalte dispozitive au fost deconectate.", "success");
    } catch {
      toast("Eroare la revocarea sesiunilor.", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-[28px] p-6 sm:p-8 shadow-[0_22px_54px_-26px_rgba(19,52,102,0.16)] border border-slate-200/85">
        <div className="pb-5 border-b border-slate-100 mb-5">
          <div className="inline-flex items-center gap-2 mb-2">
            <span className="h-[2px] w-4 rounded-full bg-[#0284c7]" />
            <p className="text-[10.5px] font-bold tracking-[0.2em] uppercase text-[#0369a1] m-0">
              Securitate cont
            </p>
          </div>
          <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.025em] text-[24px] sm:text-[28px] font-extrabold text-[#0f2950] leading-tight m-0">
            Schimbare parolă
          </h2>
          <p className="text-[13.5px] text-slate-500 mt-1 leading-relaxed m-0">
            Folosește o parolă puternică cu majuscule, litere mici, cifre și simboluri pentru protecția contului.
          </p>
        </div>

        <form onSubmit={handlePasswordSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
              Parola curentă
            </label>
            <input
              type="password"
              value={pwd.current}
              onChange={(e) => setPwd({ ...pwd, current: e.target.value })}
              className={fieldCls}
              required
            />
          </div>
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
              Parola nouă
            </label>
            <input
              type="password"
              value={pwd.next}
              onChange={(e) => setPwd({ ...pwd, next: e.target.value })}
              className={fieldCls}
              required
            />
          </div>
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
              Confirmă parola nouă
            </label>
            <input
              type="password"
              value={pwd.confirm}
              onChange={(e) => setPwd({ ...pwd, confirm: e.target.value })}
              className={fieldCls}
              required
            />
          </div>
          <div className="md:col-span-3 flex justify-end mt-2">
            <button
              type="submit"
              disabled={savingPwd}
              className="px-6 h-11 rounded-xl bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] hover:from-[#133466] hover:to-[#0ea5e9] text-white text-[13px] font-bold shadow-[0_12px_24px_-10px_rgba(2,132,199,0.5)] transition-all disabled:opacity-50 cursor-pointer border-none"
            >
              {savingPwd ? "Se actualizează..." : "Actualizează parola"}
            </button>
          </div>
        </form>
      </div>

      <ActiveSessionsSection
        sessions={sessions}
        loadingSessions={loadingSessions}
        onRevokeSession={handleRevokeSession}
        onRevokeAllOther={handleRevokeAllOther}
      />
    </div>
  );
}
