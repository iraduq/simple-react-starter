import React, { useCallback, useEffect, useState } from "react";
import { Megaphone } from "lucide-react";
import { useToast } from "../Toast";
import { ConfirmDialog } from "../feedback";
import { errMsg, get, post, put } from "../../lib/admin";
import { Badge, SectionHeader } from "./ui";
import { useAdminLiveSync } from "../../context/AdminLiveSyncContext";
import EmailStudioTemplateGrid from "./email-studio/EmailStudioTemplateGrid";
import EmailStudioWorkspace from "./email-studio/EmailStudioWorkspace";
import { EmailCampaignModal, EmailSubscribersModal, EmailTestModal } from "./email-studio/EmailStudioModals";
import { generateHtmlFromVisualConfig, getDefaultVisualConfig } from "./email-studio/emailStudioGenerator";
import type { EmailTemplateItem, SubscriberStats, VisualConfig } from "./email-studio/emailStudioTypes";

export type { EmailTemplateItem };

interface EmailStudioTabProps {
  onNavigateToBroadcast?: () => void;
}

export default function EmailStudioTab(_props: EmailStudioTabProps = {}) {
  const { toast } = useToast();
  const [templates, setTemplates] = useState<EmailTemplateItem[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>("booking_confirmation");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const [subject, setSubject] = useState("");
  const [htmlContent, setHtmlContent] = useState("");
  const [designJson, setDesignJson] = useState<string | null>(null);
  const [isActive, setIsActive] = useState(true);
  const [visualConfig, setVisualConfig] = useState<VisualConfig>(() => getDefaultVisualConfig("booking_confirmation"));

  const [mode, setMode] = useState<"visual" | "html">("visual");
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");

  const [testModalOpen, setTestModalOpen] = useState(false);
  const [campaignModalOpen, setCampaignModalOpen] = useState(false);
  const [subscribersModalOpen, setSubscribersModalOpen] = useState(false);
  const [subscriberStats, setSubscriberStats] = useState<SubscriberStats | null>(null);

  const loadTemplates = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [data, subs] = await Promise.all([
        get<EmailTemplateItem[]>("/email-templates"),
        get<SubscriberStats>("/email-templates/newsletter/subscribers").catch(() => null),
      ]);
      setTemplates(Array.isArray(data) ? data : []);
      if (subs) setSubscriberStats(subs);
    } catch (e) {
      if (!silent) toast(errMsg(e), "error");
    } finally {
      if (!silent) setLoading(false);
    }
  }, [toast]);

  useAdminLiveSync({ topic: "all", onSync: () => void loadTemplates(true) });

  useEffect(() => { void loadTemplates(); }, [loadTemplates]);

  const activeTemplate = templates.find((t) => t.slug === selectedSlug) || templates[0] || null;

  useEffect(() => {
    if (!activeTemplate) return;
    setSubject(activeTemplate.subject);
    setHtmlContent(activeTemplate.html_content);
    setDesignJson(activeTemplate.design_json || null);
    setIsActive(activeTemplate.is_active);
    setVisualConfig(getDefaultVisualConfig(activeTemplate.slug));
  }, [activeTemplate?.slug, activeTemplate?.updated_at]);

  const updateVisualField = <K extends keyof VisualConfig>(key: K, value: VisualConfig[K]) => {
    setVisualConfig((prev) => {
      const next = { ...prev, [key]: value };
      setHtmlContent(generateHtmlFromVisualConfig(next));
      return next;
    });
  };

  const handleSave = async () => {
    if (!activeTemplate) return;
    if (!subject.trim()) { toast("Subiectul emailului nu poate fi gol.", "error"); return; }
    setSaving(true);
    try {
      const updated = await put<EmailTemplateItem>(`/email-templates/${activeTemplate.slug}`, {
        name: activeTemplate.name,
        subject: subject.trim(),
        html_content: htmlContent,
        design_json: designJson,
        is_active: isActive,
      });
      toast(`Am salvat șablonul '${updated.name}'.`, "success");
      setTemplates((prev) => prev.map((t) => (t.slug === updated.slug ? updated : t)));
    } catch (e) { toast(errMsg(e), "error"); }
    finally { setSaving(false); }
  };

  const handleResetToDefault = () => {
    if (!activeTemplate) return;
    setConfirmResetOpen(true);
  };

  const executeResetToDefault = async () => {
    if (!activeTemplate) return;
    setConfirmResetOpen(false);
    try {
      const reset = await post<EmailTemplateItem>(`/email-templates/${activeTemplate.slug}/reset`, {});
      toast("Modelul a fost resetat la setările de fabrică.", "success");
      setSubject(reset.subject);
      setHtmlContent(reset.html_content);
      setVisualConfig(getDefaultVisualConfig(reset.slug));
      setTemplates((prev) => prev.map((t) => (t.slug === reset.slug ? reset : t)));
    } catch (e) { toast(errMsg(e), "error"); }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Comunicare tranzacțională și newsletter"
        title="Șabloane de email (Resend și newsletter)"
        description="Personalizează emailurile automate pe care oaspeții le primesc la confirmarea rezervării, plata Stripe, comenzi Room Service, coduri OTP sau campanii de newsletter."
        actions={
          <div className="flex items-center gap-2.5 flex-wrap">
            <Badge tone="green">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block mr-1.5" />
              <span>{templates.length || 12} șabloane active</span>
            </Badge>
            {subscriberStats && (
              <button
                type="button"
                onClick={() => setSubscribersModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/80 bg-indigo-50 px-3 py-1 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100/70 transition cursor-pointer"
                title="Lista abonaților la newsletter"
              >
                <Megaphone size={12} />
                {subscriberStats.active_count} abonați
              </button>
            )}
          </div>
        }
      />

      <EmailStudioTemplateGrid
        templates={templates}
        selectedSlug={selectedSlug}
        onSelectSlug={setSelectedSlug}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      {activeTemplate && (
        <EmailStudioWorkspace
          activeTemplate={activeTemplate}
          subject={subject} setSubject={setSubject}
          htmlContent={htmlContent} setHtmlContent={setHtmlContent}
          visualConfig={visualConfig} updateVisualField={updateVisualField}
          mode={mode} setMode={setMode}
          device={device} setDevice={setDevice}
          saving={saving} onSave={handleSave} onReset={handleResetToDefault}
          onOpenTest={() => setTestModalOpen(true)}
          onOpenCampaign={() => setCampaignModalOpen(true)}
          onInsertMergeTag={(tag) => { setSubject((prev) => `${prev} ${tag}`); toast(`Variabila ${tag} a fost adăugată la subiect.`, "info"); }}
        />
      )}

      <EmailTestModal open={testModalOpen} onClose={() => setTestModalOpen(false)} activeTemplate={activeTemplate} subject={subject} htmlContent={htmlContent} />
      <EmailCampaignModal open={campaignModalOpen} onClose={() => setCampaignModalOpen(false)} activeTemplate={activeTemplate} subject={subject} htmlContent={htmlContent} subscriberStats={subscriberStats} />
      <EmailSubscribersModal open={subscribersModalOpen} onClose={() => setSubscribersModalOpen(false)} subscriberStats={subscriberStats} onRefresh={() => loadTemplates(true)} />
      <ConfirmDialog
        open={confirmResetOpen}
        tone="destructive"
        title="Resetezi șablonul la versiunea originală?"
        description={`Modificările nepublicate din șablonul „${activeTemplate?.name || ""}” vor fi înlocuite cu versiunea implicită Hotel Radu.`}
        confirmLabel="Resetează șablonul"
        cancelLabel="Renunț"
        onConfirm={() => void executeResetToDefault()}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </div>
  );
}
