import { SAMPLE_PREVIEW_VARS, type VisualConfig } from "./emailStudioTypes";

export function replaceVars(text: string): string {
  let out = text || "";
  for (const [k, v] of Object.entries(SAMPLE_PREVIEW_VARS)) {
    out = out.split(`{{${k}}}`).join(v);
    out = out.split(`{{ ${k} }}`).join(v);
    out = out.split(`{${k}}`).join(v);
  }
  return out;
}

export function renderPreviewHtml(rawHtml: string, isMobile: boolean = false): string {
  let out = rawHtml || "";
  if (out.trim().startsWith("p://www.w3.org") || out.trim().startsWith("//www.w3.org")) {
    out = `<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml">\n${out.substring(out.indexOf(">") + 1)}`;
  } else if (!out.includes("<!DOCTYPE") && out.includes("<html")) {
    out = `<!DOCTYPE html>\n${out}`;
  }
  out = replaceVars(out);

  const responsiveStyles = `
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
    <style type="text/css">
      * { box-sizing: border-box !important; }
      html, body { margin: 0 !important; padding: 0 !important; width: 100% !important; overflow-x: hidden !important; -webkit-text-size-adjust: 100%; }
      img { max-width: 100% !important; height: auto !important; }
      ${
        isMobile
          ? `
        table[width="560"], table.container-table, table { width: 100% !important; max-width: 100% !important; }
        td[style*="padding: 44px 16px"], td[style*="padding: 48px 15px"], td[style*="padding: 48px"] { padding: 12px 6px !important; }
        td[style*="padding: 40px"], td[style*="padding: 38px 40px"], td[style*="padding: 34px 36px"], td[style*="padding: 38px 36px"] { padding: 18px 12px !important; }
        td[width="48%"] { display: block !important; width: 100% !important; max-width: 100% !important; margin-bottom: 12px !important; }
        td[width="4%"] { display: none !important; width: 0 !important; }
        table table td { word-break: break-word !important; }
      `
          : `
        @media only screen and (max-width: 580px) {
          table[width="560"], table.container-table { width: 100% !important; max-width: 100% !important; }
          td[style*="padding: 40px"], td[style*="padding: 38px 40px"] { padding: 18px 12px !important; }
          td[width="48%"] { display: block !important; width: 100% !important; margin-bottom: 12px !important; }
          td[width="4%"] { display: none !important; width: 0 !important; }
        }
      `
      }
    </style>
  `;

  if (out.includes("</head>")) return out.replace("</head>", `${responsiveStyles}\n</head>`);
  if (out.includes("<body")) return `<head>${responsiveStyles}</head>\n${out}`;
  return `<head>${responsiveStyles}</head>\n<body>${out}</body>`;
}

export function getDefaultVisualConfig(slug: string): VisualConfig {
  const base: VisualConfig = {
    headerTitle: "Hotel Radu",
    headerSubtitle: "Coastal Retreat · Eforie Nord",
    badgeText: "Confirmare rezervare",
    headerBg: "#0f2950",
    headline: "Plata a fost confirmată cu succes!",
    bodyText: "Îți mulțumim pentru sejur! Rezervarea ta cu codul #{{booking_code}} este acum activă și achitată.\nTe așteptăm cu drag la Hotel Radu pentru o experiență de neuitat.",
    hasCodeBox: false,
    codeBoxLabel: "Cod rezervare",
    codeBoxValue: "#{{booking_code}}",
    codeBoxNote: "",
    hasBookingTable: true,
    hasCtaButton: true,
    ctaButtonText: "Self Check-in & Detalii Sejur",
    ctaButtonUrl: "https://licentaradu.netlify.app/checkin/{{booking_code}}",
    ctaButtonColor: "#0284c7",
    hasQrCode: true,
    qrInstruction: "Prezintă acest cod QR la recepție la sosire pentru check-in rapid fără timp de așteptare.",
    footerContact: "Hotel Radu · Sejururi și cazare la Marea Neagră · Eforie Nord",
    footerCopyright: "© 2026 Hotel Radu. Toate drepturile rezervate.",
  };

  const overrides: Record<string, Partial<VisualConfig>> = {
    new_login: { badgeText: "Alertă securitate", headline: "Autentificare de pe un dispozitiv nou", bodyText: "Salut, {{guest_name}}!\nAm înregistrat o autentificare recentă în contul tău Hotel Radu.\nDispozitiv: {{device_info}}\nData și ora: {{login_time}}\nAdresă IP: {{ip_address}}.", hasBookingTable: false, hasQrCode: false, ctaButtonText: "Verifică sesiunile și securitatea", ctaButtonColor: "#0f2950" },
    login_success: { badgeText: "Autentificare reușită", headerBg: "#0f2950", headline: "Bine ai revenit, {{guest_name}}!", bodyText: "Te-ai conectat cu succes în contul tău de oaspete Hotel Radu la data de {{login_time}}.", hasBookingTable: false, hasQrCode: false, ctaButtonText: "Deschide profilul meu", ctaButtonUrl: "https://licentaradu.netlify.app/profile" },
    payment_success: { badgeText: "Plată confirmată · Stripe", headline: "Plata a fost procesată cu succes!", bodyText: "Mulțumim, {{guest_name}}!\nConfirmăm plata în valoare de {{amount}} RON procesată securizat prin Stripe pentru #{{booking_code}}.", hasCodeBox: true, codeBoxLabel: "Sumă totală achitată", codeBoxValue: "{{amount}} RON", codeBoxNote: "Tranzacție securizată Stripe · ID: {{payment_intent_id}}", hasBookingTable: false, hasQrCode: false, ctaButtonText: "Vezi chitanța online", ctaButtonUrl: "https://licentaradu.netlify.app/profile", ctaButtonColor: "#047857" },
    order_room_service: { headerSubtitle: "Gastronomie · Room Service", badgeText: "Room Service Live", headline: "Comanda #{{order_code}} este în preparare", bodyText: "Bucătăria noastră a preluat comanda #{{order_code}} pentru {{room_label}}.\nPreparatele tale vor fi livrate în aproximativ {{estimated_time}}.", hasCodeBox: true, codeBoxLabel: "Total de plată", codeBoxValue: "{{total_amount}} RON", codeBoxNote: "Preparate: {{items_list}}", hasBookingTable: false, hasQrCode: false, ctaButtonText: "Urmărește comanda live", ctaButtonUrl: "https://licentaradu.netlify.app/comanda/{{order_code}}" },
    welcome_guest: { badgeText: "Ghidul sejurului tău", headline: "Te așteptăm cu drag, {{guest_name}}!", bodyText: "Dragă {{guest_name}},\nSuntem încântați să te avem oaspete începând cu data de {{check_in}} pentru camera {{room_title}}.", hasBookingTable: false, hasQrCode: false, ctaButtonText: "Explorează facilitățile și meniul", ctaButtonUrl: "https://licentaradu.netlify.app/places", ctaButtonColor: "#0284c7" },
    wifi_access: { badgeText: "Conectare Wi-Fi gratuită", headline: "Conectare rapidă la Wi-Fi", bodyText: "Bun venit, {{guest_name}}!\nScanează codul QR de mai jos sau conectează-te manual la rețeaua Wi-Fi dedicată oaspeților.", hasCodeBox: true, codeBoxLabel: "Nume rețea (SSID)", codeBoxValue: "{{wifi_ssid}}", codeBoxNote: "Parolă conexiune: {{wifi_password}}", hasBookingTable: false, hasCtaButton: false, hasQrCode: true },
    verification_otp: { badgeText: "Verificare cont", headerBg: "#0f2950", headline: "Confirmă adresa ta de email", bodyText: "Am primit o solicitare de înregistrare pentru contul tău Hotel Radu.\nIntrodu codul de securitate de mai jos:", hasCodeBox: true, codeBoxLabel: "Codul tău de verificare", codeBoxValue: "{{code}}", codeBoxNote: "Codul este valabil timp de 10 minute.", hasBookingTable: false, hasCtaButton: false, hasQrCode: false },
    password_reset: { badgeText: "Securitate cont", headerBg: "#0f2950", headline: "Cod pentru resetarea parolei", bodyText: "Am primit o solicitare de resetare a parolei pentru contul tău Hotel Radu.\nIntrodu codul de mai jos:", hasCodeBox: true, codeBoxLabel: "Cod de resetare parolă", codeBoxValue: "{{code}}", codeBoxNote: "Codul este valabil timp de 10 minute.", hasBookingTable: false, hasCtaButton: false, hasQrCode: false },
    newsletter_welcome: { headerSubtitle: "Newsletter · Eforie Nord", badgeText: "Abonare confirmată", headline: "Bun venit în comunitatea Hotel Radu!", bodyText: "Îți mulțumim că te-ai abonat la newsletter-ul Hotel Radu.", hasBookingTable: false, hasQrCode: false, ctaButtonText: "Descoperă camerele și ofertele", ctaButtonUrl: "https://licentaradu.netlify.app/camere" },
    newsletter_campaign: { headerSubtitle: "Ediție abonați", badgeText: "Newsletter abonați", headline: "Noutăți și oferte de la malul mării", bodyText: "Am pregătit pentru abonații noștri o selecție de camere cu vedere la mare și oferte preferențiale.", hasCodeBox: true, codeBoxLabel: "Cod promoțional exclusiv abonați", codeBoxValue: "{{code}}", codeBoxNote: "Introdu codul la finalizarea rezervării pe site.", hasBookingTable: false, hasQrCode: false, ctaButtonText: "Rezervă acum cu reducere", ctaButtonUrl: "https://licentaradu.netlify.app/camere" },
    seasonal_campaign: { badgeText: "Ofertă exclusivă", headline: "Vacanța ta la Marea Neagră te așteaptă", bodyText: "Salut, {{guest_name}}!\nFolosește codul promoțional de mai jos pentru un tarif preferențial la următorul tău sejur:", hasCodeBox: true, codeBoxLabel: "Cod promoțional dedicat", codeBoxValue: "{{code}}", codeBoxNote: "Ofertă valabilă pe site-ul oficial Hotel Radu.", hasBookingTable: false, hasQrCode: false, ctaButtonText: "Vezi camerele disponibile", ctaButtonUrl: "https://licentaradu.netlify.app/camere" },
  };

  return { ...base, ...(overrides[slug] || {}) };
}

export function generateHtmlFromVisualConfig(cfg: VisualConfig): string {
  const formattedBody = (cfg.bodyText || "").split("\n").map((l) => l.trim()).filter(Boolean).join("<br><br>");
  const codeBoxHtml = cfg.hasCodeBox
    ? `<div style="background-color:#F0F9FF;border-radius:18px;padding:24px 18px;border:1.5px solid #BAE6FD;margin:22px 0 18px 0;text-align:center;"><div style="font-size:10.5px;font-weight:700;letter-spacing:2.2px;color:#0284C7;text-transform:uppercase;margin-bottom:10px;">${cfg.codeBoxLabel}</div><span style="font-size:34px;font-weight:800;color:#081C3B;letter-spacing:6px;font-family:'Courier New',monospace;display:block;">${cfg.codeBoxValue}</span></div>${cfg.codeBoxNote ? `<p style="font-size:12.5px;color:#64748B;margin:0 0 20px 0;text-align:center;">${cfg.codeBoxNote}</p>` : ""}`
    : "";
  const bookingTableHtml = cfg.hasBookingTable
    ? `<table width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F8FAFC;border-radius:18px;padding:18px 20px;margin:22px 0;border:1px solid #E2E8F0;"><tr><td style="padding:8px 0;font-size:13.5px;color:#64748B;">Cameră selectată</td><td style="padding:8px 0;font-size:14px;font-weight:700;color:#0F2950;text-align:right;">{{room_title}}</td></tr><tr><td style="padding:8px 0;font-size:13.5px;color:#64748B;border-top:1px solid #E2E8F0;">Unitate alocată</td><td style="padding:8px 0;font-size:13.5px;font-weight:800;color:#0284C7;text-align:right;border-top:1px solid #E2E8F0;">Camera nr. {{room_unit_number}}</td></tr><tr><td style="padding:8px 0;font-size:13.5px;color:#64748B;border-top:1px solid #E2E8F0;">Perioadă sejur</td><td style="padding:8px 0;font-size:13.5px;font-weight:700;color:#0F2950;text-align:right;border-top:1px solid #E2E8F0;">{{check_in}} &rarr; {{check_out}}</td></tr><tr><td style="padding:12px 0 2px 0;font-size:14px;font-weight:700;color:#0F2950;border-top:1.5px solid #CBD5E1;">Total achitat (cu TVA)</td><td style="padding:12px 0 2px 0;font-size:18px;font-weight:800;color:#081C3B;text-align:right;border-top:1.5px solid #CBD5E1;">{{total_price}} RON</td></tr></table>`
    : "";
  const qrCodeHtml = cfg.hasQrCode
    ? `<div style="background-color:#F0F9FF;border-radius:18px;padding:22px;margin:20px 0;text-align:center;border:1.5px solid #BAE6FD;"><div style="font-size:10.5px;font-weight:800;color:#0369A1;text-transform:uppercase;letter-spacing:1.8px;margin-bottom:12px;">Cod QR pentru check-in și Wi-Fi</div><img src="{{qr_code_url}}" alt="Cod QR" width="150" height="150" style="display:block;margin:0 auto;border-radius:12px;border:1px solid #BAE6FD;background-color:#FFFFFF;padding:6px;" />${cfg.qrInstruction ? `<div style="font-size:12px;color:#475569;margin-top:12px;line-height:155%;">${cfg.qrInstruction}</div>` : ""}</div>`
    : "";
  const ctaHtml = cfg.hasCtaButton && cfg.ctaButtonText
    ? `<div style="text-align:center;margin:26px 0 10px 0;"><a href="${cfg.ctaButtonUrl || "#"}" style="display:inline-block;background:linear-gradient(135deg,#0F2950 0%,${cfg.ctaButtonColor || "#0284C7"} 100%);color:#ffffff;text-decoration:none;font-weight:700;font-size:13.5px;letter-spacing:0.3px;padding:13px 30px;border-radius:14px;">${cfg.ctaButtonText}</a></div>`
    : "";

  return `<!DOCTYPE html><!-- coastal-v2 --><html xmlns="http://www.w3.org/1999/xhtml" lang="ro"><head><title>${cfg.headline}</title><meta http-equiv="Content-Type" content="text/html; charset=UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head><body style="font-family:'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;background-color:#F0F6FC;margin:0;padding:0;color:#0F2950;"><table width="100%" cellspacing="0" cellpadding="0" border="0" align="center" bgcolor="#F0F6FC"><tbody><tr><td valign="top" align="center" style="padding:40px 14px;"><table width="580" cellspacing="0" cellpadding="0" border="0" class="container-table" style="max-width:580px;width:100%;border-radius:26px;overflow:hidden;box-shadow:0 24px 60px rgba(8,28,59,0.12);background-color:#ffffff;border:1px solid #DBEAFE;"><tbody><tr><td bgcolor="${cfg.headerBg || "#081C3B"}" style="background:linear-gradient(135deg,#081C3B 0%,${cfg.headerBg || "#0F2950"} 55%,#0284C7 100%);padding:34px 32px 30px 32px;text-align:center;border-bottom:3px solid #38BDF8;"><div style="font-size:10px;font-weight:700;letter-spacing:3.2px;color:#BAE6FD;text-transform:uppercase;">${cfg.headerSubtitle}</div><div style="font-size:27px;font-weight:800;color:#ffffff;letter-spacing:3.5px;text-transform:uppercase;margin-top:6px;">${cfg.headerTitle}</div><div style="margin-top:16px;"><span style="display:inline-block;padding:6px 16px;border:1px solid rgba(186,230,253,0.42);background-color:rgba(56,189,248,0.18);border-radius:999px;font-size:10.5px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#E0F2FE;">${cfg.badgeText}</span></div><div style="font-size:22px;font-weight:800;color:#ffffff;letter-spacing:-0.02em;margin-top:14px;">${cfg.headline}</div></td></tr><tr><td bgcolor="#ffffff" style="background-color:#ffffff;padding:34px 34px 32px 34px;color:#0F2950;"><p style="font-size:14.5px;line-height:170%;color:#475569;margin:0 0 16px 0;text-align:center;">${formattedBody}</p>${codeBoxHtml}${bookingTableHtml}${qrCodeHtml}${ctaHtml}<div style="margin-top:28px;padding-top:20px;border-top:1px solid #E2E8F0;text-align:center;"><div style="font-size:13.5px;font-weight:700;color:#0F2950;">Cu drag, Echipa Hotel Radu</div><div style="font-size:12px;color:#64748B;margin-top:4px;">Întrebări? Scrie-ne la <a href="mailto:contact@hotelradu.ro" style="color:#0284C7;font-weight:700;text-decoration:none;">contact@hotelradu.ro</a></div></div></td></tr><tr><td bgcolor="#F8FAFC" style="background-color:#F8FAFC;border-top:1px solid #E2E8F0;padding:20px 28px;text-align:center;color:#94A3B8;font-size:11.5px;line-height:165%;">${cfg.footerContact}<br>${cfg.footerCopyright}</td></tr></tbody></table></td></tr></tbody></table></body></html>`;
}
