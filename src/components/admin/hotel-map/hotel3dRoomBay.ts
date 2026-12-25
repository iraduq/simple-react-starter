import * as THREE from "three";
import { STATE_3D_COLORS } from "./hotel3dTextures";
import { STATE_CONFIG, type HotelMapUnit } from "./types";

export interface RoomBayDisplay {
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  frameMat: THREE.LineBasicMaterial;
  shimmerMesh: THREE.Mesh;
  shimmerMat: THREE.MeshBasicMaterial;
  topLedMat: THREE.MeshBasicMaterial;
  dispose: () => void;
}

export function sanitizeUnitTitle(raw?: string | null): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "Cameră Hotel Radu";
  if (/(.{1,3})\1{4,}/i.test(trimmed)) return "Cameră Hotel Radu";
  if (trimmed.length > 42 && !trimmed.includes(" ")) return "Cameră Hotel Radu";
  return trimmed;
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

function truncate(text: string, maxLen: number): string {
  const clean = text.trim();
  return clean.length <= maxLen ? clean : `${clean.slice(0, maxLen - 1)}…`;
}

/**
 * Construiește o fațadă arhitecturală „Smart Glass” care umple 100% din modulul unei camere
 * (2.96m lățime × 2.66m înălțime — exact de la placă la placă și de la stâlp la stâlp!),
 * cu ramă LED 3D integrată și undă discretă de lumină pentru camerele în alertă sau curățenie.
 * Zero obiecte plutitoare care să acopere numărul camerei!
 */
export function createFullBayRoomDisplay(
  unit: HotelMapUnit,
  isDimmed: boolean,
  isSelected: boolean,
): RoomBayDisplay {
  const BAY_W = 2.94;
  const BAY_H = 2.64;

  const palette = STATE_3D_COLORS[unit.state] ?? STATE_3D_COLORS.free;
  const statusText =
    unit.state === "occupied"
      ? "REZERVATĂ"
      : unit.state === "free"
        ? "LIBERĂ"
        : unit.state === "cleaning"
          ? "CURĂȚENIE"
          : unit.state === "alert"
            ? "ALERTĂ"
            : (STATE_CONFIG[unit.state]?.label ?? "INACTIVĂ").toUpperCase();

  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 460;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // 1. Fundal de sticlă arhitecturală colorată cu profunzime
    const grad = ctx.createLinearGradient(0, 0, 0, 460);
    if (isDimmed) {
      grad.addColorStop(0, "rgba(15, 23, 42, 0.30)");
      grad.addColorStop(1, "rgba(30, 41, 59, 0.38)");
    } else {
      grad.addColorStop(0, palette.bgTop);
      grad.addColorStop(0.62, palette.bgBottom);
      grad.addColorStop(1, "#07152b");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 460);

    // 2. Hașură discretă pentru camere indisponibile
    if (unit.state === "out_of_service" && !isDimmed) {
      ctx.save();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.18)";
      ctx.lineWidth = 14;
      for (let x = -460; x < 960; x += 42) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + 460, 460);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3. Reflexie diagonală fină de sticlă + montanți arhitecturali subtili
    ctx.save();
    ctx.fillStyle = "rgba(255,255,255,0.07)";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(230, 0);
    ctx.lineTo(95, 460);
    ctx.lineTo(0, 460);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Linie fină de balustradă în treimea inferioară (se integrează cu balconul real)
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    ctx.fillRect(0, 308, 512, 4);
    ctx.fillStyle = "rgba(7, 21, 43, 0.34)";
    ctx.fillRect(0, 312, 512, 148);

    // 4. Bandă LED superioară + contur arhitectural curat
    ctx.fillStyle = isDimmed ? "rgba(148,163,184,0.28)" : palette.hex;
    ctx.fillRect(0, 0, 512, 18);

    ctx.strokeStyle = isSelected
      ? "#38bdf8"
      : isDimmed
        ? "rgba(148,163,184,0.22)"
        : "rgba(255,255,255,0.24)";
    ctx.lineWidth = isSelected ? 14 : 6;
    ctx.strokeRect(3, 3, 506, 454);

    // 5. Număr cameră mare, ultra-lizibil
    ctx.fillStyle = isDimmed ? "rgba(203,213,225,0.45)" : "#ffffff";
    ctx.font = '800 116px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(unit.unit_number.slice(0, 5), 256, 128);

    // 6. Pastilă centrală de status (LIBERĂ / REZERVATĂ / CURĂȚENIE / ALERTĂ)
    drawRoundedRect(ctx, 76, 206, 360, 74, 37);
    ctx.fillStyle = isDimmed ? "rgba(71,85,105,0.45)" : palette.hex;
    ctx.fill();

    // Punct luminos în pastilă
    ctx.beginPath();
    ctx.arc(118, 243, 10, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = '800 34px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(statusText, 272, 245);

    // 7. Zona inferioară (pe sticla balustradei): tip cameră / oaspete / alerte
    const roomLabel = sanitizeUnitTitle(unit.room_title);
    const primaryFooter = unit.guest_name
      ? truncate(unit.guest_name, 19)
      : unit.arrival_today
        ? "Sosire azi"
        : unit.departure_today
          ? "Plecare azi"
          : truncate(roomLabel, 19);

    ctx.fillStyle = isDimmed ? "rgba(148,163,184,0.4)" : "rgba(241, 245, 249, 0.94)";
    ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(primaryFooter, 256, 362);

    // Indicator secundar (tichete / sesizări / disponibilitate)
    let subMeta = "";
    if (unit.complaints.length > 0) {
      subMeta = `${unit.complaints.length} ${unit.complaints.length === 1 ? "SESIZARE ACTIVĂ" : "SESIZĂRI ACTIVE"}`;
    } else if (unit.tickets.length > 0) {
      subMeta = `${unit.tickets.length} ${unit.tickets.length === 1 ? "TICHET TEHNIC" : "TICHETE TEHNICE"}`;
    } else if (unit.occupied) {
      subMeta = "OASPETE CAZAT";
    } else if (unit.state === "free") {
      subMeta = "DISPONIBILĂ CHECK-IN";
    } else if (unit.state === "cleaning") {
      subMeta = "ÎN PREGĂTIRE";
    }

    if (subMeta) {
      ctx.fillStyle = isDimmed
        ? "rgba(148,163,184,0.35)"
        : unit.state === "alert"
          ? "#fca5a5"
          : unit.state === "cleaning"
            ? "#fde68a"
            : "#bae6fd";
      ctx.font = '700 21px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(subMeta, 256, 412);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;

  const group = new THREE.Group();

  // Panoul principal Smart Glass (exact dimensiunea modulului de cameră)
  const panelGeo = new THREE.PlaneGeometry(BAY_W, BAY_H);
  const panelMat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    opacity: isDimmed ? 0.2 : 0.91,
    side: THREE.DoubleSide,
  });
  const hitMesh = new THREE.Mesh(panelGeo, panelMat);
  group.add(hitMesh);

  // Ramă LED 3D integrată pe conturul camerei (pulsează elegant la alertă/selecție)
  const frameBoxGeo = new THREE.BoxGeometry(BAY_W + 0.03, BAY_H + 0.03, 0.08);
  const frameEdgesGeo = new THREE.EdgesGeometry(frameBoxGeo);
  frameBoxGeo.dispose();
  const frameMat = new THREE.LineBasicMaterial({
    color: isSelected ? "#38bdf8" : palette.hex,
    transparent: true,
    opacity: isDimmed ? 0.14 : isSelected ? 1 : unit.state === "alert" ? 0.95 : 0.72,
  });
  const frameLines = new THREE.LineSegments(frameEdgesGeo, frameMat);
  frameLines.position.z = 0.03;
  group.add(frameLines);

  // Bandă LED arhitecturală de cornișă în partea superioară a modulului
  const topLedGeo = new THREE.BoxGeometry(BAY_W, 0.09, 0.12);
  const topLedMat = new THREE.MeshBasicMaterial({
    color: isSelected ? "#7dd3fc" : palette.hex,
    transparent: true,
    opacity: isDimmed ? 0.15 : 0.95,
  });
  const topLed = new THREE.Mesh(topLedGeo, topLedMat);
  topLed.position.set(0, BAY_H / 2 - 0.04, 0.05);
  group.add(topLed);

  // Undă de lumină integrată în geam (doar pentru alertă / curățenie / selecție — nu blochează deloc textul!)
  const shimmerGeo = new THREE.PlaneGeometry(BAY_W - 0.08, 0.36);
  const shimmerMat = new THREE.MeshBasicMaterial({
    color: isSelected ? "#7dd3fc" : palette.hex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const shimmerMesh = new THREE.Mesh(shimmerGeo, shimmerMat);
  shimmerMesh.position.z = 0.04;
  group.add(shimmerMesh);

  return {
    group,
    hitMesh,
    frameMat,
    shimmerMesh,
    shimmerMat,
    topLedMat,
    dispose: () => {
      panelGeo.dispose();
      tex.dispose();
      panelMat.dispose();
      frameEdgesGeo.dispose();
      frameMat.dispose();
      topLedGeo.dispose();
      topLedMat.dispose();
      shimmerGeo.dispose();
      shimmerMat.dispose();
      group.parent?.remove(group);
    },
  };
}
