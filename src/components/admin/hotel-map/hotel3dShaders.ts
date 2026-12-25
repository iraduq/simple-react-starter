import * as THREE from "three";

export interface SolarAtmosphere {
  sunElevation: number;
  sunAzimuth: number;
  sunPos: [number, number, number];
  orbPos: [number, number, number];
  skyTop: THREE.Color;
  skyMid: THREE.Color;
  skyHorizon: THREE.Color;
  fogColor: THREE.Color;
  fogDensity: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  sunColor: THREE.Color;
  sunIntensity: number;
  exposure: number;
  buildingGlow: number;
  starOpacity: number;
  fireflyOpacity: number;
  waterDeep: THREE.Color;
  waterShallow: THREE.Color;
  waterSunSpec: THREE.Color;
  cloudTint: THREE.Color;
  orbColor: THREE.Color;
  haloColor: THREE.Color;
}

interface SolarKeyframe {
  hour: number;
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  fog: string;
  fogDensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  sunColor: string;
  sunIntensity: number;
  exposure: number;
  glow: number;
  stars: number;
  fireflies: number;
  waterDeep: string;
  waterShallow: string;
  waterSpec: string;
  cloudTint: string;
  orbColor: string;
  haloColor: string;
}

const KEYFRAMES: SolarKeyframe[] = [
  {
    hour: 0,
    skyTop: "#020617",
    skyMid: "#071530",
    skyHorizon: "#0f2950",
    fog: "#06142e",
    fogDensity: 0.0021,
    hemiSky: "#2a498a",
    hemiGround: "#061124",
    hemiIntensity: 0.65,
    sunColor: "#93c5fd",
    sunIntensity: 0.72,
    exposure: 1.18,
    glow: 1.2,
    stars: 0.95,
    fireflies: 0.85,
    waterDeep: "#031126",
    waterShallow: "#0b2c52",
    waterSpec: "#93c5fd",
    cloudTint: "#1e3a5f",
    orbColor: "#f1f5f9",
    haloColor: "#60a5fa",
  },
  {
    hour: 6.5,
    skyTop: "#0f2752",
    skyMid: "#365f96",
    skyHorizon: "#f59e6c",
    fog: "#5b6d8f",
    fogDensity: 0.0018,
    hemiSky: "#fed7aa",
    hemiGround: "#475569",
    hemiIntensity: 0.95,
    sunColor: "#fdba74",
    sunIntensity: 1.75,
    exposure: 1.08,
    glow: 0.55,
    stars: 0.2,
    fireflies: 0.15,
    waterDeep: "#0c3559",
    waterShallow: "#1e6b8a",
    waterSpec: "#fdba74",
    cloudTint: "#fed7aa",
    orbColor: "#fde68a",
    haloColor: "#fb923c",
  },
  {
    hour: 13,
    skyTop: "#026aa7",
    skyMid: "#38bdf8",
    skyHorizon: "#e0f2fe",
    fog: "#ccebfa",
    fogDensity: 0.0011,
    hemiSky: "#e0f2fe",
    hemiGround: "#e7dec8",
    hemiIntensity: 1.3,
    sunColor: "#fffaf0",
    sunIntensity: 2.55,
    exposure: 1.06,
    glow: 0.35,
    stars: 0,
    fireflies: 0,
    waterDeep: "#035388",
    waterShallow: "#0ea5e9",
    waterSpec: "#ffffff",
    cloudTint: "#ffffff",
    orbColor: "#fffbeb",
    haloColor: "#fef08a",
  },
  {
    hour: 16.2,
    skyTop: "#041028",
    skyMid: "#0d2a5c",
    skyHorizon: "#2a5d9e",
    fog: "#133363",
    fogDensity: 0.0014,
    hemiSky: "#cfe3ff",
    hemiGround: "#7e8a9c",
    hemiIntensity: 1.15,
    sunColor: "#fff1d6",
    sunIntensity: 2.05,
    exposure: 1.08,
    glow: 0.92,
    stars: 0.55,
    fireflies: 0.18,
    waterDeep: "#041b3d",
    waterShallow: "#0d4c80",
    waterSpec: "#fde68a",
    cloudTint: "#93b7e0",
    orbColor: "#fde68a",
    haloColor: "#38bdf8",
  },
  {
    hour: 19.2,
    skyTop: "#09193a",
    skyMid: "#1e4074",
    skyHorizon: "#e8845c",
    fog: "#334c75",
    fogDensity: 0.0018,
    hemiSky: "#c4d4f0",
    hemiGround: "#3b4f73",
    hemiIntensity: 1.05,
    sunColor: "#ffba7a",
    sunIntensity: 1.95,
    exposure: 1.1,
    glow: 0.78,
    stars: 0.38,
    fireflies: 0.32,
    waterDeep: "#082242",
    waterShallow: "#155e75",
    waterSpec: "#fb923c",
    cloudTint: "#fecba1",
    orbColor: "#ffd099",
    haloColor: "#f97316",
  },
  {
    hour: 22,
    skyTop: "#020617",
    skyMid: "#071530",
    skyHorizon: "#0f2950",
    fog: "#06142e",
    fogDensity: 0.0021,
    hemiSky: "#2a498a",
    hemiGround: "#061124",
    hemiIntensity: 0.65,
    sunColor: "#93c5fd",
    sunIntensity: 0.72,
    exposure: 1.18,
    glow: 1.2,
    stars: 0.95,
    fireflies: 0.85,
    waterDeep: "#031126",
    waterShallow: "#0b2c52",
    waterSpec: "#93c5fd",
    cloudTint: "#1e3a5f",
    orbColor: "#f1f5f9",
    haloColor: "#60a5fa",
  },
  {
    hour: 24,
    skyTop: "#020617",
    skyMid: "#071530",
    skyHorizon: "#0f2950",
    fog: "#06142e",
    fogDensity: 0.0021,
    hemiSky: "#2a498a",
    hemiGround: "#061124",
    hemiIntensity: 0.65,
    sunColor: "#93c5fd",
    sunIntensity: 0.72,
    exposure: 1.18,
    glow: 1.2,
    stars: 0.95,
    fireflies: 0.85,
    waterDeep: "#031126",
    waterShallow: "#0b2c52",
    waterSpec: "#93c5fd",
    cloudTint: "#1e3a5f",
    orbColor: "#f1f5f9",
    haloColor: "#60a5fa",
  },
];

const cA = new THREE.Color();
const cB = new THREE.Color();

function lerpHex(hexA: string, hexB: string, t: number, out: THREE.Color): THREE.Color {
  cA.set(hexA);
  cB.set(hexB);
  return out.copy(cA).lerp(cB, t);
}

/** Calculează atmosfera completă (cer, lumină, mare, stele, poziție soare/lună) pentru orice oră 0..24. */
export function evaluateSolarAtmosphere(hourRaw: number, target?: SolarAtmosphere): SolarAtmosphere {
  const hour = ((hourRaw % 24) + 24) % 24;
  let k0 = KEYFRAMES[0];
  let k1 = KEYFRAMES[KEYFRAMES.length - 1];
  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    if (hour >= KEYFRAMES[i].hour && hour <= KEYFRAMES[i + 1].hour) {
      k0 = KEYFRAMES[i];
      k1 = KEYFRAMES[i + 1];
      break;
    }
  }
  const span = Math.max(0.0001, k1.hour - k0.hour);
  const f = (hour - k0.hour) / span;
  const smooth = f * f * (3 - 2 * f);

  // Arc solar ziua (6..20), arc lunar noaptea
  const isDayArc = hour >= 5.8 && hour <= 20.2;
  const arcT = isDayArc ? (hour - 5.8) / 14.4 : ((hour + 3.8) % 24) / 9.6;
  const elevation = Math.sin(Math.min(1, Math.max(0, arcT)) * Math.PI) * 1.15 + 0.16;
  const azimuth = (arcT - 0.5) * Math.PI * 1.25;

  const sunDist = 135;
  const sx = Math.sin(azimuth) * Math.cos(elevation) * sunDist;
  const sy = Math.max(18, Math.sin(elevation) * sunDist);
  const sz = isDayArc ? 75 : -45;

  const orbDist = 210;
  const ox = Math.sin(azimuth) * Math.cos(elevation * 0.7) * orbDist;
  const oy = Math.max(24, Math.sin(elevation * 0.85) * 145);
  const oz = -165;

  const out: SolarAtmosphere = target ?? {
    sunElevation: 0,
    sunAzimuth: 0,
    sunPos: [0, 60, 60],
    orbPos: [0, 60, -160],
    skyTop: new THREE.Color(),
    skyMid: new THREE.Color(),
    skyHorizon: new THREE.Color(),
    fogColor: new THREE.Color(),
    fogDensity: 0.0018,
    hemiSky: new THREE.Color(),
    hemiGround: new THREE.Color(),
    hemiIntensity: 1,
    sunColor: new THREE.Color(),
    sunIntensity: 1.8,
    exposure: 1.08,
    buildingGlow: 0.7,
    starOpacity: 0.3,
    fireflyOpacity: 0.2,
    waterDeep: new THREE.Color(),
    waterShallow: new THREE.Color(),
    waterSunSpec: new THREE.Color(),
    cloudTint: new THREE.Color(),
    orbColor: new THREE.Color(),
    haloColor: new THREE.Color(),
  };

  out.sunElevation = elevation;
  out.sunAzimuth = azimuth;
  out.sunPos = [sx, sy, sz];
  out.orbPos = [ox, oy, oz];

  lerpHex(k0.skyTop, k1.skyTop, smooth, out.skyTop);
  lerpHex(k0.skyMid, k1.skyMid, smooth, out.skyMid);
  lerpHex(k0.skyHorizon, k1.skyHorizon, smooth, out.skyHorizon);
  lerpHex(k0.fog, k1.fog, smooth, out.fogColor);
  out.fogDensity = k0.fogDensity + (k1.fogDensity - k0.fogDensity) * smooth;

  lerpHex(k0.hemiSky, k1.hemiSky, smooth, out.hemiSky);
  lerpHex(k0.hemiGround, k1.hemiGround, smooth, out.hemiGround);
  out.hemiIntensity = k0.hemiIntensity + (k1.hemiIntensity - k0.hemiIntensity) * smooth;

  lerpHex(k0.sunColor, k1.sunColor, smooth, out.sunColor);
  out.sunIntensity = k0.sunIntensity + (k1.sunIntensity - k0.sunIntensity) * smooth;
  out.exposure = k0.exposure + (k1.exposure - k0.exposure) * smooth;
  out.buildingGlow = k0.glow + (k1.glow - k0.glow) * smooth;
  out.starOpacity = k0.stars + (k1.stars - k0.stars) * smooth;
  out.fireflyOpacity = k0.fireflies + (k1.fireflies - k0.fireflies) * smooth;

  lerpHex(k0.waterDeep, k1.waterDeep, smooth, out.waterDeep);
  lerpHex(k0.waterShallow, k1.waterShallow, smooth, out.waterShallow);
  lerpHex(k0.waterSpec, k1.waterSpec, smooth, out.waterSunSpec);
  lerpHex(k0.cloudTint, k1.cloudTint, smooth, out.cloudTint);
  lerpHex(k0.orbColor, k1.orbColor, smooth, out.orbColor);
  lerpHex(k0.haloColor, k1.haloColor, smooth, out.haloColor);

  return out;
}

/** Cupolă de cer 360° cu gradient atmosferic GLSL și halou de orizont dinamic. */
export function createAtmosphericSkyDome(): {
  mesh: THREE.Mesh;
  uniforms: {
    uTopColor: { value: THREE.Color };
    uMidColor: { value: THREE.Color };
    uHorizonColor: { value: THREE.Color };
    uSunDir: { value: THREE.Vector3 };
    uSunColor: { value: THREE.Color };
  };
  dispose: () => void;
} {
  const uniforms = {
    uTopColor: { value: new THREE.Color("#09193a") },
    uMidColor: { value: new THREE.Color("#1e4074") },
    uHorizonColor: { value: new THREE.Color("#e8845c") },
    uSunDir: { value: new THREE.Vector3(-0.4, 0.2, -0.8).normalize() },
    uSunColor: { value: new THREE.Color("#ffd099") },
  };

  const geo = new THREE.SphereGeometry(420, 32, 24);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms,
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, h));
        col = mix(col, uTopColor, smoothstep(0.22, 0.78, h));
        float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);
        col += uSunColor * pow(sunAmt, 14.0) * 0.42;
        col += uSunColor * pow(sunAmt, 90.0) * 0.55;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  return {
    mesh,
    uniforms,
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}

/** Shader GLSL realist pentru Marea Neagră cu valuri animate, reflexie Fresnel, spumă de țărm și sclipire solară. */
export function createAnimatedOceanSurface(): {
  mesh: THREE.Mesh;
  uniforms: {
    uTime: { value: number };
    uDeepColor: { value: THREE.Color };
    uShallowColor: { value: THREE.Color };
    uSpecColor: { value: THREE.Color };
    uSunDir: { value: THREE.Vector3 };
  };
  dispose: () => void;
} {
  const uniforms = {
    uTime: { value: 0 },
    uDeepColor: { value: new THREE.Color("#082242") },
    uShallowColor: { value: new THREE.Color("#155e75") },
    uSpecColor: { value: new THREE.Color("#fb923c") },
    uSunDir: { value: new THREE.Vector3(-0.3, 0.25, 0.9).normalize() },
  };

  const geo = new THREE.PlaneGeometry(620, 320, 96, 64);
  geo.rotateX(-Math.PI / 2);

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    uniforms,
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vWorldPos;
      varying float vWave;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 pos = position;
        float w1 = sin(pos.x * 0.08 + uTime * 1.15) * 0.18;
        float w2 = cos(pos.z * 0.14 - uTime * 1.55) * 0.16;
        float w3 = sin((pos.x + pos.z) * 0.05 + uTime * 0.85) * 0.12;
        float shoreFade = smoothstep(0.0, 0.18, uv.y);
        pos.y += (w1 + w2 + w3) * shoreFade;
        vWave = w1 + w2 + w3;
        vec4 wp = modelMatrix * vec4(pos, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uDeepColor;
      uniform vec3 uShallowColor;
      uniform vec3 uSpecColor;
      uniform vec3 uSunDir;
      varying vec3 vWorldPos;
      varying float vWave;
      varying vec2 vUv;

      void main() {
        float depthFactor = smoothstep(0.02, 0.42, vUv.y);
        vec3 base = mix(uShallowColor, uDeepColor, depthFactor);

        // Micro-undă pentru reflexia luminii
        float rx = sin(vWorldPos.x * 0.35 + uTime * 1.8) * cos(vWorldPos.z * 0.28 - uTime * 1.4);
        vec3 normal = normalize(vec3(rx * 0.14, 1.0, (vWave * 0.35 + rx * 0.1)));
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.2);

        vec3 halfVec = normalize(normalize(uSunDir) + viewDir);
        float spec = pow(max(dot(normal, halfVec), 0.0), 64.0);

        // Valuri fine de spumă la mal
        float shoreBand = smoothstep(0.14, 0.0, vUv.y);
        float foamWave = sin(vUv.y * 85.0 - uTime * 2.4 + sin(vWorldPos.x * 0.09) * 2.5);
        float foam = shoreBand * smoothstep(0.55, 0.92, foamWave) * 0.65;

        // Sclipire pe creste
        float crest = smoothstep(0.24, 0.45, vWave) * 0.16;

        vec3 color = base + vec3(0.25, 0.42, 0.58) * fresnel * 0.45 + uSpecColor * spec * 0.95 + vec3(0.92, 0.97, 1.0) * (foam + crest);
        float edgeAlpha = smoothstep(0.0, 0.04, vUv.y) * smoothstep(1.0, 0.78, vUv.y) * smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.92, vUv.x);
        gl_FragColor = vec4(color, 0.94 * edgeAlpha);
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(0, 0.18, 222);
  return {
    mesh,
    uniforms,
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}

/** Shader GLSL pentru caustice animate de piscină infinity. */
export function createPoolCausticsShader(): {
  material: THREE.ShaderMaterial;
  uniforms: { uTime: { value: number }; uGlow: { value: number } };
  dispose: () => void;
} {
  const uniforms = {
    uTime: { value: 0 },
    uGlow: { value: 0.6 },
  };

  const material = new THREE.ShaderMaterial({
    transparent: true,
    uniforms,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uGlow;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv * 12.0;
        float c1 = sin(p.x + uTime * 1.4 + sin(p.y * 0.8 + uTime * 0.9));
        float c2 = cos(p.y * 1.1 - uTime * 1.2 + cos(p.x * 0.9 - uTime * 1.1));
        float caustic = pow(clamp((c1 * c2) * 0.5 + 0.5, 0.0, 1.0), 2.4);
        vec3 deep = vec3(0.01, 0.42, 0.68);
        vec3 bright = vec3(0.22, 0.82, 0.96);
        vec3 col = mix(deep, bright, caustic * 0.75 + 0.25);
        col += vec3(0.45, 0.92, 1.0) * caustic * (0.28 + uGlow * 0.45);
        gl_FragColor = vec4(col, 0.92);
      }
    `,
  });

  return {
    material,
    uniforms,
    dispose: () => material.dispose(),
  };
}
