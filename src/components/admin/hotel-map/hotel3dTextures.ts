import * as THREE from "three";
import { floorLabel, STATE_CONFIG, type HotelMapUnit, type HotelUnitState } from "./types";

export type SceneLightingMode = "sunset" | "day" | "night";

export const STATE_3D_COLORS: Record<
  HotelUnitState,
  { hex: string; emissive: string; bgTop: string; bgBottom: string; badgeBg: string }
> = {
  alert: {
    hex: "#ef4444",
    emissive: "#dc2626",
    bgTop: "#450a0a",
    bgBottom: "#7f1d1d",
    badgeBg: "#ef4444",
  },
  cleaning: {
    hex: "#f59e0b",
    emissive: "#d97706",
    bgTop: "#451a03",
    bgBottom: "#78350f",
    badgeBg: "#f59e0b",
  },
  occupied: {
    hex: "#0ea5e9",
    emissive: "#0284c7",
    bgTop: "#082f49",
    bgBottom: "#0c4a6e",
    badgeBg: "#0284c7",
  },
  free: {
    hex: "#10b981",
    emissive: "#059669",
    bgTop: "#064e3b",
    bgBottom: "#065f46",
    badgeBg: "#10b981",
  },
  out_of_service: {
    hex: "#64748b",
    emissive: "#334155",
    bgTop: "#1e293b",
    bgBottom: "#334155",
    badgeBg: "#475569",
  },
};

function truncate(text: string, maxLen: number): string {
  const clean = text.trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1)}…`;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function createRoomFrontTexture(
  unit: HotelMapUnit,
  lighting: SceneLightingMode,
  isDimmed: boolean,
  isSelected: boolean,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const palette = STATE_3D_COLORS[unit.state] ?? STATE_3D_COLORS.free;
    const cfg = STATE_CONFIG[unit.state] ?? STATE_CONFIG.free;

    // Architectural glass panel background
    const grad = ctx.createLinearGradient(0, 0, 512, 320);
    if (isDimmed) {
      grad.addColorStop(0, "#1e293b");
      grad.addColorStop(1, "#334155");
    } else if (lighting === "day") {
      grad.addColorStop(0, "#ffffff");
      grad.addColorStop(1, "#eff6ff");
    } else {
      grad.addColorStop(0, palette.bgTop);
      grad.addColorStop(1, palette.bgBottom);
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 320);

    // Out-of-service subtle diagonal stripes
    if (unit.state === "out_of_service" && !isDimmed) {
      ctx.save();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
      ctx.lineWidth = 14;
      for (let x = -320; x < 840; x += 38) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + 320, 320);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Subtle glass specular reflection streak
    ctx.save();
    ctx.fillStyle =
      lighting === "day" ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.08)";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(210, 0);
    ctx.lineTo(95, 320);
    ctx.lineTo(0, 320);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Top status bar
    ctx.fillStyle = isDimmed ? "#475569" : palette.hex;
    ctx.fillRect(0, 0, 512, 18);

    // Selection or crisp architectural border
    ctx.strokeStyle = isSelected
      ? "#38bdf8"
      : isDimmed
        ? "rgba(148,163,184,0.3)"
        : lighting === "day"
          ? "rgba(15,41,80,0.16)"
          : "rgba(255,255,255,0.22)";
    ctx.lineWidth = isSelected ? 12 : 6;
    ctx.strokeRect(3, 3, 506, 314);

    // Room number (large crisp typography)
    const primaryText =
      isDimmed ? "#94a3b8" : lighting === "day" ? "#0f2950" : "#ffffff";
    const mutedText =
      isDimmed ? "#64748b" : lighting === "day" ? "#475569" : "rgba(226,232,240,0.85)";

    ctx.fillStyle = primaryText;
    ctx.font = '800 92px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textBaseline = "top";
    ctx.fillText(truncate(unit.unit_number, 6), 34, 42);

    // Status pill top-right
    const pillLabel = cfg.label.toUpperCase();
    ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
    const textW = ctx.measureText(pillLabel).width;
    const pillW = textW + 34;
    const pillX = 478 - pillW;
    drawRoundedRect(ctx, pillX, 48, pillW, 44, 22);
    ctx.fillStyle = isDimmed ? "rgba(71,85,105,0.6)" : palette.badgeBg;
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.textBaseline = "middle";
    ctx.fillText(pillLabel, pillX + 17, 70);

    // Room title
    ctx.fillStyle = mutedText;
    ctx.font = '600 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textBaseline = "top";
    ctx.fillText(truncate(unit.room_title || "Cameră", 22), 34, 152);

    // Guest / operational footer line
    const subLine = unit.guest_name
      ? truncate(unit.guest_name, 24)
      : unit.arrival_today
        ? "Sosire azi"
        : unit.departure_today
          ? "Plecare azi"
          : unit.state === "free"
            ? "Pregătită check-in"
            : unit.state === "cleaning"
              ? "Echipa Housekeeping"
              : unit.state === "alert"
                ? "Necesită atenție"
                : "";

    if (subLine) {
      ctx.fillStyle = mutedText;
      ctx.font = '500 23px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(subLine, 34, 204);
    }

    // Ticket & complaint alert chips at bottom
    let chipX = 34;
    if (unit.tickets.length > 0 && !isDimmed) {
      const label = `${unit.tickets.length} TICHET${unit.tickets.length > 1 ? "E" : ""}`;
      ctx.font = '700 19px "Plus Jakarta Sans", system-ui, sans-serif';
      const w = ctx.measureText(label).width + 26;
      drawRoundedRect(ctx, chipX, 254, w, 38, 12);
      ctx.fillStyle = "rgba(245, 158, 11, 0.92)";
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.textBaseline = "middle";
      ctx.fillText(label, chipX + 13, 273);
      chipX += w + 12;
    }
    if (unit.complaints.length > 0 && !isDimmed) {
      const label = `${unit.complaints.length} SESIZ${unit.complaints.length > 1 ? "ĂRI" : "ARE"}`;
      ctx.font = '700 19px "Plus Jakarta Sans", system-ui, sans-serif';
      const w = ctx.measureText(label).width + 26;
      drawRoundedRect(ctx, chipX, 254, w, 38, 12);
      ctx.fillStyle = "rgba(239, 68, 68, 0.95)";
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.textBaseline = "middle";
      ctx.fillText(label, chipX + 13, 273);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function createFloorSignTexture(floor: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#0f2950";
    ctx.fillRect(0, 0, 256, 96);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(0, 0, 12, 96);

    ctx.fillStyle = "#ffffff";
    ctx.font = '800 36px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(floorLabel(floor).toUpperCase(), 134, 48);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createRooftopSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 192;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 1024, 192);
    grad.addColorStop(0, "#081c3b");
    grad.addColorStop(0.5, "#0f2950");
    grad.addColorStop(1, "#081c3b");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 192);

    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 1008, 176);

    ctx.fillStyle = "#38bdf8";
    ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("★  ★  ★", 512, 46);

    ctx.fillStyle = "#ffffff";
    ctx.font = '800 58px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText("HOTEL RADU", 512, 108);

    ctx.fillStyle = "#bae6fd";
    ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText("EFORIE NORD  ·  DIGITAL TWIN", 512, 156);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function createPoolWaterTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, "#0284c7");
    grad.addColorStop(0.5, "#06b6d4");
    grad.addColorStop(1, "#0ea5e9");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle mosaic tile grid
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = 1.5;
    for (let i = 0; i <= 512; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }

    // Shimmering water caustics
    ctx.fillStyle = "rgba(224, 242, 254, 0.25)";
    for (let i = 0; i < 42; i++) {
      const cx = (i * 97) % 512;
      const cy = (i * 139) % 512;
      const rx = 22 + (i % 5) * 9;
      const ry = 8 + (i % 4) * 5;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, (i % 6) * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1.2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
