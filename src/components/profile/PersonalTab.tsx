import { useState } from "react";
import type { SessionUser } from "../../lib/auth";
import { apiFetch } from "../../lib/api";
import { fetchSession, notifySessionChange } from "../../lib/auth";
import { useToast } from "../Toast";
import { getInitials } from "../../types/profile";

interface PersonalTabProps {
  user: NonNullable<SessionUser>;
  setUser: (u: SessionUser) => void;
  onAvatarClick: () => void;
  onRemoveAvatar: () => void;
  uploadingAvatar: boolean;
}

const fieldCls =
  "w-full px-4 py-2.5 rounded-xl border border-slate-200/90 bg-white text-[13.5px] text-[#0d2c5c] outline-none transition focus:border-[#0d2c5c] focus:ring-2 focus:ring-[#0d2c5c]/10";

export default function PersonalTab({
  user,
  setUser,
  onAvatarClick,
  onRemoveAvatar,
  uploadingAvatar,
}: PersonalTabProps) {
  const { toast } = useToast();
  const [form, setForm] = useState({
    first_name: user.first_name || "",
    last_name: user.last_name || "",
    phone: (user as any).phone || "",
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch("/users/me", {
        method: "PATCH",
        body: JSON.stringify(form),
      });
      setUser({ ...user, ...form });
      await fetchSession(true);
      notifySessionChange();
      toast("Datele profilului au fost salvate!", "success");
    } catch (err: any) {
      toast(err?.message || "Eroare la salvarea datelor.", "error");
    } finally {
      setSaving(false);
    }
  };

  const fullName =
    [form.first_name, form.last_name].filter(Boolean).join(" ") ||
    user.email.split("@")[0];

  return (
    <div className="bg-white rounded-2xl p-6 sm:p-7 shadow-xs border border-slate-200/80 space-y-6">
      <div className="pb-5 border-b border-slate-100">
        <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#c69a3f] mb-1.5 m-0">
          Date personale
        </p>
        <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.02em] text-[28px] sm:text-[32px] font-semibold text-[#0d2c5c] leading-tight m-0">
          Profilul tău la Hotel Radu
        </h2>
        <p className="text-[13.5px] text-slate-500 mt-1 leading-relaxed m-0">
          Actualizează datele de contact și fotografia afișată pe contul tău de oaspete.
        </p>
      </div>

      {/* Avatar uploader */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 p-4 rounded-xl bg-[#f8f6f1] border border-[#e7dfd0]">
        <div className="w-18 h-18 rounded-full p-[2.5px] bg-gradient-to-br from-[#c69a3f] to-[#0d2c5c]/40 shrink-0">
          <div className="w-full h-full rounded-full bg-[#0d2c5c] overflow-hidden flex items-center justify-center !font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.02em] text-[24px] font-semibold text-white">
            {user.avatar_url ? (
              <img src={user.avatar_url} alt={fullName} className="w-full h-full object-cover" />
            ) : (
              getInitials(fullName)
            )}
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[14px] font-bold text-[#0d2c5c] m-0">Fotografie de profil</p>
          <p className="text-[12px] text-slate-500 mt-0.5 m-0">
            Formate acceptate: JPG, PNG sau WebP (maxim 5 MB).
          </p>
          <div className="flex items-center gap-2 mt-3">
            <button
              type="button"
              onClick={onAvatarClick}
              disabled={uploadingAvatar}
              className="px-4 py-2 rounded-xl bg-[#0d2c5c] hover:bg-[#143c7a] text-white text-[12px] font-bold transition-colors disabled:opacity-50 cursor-pointer"
            >
              {uploadingAvatar ? "Se încarcă…" : user.avatar_url ? "Schimbă fotografia" : "Încarcă fotografie"}
            </button>
            {user.avatar_url && (
              <button
                type="button"
                onClick={onRemoveAvatar}
                disabled={uploadingAvatar}
                className="px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-[12px] font-bold transition-colors disabled:opacity-50 cursor-pointer"
              >
                Șterge
              </button>
            )}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
              Prenume
            </label>
            <input
              type="text"
              value={form.first_name}
              onChange={(e) => setForm({ ...form, first_name: e.target.value })}
              className={fieldCls}
              placeholder="Ex: Andrei"
              required
            />
          </div>
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
              Nume de familie
            </label>
            <input
              type="text"
              value={form.last_name}
              onChange={(e) => setForm({ ...form, last_name: e.target.value })}
              className={fieldCls}
              placeholder="Ex: Popescu"
              required
            />
          </div>
        </div>

        <div>
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
            Număr de telefon
          </label>
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className={fieldCls}
            placeholder="+40 712 345 678"
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-6 h-11 rounded-xl bg-[#0d2c5c] hover:bg-[#143c7a] text-white text-[13px] font-bold transition-colors disabled:opacity-50 cursor-pointer"
          >
            {saving ? "Se salvează..." : "Salvează modificările"}
          </button>
        </div>
      </form>
    </div>
  );
}
