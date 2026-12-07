import { useState, useEffect } from "react";
import { apiFetch } from "../../lib/api";
import { type SessionUser } from "../../lib/auth";
import { useToast } from "../Toast";
import type { SessionItem } from "../../types/profile";
import ActiveSessionsSection from "./ActiveSessionsSection";

const fieldCls =
  "w-full px-4 py-2.5 rounded-xl border border-slate-200/90 bg-white text-[13.5px] text-[#0d2c5c] outline-none transition focus:border-[#0d2c5c] focus:ring-2 focus:ring-[#0d2c5c]/10";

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
      <div className="bg-white rounded-2xl p-6 sm:p-7 shadow-xs border border-slate-200/80">
        <div className="pb-5 border-b border-slate-100 mb-5">
          <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#c69a3f] mb-1.5 m-0">
            Securitate cont
          </p>
          <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.02em] text-[28px] sm:text-[32px] font-semibold text-[#0d2c5c] leading-tight m-0">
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
              className="px-6 h-11 rounded-xl bg-[#0d2c5c] hover:bg-[#143c7a] text-white text-[13px] font-bold transition-colors disabled:opacity-50 cursor-pointer"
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
