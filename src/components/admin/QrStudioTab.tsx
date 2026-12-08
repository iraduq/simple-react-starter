import { useState, useEffect, useCallback } from "react";
import {
  QrCode,
  Wifi,
  Link2,
  Download,
  Printer,
  Sparkles,
  Mail,
  Send,
  CheckCircle2,
  Palette,
  ImageDown,
} from "lucide-react";
import { useToast } from "../Toast";
import { get, post, fetchBlob, list, errMsg, type RoomBooking } from "../../lib/admin";
import { Badge, Button, Card, Field, SectionHeader, Modal, inputCls } from "./ui";
import {
  QR_CARD_TEMPLATES,
  renderQrCardDataUrl,
  printQrCard,
  type QrTemplateId,
} from "./qr/qrCardExporter";

const COLOR_PRESETS = [
  { label: "Bleumarin Hotel Radu", fill: "#0f2950", back: "#ffffff" },
  { label: "Azuriu Oceanic", fill: "#0284c7", back: "#ffffff" },
  { label: "Noapte Coastal", fill: "#38bdf8", back: "#081c3b" },
  { label: "Antracit Clasic", fill: "#0f172a", back: "#ffffff" },
];

export default function QrStudioTab() {
  const { toast } = useToast();
  const [kind, setKind] = useState<"wifi" | "link">("wifi");
  const [templateId, setTemplateId] = useState<QrTemplateId>("coastal_horizon");

  // Wi-Fi state
  const [ssid, setSsid] = useState("HotelRadu_Guests_5G");
  const [password, setPassword] = useState("VacantaLaMare2026");
  const [security, setSecurity] = useState<"WPA" | "WEP" | "nopass">("WPA");

  // Link state
  const origin = typeof window !== "undefined" ? window.location.origin : "https://licentaradu.netlify.app";
  const [qrData, setQrData] = useState(`${origin}/places`);
  const [cardTitle, setCardTitle] = useState("Conexiune Wi-Fi Oaspeți");
  const [cardSubtitle, setCardSubtitle] = useState("Scanează pentru conectare automată fără parolă");

  // Colors
  const [fillColor, setFillColor] = useState("#0f2950");
  const [backColor, setBackColor] = useState("#ffffff");

  // Generated blob URL
  const [qrImageUrl, setQrImageUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [exportingCard, setExportingCard] = useState(false);

  // Email modal state
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [targetEmail, setTargetEmail] = useState("");
  const [guestName, setGuestName] = useState("");
  const [selectedBookingCode, setSelectedBookingCode] = useState("");
  const [sendingEmail, setSendingEmail] = useState(false);
  const [bookings, setBookings] = useState<RoomBooking[]>([]);

  // Load saved Wi-Fi configuration from backend on mount
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [cfg, fetchedBookings] = await Promise.all([
          get<{
            ssid?: string;
            password?: string;
            security?: "WPA" | "WEP" | "nopass";
            card_title?: string;
            card_subtitle?: string;
            template_style?: QrTemplateId;
            fill_color?: string;
            back_color?: string;
          }>("/utils/wifi-config"),
          list<RoomBooking>("/bookings"),
        ]);

        if (mounted) {
          if (cfg) {
            if (cfg.ssid) setSsid(cfg.ssid);
            if (cfg.password !== undefined) setPassword(cfg.password);
            if (cfg.security) setSecurity(cfg.security);
            if (cfg.card_title) setCardTitle(cfg.card_title);
            if (cfg.card_subtitle) setCardSubtitle(cfg.card_subtitle);
            if (cfg.template_style) setTemplateId(cfg.template_style);
            if (cfg.fill_color) setFillColor(cfg.fill_color);
            if (cfg.back_color) setBackColor(cfg.back_color);
          }
          if (Array.isArray(fetchedBookings)) {
            setBookings(fetchedBookings);
          }
        }
      } catch {
        // Fallback default values remain active
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const generateQr = useCallback(
    async (opts?: { silent?: boolean; overrideFill?: string; overrideBack?: string; overrideKind?: "wifi" | "link" }) => {
      const activeKind = opts?.overrideKind ?? kind;
      const activeFill = opts?.overrideFill ?? fillColor;
      const activeBack = opts?.overrideBack ?? backColor;

      setBusy(true);
      try {
        let blob: Blob;
        if (activeKind === "wifi") {
          if (!ssid.trim()) {
            if (!opts?.silent) toast("Te rog introdu numele rețelei Wi-Fi (SSID).", "error");
            setBusy(false);
            return;
          }

          blob = await fetchBlob("/utils/generate-qr/wifi", {
            method: "POST",
            body: {
              ssid: ssid.trim(),
              password: security === "nopass" ? "" : password,
              security,
              fill_color: activeFill,
              back_color: activeBack,
            },
          });

          if (!opts?.silent) {
            try {
              await post("/utils/wifi-config", {
                ssid: ssid.trim(),
                password: security === "nopass" ? "" : password,
                security,
                card_title: cardTitle.trim() || "Conexiune Wi-Fi Oaspeți",
                card_subtitle: cardSubtitle.trim() || "Scanează pentru conectare automată fără parolă",
                template_style: templateId,
                fill_color: activeFill,
                back_color: activeBack,
              });
            } catch (err) {
              console.warn("Could not sync wifi config to settings:", err);
            }

            toast(
              "Cardul Wi-Fi & QR a fost generat și sincronizat cu emailurile de confirmare!",
              "success"
            );
          }
        } else {
          if (!qrData.trim()) {
            if (!opts?.silent) toast("Te rog introdu URL-ul sau textul pentru codul QR.", "error");
            setBusy(false);
            return;
          }
          blob = await fetchBlob("/utils/generate-qr", {
            method: "POST",
            body: {
              data: qrData.trim(),
              fill_color: activeFill,
              back_color: activeBack,
            },
          });
          if (!opts?.silent) toast("Codul QR a fost generat cu succes!", "success");
        }

        setQrImageUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return URL.createObjectURL(blob);
        });
      } catch (e) {
        if (!opts?.silent) toast(errMsg(e), "error");
      } finally {
        setBusy(false);
      }
    },
    [kind, ssid, password, security, fillColor, backColor, qrData, cardTitle, cardSubtitle, templateId, toast]
  );

  // Auto-generate on first load
  useEffect(() => {
    const timer = setTimeout(() => {
      void generateQr({ silent: true });
    }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const downloadRawQrPng = () => {
    if (!qrImageUrl) return;
    const a = document.createElement("a");
    a.href = qrImageUrl;
    a.download = kind === "wifi" ? `wifi-qr-${ssid}.png` : "hotel-radu-qr.png";
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const downloadStyledCardPng = async () => {
    if (!qrImageUrl) return;
    setExportingCard(true);
    try {
      const dataUrl = await renderQrCardDataUrl({
        kind,
        templateId,
        cardTitle,
        cardSubtitle,
        ssid,
        password,
        security,
        qrData,
        qrImageUrl,
        qrBackColor: backColor,
      });
      const a = document.createElement("a");
      a.href = dataUrl;
      const slug = (kind === "wifi" ? ssid : cardTitle)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      a.download = `card-qr-hotel-radu-${slug || "card"}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast("Cardul QR complet a fost descărcat în format PNG de înaltă rezoluție!", "success");
    } catch {
      toast("Nu am putut exporta cardul complet. Încearcă descărcarea codului QR.", "error");
    } finally {
      setExportingCard(false);
    }
  };

  const handlePrintCard = async () => {
    if (!qrImageUrl) return;
    try {
      await printQrCard({
        kind,
        templateId,
        cardTitle,
        cardSubtitle,
        ssid,
        password,
        security,
        qrData,
        qrImageUrl,
        qrBackColor: backColor,
      });
    } catch {
      window.print();
    }
  };

  const handleSendEmail = async () => {
    if (!targetEmail.trim() || !targetEmail.includes("@")) {
      toast("Te rugăm să introduci o adresă de email validă.", "error");
      return;
    }

    setSendingEmail(true);
    try {
      await post("/utils/send-wifi-email", {
        to_email: targetEmail.trim(),
        kind,
        ssid: ssid.trim(),
        password: security === "nopass" ? "" : password,
        security,
        qr_data: qrData.trim(),
        card_title: cardTitle.trim(),
        card_subtitle: cardSubtitle.trim(),
        template_style: templateId,
        fill_color: fillColor,
        back_color: backColor,
        guest_name: guestName.trim() || undefined,
        booking_code: selectedBookingCode || undefined,
      });

      toast(
        kind === "wifi"
          ? `Cardul Wi-Fi și codul QR au fost expediate către ${targetEmail}!`
          : `Cardul QR (${cardTitle}) a fost expediat către ${targetEmail}!`,
        "success"
      );
      setEmailModalOpen(false);
    } catch (e) {
      toast(errMsg(e), "error");
    } finally {
      setSendingEmail(false);
    }
  };

  const handleSelectBooking = (code: string) => {
    setSelectedBookingCode(code);
    const b = bookings.find((item) => item.booking_code === code);
    if (b) {
      const email = b.guest_email || b.user?.email || "";
      const name = b.guest_name || `${b.user?.first_name || ""} ${b.user?.last_name || ""}`.trim();
      if (email) setTargetEmail(email);
      if (name) setGuestName(name);
    }
  };

  const activeTemplate =
    QR_CARD_TEMPLATES.find((t) => t.id === templateId) || QR_CARD_TEMPLATES[0];

  const isDarkCard = templateId === "ocean_midnight";
  const isAzureCard = templateId === "azure_glass";
  const isMinimalCard = templateId === "minimal_boutique";

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Instrumente pentru recepție și camere"
        title="Studio de coduri QR și carduri Wi-Fi"
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setEmailModalOpen(true)}>
              <Mail size={14} className="text-[#0284c7]" /> Trimite pe Email
            </Button>
            {qrImageUrl && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={exportingCard}
                  onClick={() => void downloadStyledCardPng()}
                >
                  <ImageDown size={14} className="text-[#0284c7]" />
                  {exportingCard ? "Se exportă..." : "Descarcă Card"}
                </Button>
                <Button variant="primary" size="sm" onClick={() => void handlePrintCard()}>
                  <Printer size={14} /> Printează Cardul
                </Button>
              </>
            )}
          </div>
        }
      />

      {/* ── EMAIL INTEGRATION STATUS BANNER ── */}
      <div className="rounded-2xl border border-sky-200/80 bg-gradient-to-r from-sky-50/90 via-white to-emerald-50/45 p-4 text-[#0f2950] shadow-xs">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0f2950] to-[#0284c7] text-white shadow-xs">
              <CheckCircle2 size={19} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[13.5px] font-extrabold text-[#0f2950]">
                  Sincronizat cu Emailurile Hotel Radu
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Activ
                </span>
              </div>
              <p className="text-[12px] text-slate-600 mt-0.5 m-0">
                Rețeaua <strong className="font-mono text-[#0f2950]">{ssid}</strong> și modelul ales (
                <strong className="text-[#0369a1]">{activeTemplate.name}</strong>) se aplică atât pe
                cardul printabil, cât și în emailurile trimise oaspeților (Wi-Fi sau Link/Meniu).
              </p>
            </div>
          </div>

          <Button size="sm" variant="primary" onClick={() => setEmailModalOpen(true)} className="shrink-0">
            <Send size={13} /> Trimite pe Email
          </Button>
        </div>
      </div>

      {/* ── SELECTOR TIP QR ── */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => {
            setKind("wifi");
            setCardTitle("Conexiune Wi-Fi Oaspeți");
            setCardSubtitle("Scanează pentru conectare automată fără parolă");
            void generateQr({ silent: true, overrideKind: "wifi" });
          }}
          className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition-all cursor-pointer ${
            kind === "wifi"
              ? "border-[#0284c7] bg-gradient-to-r from-[#081c3b] via-[#0f2950] to-[#133466] text-white shadow-[0_16px_34px_-18px_rgba(8,28,59,0.75)] ring-2 ring-[#38bdf8]/40"
              : "border-slate-200/90 bg-white text-[#0f2950] hover:border-sky-300 hover:bg-sky-50/35"
          }`}
        >
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
              kind === "wifi" ? "bg-white/12 text-[#38bdf8] border border-white/15" : "bg-sky-50 text-[#0284c7] border border-sky-200/70"
            }`}
          >
            <Wifi size={23} />
          </div>
          <div>
            <div className="font-extrabold text-[14px]">Cod QR Conectare Automată Wi-Fi</div>
            <div className={`text-[12px] mt-0.5 ${kind === "wifi" ? "text-sky-100/80" : "text-slate-500"}`}>
              Oaspeții scanează codul din cameră sau email și se conectează instant la rețea.
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setKind("link");
            setCardTitle("Meniu, Bar & Ghid Resort");
            setCardSubtitle("Scanează pentru a descoperi serviciile Hotel Radu");
            void generateQr({ silent: true, overrideKind: "link" });
          }}
          className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition-all cursor-pointer ${
            kind === "link"
              ? "border-[#0284c7] bg-gradient-to-r from-[#081c3b] via-[#0f2950] to-[#133466] text-white shadow-[0_16px_34px_-18px_rgba(8,28,59,0.75)] ring-2 ring-[#38bdf8]/40"
              : "border-slate-200/90 bg-white text-[#0f2950] hover:border-sky-300 hover:bg-sky-50/35"
          }`}
        >
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
              kind === "link" ? "bg-white/12 text-[#38bdf8] border border-white/15" : "bg-sky-50 text-[#0284c7] border border-sky-200/70"
            }`}
          >
            <Link2 size={23} />
          </div>
          <div>
            <div className="font-extrabold text-[14px]">Cod QR Meniu / Self Check-In / URL</div>
            <div className={`text-[12px] mt-0.5 ${kind === "link" ? "text-sky-100/80" : "text-slate-500"}`}>
              Ideal pentru mesele de la restaurant, șezlonguri, recepție sau trimitere directă pe email.
            </div>
          </div>
        </button>
      </div>

      {/* ── ZONA DE CONFIGURARE & PREVIEW ── */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Formular configurare (Stânga) */}
        <Card className="p-6 lg:col-span-7 space-y-5">
          {kind === "wifi" ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-[12.5px] font-extrabold uppercase tracking-[0.14em] text-[#0f2950] m-0">
                  Detalii Rețea Wi-Fi Hotel
                </h4>
                <Badge tone="navy">Standard IEEE 802.11</Badge>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Nume Rețea Wi-Fi (SSID)">
                  <input
                    value={ssid}
                    onChange={(e) => setSsid(e.target.value)}
                    placeholder="ex: HotelRadu_Guests_5G"
                    className={inputCls}
                  />
                </Field>

                <Field label="Tip Securitate">
                  <select
                    value={security}
                    onChange={(e) => setSecurity(e.target.value as "WPA" | "WEP" | "nopass")}
                    className={inputCls}
                  >
                    <option value="WPA">WPA / WPA2 / WPA3 (Recomandat)</option>
                    <option value="WEP">WEP (Rețele mai vechi)</option>
                    <option value="nopass">Fără Parolă (Rețea Deschisă)</option>
                  </select>
                </Field>
              </div>

              {security !== "nopass" && (
                <Field label="Parolă Wi-Fi">
                  <input
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="ex: VacantaLaMare2026"
                    className={`${inputCls} font-mono`}
                  />
                </Field>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-[12.5px] font-extrabold uppercase tracking-[0.14em] text-[#0f2950] m-0">
                  Destinație Link sau Text
                </h4>
                <Badge tone="navy">Navigare Web</Badge>
              </div>

              <Field label="URL sau Date Cod QR">
                <input
                  value={qrData}
                  onChange={(e) => setQrData(e.target.value)}
                  placeholder={`${origin}/places`}
                  className={`${inputCls} font-mono text-[13px]`}
                />
              </Field>

              <div>
                <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Preseturi Rapide Hotel Radu:
                </span>
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: "Meniu & Locații", url: `${origin}/places`, title: "Meniu, Bar & Atracții" },
                    { label: "Self Check-In", url: `${origin}/checkin`, title: "Self Check-In Online" },
                    { label: "Rezervare Camere", url: `${origin}/camere`, title: "Camere & Suite Hotel Radu" },
                    { label: "Facilități Resort", url: `${origin}/facilitati`, title: "Facilități & Servicii Resort" },
                  ].map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => {
                        setQrData(p.url);
                        setCardTitle(p.title);
                      }}
                      className={`rounded-xl border px-3 py-1.5 text-[12px] font-bold transition-colors cursor-pointer ${
                        qrData === p.url
                          ? "border-[#0284c7] bg-sky-50 text-[#0369a1]"
                          : "border-slate-200/90 bg-white text-[#0f2950] hover:border-sky-300 hover:bg-sky-50/40"
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── MODEL DESIGN CARD QR ── */}
          <div className="pt-4 border-t border-slate-100 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-[12.5px] font-extrabold uppercase tracking-[0.14em] text-[#0f2950] m-0 flex items-center gap-2">
                <Palette size={15} className="text-[#0284c7]" />
                Model Design Card & Culori QR
              </h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {QR_CARD_TEMPLATES.map((tpl) => {
                const selected = templateId === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      setTemplateId(tpl.id);
                      setFillColor(tpl.defaultFill);
                      setBackColor(tpl.defaultBack);
                      void generateQr({
                        silent: true,
                        overrideFill: tpl.defaultFill,
                        overrideBack: tpl.defaultBack,
                      });
                    }}
                    className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition-all cursor-pointer ${
                      selected
                        ? "border-[#0284c7] bg-sky-50/75 ring-2 ring-[#0284c7]/20 shadow-xs"
                        : "border-slate-200/90 bg-white hover:border-sky-300 hover:bg-slate-50/60"
                    }`}
                  >
                    <span
                      className="h-10 w-10 rounded-xl shrink-0 border border-black/10 shadow-2xs"
                      style={{
                        background: `linear-gradient(135deg, ${tpl.swatchTop} 0%, ${tpl.swatchBottom} 100%)`,
                      }}
                    />
                    <div className="min-w-0">
                      <span className="block text-[12.5px] font-extrabold text-[#0f2950] leading-tight">
                        {tpl.name}
                      </span>
                      <span className="block text-[11px] text-slate-500 mt-0.5 truncate">
                        {tpl.tagline}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Titlu pe Card">
                <input
                  value={cardTitle}
                  onChange={(e) => setCardTitle(e.target.value)}
                  className={inputCls}
                />
              </Field>
              <Field label="Subtitlu / Cameră sau Masă">
                <input
                  value={cardSubtitle}
                  onChange={(e) => setCardSubtitle(e.target.value)}
                  className={inputCls}
                />
              </Field>
            </div>

            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                Paletă Culoare Cod QR:
              </div>
              <div className="flex flex-wrap gap-2">
                {COLOR_PRESETS.map((p) => {
                  const active = fillColor === p.fill && backColor === p.back;
                  return (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => {
                        setFillColor(p.fill);
                        setBackColor(p.back);
                        void generateQr({
                          silent: true,
                          overrideFill: p.fill,
                          overrideBack: p.back,
                        });
                      }}
                      className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-[12px] font-bold cursor-pointer transition-all ${
                        active
                          ? "border-[#0284c7] bg-sky-50 text-[#0369a1] ring-1 ring-[#0284c7]/30"
                          : "border-slate-200/90 bg-white text-slate-600 hover:border-sky-300"
                      }`}
                    >
                      <span
                        className="h-4 w-4 rounded-full border border-black/15 shrink-0"
                        style={{ backgroundColor: p.fill }}
                      />
                      {p.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Button onClick={() => void generateQr()} disabled={busy} className="flex-1">
                <Sparkles size={15} /> {busy ? "Se generează codul QR..." : "Generează & Salvează QR"}
              </Button>

              <Button variant="ghost" onClick={() => setEmailModalOpen(true)}>
                <Mail size={15} className="text-[#0284c7]" /> Trimite pe Email
              </Button>
            </div>
          </div>
        </Card>

        {/* ── PREVIZUALIZARE CARD COASTAL HOTEL RADU (Dreapta) ── */}
        <Card className="p-6 lg:col-span-5 flex flex-col items-center justify-center bg-gradient-to-b from-sky-50/70 via-slate-50/70 to-white">
          <div
            className={`w-full max-w-[340px] rounded-[28px] overflow-hidden shadow-[0_26px_60px_-24px_rgba(8,28,59,0.28)] border transition-all duration-300 ${
              isDarkCard
                ? "bg-gradient-to-b from-[#081c3b] via-[#0f2950] to-[#0b2246] border-[#1e3a5f] text-white"
                : isAzureCard
                ? "bg-gradient-to-b from-[#f0f9ff] to-white border-sky-200 text-[#0f2950]"
                : "bg-white border-slate-200/90 text-[#0f2950]"
            }`}
          >
            {/* Card Header Band */}
            {isMinimalCard ? (
              <div className="border-b border-slate-100 bg-slate-50/80 px-6 py-4 text-center relative">
                <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#081c3b] via-[#0284c7] to-[#38bdf8]" />
                <div className="text-[9.5px] font-bold uppercase tracking-[0.22em] text-[#0284c7]">
                  Coastal Retreat · Eforie Nord
                </div>
                <div className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-extrabold tracking-[0.12em] text-[#081c3b] mt-0.5">
                  HOTEL RADU
                </div>
              </div>
            ) : (
              <div
                className={`relative overflow-hidden px-6 py-5 text-center border-b-2 border-[#38bdf8] ${
                  isAzureCard
                    ? "bg-gradient-to-br from-[#0369a1] via-[#0284c7] to-[#38bdf8]"
                    : "bg-gradient-to-br from-[#081c3b] via-[#0f2950] to-[#0284c7]"
                }`}
              >
                <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-white/10 blur-xl" />
                <div className="text-[9.5px] font-bold uppercase tracking-[0.24em] text-sky-200">
                  Coastal Retreat · Eforie Nord
                </div>
                <div className="!font-['Plus_Jakarta_Sans',sans-serif] text-[20px] font-extrabold tracking-[0.14em] text-white mt-0.5">
                  HOTEL RADU
                </div>
              </div>
            )}

            {/* Card Body */}
            <div className="p-6 text-center">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] border ${
                  isDarkCard
                    ? "bg-sky-400/15 border-sky-300/35 text-sky-200"
                    : "bg-sky-50 border-sky-200/80 text-[#0369a1]"
                }`}
              >
                {kind === "wifi" ? <Wifi size={11} /> : <Link2 size={11} />}
                {kind === "wifi" ? "Wi-Fi Oaspeți" : "Acces Digital"}
              </span>

              <h3
                className={`mt-3 !font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.025em] text-[20px] font-extrabold leading-tight m-0 ${
                  isDarkCard ? "text-white" : "text-[#0f2950]"
                }`}
              >
                {cardTitle || "Hotel Radu"}
              </h3>
              <p
                className={`mt-1 text-[12px] leading-relaxed line-clamp-2 m-0 ${
                  isDarkCard ? "text-sky-100/75" : "text-slate-500"
                }`}
              >
                {cardSubtitle}
              </p>

              {/* Framed QR */}
              <div className="my-5 flex items-center justify-center">
                {qrImageUrl ? (
                  <div
                    className={`rounded-2xl p-3 shadow-sm border ${
                      isDarkCard
                        ? "border-sky-400/50 bg-white"
                        : "border-sky-200/80 bg-white"
                    }`}
                    style={{ backgroundColor: backColor }}
                  >
                    <img
                      src={qrImageUrl}
                      alt="Cod QR Generat"
                      className="h-44 w-44 object-contain block rounded-lg"
                    />
                  </div>
                ) : (
                  <div className="flex h-44 w-44 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-sky-200 bg-sky-50/50 p-4 text-slate-500">
                    <QrCode size={40} className="text-[#0284c7] mb-2 animate-pulse" />
                    <span className="text-[11.5px] font-semibold text-center">
                      Se generează codul QR…
                    </span>
                  </div>
                )}
              </div>

              {/* Credentials or URL Box */}
              {kind === "wifi" ? (
                <div
                  className={`rounded-2xl px-3.5 py-3 text-[12px] text-left space-y-1.5 border ${
                    isDarkCard
                      ? "bg-white/8 border-white/15 text-sky-100"
                      : "bg-slate-50/85 border-slate-200/85 text-[#0f2950]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={isDarkCard ? "text-sky-200/75" : "text-slate-500"}>Rețea:</span>
                    <strong className="font-mono font-extrabold truncate">{ssid}</strong>
                  </div>
                  {security !== "nopass" ? (
                    <div className="flex items-center justify-between gap-2">
                      <span className={isDarkCard ? "text-sky-200/75" : "text-slate-500"}>Parolă:</span>
                      <code
                        className={`font-mono font-bold px-2 py-0.5 rounded-lg border text-[11.5px] ${
                          isDarkCard
                            ? "bg-sky-400/15 border-sky-300/35 text-sky-200"
                            : "bg-sky-50 border-sky-200 text-[#0369a1]"
                        }`}
                      >
                        {password}
                      </code>
                    </div>
                  ) : (
                    <div className="text-[11px] font-semibold text-[#0284c7] text-center pt-0.5">
                      Rețea deschisă · Fără parolă
                    </div>
                  )}
                </div>
              ) : (
                <div
                  className={`rounded-xl px-3 py-2 text-[11px] truncate font-mono border ${
                    isDarkCard
                      ? "bg-white/8 border-white/15 text-sky-200"
                      : "bg-slate-50 border-slate-200/85 text-[#0369a1]"
                  }`}
                >
                  {qrData}
                </div>
              )}

              <div
                className={`mt-4 flex items-center justify-between pt-3 border-t text-[10px] ${
                  isDarkCard
                    ? "border-white/12 text-sky-200/65"
                    : "border-slate-100 text-slate-400"
                }`}
              >
                <span className="font-bold uppercase tracking-[0.14em]">Eforie Nord · Marea Neagră</span>
                <button
                  type="button"
                  onClick={() => setEmailModalOpen(true)}
                  className={`font-bold hover:underline cursor-pointer bg-transparent border-none ${
                    isDarkCard ? "text-sky-300" : "text-[#0284c7]"
                  }`}
                >
                  Trimite email →
                </button>
              </div>
            </div>
          </div>

          {/* Quick export bar under preview */}
          {qrImageUrl && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 w-full max-w-[340px]">
              <button
                type="button"
                disabled={exportingCard}
                onClick={() => void downloadStyledCardPng()}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3 py-2 text-[11.5px] font-bold text-[#0f2950] hover:border-[#0284c7] hover:bg-sky-50/60 transition cursor-pointer disabled:opacity-50"
              >
                <ImageDown size={13} className="text-[#0284c7]" />
                Card PNG
              </button>
              <button
                type="button"
                onClick={downloadRawQrPng}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11.5px] font-bold text-slate-600 hover:border-sky-300 hover:text-[#0f2950] transition cursor-pointer"
              >
                <Download size={13} />
                Doar QR
              </button>
              <button
                type="button"
                onClick={() => void handlePrintCard()}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0f2950] px-3 py-2 text-[11.5px] font-bold text-white hover:bg-[#133466] transition cursor-pointer border-none"
              >
                <Printer size={13} className="text-sky-300" />
                Print
              </button>
            </div>
          )}
        </Card>
      </div>

      {/* ── MODAL EXPEDIERE EMAIL CU CARDUL QR ── */}
      <Modal
        open={emailModalOpen}
        title={
          kind === "wifi"
            ? "Trimite pe email cardul Wi-Fi și codul QR"
            : "Trimite pe email cardul QR digital"
        }
        subtitle={`Model activ: ${activeTemplate.name} · Cod QR colorat conform selecției`}
        onClose={() => setEmailModalOpen(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setEmailModalOpen(false)}>
              Renunță
            </Button>
            <Button
              variant="primary"
              disabled={sendingEmail || !targetEmail.trim()}
              onClick={() => void handleSendEmail()}
            >
              <Send size={14} /> {sendingEmail ? "Se trimite emailul..." : "Trimite Emailul Acum"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="rounded-2xl border border-sky-200/80 bg-sky-50/65 p-3.5 text-[#0f2950] text-[12.5px] flex items-center gap-2.5">
            <CheckCircle2 size={17} className="text-[#0284c7] shrink-0" />
            <span>
              {kind === "wifi"
                ? "Oaspetele primește cardul Wi-Fi stilizat Hotel Radu, codul QR scanabil și datele de conectare automată."
                : "Oaspetele primește cardul digital stilizat Hotel Radu cu codul QR și buton de acces direct către link."}
            </span>
          </div>

          {bookings.length > 0 && (
            <Field label="Alege rapid dintr-o rezervare recentă (opțional)">
              <select
                className={inputCls}
                value={selectedBookingCode}
                onChange={(e) => handleSelectBooking(e.target.value)}
              >
                <option value="">— Selectează oaspete cazat —</option>
                {bookings.slice(0, 15).map((b) => (
                  <option key={b.id} value={b.booking_code || ""}>
                    {b.booking_code ? `#${b.booking_code} · ` : ""}
                    {b.guest_name || b.user?.email || "Oaspete"}
                    {b.room_title ? ` (${b.room_title})` : ""}
                  </option>
                ))}
              </select>
            </Field>
          )}

          <Field label="Adresă Email Destinatar">
            <input
              type="email"
              className={inputCls}
              placeholder="ex: oaspete@gmail.com sau email-ul tău de test"
              value={targetEmail}
              onChange={(e) => setTargetEmail(e.target.value)}
            />
          </Field>

          <Field label="Nume Oaspete (opțional)">
            <input
              type="text"
              className={inputCls}
              placeholder="ex: Mihai Radu"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
            />
          </Field>

          <div className="rounded-2xl bg-slate-50/85 border border-slate-200/85 p-3.5 text-[12px] text-slate-600 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#0f2950]">Conținut inclus în email</span>
              <span className="rounded-full bg-sky-50 border border-sky-200 px-2.5 py-0.5 text-[10.5px] font-bold text-[#0369a1]">
                {activeTemplate.name}
              </span>
            </div>
            <div>
              Titlu card: <strong className="text-[#0f2950]">{cardTitle}</strong>
            </div>
            {kind === "wifi" ? (
              <>
                <div>
                  Rețea Wi-Fi: <strong className="font-mono text-[#0f2950]">{ssid}</strong>
                </div>
                <div>
                  Parolă:{" "}
                  {security === "nopass" ? (
                    <strong className="text-[#0284c7]">Rețea deschisă (fără parolă)</strong>
                  ) : (
                    <code className="font-mono font-bold text-[#0284c7]">{password}</code>
                  )}
                </div>
              </>
            ) : (
              <div className="truncate">
                Destinație URL: <code className="font-mono text-[#0284c7]">{qrData}</code>
              </div>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
