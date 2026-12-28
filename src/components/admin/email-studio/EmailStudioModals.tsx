import React, { useState } from "react";
import { Megaphone, Send, Sparkles } from "lucide-react";
import { Button, Field, Modal, inputCls } from "../ui";
import { errMsg, post } from "../../../lib/admin";
import { useToast } from "../../Toast";
import type { EmailTemplateItem, SubscriberStats } from "./emailStudioTypes";

export function EmailTestModal(props: {
  open: boolean;
  onClose: () => void;
  activeTemplate: EmailTemplateItem | null;
  subject: string;
  htmlContent: string;
}) {
  const { open, onClose, activeTemplate, subject, htmlContent } = props;
  const { toast } = useToast();
  const [testEmail, setTestEmail] = useState("raduivan2003@gmail.com");
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!activeTemplate || !testEmail.trim().includes("@")) {
      toast("Introdu o adresă de email validă.", "error");
      return;
    }
    setSending(true);
    try {
      await post(`/email-templates/${activeTemplate.slug}/test`, { to_email: testEmail.trim(), subject, html_content: htmlContent });
      toast(`Emailul de test a fost expediat prin Resend către ${testEmail}!`, "success");
      onClose();
    } catch (e) { toast(errMsg(e), "error"); }
    finally { setSending(false); }
  };

  return (
    <Modal open={open} onClose={onClose} title="Trimite Email de Test prin Resend">
      <div className="space-y-4">
        <p className="text-xs text-slate-500">Primești pe email șablonul <strong>{activeTemplate?.name}</strong> completat cu date de test.</p>
        <Field label="Trimite la"><input type="email" value={testEmail} onChange={(e) => setTestEmail(e.target.value)} className={inputCls} /></Field>
        <div className="rounded-xl bg-amber-50/70 border border-amber-200/80 p-3.5 text-xs text-slate-600 space-y-1">
          <div className="font-bold flex items-center gap-1.5 text-slate-900"><Sparkles size={13} className="text-[#c69a3f]" /> Politica Resend Sandbox:</div>
          <p>Cu domeniul gratuit <strong>onboarding@resend.dev</strong>, trimiterea este permisă către adresa asociată contului Resend (<code>raduivan2003@gmail.com</code>).</p>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>Anulează</Button>
          <Button onClick={handleSend} disabled={sending}><Send size={14} />{sending ? "Se trimite..." : "Trimite Test Acum"}</Button>
        </div>
      </div>
    </Modal>
  );
}

export function EmailCampaignModal(props: {
  open: boolean;
  onClose: () => void;
  activeTemplate: EmailTemplateItem | null;
  subject: string;
  htmlContent: string;
  subscriberStats: SubscriberStats | null;
}) {
  const { open, onClose, activeTemplate, subject, htmlContent, subscriberStats } = props;
  const { toast } = useToast();
  const [promoCode, setPromoCode] = useState("VARA2026");
  const [customRecipients, setCustomRecipients] = useState("");
  const [sending, setSending] = useState(false);

  return (
    <Modal open={open} onClose={onClose} title="Trimite newsletterul către abonați">
      <div className="space-y-4">
        <p className="text-xs text-slate-500 leading-relaxed">Se trimite șablonul <strong>{activeTemplate?.name}</strong> către toți abonații activi cu antet 1-Click Unsubscribe.</p>
        <Field label="Cod promoțional ({{code}})"><input type="text" value={promoCode} onChange={(e) => setPromoCode(e.target.value.toUpperCase())} className={inputCls} /></Field>
        <Field label="Destinatari personalizați (opțional — lasă gol pentru toți abonații)"><textarea rows={2} value={customRecipients} onChange={(e) => setCustomRecipients(e.target.value)} className={inputCls} /></Field>
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs flex items-center justify-between">
          <span className="font-semibold text-slate-600">Abonați Newsletter activi:</span>
          <span className="font-extrabold text-sm text-[#1f6b45]">{subscriberStats?.active_count ?? 0} abonați</span>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>Anulează</Button>
          <Button
            disabled={sending || !activeTemplate}
            onClick={async () => {
              if (!activeTemplate) return;
              setSending(true);
              try {
                const list = customRecipients.split(/[,;\n]+/).map((s) => s.trim()).filter((s) => s.includes("@"));
                const res = await post<{ sent_count: number; total_targets: number }>(`/email-templates/${activeTemplate.slug}/broadcast`, { subject, html_content: htmlContent, promo_code: promoCode.trim() || "VARA2026", recipients: list.length ? list : null });
                toast(`Newsletter trimis la ${res.sent_count} din ${res.total_targets} destinatari.`, "success");
                onClose();
              } catch (e) { toast(errMsg(e), "error"); }
              finally { setSending(false); }
            }}
          >
            <Megaphone size={14} /> {sending ? "Se trimite..." : "Trimite newsletterul"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function EmailSubscribersModal(props: {
  open: boolean;
  onClose: () => void;
  subscriberStats: SubscriberStats | null;
  onRefresh: () => Promise<void>;
}) {
  const { open, onClose, subscriberStats, onRefresh } = props;
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [saving, setSaving] = useState(false);

  return (
    <Modal open={open} onClose={onClose} title="Abonați la newsletter">
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-xl bg-[#e6f2ea] border border-slate-200 p-3 text-center"><div className="text-[10px] font-extrabold uppercase text-[#1f6b45]">Activi</div><div className="text-xl font-extrabold text-slate-900">{subscriberStats?.active_count ?? 0}</div></div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-center"><div className="text-[10px] font-extrabold uppercase text-slate-500">Dezabonați</div><div className="text-xl font-extrabold text-slate-900">{subscriberStats?.unsubscribed_count ?? 0}</div></div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-center"><div className="text-[10px] font-extrabold uppercase text-[#c69a3f]">Total</div><div className="text-xl font-extrabold text-slate-900">{subscriberStats?.total_count ?? 0}</div></div>
        </div>
        <div className="flex gap-2">
          <input type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="Adaugă email abonat..." className={inputCls} />
          <Button disabled={saving || !newEmail.includes("@")} onClick={async () => {
            setSaving(true);
            try { await post("/email-templates/newsletter/subscribe", { email: newEmail.trim().toLowerCase() }); toast("Abonat adăugat!", "success"); setNewEmail(""); await onRefresh(); }
            catch (e) { toast(errMsg(e), "error"); } finally { setSaving(false); }
          }}>Adaugă</Button>
        </div>
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Caută după adresă email..." className={inputCls} />
        <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 rounded-xl border border-slate-200">
          {(subscriberStats?.subscribers ?? []).filter((s) => !search.trim() || s.email.toLowerCase().includes(search.trim().toLowerCase())).map((s) => (
            <div key={String(s.id)} className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs">
              <div><div className="font-bold text-slate-900">{s.email}</div><div className="text-[11px] text-slate-500">{s.is_subscribed ? "Abonat activ" : "Dezabonat"}</div></div>
              <button type="button" onClick={async () => {
                try { await post(s.is_subscribed ? "/email-templates/newsletter/unsubscribe" : "/email-templates/newsletter/subscribe", { email: s.email }); await onRefresh(); }
                catch (e) { toast(errMsg(e), "error"); }
              }} className={`px-3 py-1 rounded-full text-[11px] font-extrabold cursor-pointer ${s.is_subscribed ? "bg-rose-50 text-rose-700" : "bg-[#e6f2ea] text-[#1f6b45]"}`}>
                {s.is_subscribed ? "Dezabonează" : "Reabonează"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
}
