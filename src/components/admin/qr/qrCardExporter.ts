export type QrTemplateId =
  | "coastal_horizon"
  | "ocean_midnight"
  | "azure_glass"
  | "minimal_boutique";

export interface QrTemplateSpec {
  id: QrTemplateId;
  name: string;
  tagline: string;
  defaultFill: string;
  defaultBack: string;
  swatchTop: string;
  swatchBottom: string;
}

export const QR_CARD_TEMPLATES: QrTemplateSpec[] = [
  {
    id: "coastal_horizon",
    name: "Coastal Horizon",
    tagline: "Header bleumarin & corp alb curat",
    defaultFill: "#0f2950",
    defaultBack: "#ffffff",
    swatchTop: "#081c3b",
    swatchBottom: "#0284c7",
  },
  {
    id: "ocean_midnight",
    name: "Ocean Midnight",
    tagline: "Card închis premium pentru noptieră / bar",
    defaultFill: "#081c3b",
    defaultBack: "#ffffff",
    swatchTop: "#081c3b",
    swatchBottom: "#133466",
  },
  {
    id: "azure_glass",
    name: "Azure Glass",
    tagline: "Gradient azuriu luminos & aerisit",
    defaultFill: "#0284c7",
    defaultBack: "#ffffff",
    swatchTop: "#0284c7",
    swatchBottom: "#38bdf8",
  },
  {
    id: "minimal_boutique",
    name: "Minimal Boutique",
    tagline: "Alb editorial minimalist cu accent navy",
    defaultFill: "#0f172a",
    defaultBack: "#ffffff",
    swatchTop: "#0f2950",
    swatchBottom: "#e2e8f0",
  },
];

export interface QrCardRenderParams {
  kind: "wifi" | "link";
  templateId: QrTemplateId;
  cardTitle: string;
  cardSubtitle: string;
  ssid: string;
  password: string;
  security: "WPA" | "WEP" | "nopass";
  qrData: string;
  qrImageUrl: string;
  qrBackColor: string;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const next = `${current} ${words[i]}`;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length === maxLines - 1) break;
    }
  }
  lines.push(current);
  return lines.slice(0, maxLines);
}

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Opens an isolated print window containing ONLY the crisp high-res card PNG.
 */
export async function printQrCard(params: QrCardRenderParams): Promise<void> {
  const popup = window.open("", "_blank", "width=620,height=840");
  if (!popup) {
    window.print();
    return;
  }

  const pngUrl = await renderQrCardDataUrl(params);
  popup.document.write(`<!doctype html>
<html>
<head>
  <title>Print Card QR — Hotel Radu</title>
  <style>
    @page { size: auto; margin: 12mm; }
    body { margin: 0; display: flex; align-items: center; justify-content: center; min-height: 100vh; background: #fff; }
    img { width: 105mm; max-width: 100%; height: auto; border-radius: 16px; box-shadow: 0 8px 30px rgba(8,28,59,0.12); }
  </style>
</head>
<body>
  <img src="${pngUrl}" alt="Card QR Hotel Radu" />
  <script>window.onload = function () { setTimeout(function () { window.print(); }, 180); };</script>
</body>
</html>`);
  popup.document.close();
}

export async function renderQrCardDataUrl(params: QrCardRenderParams): Promise<string> {
  const W = 900;
  const H = 1240;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable.");

  const isDark = params.templateId === "ocean_midnight";
  const isAzure = params.templateId === "azure_glass";
  const isMinimal = params.templateId === "minimal_boutique";

  roundRectPath(ctx, 0, 0, W, H, 56);
  ctx.save();
  ctx.clip();

  if (isDark) {
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#081c3b");
    bg.addColorStop(0.6, "#0f2950");
    bg.addColorStop(1, "#0b2246");
    ctx.fillStyle = bg;
  } else if (isAzure) {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#f0f9ff");
    bg.addColorStop(1, "#ffffff");
    ctx.fillStyle = bg;
  } else {
    ctx.fillStyle = "#ffffff";
  }
  ctx.fillRect(0, 0, W, H);

  const headerH = isMinimal ? 180 : 230;
  if (isMinimal) {
    ctx.fillStyle = "#0f2950";
    ctx.fillRect(0, 0, W, 16);
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 16, W, headerH - 16);
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(0, headerH - 2, W, 2);
  } else {
    const hdr = ctx.createLinearGradient(0, 0, W, headerH);
    if (isAzure) {
      hdr.addColorStop(0, "#0369a1");
      hdr.addColorStop(0.6, "#0284c7");
      hdr.addColorStop(1, "#38bdf8");
    } else {
      hdr.addColorStop(0, "#081c3b");
      hdr.addColorStop(0.55, "#0f2950");
      hdr.addColorStop(1, "#0284c7");
    }
    ctx.fillStyle = hdr;
    ctx.fillRect(0, 0, W, headerH);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(0, headerH - 6, W, 6);
  }

  ctx.textAlign = "center";
  ctx.fillStyle = isMinimal ? "#0284c7" : "#bae6fd";
  ctx.font = "700 20px 'Plus Jakarta Sans', Arial, sans-serif";
  ctx.fillText("COASTAL RETREAT  ·  EFORIE NORD", W / 2, isMinimal ? 74 : 86);

  ctx.fillStyle = isMinimal ? "#081c3b" : "#ffffff";
  ctx.font = "800 54px 'Plus Jakarta Sans', Arial, sans-serif";
  ctx.fillText("HOTEL RADU", W / 2, isMinimal ? 136 : 156);

  const badgeText = params.kind === "wifi" ? "CONEXIUNE WI-FI OASPEȚI" : "ACCES DIGITAL RAPID";
  ctx.font = "700 20px 'Plus Jakarta Sans', Arial, sans-serif";
  const badgeW = ctx.measureText(badgeText).width + 64;
  const badgeX = (W - badgeW) / 2;
  const badgeY = headerH + 46;
  roundRectPath(ctx, badgeX, badgeY, badgeW, 46, 23);
  ctx.fillStyle = isDark ? "rgba(56,189,248,0.16)" : "#f0f9ff";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = isDark ? "rgba(125,211,252,0.4)" : "#bae6fd";
  ctx.stroke();

  ctx.fillStyle = isDark ? "#bae6fd" : "#0369a1";
  ctx.fillText(badgeText, W / 2, badgeY + 30);

  ctx.fillStyle = isDark ? "#ffffff" : "#0f2950";
  ctx.font = "800 44px 'Plus Jakarta Sans', Arial, sans-serif";
  const titleLines = wrapLines(ctx, params.cardTitle || "Hotel Radu", W - 120, 2);
  let y = badgeY + 106;
  for (const line of titleLines) {
    ctx.fillText(line, W / 2, y);
    y += 52;
  }

  ctx.fillStyle = isDark ? "#cbd5e1" : "#64748b";
  ctx.font = "500 24px 'Plus Jakarta Sans', Arial, sans-serif";
  const subLines = wrapLines(ctx, params.cardSubtitle || "", W - 140, 2);
  y += 2;
  for (const line of subLines) {
    ctx.fillText(line, W / 2, y);
    y += 32;
  }

  const qrImg = await loadImg(params.qrImageUrl);
  const qrSize = 400;
  const framePad = 28;
  const frameSize = qrSize + framePad * 2;
  const frameX = (W - frameSize) / 2;
  const frameY = Math.max(y + 24, 490);

  roundRectPath(ctx, frameX, frameY, frameSize, frameSize, 36);
  ctx.fillStyle = params.qrBackColor || "#ffffff";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = isDark ? "#38bdf8" : "#bae6fd";
  ctx.stroke();

  ctx.drawImage(qrImg, frameX + framePad, frameY + framePad, qrSize, qrSize);

  const boxX = 80;
  const boxW = W - 160;
  const boxY = frameY + frameSize + 36;
  const boxH = params.kind === "wifi" && params.security !== "nopass" ? 132 : 84;

  roundRectPath(ctx, boxX, boxY, boxW, boxH, 24);
  ctx.fillStyle = isDark ? "rgba(255,255,255,0.07)" : "#f8fafc";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = isDark ? "rgba(148,163,184,0.25)" : "#e2e8f0";
  ctx.stroke();

  if (params.kind === "wifi") {
    ctx.textAlign = "left";
    ctx.fillStyle = isDark ? "#94a3b8" : "#64748b";
    ctx.font = "600 24px 'Plus Jakarta Sans', Arial, sans-serif";
    ctx.fillText("Rețea Wi-Fi:", boxX + 32, boxY + 50);

    ctx.textAlign = "right";
    ctx.fillStyle = isDark ? "#ffffff" : "#0f2950";
    ctx.font = "800 26px monospace";
    ctx.fillText(params.ssid, boxX + boxW - 32, boxY + 50);

    if (params.security !== "nopass") {
      ctx.textAlign = "left";
      ctx.fillStyle = isDark ? "#94a3b8" : "#64748b";
      ctx.font = "600 24px 'Plus Jakarta Sans', Arial, sans-serif";
      ctx.fillText("Parolă:", boxX + 32, boxY + 102);

      ctx.textAlign = "right";
      ctx.fillStyle = isDark ? "#38bdf8" : "#0284c7";
      ctx.font = "800 26px monospace";
      ctx.fillText(params.password, boxX + boxW - 32, boxY + 102);
    }
  } else {
    ctx.textAlign = "center";
    ctx.fillStyle = isDark ? "#bae6fd" : "#0369a1";
    ctx.font = "700 23px monospace";
    const truncated =
      params.qrData.length > 46 ? `${params.qrData.slice(0, 45)}…` : params.qrData;
    ctx.fillText(truncated, W / 2, boxY + 50);
  }

  ctx.textAlign = "center";
  ctx.fillStyle = isDark ? "#64748b" : "#94a3b8";
  ctx.font = "700 19px 'Plus Jakarta Sans', Arial, sans-serif";
  ctx.fillText("HOTEL RADU  ·  EFORIE NORD  ·  MAREA NEAGRĂ", W / 2, H - 36);

  ctx.restore();
  return canvas.toDataURL("image/png");
}
