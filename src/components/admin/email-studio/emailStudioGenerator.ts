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
    headerSubtitle: "Vila · Eforie Nord",
    badgeText: "Confirmare rezervare",
    headerBg: "#0d2c5c",
    headline: "Plata a fost confirmată cu succes!",
    bodyText: "Îți mulțumim pentru sejur! Rezervarea ta cu codul #{{booking_code}} este acum activă și achitată.\nTe așteptăm cu drag la Hotel Radu pentru o experiență de neuitat.",
    hasCodeBox: false,
    codeBoxLabel: "Cod rezervare",
    codeBoxValue: "#{{booking_code}}",
    codeBoxNote: "",
    hasBookingTable: true,
    hasCtaButton: true,
    ctaButtonText: "Descarcă voucherul de cazare",
    ctaButtonUrl: "https://hotelradu.ro/profile",
    ctaButtonColor: "#c69a3f",
    hasQrCode: true,
    qrInstruction: "Prezintă acest cod QR la recepție la sosire pentru check-in rapid fără timp de așteptare.",
    footerContact: "Hotel Radu · Sejururi și cazare la Marea Neagră",
    footerCopyright: "© 2026 Hotel Radu. Toate drepturile rezervate.",
  };

  const overrides: Record<string, Partial<VisualConfig>> = {
    new_login: { badgeText: "Securitate Cont", headline: "Logare nouă detectată", bodyText: "Bună ziua, {{guest_name}}!\nAm înregistrat o autentificare recentă în contul tău Hotel Radu.\nDispozitiv: {{device_info}}\nData și ora: {{login_time}}\nAdresă IP: {{ip_address}}.", hasBookingTable: false, hasQrCode: false, ctaButtonText: "Securizează Contul", ctaButtonColor: "#0d2c5c" },
    login_success: { badgeText: "Autentificare Reușită", headerBg: "#123a75", headline: "Bine ai revenit, {{guest_name}}!", bodyText: "Te-ai conectat cu succes în contul tău de oaspete Hotel Radu la data de {{login_time}}.", hasBookingTable: false, hasQrCode: false, ctaButtonText: "Accesează Portalul Oaspetelui" },
    payment_success: { badgeText: "Plată Confirmată Stripe", headline: "Plata a fost procesată cu succes!", bodyText: "Mulțumim, {{guest_name}}!\nConfirmăm plata în valoare de {{amount}} RON procesată securizat prin Stripe pentru #{{booking_code}}.", hasCodeBox: true, codeBoxLabel: "Sumă Totală Achitată", codeBoxValue: "{{amount}} RON", codeBoxNote: "Tranzacție securizată Stripe · ID: {{payment_intent_id}}", hasBookingTable: false, hasQrCode: false, ctaButtonText: "Vezi Chitanța Online", ctaButtonUrl: "https://hotelradu.ro/places", ctaButtonColor: "#16a34a" },
    order_room_service: { headerSubtitle: "Gastronomie · Room Service", badgeText: "Room Service Live", headline: "Comanda ta este în preparare", bodyText: "Bucătăria noastră a preluat comanda #{{order_code}} pentru {{room_label}}.\nPreparatele tale vor fi livrate în aproximativ {{estimated_time}}.", hasCodeBox: true, codeBoxLabel: "Total de Plată", codeBoxValue: "{{total_amount}} RON", codeBoxNote: "Preparate: {{items_list}}", hasBookingTable: false, hasQrCode: false, ctaButtonText: "Urmărește Comanda Live", ctaButtonUrl: "https://hotelradu.ro/comanda/{{order_code}}" },
    welcome_guest: { badgeText: "Ghidul Sejurului Tău", headline: "Bun venit la Hotel Radu!", bodyText: "Dragă {{guest_name}},\nSuntem încântați să te avem oaspete începând cu data de {{check_in}} pentru camera {{room_title}}.", hasBookingTable: false, hasQrCode: false, ctaButtonText: "Vezi facilitățile și meniul", ctaButtonUrl: "https://hotelradu.ro/places", ctaButtonColor: "#0d2c5c" },
    wifi_access: { badgeText: "Conectare Wi-Fi Gratuită", headline: "Conectare Automată Wi-Fi", bodyText: "Bună ziua, {{guest_name}}!\nScanează codul QR de mai jos sau conectează-te manual la rețeaua Wi-Fi dedicată oaspeților.", hasCodeBox: true, codeBoxLabel: "Nume Rețea (SSID)", codeBoxValue: "{{wifi_ssid}}", codeBoxNote: "Parolă conexiune: {{wifi_password}}", hasBookingTable: false, hasCtaButton: false, hasQrCode: true },
    verification_otp: { badgeText: "Verificare cont", headerBg: "#123a75", headline: "Confirmă adresa ta de email", bodyText: "Am primit o solicitare de înregistrare pentru contul tău Hotel Radu.\nIntrodu codul de securitate de mai jos:", hasCodeBox: true, codeBoxLabel: "Codul tău de securitate", codeBoxValue: "{{code}}", codeBoxNote: "Codul este valabil timp de 10 minute.", hasBookingTable: false, hasCtaButton: false, hasQrCode: false },
    password_reset: { badgeText: "Resetare parolă", headerBg: "#123a75", headline: "Securitatea contului tău", bodyText: "Am primit o solicitare de resetare a parolei pentru contul tău Hotel Radu.\nIntrodu codul de mai jos:", hasCodeBox: true, codeBoxLabel: "Codul tău de resetare", codeBoxValue: "{{code}}", codeBoxNote: "Codul este valabil timp de 10 minute.", hasBookingTable: false, hasCtaButton: false, hasQrCode: false },
    newsletter_welcome: { headerSubtitle: "Newsletter Exclusiv", badgeText: "Abonare Confirmată", headline: "Bun venit la malul mării, {{guest_name}}!", bodyText: "Îți mulțumim că te-ai abonat la newsletter-ul Hotel Radu.", hasBookingTable: false, hasQrCode: false, ctaButtonText: "Vezi camerele și ofertele", ctaButtonUrl: "https://hotelradu.ro/camere" },
    newsletter_campaign: { headerSubtitle: "Ediție Specială Newsletter", badgeText: "Newsletter Abonați", headline: "Salutare, {{guest_name}}! Marea te așteaptă.", bodyText: "Am pregătit pentru abonații noștri o selecție de camere cu vedere la mare și acces la Beach Club.", hasCodeBox: true, codeBoxLabel: "Cod promoțional exclusiv abonați", codeBoxValue: "{{code}}", codeBoxNote: "Introdu codul la finalizarea rezervării pe site.", hasBookingTable: false, hasQrCode: false, ctaButtonText: "Rezervă Acum Cu Reducere", ctaButtonUrl: "https://hotelradu.ro/camere" },
    seasonal_campaign: { badgeText: "Ofertă specială", headline: "Ofertă de vacanță la Marea Neagră", bodyText: "Dragă {{guest_name}},\nFolosește codul promoțional de mai jos pentru un tarif preferențial la următorul tău sejur:", hasCodeBox: true, codeBoxLabel: "Cod promoțional oaspete fidel", codeBoxValue: "{{code}}", codeBoxNote: "Ofertă valabilă pe site-ul oficial Hotel Radu.", hasBookingTable: false, hasQrCode: false, ctaButtonText: "Descoperă camerele disponibile", ctaButtonUrl: "https://hotelradu.ro/camere" },
  };

  return { ...base, ...(overrides[slug] || {}) };
}

export function generateHtmlFromVisualConfig(cfg: VisualConfig): string {
  const formattedBody = (cfg.bodyText || "").split("\n").map((l) => l.trim()).filter(Boolean).join("<br><br>");
  const codeBoxHtml = cfg.hasCodeBox
    ? `<div style="background:linear-gradient(180deg,#F7F9FC 0%,#EEF2F8 100%);border-radius:18px;padding:24px 16px;border:1px solid #E5DCC3;margin:24px 0 18px 0;text-align:center;"><div style="font-size:10.5px;font-weight:700;letter-spacing:2.5px;color:#C69A3F;text-transform:uppercase;margin-bottom:8px;">${cfg.codeBoxLabel}</div><span style="font-size:32px;font-weight:800;color:#0D2C5C;letter-spacing:4px;font-family:'Courier New',monospace;display:block;">${cfg.codeBoxValue}</span></div>${cfg.codeBoxNote ? `<p style="font-size:12.5px;color:#8A93A3;margin:0 0 20px 0;text-align:center;">${cfg.codeBoxNote}</p>` : ""}`
    : "";
  const bookingTableHtml = cfg.hasBookingTable
    ? `<table width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F8FAFD;border-radius:16px;padding:20px;margin:24px 0;border:1px solid #E1E8F0;"><tr><td style="padding:8px 0;font-size:13.5px;color:#5B6474;">Cameră selectată:</td><td style="padding:8px 0;font-size:13.5px;font-weight:700;color:#0D2C5C;text-align:right;">{{room_title}}</td></tr><tr><td style="padding:8px 0;font-size:13.5px;color:#5B6474;">Unitate:</td><td style="padding:8px 0;font-size:13.5px;font-weight:700;color:#C69A3F;text-align:right;">Camera nr. {{room_unit_number}}</td></tr><tr><td style="padding:8px 0;font-size:13.5px;color:#5B6474;">Perioadă sejur:</td><td style="padding:8px 0;font-size:13.5px;font-weight:700;color:#0D2C5C;text-align:right;">{{check_in}} &mdash; {{check_out}}</td></tr><tr><td style="padding:10px 0 0 0;font-size:14.5px;font-weight:700;color:#0D2C5C;border-top:1px dashed #CBD5E1;">Total achitat:</td><td style="padding:10px 0 0 0;font-size:15px;font-weight:800;color:#16A34A;text-align:right;border-top:1px dashed #CBD5E1;">{{total_price}} RON</td></tr></table>`
    : "";
  const qrCodeHtml = cfg.hasQrCode
    ? `<div style="background-color:#F8FAFD;border-radius:16px;padding:24px;margin:20px 0;text-align:center;border:1px dashed #CBD5E1;"><div style="font-size:12px;font-weight:700;color:#0D2C5C;text-transform:uppercase;letter-spacing:1.5px;margin-bottom:12px;">Cod QR pentru check-in și Wi-Fi</div><img src="{{qr_code_url}}" alt="Cod QR" width="140" height="140" style="border-radius:12px;border:3px solid #fff;" />${cfg.qrInstruction ? `<div style="font-size:12px;color:#64748B;margin-top:12px;">${cfg.qrInstruction}</div>` : ""}</div>`
    : "";
  const ctaHtml = cfg.hasCtaButton && cfg.ctaButtonText
    ? `<div style="text-align:center;margin:28px 0 12px 0;"><a href="${cfg.ctaButtonUrl || "#"}" style="display:inline-block;background-color:${cfg.ctaButtonColor || "#C69A3F"};color:#ffffff;text-decoration:none;font-weight:700;font-size:13px;letter-spacing:1.5px;text-transform:uppercase;padding:14px 34px;border-radius:999px;">${cfg.ctaButtonText}</a></div>`
    : "";

  return `<!DOCTYPE html><html xmlns="http://www.w3.org/1999/xhtml"><head><title>${cfg.headline}</title><meta http-equiv="Content-Type" content="text/html; charset=UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head><body style="font-family:'Plus Jakarta Sans',sans-serif;background-color:#EAEEF5;margin:0;padding:0;"><table width="100%" cellspacing="0" cellpadding="0" border="0" align="center" bgcolor="#EAEEF5"><tbody><tr><td valign="top" align="center" style="padding:44px 16px;"><table width="560" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;width:100%;"><tbody><tr><td style="padding:0 0 22px 0;text-align:center;"><span style="color:#C69A3F;font-size:12px;letter-spacing:6px;">&#9733;&nbsp;&nbsp;&#9733;&nbsp;&nbsp;&#9733;</span><div style="font-family:Georgia,serif;font-size:30px;font-weight:700;color:#0D2C5C;letter-spacing:4px;text-transform:uppercase;margin-top:6px;">${cfg.headerTitle}</div><span style="display:block;font-size:10.5px;font-weight:600;letter-spacing:3px;color:#97A0B0;text-transform:uppercase;margin-top:4px;">${cfg.headerSubtitle}</span></td></tr><tr><td style="border-radius:24px;overflow:hidden;box-shadow:0 20px 50px rgba(13,44,92,0.12);background-color:#ffffff;"><table width="100%" cellspacing="0" cellpadding="0" border="0"><tbody><tr><td bgcolor="${cfg.headerBg}" style="background-color:${cfg.headerBg};padding:32px 32px 28px 32px;text-align:center;"><span style="display:inline-block;padding:5px 16px;border:1px solid rgba(198,154,63,0.55);border-radius:999px;font-size:10.5px;font-weight:700;letter-spacing:2.5px;text-transform:uppercase;color:#E4C67F;">${cfg.badgeText}</span><div style="font-family:Georgia,serif;font-style:italic;font-size:24px;font-weight:600;color:#ffffff;margin-top:14px;">${cfg.headline}</div></td></tr><tr><td bgcolor="#ffffff" style="background-color:#ffffff;padding:34px 36px 38px 36px;color:#111827;"><p style="font-size:14px;line-height:170%;color:#5B6474;margin:0 0 16px 0;text-align:center;">${formattedBody}</p>${codeBoxHtml}${bookingTableHtml}${qrCodeHtml}${ctaHtml}<div style="margin-top:28px;padding-top:20px;border-top:1px solid #EEF2F7;text-align:center;font-family:Georgia,serif;font-size:15.5px;font-style:italic;font-weight:600;color:#0D2C5C;">Cu drag,<br>Echipa Hotel Radu</div></td></tr><tr><td bgcolor="#F8FAFD" style="background-color:#F8FAFD;border-top:1px solid #EEF2F7;padding:22px 32px;text-align:center;color:#8A93A3;font-size:12px;line-height:160%;">${cfg.footerContact}<br>${cfg.footerCopyright}</td></tr></tbody></table></td></tr></tbody></table></td></tr></tbody></table></body></html>`;
}
