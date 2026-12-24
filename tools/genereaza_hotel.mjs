/**
 * HOTEL RADU · EFORIE NORD: generator parametric glTF 2.0 (.glb)
 *
 * Instalare:  npm i three @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer sharp
 * Rulare:     node genereaza_hotel.mjs [--floors=23] [--rooms=18] [--materials=distinct|shared] [--out=.]
 * Scrie:      hotel_radu.glb + hotel_radu_nodes.json
 *
 * --floors     etaje de camere (1-97); parterul, etajul tehnic si acoperisul se muta singure
 * --rooms      camere pe fiecare fata a turnului (6-49); latimea turnului = rooms x 3 m
 * --materials  distinct = cate un material pentru fiecare _body, _glass si _light (implicit)
 *              shared   = un singur material comun pe tip; aplicatia face mesh.material = mesh.material.clone()
 *
 * Unitati: 1 = 1 m, Y in sus, +Z spre mare, originea in centrul bazei turnului.
 */
import * as THREE from 'three';
import { Document, NodeIO, Accessor, TextureInfo } from '@gltf-transform/core';
import { EXTMeshGPUInstancing, EXTMeshoptCompression, EXTTextureWebP, KHRMaterialsEmissiveStrength } from '@gltf-transform/extensions';
import { reorder } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

/* ───────────── PARAMETRI ───────────── */
const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) ?? `--${k}=${d}`).split('=')[1];
const FLOORS = +arg('floors', 23);
const ROOMS_PER_SIDE = +arg('rooms', 18);
const MATERIALS = arg('materials', 'distinct');
const OUT = arg('out', '.');

const ROOM_W = 3.0, FLOOR_H = 3.0, GROUND_H = 5.0, TECH_H = 3.0, SLAB_T = 0.3;
const TOWER_W = ROOMS_PER_SIDE * ROOM_W, TOWER_D = 16, CHAMFER = 1.5;
const CORRIDOR_W = 2.0, BALCONY_D = 1.4, REVEAL = 0.1; // REVEAL: cat iese placa fata de perete
const BAND_EVERY = 5;
const C = {
  white: '#F4EFE6', slab: '#D9D2C5', railGlass: '#CFE8E3', pearl: '#FAFAF7', anth: '#2B2F36',
  navy: '#1F4E79', sand: '#CBB994', turq: '#4FD1C5', wood: '#C9A26B', walnut: '#8B6B47',
  palm: '#4C8C3F', warm: '#FFD9A0', warm2: '#FFF1D6', led: '#3BA7FF', poolLed: '#7FE5E0',
  canvas: '#E8DDC5', roof: '#8C8C8C', trunk: '#857A6B',
};

const HW = TOWER_W / 2, HD = TOWER_D / 2;
const CLEAR = FLOOR_H - SLAB_T;                  // inaltimea libera 2,7 m
const FRONT_Z = HD - BALCONY_D;                  // fata peretelui spre mare: 6,6
const REAR_Z = HD - REVEAL;                      // fata peretelui din spate: 7,9
const ROOF_Y = GROUND_H + FLOORS * FLOOR_H + TECH_H;
const p2 = (n) => String(n).padStart(2, '0');

let seed = 7;
const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const rr = (a, b) => a + (b - a) * rnd();
const lin = (hex) => new THREE.Color(hex).toArray(); // sRGB -> liniar
const shade = (hex, k) => lin(hex).map((v) => Math.min(1, v * k));
const mix = (a, b, t) => { const A = lin(a), B = lin(b); return A.map((v, i) => v + (B[i] - v) * t); };

/* ───────────── CONSTRUCTOR DE GEOMETRIE ───────────── */
class Geo {
  constructor() { this.p = []; this.n = []; this.uv = []; this.c = []; this.i = []; this.col = [1, 1, 1]; this.uvm = 1; }
  color(c) { this.col = typeof c === 'string' ? lin(c) : c; return this; }
  v(p, n, uv, c) {
    this.p.push(...p); this.n.push(...n); this.c.push(...(c ?? this.col));
    if (!uv) { const a = n.map(Math.abs); uv = a[1] >= a[0] && a[1] >= a[2] ? [p[0], p[2]] : a[0] > a[2] ? [p[2], p[1]] : [p[0], p[1]]; uv = uv.map((x) => x * this.uvm); }
    this.uv.push(...uv); return this.p.length / 3 - 1;
  }
  static nrm(a, b, c) { const u = b.map((x, i) => x - a[i]), w = c.map((x, i) => x - a[i]); const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(...n); return n.map((x) => x / l); }
  tri(a, b, c, cols) { const n = Geo.nrm(a, b, c); const k = [a, b, c].map((p, i) => this.v(p, n, null, cols?.[i])); this.i.push(...k); return this; }
  quad(a, b, c, d, uvs, cols) { const n = Geo.nrm(a, b, c); const k = [a, b, c, d].map((p, i) => this.v(p, n, uvs?.[i], cols?.[i])); this.i.push(k[0], k[1], k[2], k[0], k[2], k[3]); return this; }
  // plan pentru texturi: UV 0..1, conventia glTF (v = 0 sus)
  plane(o, right, up, w, h) {
    const P = (s, t) => o.map((x, i) => x + right[i] * s * w / 2 + up[i] * t * h / 2);
    return this.quad(P(-1, -1), P(1, -1), P(1, 1), P(-1, 1), [[0, 1], [1, 1], [1, 0], [0, 0]]);
  }
  prism(poly, y0, y1, { top = true, bottom = true, skip = [] } = {}) {
    let a = 0; poly.forEach((q, i) => { const r = poly[(i + 1) % poly.length]; a += q[0] * r[1] - r[0] * q[1]; });
    if (a > 0) poly = [...poly].reverse();
    const N = poly.length;
    for (let i = 0; i < N; i++) { if (skip.includes(i)) continue; const q = poly[i], r = poly[(i + 1) % N]; this.quad([q[0], y0, q[1]], [r[0], y0, r[1]], [r[0], y1, r[1]], [q[0], y1, q[1]]); }
    const cap = (y, up) => { const k = poly.map((q) => this.v([q[0], y, q[1]], [0, up ? 1 : -1, 0])); for (let i = 1; i < N - 1; i++) up ? this.i.push(k[0], k[i], k[i + 1]) : this.i.push(k[0], k[i + 1], k[i]); };
    if (top) cap(y1, true); if (bottom) cap(y0, false);
    return this;
  }
  box(x0, y0, z0, x1, y1, z1, s = '') { // s: fete omise, dintre x X y Y z Z
    const has = (k) => !s.includes(k);
    if (has('Z')) this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
    if (has('z')) this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
    if (has('X')) this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
    if (has('x')) this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
    if (has('Y')) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
    if (has('y')) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
    return this;
  }
  // cutie cu muchii tesite (perne, saltele)
  soft(x0, y0, z0, x1, y1, z1, b) {
    const g = new Geo(); g.col = this.col;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2, h = [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2];
    const V = (s, ax) => s.map((k, i) => [cx, cy, cz][i] + k * (i === ax ? h[i] : h[i] - b));
    const face = (pts) => { let n = Geo.nrm(pts[0], pts[1], pts[2]); const m = [0, 1, 2].map((i) => pts.reduce((q, p) => q + p[i], 0) / pts.length - [cx, cy, cz][i]); if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0) pts = pts.reverse(); pts.length === 4 ? g.quad(...pts) : g.tri(...pts); };
    for (let a = 0; a < 3; a++) { const u = (a + 1) % 3, w = (a + 2) % 3;
      for (const s of [-1, 1]) face([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const k = []; k[a] = s; k[u] = i; k[w] = j; return V(k, a); }));
      for (const s of [-1, 1]) for (const t of [-1, 1]) { const k = (q) => { const r = []; r[a] = q; r[u] = s; r[w] = t; return r; }; face([V(k(-1), u), V(k(1), u), V(k(1), w), V(k(-1), w)]); } }
    for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) face([V([i, j, k], 0), V([i, j, k], 1), V([i, j, k], 2)]);
    return this.add(g);
  }
  // corp de rotatie; profil [[r,y],...] de jos in sus
  lathe(cx, cz, prof, n = 12, { cap0 = true, cap1 = true, flat = false } = {}) {
    for (let k = 0; k < prof.length - 1; k++) {
      const [r0, y0] = prof[k], [r1, y1] = prof[k + 1], l = Math.hypot(r1 - r0, y1 - y0), ny = (r0 - r1) / l, nr = (y1 - y0) / l;
      for (let j = 0; j < n; j++) {
        const a = (j / n) * 2 * Math.PI, b = ((j + 1) / n) * 2 * Math.PI, m = (a + b) / 2;
        const P = (r, y, t) => [cx + r * Math.sin(t), y, cz + r * Math.cos(t)], N = (t) => { const q = flat ? m : t; return [Math.sin(q) * nr, ny, Math.cos(q) * nr]; };
        const q = [];
        if (r0 > 1e-5) q.push([P(r0, y0, a), N(a)], [P(r0, y0, b), N(b)]); else q.push([P(0, y0, 0), N(m)]);
        if (r1 > 1e-5) q.push([P(r1, y1, b), N(b)], [P(r1, y1, a), N(a)]); else q.push([P(0, y1, 0), N(m)]);
        const id = q.map(([p, nn]) => this.v(p, nn)); this.i.push(id[0], id[1], id[2]); if (id.length === 4) this.i.push(id[0], id[2], id[3]);
      }
    }
    const cap = (r, y, up) => { if (r < 1e-5) return; const k = []; for (let j = 0; j < n; j++) { const t = (j / n) * 2 * Math.PI; k.push(this.v([cx + r * Math.sin(t), y, cz + r * Math.cos(t)], [0, up ? 1 : -1, 0])); } for (let j = 1; j < n - 1; j++) up ? this.i.push(k[0], k[j], k[j + 1]) : this.i.push(k[0], k[j + 1], k[j]); };
    if (cap0) cap(prof[0][0], prof[0][1], false); if (cap1) cap(prof.at(-1)[0], prof.at(-1)[1], true);
    return this;
  }
  cyl(cx, cz, y0, y1, r, n = 12, o) { return this.lathe(cx, cz, [[r, y0], [r, y1]], n, o); }
  add(g, m) {
    const b = this.p.length / 3, flip = m && m.determinant() < 0, nm = m && new THREE.Matrix3().getNormalMatrix(m), v = new THREE.Vector3();
    for (let k = 0; k < g.p.length; k += 3) {
      if (m) { v.fromArray(g.p, k).applyMatrix4(m); this.p.push(v.x, v.y, v.z); v.fromArray(g.n, k).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z); }
      else { this.p.push(g.p[k], g.p[k + 1], g.p[k + 2]); this.n.push(g.n[k], g.n[k + 1], g.n[k + 2]); }
    }
    for (const x of g.uv) this.uv.push(x); for (const x of g.c) this.c.push(x);
    for (let k = 0; k < g.i.length; k += 3) flip ? this.i.push(b + g.i[k], b + g.i[k + 2], b + g.i[k + 1]) : this.i.push(b + g.i[k], b + g.i[k + 1], b + g.i[k + 2]);
    return this;
  }
}
const M = (x = 0, y = 0, z = 0, ry = 0, rx = 0, s = 1, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(s, s, s));
const MIRROR = new THREE.Matrix4().makeScale(-1, 1, 1);
const mirrored = (g) => new Geo().add(g, MIRROR);

/* conturul turnului (octogon), decalat cu d */
const oct = (d = 0) => {
  const x = HW + d, z = HD + d, k = HW + HD - CHAMFER + d * Math.SQRT2;
  return [[-(k - z), z], [k - z, z], [x, k - x], [x, -(k - x)], [k - z, -z], [-(k - z), -z], [-x, -(k - x)], [-x, k - x]];
};
function ring(g, dOut, dIn, y0, y1, inner = false) {
  const o = oct(dOut), i = oct(dIn);
  for (let k = 0; k < 8; k++) {
    const a = o[k], b = o[(k + 1) % 8], c = i[k], d = i[(k + 1) % 8];
    g.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]);
    g.quad([a[0], y1, a[1]], [b[0], y1, b[1]], [d[0], y1, d[1]], [c[0], y1, c[1]]);
    g.quad([c[0], y0, c[1]], [d[0], y0, d[1]], [b[0], y0, b[1]], [a[0], y0, a[1]]);
    if (inner) g.quad([d[0], y0, d[1]], [c[0], y0, c[1]], [c[0], y1, c[1]], [d[0], y1, d[1]]);
  }
  return g;
}

/* ───────────── TEXTURI PROCEDURALE (comune, 1024 px, WebP) ───────────── */
const TS = 1024;
function lattice(per, s) { const a = new Float32Array(per * per); let q = s * 9973 + 11; for (let i = 0; i < a.length; i++) { q = (Math.imul(q, 1664525) + 1013904223) | 0; a[i] = (q >>> 8) / 16777216; } return a; }
function fbm(per, oct_, s) {
  const out = new Float32Array(TS * TS); let amp = 1, tot = 0;
  for (let o = 0; o < oct_; o++) { const n = per << o, L = lattice(n, s + o * 17), k = n / TS; tot += amp;
    for (let y = 0; y < TS; y++) { const fy = y * k, y0 = fy | 0, ty = fy - y0, sy = ty * ty * (3 - 2 * ty), r0 = y0 * n, r1 = ((y0 + 1) % n) * n;
      for (let x = 0; x < TS; x++) { const fx = x * k, x0 = fx | 0, tx = fx - x0, sx = tx * tx * (3 - 2 * tx), x1 = (x0 + 1) % n; const a = L[r0 + x0] + (L[r0 + x1] - L[r0 + x0]) * sx, b = L[r1 + x0] + (L[r1 + x1] - L[r1 + x0]) * sx; out[y * TS + x] += amp * (a + (b - a) * sy); } }
    amp *= 0.5; }
  for (let i = 0; i < out.length; i++) out[i] /= tot; return out;
}
const toWebp = (f) => { const b = Buffer.alloc(TS * TS * 3); for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) { const c = f(x, y); const i = (y * TS + x) * 3; for (let k = 0; k < 3; k++) b[i + k] = Math.max(0, Math.min(255, Math.round(c[k]))); } return sharp(b, { raw: { width: TS, height: TS, channels: 3 } }).webp({ quality: 82 }).toBuffer(); };
async function makeTextures() {
  const big = fbm(3, 5, 1), fine = fbm(64, 3, 2), mid = fbm(12, 4, 3);
  const slabs = lattice(16, 5), planks = lattice(16, 9);
  const stone = await toWebp((x, y) => { // dale 0,8 x 0,8 m, tesute; repetare 6,4 m
    const c = 128, row = (y / c) | 0, xx = (x + (row % 2) * 64) % TS, col = (xx / c) | 0, dx = Math.min(xx % c, c - (xx % c)), dy = Math.min(y % c, c - (y % c));
    const j = Math.min(dx, dy) < 1.6 ? 0.8 : 1, k = j * (0.93 + 0.06 * slabs[row * 16 + col] + 0.07 * (big[y * TS + x] - 0.5) + 0.05 * (fine[y * TS + x] - 0.5)); return [250 * k, 243 * k, 230 * k]; });
  const wood = await toWebp((x, y) => { // 16 scanduri de 0,14 m
    const w = 64, i = (x / w) | 0, d = Math.min(x % w, w - (x % w)), g = fine[((y >> 3) * TS + ((x * 3) % TS)) % (TS * TS)], m = mid[(((y + i * 211) % TS) >> 2) * TS + x];
    const k = (d < 2 ? 0.55 : 1) * (0.83 + 0.14 * planks[i] + 0.12 * (g - 0.5) + 0.14 * (m - 0.5)); return [255 * k, 249 * k, 240 * k]; });
  const sand = await toWebp((x, y) => { const i = y * TS + x, k = 0.93 + 0.1 * (big[i] - 0.5) + 0.12 * (fine[i] - 0.5) + 0.06 * (mid[i] - 0.5); return [255 * k, 251 * k, 243 * k]; });
  const w1 = fbm(7, 4, 21), H = (x, y) => { const v = w1[((y + TS) % TS) * TS + ((x + TS) % TS)]; return 1 - Math.abs(2 * v - 1); };
  const water = await toWebp((x, y) => { const dx = (H(x + 2, y) - H(x - 2, y)) * 5, dy = (H(x, y + 2) - H(x, y - 2)) * 5, l = Math.hypot(dx, dy, 1); return [127.5 + 127.5 * (-dx / l), 127.5 + 127.5 * (dy / l), 127.5 + 127.5 / l]; });
  return { stone, wood, sand, water };
}

/* ───────────── DOCUMENT glTF ───────────── */
const doc = new Document();
const buf = doc.createBuffer();
const scene = doc.createScene('hotel_radu');
doc.getRoot().setDefaultScene(scene);
doc.getRoot().getAsset().generator = 'genereaza_hotel.mjs';
const xInst = doc.createExtension(EXTMeshGPUInstancing).setRequired(true);
const xEmi = doc.createExtension(KHRMaterialsEmissiveStrength);
doc.createExtension(EXTTextureWebP).setRequired(true);
const texBytes = await makeTextures(), tex = {};
for (const k in texBytes) tex[k] = doc.createTexture(`tex_${k}`).setImage(texBytes[k]).setMimeType('image/webp');

const names = [];
function node(parent, name, { mesh, pos, ry, extras } = {}) {
  const n = doc.createNode(name); if (mesh) n.setMesh(mesh); if (pos) n.setTranslation(pos);
  if (ry) n.setRotation([0, Math.sin(ry / 2), 0, Math.cos(ry / 2)]); if (extras) n.setExtras(extras);
  parent.addChild(n); names.push(name); return n;
}
function material(name, { color = '#ffffff', rough = 0.7, metal = 0, alpha = 1, emissive, map, nmap, nscale = 1, double = false } = {}) {
  const m = doc.createMaterial(name).setBaseColorFactor([...lin(color), alpha]).setRoughnessFactor(rough).setMetallicFactor(metal).setDoubleSided(double);
  if (alpha < 1) m.setAlphaMode('BLEND');
  if (emissive) m.setEmissiveFactor(lin(emissive)).setExtension('KHR_materials_emissive_strength', xEmi.createEmissiveStrength().setEmissiveStrength(0));
  const smp = (i) => i.setMinFilter(TextureInfo.MinFilter.LINEAR_MIPMAP_LINEAR).setMagFilter(TextureInfo.MagFilter.LINEAR);
  if (map) { m.setBaseColorTexture(map); smp(m.getBaseColorTextureInfo()); }
  if (nmap) { m.setNormalTexture(nmap).setNormalScale(nscale); smp(m.getNormalTextureInfo()); }
  return m;
}
const acc = (arr, type) => doc.createAccessor().setType(type).setArray(arr).setBuffer(buf);
/** geometrie -> accesori refolosibili; uv/culori doar unde se folosesc */
function geom(g, { uv = false, color = false } = {}) {
  const nv = g.p.length / 3, o = { idx: acc(nv < 65536 ? new Uint16Array(g.i) : new Uint32Array(g.i), 'SCALAR'), pos: acc(new Float32Array(g.p), 'VEC3'), nor: acc(new Float32Array(g.n), 'VEC3') };
  if (uv) o.uv = acc(new Float32Array(g.uv), 'VEC2');
  if (color) { const c = new Uint16Array(nv * 4); for (let i = 0; i < nv; i++) { for (let k = 0; k < 3; k++) c[i * 4 + k] = Math.round(Math.max(0, Math.min(1, g.c[i * 3 + k])) * 65535); c[i * 4 + 3] = 65535; } o.col = acc(c, 'VEC4').setNormalized(true); }
  return o;
}
function mesh(o, mat) { // numele ramane gol: altfel GLTFLoader ar adauga sufixe la numele nodurilor
  const p = doc.createPrimitive().setIndices(o.idx).setAttribute('POSITION', o.pos).setAttribute('NORMAL', o.nor).setMaterial(mat);
  if (o.uv) p.setAttribute('TEXCOORD_0', o.uv); if (o.col) p.setAttribute('COLOR_0', o.col);
  return doc.createMesh().addPrimitive(p);
}
const put = (parent, name, g, mat, o = {}) => node(parent, name, { ...o, mesh: mesh(geom(g, { uv: o.uv, color: o.color }), mat) });
const colored = (parent, name, g, mat, o = {}) => put(parent, name, g, mat, { ...o, color: true });
function instanced(parent, name, m, list, extras) { // list: [{t:[x,y,z], ry}]
  const T = new Float32Array(list.flatMap((l) => l.t)), R = new Float32Array(list.flatMap((l) => [0, Math.sin((l.ry ?? 0) / 2), 0, Math.cos((l.ry ?? 0) / 2)]));
  return node(parent, name, { mesh: m, extras }).setExtension('EXT_mesh_gpu_instancing', xInst.createInstancedMesh().setAttribute('TRANSLATION', acc(T, 'VEC3')).setAttribute('ROTATION', acc(R, 'VEC4')));
}

const MAT = {
  slab: material('concrete_slab', { color: C.slab, rough: 0.8 }),
  painted: material('painted_matte', { rough: 0.75 }),             // culoarea vine din vertecsi
  fabric: material('fabric_double', { rough: 0.9, double: true }),
  wall: material('wall_white', { color: C.white, rough: 0.35 }),
  metal: material('metal_pearl', { color: C.pearl, rough: 0.35, metal: 0.25 }),
  frame: material('frame_anthracite', { color: C.anth, rough: 0.45, metal: 0.4 }),
  railGlass: material('rail_glass', { color: C.railGlass, rough: 0.06, alpha: 0.35 }),
  bigGlass: material('lobby_glass', { color: '#A9C9CC', rough: 0.05, alpha: 0.28 }),
  darkGlass: material('dark_glass', { color: '#35505C', rough: 0.08, metal: 0.3 }),
  navy: material('band_navy', { color: C.navy, rough: 0.4 }),
  sandstone: material('corner_sand', { color: C.sand, rough: 0.6 }),
  roof: material('roof_grey', { color: C.roof, rough: 0.95 }),
  label: material('room_label', { color: C.white, rough: 0.5 }),
  plate: material('room_type_plate', { color: C.sand, rough: 0.5 }),
  sign: material('floor_sign_plate', { color: C.navy, rough: 0.45 }),
  stone: material('stone_paving', { rough: 0.8, map: tex.stone }),
  wood: material('wood_deck', { rough: 0.7, map: tex.wood }),
  sand: material('sand', { rough: 0.95, map: tex.sand }),
  sea: material('sea_water', { rough: 0.16, nmap: tex.water, nscale: 0.45 }),
  poolWater: material('pool_water', { color: '#62D6CE', rough: 0.05, alpha: 0.8 }),
  poolTile: material('pool_tile', { color: C.turq, rough: 0.35 }),
};

/* ───────────── CAMERELE ─────────────
 * Coordonate locale: originea in centrul podelei camerei, +Z = spre exterior.
 * Camerele pare sunt oglindite (usile stau perechi). `end` = camera de la capatul fatadei. */
const FR = { z0: CORRIDOR_W / 2, z1: FRONT_Z }, RE = { z0: CORRIDOR_W / 2, z1: REAR_Z };
for (const s of [FR, RE]) { s.zc = (s.z0 + s.z1) / 2; s.h = (s.z1 - s.z0) / 2; }
const cut = { gz: oct(-REVEAL)[2][1] - RE.zc, fx: 0 }; cut.fx = -(oct(-REVEAL)[1][0] - (HW - ROOM_W / 2)); // coltul tesit in camera de capat din spate
const T = 0.2, TP = 0.05, L = -ROOM_W / 2, R = ROOM_W / 2, OUTX = L + REVEAL;

function bodyFront(end) {
  const g = new Geo(), h = FR.h, xl = end ? OUTX : L;
  g.box(xl, 0, h - T, 0.3, CLEAR, h, 'y').box(0.3, 2.2, h - T, R, CLEAR, h, 'xX');          // panou lateral + buiandrug
  g.box(xl, 0, -h, R, CLEAR, -h + 0.1, 'y');                                               // perete spre coridor
  g.box(xl, 0, -h + 0.1, end ? OUTX + T : L + TP, CLEAR, h - T, 'yzZ').box(R - TP, 0, -h + 0.1, R, CLEAR, h - T, 'yz');
  g.quad([xl, 0.015, h - T], [R, 0.015, h - T], [R, 0.015, -h + 0.1], [xl, 0.015, -h + 0.1]);  // pardoseala
  return g;
}
const WIN = { mid: [-0.8, 0.8], end: [0.2, 1.4] };
function bodyRear(end) {
  const g = new Geo(), h = RE.h, [a, b] = end ? WIN.end : WIN.mid, xl = end ? cut.fx : L;
  g.box(xl, 0, h - T, a, CLEAR, h, 'y').box(b, 0, h - T, R, CLEAR, h, 'y').box(a, 0, h - T, b, 0.9, h, 'yxX').box(a, 2.2, h - T, b, CLEAR, h, 'xX');
  g.box(end ? OUTX : L, 0, -h, R, CLEAR, -h + 0.1, 'y').box(R - TP, 0, -h + 0.1, R, CLEAR, h - T, 'yz');
  if (!end) { g.box(L, 0, -h + 0.1, L + TP, CLEAR, h - T, 'yz'); g.quad([L, 0.015, h - T], [R, 0.015, h - T], [R, 0.015, -h + 0.1], [L, 0.015, -h + 0.1]); }
  else {
    const q = T * (Math.SQRT2 - 1);
    g.prism([[OUTX, -h + 0.1], [OUTX, cut.gz], [OUTX + T, cut.gz - q], [OUTX + T, -h + 0.1]], 0, CLEAR, { bottom: false });
    g.prism([[OUTX, cut.gz], [cut.fx, h], [cut.fx + q, h - T], [OUTX + T, cut.gz - q]], 0, CLEAR, { bottom: false });
    g.prism([[OUTX, -h + 0.1], [OUTX, cut.gz], [cut.fx, h], [R, h - T], [R, -h + 0.1]], -0.01, 0.015, { bottom: false, skip: [0, 1, 2, 3, 4] });
  }
  return g;
}
const pane = (x0, x1, y0, y1, z) => new Geo().quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]).quad([x1, y0, z - 0.02], [x0, y0, z - 0.02], [x0, y1, z - 0.02], [x1, y1, z - 0.02]);
const label = (cx, cy, z, w) => new Geo().plane([cx, cy, z], [1, 0, 0], [0, 1, 0], w, w * 0.4); // raport 2,5:1 peste tot

const VAR = { // 4 variante de camera, fiecare si oglindita
  Fm: { body: bodyFront(false), glass: pane(0.3, 1.5, 0, 2.2, FR.h - 0.08), label: label(-0.6, 1.72, FR.h + 0.02, 1.8), type: label(-1.225, 2.36, FR.h + 0.02, 0.45) },
  Fe: { body: bodyFront(true), glass: pane(0.3, 1.5, 0, 2.2, FR.h - 0.08), label: label(-0.55, 1.72, FR.h + 0.02, 1.7), type: label(-1.125, 2.36, FR.h + 0.02, 0.45) },
  Rm: { body: bodyRear(false), glass: pane(...WIN.mid, 0.9, 2.2, RE.h - 0.08), label: label(0, 0.44, RE.h + 0.02, 1.8), type: label(-0.575, 2.46, RE.h + 0.02, 0.45) },
  Re: { body: bodyRear(true), glass: pane(...WIN.end, 0.9, 2.2, RE.h - 0.08), label: label(0.8, 0.44, RE.h + 0.02, 1.2), type: label(0.425, 2.46, RE.h + 0.02, 0.45) },
};
const flipU = (g) => { const m = mirrored(g); for (let i = 0; i < m.uv.length; i += 2) m.uv[i] = 1 - m.uv[i]; return m; };
for (const k of Object.keys(VAR)) VAR[k + 'x'] = { body: mirrored(VAR[k].body), glass: mirrored(VAR[k].glass), label: flipU(VAR[k].label), type: flipU(VAR[k].type) };
const lampG = new Geo().lathe(0, 0, [[0.13, -0.03], [0.15, 0]], 12, { cap1: false });
const A = { light: geom(lampG) };
for (const k in VAR) A[k] = { body: geom(VAR[k].body), glass: geom(VAR[k].glass), label: mesh(geom(VAR[k].label, { uv: true }), MAT.label), type: mesh(geom(VAR[k].type, { uv: true }), MAT.plate) };

/* mobilier: un singur mesh pe tip de camera, instantiat */
function furniture(rear) {
  const g = new Geo(), h = (rear ? RE : FR).h, b0 = -h + 0.12, bedZ = rear ? -0.7 : -0.28;
  // x incepe la -1,38: in camerele de capat peretele exterior are fata la -1,4 si mobila nu trebuie sa-l atinga
  g.color('#F2EFEA').box(-1.38, 0.015, b0, 0.22, 2.45, b0 + 2.0, 'y');                                  // baie 2,0 x 1,6
  g.color(C.walnut).box(0.22, 0.02, b0 + 0.55, 0.25, 2.1, b0 + 1.35, 'yx');                            // usa baii
  g.color('#DCCFB8').box(-0.9, 0.02, bedZ - 0.35, 1.3, 0.03, bedZ + 1.95, 'yxXzZ');                     // covor
  g.color(C.canvas).box(-1.38, 0.02, bedZ - 0.38, -1.16, 1.15, bedZ + 1.98, 'y');                       // tablie tapitata
  g.color(C.canvas).box(-1.16, 0.08, bedZ, 0.83, 0.3, bedZ + 1.6, 'xyY');                               // pat 2,0 x 1,6 x 0,5
  g.color('#FBF9F4').box(-1.16, 0.3, bedZ - 0.01, 0.84, 0.5, bedZ + 1.61, 'xy');
  g.color(C.sand).box(0.15, 0.36, bedZ - 0.025, 0.855, 0.515, bedZ + 1.625, 'y');                       // cuvertura
  g.color('#FFFFFF').box(-1.1, 0.5, bedZ + 0.1, -0.66, 0.62, bedZ + 0.74, 'y').box(-1.1, 0.5, bedZ + 0.86, -0.66, 0.62, bedZ + 1.5, 'y');
  g.color(C.wood).box(-1.16, 0.02, bedZ - 0.36, -0.76, 0.48, bedZ - 0.05, 'xy').box(-1.16, 0.02, bedZ + 1.65, -0.76, 0.48, bedZ + 1.96, 'xy');
  const desk = new Geo().color(C.wood).box(-0.6, 0.71, -0.24, 0.6, 0.75, 0.24).box(-0.6, 0.02, -0.22, -0.56, 0.71, 0.22, 'yY').box(0.56, 0.02, -0.22, 0.6, 0.71, 0.22, 'yY');
  const arm = new Geo().color('#A9BEC6').box(-0.4, 0.02, -0.4, 0.4, 0.42, 0.4, 'y').box(-0.4, 0.42, -0.4, 0.4, 0.82, -0.2, 'y').box(-0.4, 0.42, -0.2, -0.27, 0.6, 0.38, 'yz').box(0.27, 0.42, -0.2, 0.4, 0.6, 0.38, 'yz');
  if (rear) { g.add(desk, M(0.8, 0, h - 0.48)); g.add(arm, M(-0.52, 0, 1.72, 0.5)); }
  else { g.add(desk, M(-0.76, 0, h - 0.48)); g.add(arm, M(0.98, 0, h - 0.92, -2.3)); }
  const cz = h - 0.26, xs = rear ? [1.12, 1.4] : [0.02, 0.44], N = 4;                                    // draperie cu falduri
  g.color('#F7F1E4');
  for (let i = 0; i < N; i++) { const X = (k) => xs[0] + (xs[1] - xs[0]) * k / N, Z = (k) => cz - (k % 2) * 0.06, P = (k, y) => [X(k), y, Z(k)]; g.quad(P(i, 0.06), P(i + 1, 0.06), P(i + 1, 2.6), P(i, 2.6)); const Q = (k, y) => [X(k), y, Z(k) - 0.012]; g.quad(Q(i + 1, 0.06), Q(i, 0.06), Q(i, 2.6), Q(i + 1, 2.6)); }
  return g;
}
const FURN = {}; for (const r of ['F', 'R']) { const g = furniture(r === 'R'); FURN[r] = mesh(geom(g, { color: true }), MAT.painted); FURN[r + 'x'] = mesh(geom(mirrored(g), { color: true }), MAT.painted); }

/* piese comune pe etaj: rame, balustrade, plinte */
const roomX = (i) => (i + 0.5) * ROOM_W - HW;
function eachRoom(fn) { for (const rear of [false, true]) for (let i = 0; i < ROOMS_PER_SIDE; i++) {
  const mir = i % 2 === (ROOMS_PER_SIDE % 2 ? (i > ROOMS_PER_SIDE / 2 ? 0 : 1) : 1) || i === ROOMS_PER_SIDE - 1, end = i === 0 || i === ROOMS_PER_SIDE - 1, x = roomX(i), s = rear ? RE : FR;
  fn({ rear, i, mir, end, num: i + 1 + (rear ? ROOMS_PER_SIDE : 0), pos: rear ? [-x, 0, -s.zc] : [x, 0, s.zc], ry: rear ? Math.PI : 0, s }); } }

function facadeParts() {
  const frames = new Geo(), rails = new Geo(), rg = new Geo(), f = 0.055;
  eachRoom(({ rear, mir, end, pos, ry, s }) => {
    const g = new Geo(), z1 = s.h - 0.03, z0 = s.h - 0.15;
    if (!rear) g.box(0.3, 0, z0, 0.3 + f, 2.2, z1, 'yY').box(R - f, 0, z0, R, 2.2, z1, 'yY').box(0.3 + f, 2.2 - f, z0, R - f, 2.2, z1, 'xX').box(0.88, 0, z0 + 0.02, 0.92, 2.2 - f, z1, 'yY');
    else { const [a, b] = end ? WIN.end : WIN.mid; g.box(a, 0.9, z0, a + f, 2.2, z1).box(b - f, 0.9, z0, b, 2.2, z1).box(a + f, 2.2 - f, z0, b - f, 2.2, z1, 'xX').box(a - 0.04, 0.86, z0, b + 0.04, 0.9 + f, s.h + 0.06).box((a + b) / 2 - 0.02, 0.9 + f, z0 + 0.02, (a + b) / 2 + 0.02, 2.2 - f, z1, 'yY'); }
    const m = M(...pos, ry); if (mir) m.multiply(MIRROR); frames.add(g, m);
  });
  // balustrada spre mare: urmeaza muchia placii, inclusiv tesitura
  const e = oct(-0.06), path = [[-HW + 0.06, FRONT_Z], e[7], e[0], e[1], e[2], [HW - 0.06, FRONT_Z]];
  for (let k = 1; k < 4; k++) {
    const a = path[k], b = path[k + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), ry = -Math.atan2(b[1] - a[1], b[0] - a[0]), m = M(a[0], 0, a[1], ry);
    const g = new Geo(); g.box(0, 1.04, -0.03, len, 1.09, 0.03); g.box(0, 0.03, -0.02, len, 0.07, 0.02, 'y');
    const n = Math.max(1, Math.round(len / 1.5)); for (let i = 0; i <= n; i++) { const x = Math.min(len - 0.02, Math.max(0.02, len * i / n)); g.box(x - 0.018, 0, -0.018, x + 0.018, 1.04, 0.018, 'yY'); }
    rails.add(g, m);
    const nn = Math.max(1, Math.round(len / 3)), q = new Geo(); for (let i = 0; i < nn; i++) { const x0 = len * i / nn + 0.03, x1 = len * (i + 1) / nn - 0.03; q.quad([x0, 0.1, 0.006], [x1, 0.1, 0.006], [x1, 1.02, 0.006], [x0, 1.02, 0.006]).quad([x1, 0.1, -0.006], [x0, 0.1, -0.006], [x0, 1.02, -0.006], [x1, 1.02, -0.006]); }
    rg.add(q, m);
  }
  for (let i = 1; i < ROOMS_PER_SIDE; i++) { const x = -HW + i * ROOM_W; rails.box(x - 0.04, 0, FRONT_Z, x + 0.04, 1.95, HD - 0.16, 'yz'); } // despartitoare de balcon
  // capetele coridorului: fanta de sticla cu lamele verticale
  for (const s of [-1, 1]) { const x = s * (HW - REVEAL); for (const z of [-0.95, 0.95]) frames.box(Math.min(x, x + s * 0.07), 0, z - 0.05, Math.max(x, x + s * 0.07), CLEAR, z + 0.05, 'yY'); frames.box(Math.min(x, x + s * 0.05), 1.0, -0.9, Math.max(x, x + s * 0.05), 1.05, 0.9); }
  return { frames: mesh(geom(frames), MAT.frame), rails: mesh(geom(rails), MAT.metal), rg: mesh(geom(rg), MAT.railGlass) };
}
const FP = facadeParts();
const slabMesh = mesh(geom(new Geo().prism(oct(0), -SLAB_T, 0)), MAT.slab);
const corridorMesh = mesh(geom(new Geo().color(C.slab).box(-HW + REVEAL + 0.02, 0, -CORRIDOR_W / 2, HW - REVEAL - 0.02, CLEAR, CORRIDOR_W / 2, 'y'), { color: true }), MAT.painted);
const gx = HW - REVEAL + 0.005;
const gableGlass = mesh(geom(new Geo().quad([gx, 0, 0.9], [gx, 0, -0.9], [gx, CLEAR, -0.9], [gx, CLEAR, 0.9]).quad([-gx, 0, -0.9], [-gx, 0, 0.9], [-gx, CLEAR, 0.9], [-gx, CLEAR, -0.9])), MAT.darkGlass);
const signG = new Geo(); for (const s of [1, -1]) for (const z of [5.2, -5.2]) signG.plane([s * (HW - REVEAL + 0.025), 1.75, z], [0, 0, -s], [0, 1, 0], 1.5, 0.6);
const signMesh = mesh(geom(signG, { uv: true }), MAT.sign);
const bandGeo = geom(ring(new Geo(), 0.05, -0.02, -0.35, 0.05, true)), ledGeo = geom(ring(new Geo(), 0.075, 0.04, -0.165, -0.135));

const shared = MATERIALS === 'shared' ? { body: material('room_body', { color: C.white, rough: 0.35 }), glass: material('room_glass', { color: '#6F9DAB', rough: 0.05, alpha: 0.42, emissive: C.warm }), light: material('room_light', { color: C.warm, rough: 0.4, emissive: C.warm }) } : null;

/* ───────────── TURNUL ───────────── */
const hotel = doc.createNode('hotel'); scene.addChild(hotel); names.push('hotel');
const floors = [];
for (let f = 1; f <= FLOORS; f++) {
  const F = `floor_${p2(f)}`, fl = node(hotel, F, { pos: [0, GROUND_H + (f - 1) * FLOOR_H, 0], extras: { floor: f } }); floors.push(fl);
  node(fl, `${F}_slab`, { mesh: slabMesh }); node(fl, `${F}_corridor`, { mesh: corridorMesh }); node(fl, `${F}_sign`, { mesh: signMesh });
  node(fl, `${F}_frames`, { mesh: FP.frames }); node(fl, `${F}_railing`, { mesh: FP.rails }); node(fl, `${F}_railing_glass`, { mesh: FP.rg }); node(fl, `${F}_gable_glass`, { mesh: gableGlass });
  if (f % BAND_EVERY === 0) { node(fl, `${F}_band`, { mesh: mesh(bandGeo, MAT.navy) }); node(fl, `${F}_led`, { mesh: mesh(ledGeo, material(`${F}_led`, { color: '#2A6FA8', rough: 0.4, emissive: C.led })) }); }
  const inst = { F: [], Fx: [], R: [], Rx: [] }, ids = { F: [], Fx: [], R: [], Rx: [] };
  eachRoom(({ rear, mir, end, num, pos, ry }) => {
    const id = `room_${p2(f)}${p2(num)}`, k = (rear ? 'R' : 'F') + (end ? 'e' : 'm') + (mir ? 'x' : ''), a = A[k];
    const room = node(fl, id, { pos, ry, extras: { room: `${p2(f)}${p2(num)}`, floor: f, side: rear ? 'land' : 'sea' } });
    node(room, `${id}_body`, { mesh: mesh(a.body, shared?.body ?? material(`${id}_body`, { color: C.white, rough: 0.35 })) });
    node(room, `${id}_glass`, { mesh: mesh(a.glass, shared?.glass ?? material(`${id}_glass`, { color: '#6F9DAB', rough: 0.05, alpha: 0.42, emissive: C.warm })) });
    node(room, `${id}_label`, { mesh: a.label }); node(room, `${id}_type`, { mesh: a.type });
    node(room, `${id}_light`, { mesh: mesh(A.light, shared?.light ?? material(`${id}_light`, { color: C.warm, rough: 0.4, emissive: C.warm })), pos: [rear && !end ? 0 : mir ? -0.75 : 0.75, CLEAR - 0.005, rear ? 1.7 : 1.1] });
    const q = (rear ? 'R' : 'F') + (mir ? 'x' : ''); inst[q].push({ t: pos, ry }); ids[q].push(id);
  });
  const nm = { F: 'front_a', Fx: 'front_b', R: 'rear_a', Rx: 'rear_b' };
  for (const q in inst) instanced(fl, `${F}_furniture_${nm[q]}`, FURN[q], inst[q], { instanceRooms: ids[q] });
}

/* stalpii de colt si LED-urile lor: pivot la sol, deci scale.y ii intinde odata cu vederea explodata */
const cm = [[-1, 1], [1, 1], [1, -1], [-1, -1]], colX = HW - CHAMFER / 2 - 0.05, colZ = HD - CHAMFER / 2 - 0.05;
cm.forEach(([sx, sz], i) => {
  const ry = Math.atan2(sx, sz), at = [sx * colX, 0, sz * colZ];
  put(hotel, `corner_column_${p2(i + 1)}`, new Geo().box(-0.25, 0, -0.25, 0.25, ROOF_Y, 0.25), MAT.sandstone, { pos: at, ry });
  put(hotel, `corner_led_${p2(i + 1)}`, new Geo().box(-0.1, 0, 0.25, 0.1, ROOF_Y, 0.275, 'z'), material(`corner_led_${p2(i + 1)}`, { color: '#DCE9F2', rough: 0.35, emissive: C.led }), { pos: at, ry });
});

/* ───────────── MESE, UMBRELE ───────────── */
function tableSet() {
  const g = new Geo(); g.color('#F6F2EA').cyl(0, 0, 0.72, 0.76, 0.45, 14); g.color(C.anth).cyl(0, 0, 0.03, 0.72, 0.035, 6, { cap0: false, cap1: false }).cyl(0, 0, 0, 0.03, 0.24, 10, { cap0: false });
  for (let i = 0; i < 4; i++) { const c = new Geo(); c.color(C.wood).box(-0.21, 0.42, -0.21, 0.21, 0.46, 0.21).box(-0.21, 0.6, 0.18, 0.21, 0.86, 0.21); c.color(C.walnut); for (const x of [-0.19, 0.16]) { c.box(x, 0, 0.18, x + 0.03, 0.6, 0.21, 'yY'); c.box(x, 0, -0.2, x + 0.03, 0.42, -0.17, 'yY'); } g.add(c, M(Math.sin(i * Math.PI / 2 + 0.4) * 0.72, 0, Math.cos(i * Math.PI / 2 + 0.4) * 0.72, i * Math.PI / 2 + 0.4)); }
  return g;
}
const tableMesh = mesh(geom(tableSet(), { color: true }), MAT.painted);
function umbrella(g, x, z, { r = 1.35, h = 2.35, closed = false, col = C.canvas, tilt = 0, y = 0 } = {}) {
  const u = new Geo(); u.color(C.pearl).cyl(0, 0, 0, h + 0.08, 0.025, 6).cyl(0, 0, 0, 0.08, 0.26, 10, { cap0: false });
  u.color(col);
  if (closed) u.lathe(0, 0, [[0.05, h - 1.25], [0.13, h - 1.1], [0.09, h - 0.4], [0.03, h]], 8, { flat: true });
  else {
    const n = 8, P = (i, q, y1) => { const a = (i / n) * 2 * Math.PI + 0.2; return [Math.sin(a) * q, y1, Math.cos(a) * q]; };
    for (let i = 0; i < n; i++) { u.color(shade(col, i % 2 ? 1 : 0.95)); u.tri(P(i, 0.55 * r, h - 0.18), P(i + 1, 0.55 * r, h - 0.18), [0, h, 0]); u.quad(P(i, r, h - 0.42), P(i + 1, r, h - 0.42), P(i + 1, 0.55 * r, h - 0.18), P(i, 0.55 * r, h - 0.18)); u.quad(P(i, r, h - 0.58), P(i + 1, r, h - 0.58), P(i + 1, r, h - 0.42), P(i, r, h - 0.42)); }
  }
  g.add(u, M(x, y, z, rr(0, 1), tilt)); return g;
}

/* ───────────── PARTERUL ───────────── */
{
  const G = node(hotel, 'floor_00', { pos: [0, 0, 0], extras: { floor: 0 } }), H = GROUND_H - SLAB_T;
  const fl = new Geo(); fl.uvm = 1 / 2.24; fl.color(mix(C.wood, '#ffffff', 0.35)).prism(oct(0), 0, 0.05);
  put(G, 'floor_00_slab', fl, MAT.wood, { uv: true, color: true });
  // pereti laterali si spate, cu ferestre inalte
  const w = new Geo(), o = oct(-REVEAL), fr = new Geo(), dg = new Geo(), Y0 = 0.05;
  const run = (a, b, open) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ry = -Math.atan2(b[1] - a[1], b[0] - a[0]), m = M(a[0], 0, a[1], ry), g = new Geo(), q = new Geo(), d = new Geo(); let x = 0;
    for (const [s, e, y0, y1] of open) { g.box(x, Y0, -0.25, s, H, 0, 'yY'); if (y0 > Y0) g.box(s, Y0, -0.25, e, y0, 0, 'yxX'); g.box(s, y1, -0.25, e, H, 0, 'YxX'); d.quad([s, y0, -0.12], [e, y0, -0.12], [e, y1, -0.12], [s, y1, -0.12]).quad([e, y0, -0.14], [s, y0, -0.14], [s, y1, -0.14], [e, y1, -0.14]); const k = 0.06; q.box(s, y0, -0.18, s + k, y1, -0.05, 'yY').box(e - k, y0, -0.18, e, y1, -0.05, 'yY').box(s + k, y1 - k, -0.18, e - k, y1, -0.05, 'xX').box(s + k, y0, -0.18, e - k, y0 + k, -0.05, 'xXy'); const n = Math.round((e - s) / 1.5); for (let i = 1; i < n; i++) { const c = s + (e - s) * i / n; q.box(c - 0.025, y0 + k, -0.17, c + 0.025, y1 - k, -0.06, 'yY'); } x = e; }
    g.box(x, Y0, -0.25, len, H, 0, 'yY'); w.add(g, m); fr.add(q, m); dg.add(d, m); };
  const rear = [o[4], o[5]], RL = rear[0][0] - rear[1][0], c = RL / 2, wins = [];
  const bays = Math.floor((c - 6) / 4.2); for (let i = 0; i < bays; i++) { const s = 1.6 + i * ((c - 6) / bays); wins.push([s, s + 2.8, 0.7, 3.9]); }
  const all = [...wins, [c - 2, c + 2, 0.05, 3.1], ...wins.map(([a, b, y0, y1]) => [RL - b, RL - a, y0, y1]).reverse()];
  run(o[3], o[4], []); run(rear[0], rear[1], all); run(o[5], o[6], []);
  const side = [[1.4, 4.2, 0.7, 3.9], [5.2, 8.0, 0.7, 3.9], [9.0, 11.8, 0.7, 3.9]];
  run([HW - REVEAL, FRONT_Z], o[3], side); run(o[6], [-HW + REVEAL, FRONT_Z], side);
  put(G, 'floor_00_walls', w, MAT.wall);
  // peretele panoramic spre mare, 4,5 m
  const X = HW - REVEAL, n = Math.round(2 * X / 1.8), top = Y0 + 4.5; fr.box(-X, top - 0.08, FRONT_Z - 0.12, X, top, FRONT_Z).box(-X, Y0, FRONT_Z - 0.12, X, Y0 + 0.08, FRONT_Z, 'y').box(-X, 3.2, FRONT_Z - 0.09, X, 3.25, FRONT_Z - 0.03);
  for (let i = 0; i <= n; i++) { const x = -X + 0.03 + (2 * X - 0.06) * i / n; fr.box(x - 0.03, Y0 + 0.08, FRONT_Z - 0.11, x + 0.03, top - 0.08, FRONT_Z - 0.01, 'yY'); }
  put(G, 'floor_00_frames', fr, MAT.frame);
  put(G, 'floor_00_fascia', new Geo().box(-X, top, FRONT_Z - 0.2, X, H, FRONT_Z, 'Y'), MAT.wall);
  dg.quad([-X, Y0, FRONT_Z - 0.05], [X, Y0, FRONT_Z - 0.05], [X, top, FRONT_Z - 0.05], [-X, top, FRONT_Z - 0.05]).quad([X, Y0, FRONT_Z - 0.07], [-X, Y0, FRONT_Z - 0.07], [-X, top, FRONT_Z - 0.07], [X, top, FRONT_Z - 0.07]);
  put(G, 'floor_00_glass', dg, MAT.bigGlass);
  // colonada fina sub balcoane
  const col = new Geo(); for (let x = -HW + 6; x < HW - 3; x += 6) col.cyl(x, HD - 0.45, Y0, H, 0.17, 12, { cap0: false, cap1: false }); put(G, 'floor_00_columns', col, MAT.sandstone);
  // nucleu + receptie + bar
  const it = new Geo(); it.color('#EFE7D8').box(-3, Y0, -4, 3, H, 4, 'yY'); it.color(C.anth); for (const x of [-1.7, 0.5]) it.box(x, Y0, -4.02, x + 1.2, 2.3, -4, 'yZ');
  it.color(C.walnut).box(5, Y0, -5.4, 10, 1.1, -4.7, 'y'); it.color('#FAF7F0').box(4.9, 1.1, -5.5, 10.1, 1.16, -4.6); it.color(C.navy).box(5, 1.4, -3.1, 10, 3.2, -3.0);
  it.color(C.walnut).box(-9, Y0, 3.0, -5, 1.1, 3.6, 'y'); it.color('#FAF7F0').box(-9.1, 1.1, 2.9, -4.9, 1.15, 3.7);
  it.color('#EFE7D8').box(-HW + 0.4, Y0, -0.7, -10, H, -0.5, 'yY').box(11, Y0, -0.7, HW - 0.4, H, -0.5, 'yY');
  colored(G, 'floor_00_interior', it, MAT.painted);
  const tb = []; for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const span = HW - 5.5; tb.push({ t: [s * (4.8 + (span - 1) * (Math.floor(i / 1) + 0.3) / 6), Y0, i % 2 ? 1.6 : 4.9], ry: rr(0, 3) }); }
  for (const t of tb) if (t.t[0] < 0 && t.t[0] > -10 && t.t[2] > 2) t.t[2] = 5.4;
  instanced(G, 'restaurant_tables', tableMesh, tb);
  // intrarea dinspre drum
  put(G, 'entrance_canopy', new Geo().box(-4, 3.45, -REAR_Z - 3, 4, 3.75, -REAR_Z), MAT.wall);
  put(G, 'entrance_canopy_posts', new Geo().cyl(-3.6, -REAR_Z - 2.6, 0, 3.45, 0.07, 10, { cap0: false, cap1: false }).cyl(3.6, -REAR_Z - 2.6, 0, 3.45, 0.07, 10, { cap0: false, cap1: false }), MAT.metal);
  const el = new Geo(); for (const x of [-3, -1, 1, 3]) for (const z of [-0.8, -2.2]) el.lathe(x, -REAR_Z + z, [[0.08, 3.425], [0.1, 3.45]], 10, { cap1: false });
  put(G, 'entrance_light', el, material('entrance_light', { color: C.warm2, rough: 0.4, emissive: C.warm }));
  const dr = new Geo(); for (const [a, b] of [[-1.92, -0.97], [-0.99, -0.02], [0.02, 0.99], [0.97, 1.92]]) { const z = -REAR_Z + (Math.abs(a + b) > 2 ? 0.1 : 0.06); dr.box(a, 0.1, z - 0.02, a + 0.05, 3.0, z).box(b - 0.05, 0.1, z - 0.02, b, 3.0, z).box(a + 0.05, 2.95, z - 0.02, b - 0.05, 3.0, z).box(a + 0.05, 0.1, z - 0.02, b - 0.05, 0.2, z); }
  put(G, 'entrance_doors', dr, MAT.frame);
}

/* ───────────── ETAJUL TEHNIC ───────────── */
{
  const n = FLOORS + 1, F = `floor_${p2(n)}`, G = node(hotel, F, { pos: [0, ROOF_Y - TECH_H, 0], extras: { floor: n } }), H = TECH_H - SLAB_T;
  node(G, `${F}_slab`, { mesh: slabMesh });
  put(G, `${F}_walls`, new Geo().prism(oct(-0.55), 0, H, { bottom: false }), MAT.wall);
  const lv = new Geo(); for (let y = 0.5; y < 2.3; y += 0.22) ring(lv, -0.4, -0.56, y, y + 0.09); put(G, `${F}_louvres`, lv, MAT.frame);
}

/* ───────────── LITERELE (geometrie proprie, fara fonturi) ───────────── */
function letter(ch) { // inaltime 1; intoarce {w, shape}
  const s = 0.2, S = new THREE.Shape(), poly = (pts) => { S.moveTo(...pts[0]); pts.slice(1).forEach((p) => S.lineTo(...p)); S.closePath(); }, hole = (f) => { const p = new THREE.Path(); f(p); S.holes.push(p); };
  const E = (w, mid) => { poly([[0, 0], ...(mid === 'E' ? [[w, 0], [w, s * 0.88], [s, s * 0.88]] : [[s, 0]]), [s, 0.41], [w * 0.9, 0.41], [w * 0.9, 0.59], [s, 0.59], [s, 1 - s * 0.88], [w, 1 - s * 0.88], [w, 1], [0, 1]]); return w; };
  let w;
  switch (ch) {
    case 'H': w = 0.76; poly([[0, 0], [s, 0], [s, 0.41], [w - s, 0.41], [w - s, 0], [w, 0], [w, 1], [w - s, 1], [w - s, 0.59], [s, 0.59], [s, 1], [0, 1]]); break;
    case 'T': w = 0.7; poly([[w / 2 - s / 2, 0], [w / 2 + s / 2, 0], [w / 2 + s / 2, 1 - s * 0.9], [w, 1 - s * 0.9], [w, 1], [0, 1], [0, 1 - s * 0.9], [w / 2 - s / 2, 1 - s * 0.9]]); break;
    case 'E': w = E(0.62, 'E'); break; case 'F': w = E(0.6, 'F'); break;
    case 'L': w = 0.6; poly([[0, 0], [w, 0], [w, s * 0.9], [s, s * 0.9], [s, 1], [0, 1]]); break;
    case 'I': w = s; poly([[0, 0], [s, 0], [s, 1], [0, 1]]); break;
    case 'N': w = 0.78; poly([[0, 0], [s, 0], [s, 0.64], [w - s, 0], [w, 0], [w, 1], [w - s, 1], [w - s, 0.36], [s, 1], [0, 1]]); break;
    case 'O': w = 0.94; S.absellipse(w / 2, 0.5, w / 2, 0.5, 0, 2 * Math.PI, false); hole((p) => p.absellipse(w / 2, 0.5, w / 2 - s, 0.5 - s * 0.9, 0, 2 * Math.PI, true)); break;
    case 'D': w = 0.82; S.moveTo(0, 0); S.lineTo(0.36, 0); S.absellipse(0.36, 0.5, w - 0.36, 0.5, -Math.PI / 2, Math.PI / 2, false); S.lineTo(0, 1); S.closePath(); hole((p) => { const t = s * 0.9; p.moveTo(s, t); p.lineTo(s, 1 - t); p.lineTo(0.36, 1 - t); p.absellipse(0.36, 0.5, w - 0.36 - s, 0.5 - t, Math.PI / 2, -Math.PI / 2, true); p.closePath(); }); break;
    case 'U': w = 0.76; S.moveTo(0, 1); S.lineTo(0, 0.38); S.absellipse(w / 2, 0.38, w / 2, 0.38, Math.PI, 2 * Math.PI, false); S.lineTo(w, 1); S.lineTo(w - s, 1); S.lineTo(w - s, 0.38); S.absellipse(w / 2, 0.38, w / 2 - s, 0.2, 0, Math.PI, true); S.lineTo(s, 1); S.closePath(); break;
    case 'A': w = 0.9; poly([[0, 0], [0.21, 0], [0.275, 0.2], [w - 0.275, 0.2], [w - 0.21, 0], [w, 0], [w / 2 + 0.12, 1], [w / 2 - 0.12, 1]]); hole((p) => { p.moveTo(0.33, 0.37); p.lineTo(w / 2, 0.76); p.lineTo(w - 0.33, 0.37); p.closePath(); }); break;
    case 'R': w = 0.76; S.moveTo(0, 0); S.lineTo(s, 0); S.lineTo(s, 0.36); S.lineTo(0.3, 0.36); S.lineTo(0.53, 0); S.lineTo(w, 0); S.lineTo(0.52, 0.385); S.absellipse(0.42, 0.68, 0.32, 0.32, -1.2, Math.PI / 2, false); S.lineTo(0, 1); S.closePath(); hole((p) => { p.moveTo(s, 0.53); p.lineTo(s, 0.83); p.lineTo(0.42, 0.83); p.absellipse(0.42, 0.68, 0.13, 0.15, Math.PI / 2, -Math.PI / 2, true); p.closePath(); }); break;
    default: throw new Error(`Litera ${ch} nu e desenata`);
  }
  return { w, S };
}
function textGeo(g, str, W, H, y, z, depth) {
  const L_ = [...str].map((c) => (c === ' ' ? null : letter(c))), glyphs = L_.filter(Boolean), sum = glyphs.reduce((q, l) => q + l.w * H, 0), SP = 2.2, gaps = L_.length - 1 - 2 * L_.filter((l) => !l).length + SP * L_.filter((l) => !l).length, gap = (W - sum) / gaps;
  let x = -W / 2;
  L_.forEach((l, i) => {
    if (!l) { x += gap * (SP - 1); return; }
    const e = new THREE.ExtrudeGeometry(l.S, { depth: depth / H, bevelEnabled: false, curveSegments: 14 }), p = e.attributes.position, nn = e.attributes.normal, t = new Geo();
    for (let k = 0; k < p.count; k += 3) { const P = [0, 1, 2].map((q) => [p.getX(k + q), p.getY(k + q), p.getZ(k + q)]); const ar = new THREE.Triangle(...P.map((q) => new THREE.Vector3(...q))).getArea(); if (ar < 1e-7) continue; const id = P.map((q, r) => t.v(q, [nn.getX(k + r), nn.getY(k + r), nn.getZ(k + r)])); t.i.push(...id); }
    g.add(t, new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeScale(H, H, H))); x += l.w * H + gap;
  });
}

/* ───────────── ACOPERISUL ───────────── */
{
  const G = node(hotel, 'roof', { pos: [0, ROOF_Y, 0] });
  put(G, 'roof_slab', new Geo().prism(oct(0), -SLAB_T, 0), MAT.roof);
  put(G, 'roof_parapet', ring(new Geo(), 0, -0.25, 0, 0.8, true), MAT.roof);
  const lh = new Geo(); // casa liftului 6 x 8 m, panta usoara
  lh.quad([-3, 0, 4], [3, 0, 4], [3, 3.55, 4], [-3, 3.55, 4]).quad([3, 0, -4], [-3, 0, -4], [-3, 3.85, -4], [3, 3.85, -4]).quad([3, 0, 4], [3, 0, -4], [3, 3.85, -4], [3, 3.55, 4]).quad([-3, 0, -4], [-3, 0, 4], [-3, 3.55, 4], [-3, 3.85, -4]);
  put(G, 'roof_lift_house', lh, MAT.wall);
  const lr = new Geo(); lr.add(new Geo().box(-3.2, 0, -4.2, 3.2, 0.15, 4.2), M(0, 3.7, 0, 0, Math.atan(0.3 / 8))); put(G, 'roof_lift_roof', lr, MAT.roof);
  put(G, 'roof_lift_door', new Geo().box(3, 0, -1.6, 3.04, 2.1, -0.7, 'xy').box(3, 1.4, 1, 3.04, 2.8, 2.6, 'x'), MAT.frame);
  const Z = HD - 0.75, sg = new Geo(), small = 1.7, big = small + 1.2 + 0.45;
  textGeo(sg, 'HOTEL RADU', 22, 2.4, big, Z, 0.4); textGeo(sg, 'EFORIE NORD', 14, 1.2, small, Z, 0.4);
  put(G, 'roof_sign', sg, material('roof_sign', { color: C.warm2, rough: 0.45, emissive: C.warm2 }));
  const fr = new Geo(), zf = Z - 0.12; for (const y of [small + 0.25, small + 0.9]) fr.box(-7.4, y, zf, 7.4, y + 0.08, zf + 0.08); for (const y of [big + 0.45, big + 1.85]) fr.box(-11.2, y, zf, 11.2, y + 0.1, zf + 0.08);
  for (let x = -10.8; x <= 10.81; x += 3.6) { fr.box(x - 0.05, 0, zf - 0.1, x + 0.05, big + 2.1, zf, 'y'); fr.add(new Geo().box(-0.035, 0, -0.035, 0.035, 4.9, 0.035), M(x, 0, zf - 2.4, 0, 0.46)); }
  put(G, 'roof_sign_frame', fr, MAT.frame);
  const an = new Geo(); for (const [x, z, y0, h, r] of [[-1.9, -2.8, 3.8, 5.2, 0.05], [2.1, -3.2, 3.8, 3.4, 0.04], [11.5, -5.5, 0, 5.5, 0.045]]) { an.lathe(x, z, [[r, y0], [r * 0.4, y0 + h]], 6, { cap0: false }); for (const q of [0.62, 0.74, 0.86]) an.box(x - 0.45 * (1.2 - q), y0 + h * q, z - 0.015, x + 0.45 * (1.2 - q), y0 + h * q + 0.03, z + 0.015); }
  put(G, 'roof_antennas', an, MAT.metal);
  put(G, 'roof_beacon', new Geo().lathe(-1.9, -2.8, [[0.05, 8.98], [0.13, 9.04], [0.13, 9.22], [0.05, 9.32]], 10), material('roof_beacon', { color: '#C0241C', rough: 0.35, emissive: '#FF2A1C' }));
  put(G, 'roof_water_tank', new Geo().lathe(-11, -2.5, [[1.5, 0.35], [1.5, 2.85], [0.1, 3.1]], 24, { cap0: false }).cyl(-11, -2.5, 0, 0.35, 1.2, 16, { cap0: false, cap1: false }), MAT.metal);
  const ac = new Geo(); for (const [x, z] of [[7, -4.5], [15.5, -4.8], [15.5, -1.5], [19.5, -3.4]]) { ac.color('#A9ABAC').box(x - 1.1, 0.2, z - 0.8, x + 1.1, 1.5, z + 0.8); ac.color('#6E7174').box(x - 1, 0, z - 0.7, x + 1, 0.2, z + 0.7, 'yY'); ac.color(C.anth); for (const d of [-0.5, 0.5]) ac.cyl(x + d, z, 1.5, 1.56, 0.4, 12, { cap0: false }); for (let y = 0.4; y < 1.35; y += 0.16) ac.box(x - 1, y, z + 0.8, x + 1, y + 0.07, z + 0.82, 'z'); }
  colored(G, 'roof_hvac', ac, MAT.painted);
}

/* ───────────── CURTEA ───────────── */
const site = doc.createNode('resort'); scene.addChild(site); names.push('resort');
const PZ0 = HD, PZ1 = HD + 50, PX = 40;               // platforma 80 x 50 m
const PL = { x0: -12.5, x1: 12.5, z0: PZ1 - 11, z1: PZ1 - 1, d: 1.5 }; // piscina 25 x 10
const HOLE = { x0: PL.x0 - 0.4, x1: PL.x1 + 0.4, z0: PL.z0 - 0.4, z1: PL.z1 + 0.6 };
{
  const g = new Geo(); g.uvm = 1 / 6.4; const b = (x0, z0, x1, z1) => g.box(x0, -0.7, z0, x1, 0, z1, 'y');
  b(-PX, PZ0, PX, HOLE.z0); b(-PX, HOLE.z0, HOLE.x0, HOLE.z1); b(HOLE.x1, HOLE.z0, PX, HOLE.z1); b(-PX, HOLE.z1, PX, PZ1);
  put(site, 'platform', g, MAT.stone, { uv: true });
  const f = new Geo(); f.uvm = 1 / 6.4; const pc = (hex, k = 1) => f.color(shade(hex, k));
  pc('#E9E1D2'); f.box(-PX, -0.7, -14, PX, 0, PZ0, 'yZ'); pc('#8E8B86'); f.box(-PX, -0.7, -24, PX, -0.04, -14, 'yZ'); pc('#E9E1D2'); f.box(-PX, -0.7, -28, PX, 0, -24, 'yZ');
  put(site, 'forecourt', f, MAT.stone, { uv: true, color: true });
}
/* piscina */
{
  const t = new Geo(), { x0, x1, z0, z1, d } = PL, y1 = -0.03, lip = 0.22;
  t.quad([x0, -d, z1], [x1, -d, z1], [x1, -d, z0], [x0, -d, z0]).quad([x0, -d, z0], [x1, -d, z0], [x1, y1, z0], [x0, y1, z0]).quad([x0, -d, z1], [x0, -d, z0], [x0, y1, z0], [x0, y1, z1]).quad([x1, -d, z0], [x1, -d, z1], [x1, y1, z1], [x1, y1, z0]);
  t.quad([x1, -d, z1], [x0, -d, z1], [x0, y1, z1], [x1, y1, z1]);
  t.quad([x0, y1, z1 + lip], [x1, y1, z1 + lip], [x1, y1, z1], [x0, y1, z1]).quad([x0, -0.5, z1 + lip], [x1, -0.5, z1 + lip], [x1, y1, z1 + lip], [x0, y1, z1 + lip]);
  t.quad([x0, -0.5, HOLE.z1], [x1, -0.5, HOLE.z1], [x1, -0.5, z1 + lip], [x0, -0.5, z1 + lip]);                // fundul santului de preaplin
  for (let i = 0; i < 4; i++) t.box(x0, -d + i * 0.32, z0, x0 + 2.2, -d + (i + 1) * 0.32, z0 + 1.6 - i * 0.4, 'yxz'); // trepte
  put(site, 'pool_basin', t, MAT.poolTile);
  const e = new Geo(), w = 0.4, yb = -0.35, yt = 0.05;
  e.color('#FBF8F1').box(x0 - w, yb, z0 - w, x1 + w, yt, z0, 'y').box(x0 - w, yb, z0, x0, yt, HOLE.z1, 'yz').box(x1, yb, z0, x1 + w, yt, HOLE.z1, 'yz');
  colored(site, 'pool_edge', e, MAT.painted);
  // apa: la nivelul solului, trece peste buza dinspre mare
  const wg = new Geo().quad([x0, 0, z1 + lip], [x1, 0, z1 + lip], [x1, 0, z0], [x0, 0, z0], [[0, 1], [1, 1], [1, 0], [0, 0]]);
  put(site, 'pool_water', wg, MAT.poolWater, { uv: true });
  [-9, -3, 3, 9].forEach((x, i) => put(site, `pool_light_${p2(i + 1)}`, new Geo().lathe(0, 0, [[0.34, 0], [0.3, 0.03]], 18, { cap0: false }), material(`pool_light_${p2(i + 1)}`, { color: '#C9F4F0', rough: 0.4, emissive: C.poolLed }), { pos: [x, -d + 0.005, (z0 + z1) / 2] }));
  const sh = new Geo(); // dus + scara inox
  sh.box(x1 + 1.2, 0, z0 - 1.4, x1 + 1.28, 2.3, z0 - 1.32, 'y').box(x1 + 0.85, 2.24, z0 - 1.4, x1 + 1.2, 2.3, z0 - 1.32); for (const z of [z0 + 3, z0 + 3.5]) { sh.box(x1 - 0.12, -1.0, z, x1 - 0.08, 0.75, z + 0.04); sh.box(x1 - 0.08, 0.71, z, x1 + 0.3, 0.75, z + 0.04); sh.box(x1 + 0.26, 0.05, z, x1 + 0.3, 0.71, z + 0.04, 'yY'); }
  put(site, 'pool_fittings', sh, MAT.metal);
}
/* sezlonguri: 3 grupuri x 2 randuri x 4 = 24; umbrele: una la doua locuri, una inchisa */
{
  const lg = new Geo(), ug = new Geo(); let k = 0;
  const lounger = () => { const g = new Geo(), c = new Geo(); k++;
    g.color(C.wood).box(-0.34, 0.24, -0.98, -0.28, 0.31, 0.98).box(0.28, 0.24, -0.98, 0.34, 0.31, 0.98); for (let z = -0.2; z < 0.95; z += 0.19) g.box(-0.28, 0.27, z, 0.28, 0.3, z + 0.13, 'xX');
    for (const x of [-0.33, 0.27]) for (const z of [-0.8, 0.8]) g.box(x, 0, z - 0.03, x + 0.06, 0.24, z + 0.03, 'yY');
    const tilt = [0.62, 0.62, 0.5, 0.75, 0.62, 0.08][k % 6], w = k % 7 === 3 ? 0.06 : 0;
    c.color('#FCFAF5').soft(-0.3, 0.31, -0.22, 0.3, 0.41, 0.96, 0.03); g.add(c);
    const bk = new Geo(); bk.color(C.wood).box(-0.28, 0, -0.76, 0.28, 0.03, 0); bk.color('#FCFAF5').soft(-0.3, 0.03, -0.76, 0.3, 0.13, 0.0, 0.03); bk.add(new Geo().color(k % 3 ? '#FFFFFF' : C.navy).soft(-0.2, 0.13, -0.7, 0.2, 0.23, -0.44, 0.035), M(0, 0, 0, w * 5)); g.add(bk, M(0, 0.29, -0.22, 0, tilt));
    if (k % 5 === 2) { g.color(k % 2 ? C.turq : C.navy).box(-0.31, 0.4, 0.42, 0.31, 0.425, 0.86, 'y'); g.box(0.3, 0.12, 0.44, 0.32, 0.425, 0.84); } return g; };
  const pitch = 0.7 + 1.2, zs = [PL.z0 - 9.2, PL.z0 - 4.4];
  [-15, -0.5, 14].forEach((cx, gi) => zs.forEach((z, ri) => { for (let i = 0; i < 4; i++) { const x = cx + (i - 1.5) * pitch; lg.add(lounger(), M(x + rr(-0.05, 0.05), 0, z + rr(-0.08, 0.08), rr(-0.05, 0.05))); if (i % 2 === 0) umbrella(ug, x + pitch / 2, z - 0.55, { closed: gi === 2 && ri === 1 && i === 2, tilt: rr(-0.03, 0.03) }); } }));
  colored(site, 'loungers', lg, MAT.painted); colored(site, 'umbrellas', ug, MAT.fabric);
}
/* terasa restaurantului 20 x 5 */
{
  const T0 = node(site, 'terrace', { pos: [-13, 0, HD + 0.3 + 2.5] }), g = new Geo(); g.uvm = 1 / 2.24; g.color(C.wood).box(-10, 0, -2.5, 10, 0.15, 2.5, 'y'); put(T0, 'terrace_deck', g, MAT.wood, { uv: true, color: true });
  const u = new Geo(), list = []; for (let i = 0; i < 8; i++) { const x = -8.6 + i * 2.45, z = i % 2 ? 1.15 : -1.15; list.push({ t: [x, 0.15, z], ry: rr(0, 3) }); umbrella(u, x, z, { r: 1.2, h: 2.5, y: 0.15, closed: i === 5 }); }
  instanced(T0, 'terrace_tables', tableMesh, list); colored(T0, 'terrace_umbrellas', u, MAT.fabric);
}
/* pergola 12 x 6 */
{
  const P = node(site, 'pergola', { pos: [22.5, 0, PL.z0 + 5] }), g = new Geo(), s = 0.2; g.color(C.walnut);
  for (const x of [-5.7, -1.9, 1.9, 5.7]) for (const z of [-2.7, 2.7]) g.box(x - 0.1, 0, z - 0.1, x + 0.1, 2.7, z + 0.1, 'yY');
  for (const z of [-2.7, 2.7]) g.box(-6, 2.7, z - 0.1, 6, 2.9, z + 0.1);
  for (let i = 0; i <= 19; i++) { const x = -5.7 + i * 0.6; g.color(shade(C.walnut, rr(0.88, 1.12))).box(x - s / 2, 2.9, -3, x + s / 2, 3.1, 3); }
  g.color(C.wood).box(-5.5, 0.38, -2.5, 5.5, 0.45, -1.8).box(-5.5, 0.38, -1.8, -4.8, 0.45, 2.2); for (const x of [-5.3, -1.7, 1.7, 5.1]) g.box(x, 0, -2.4, x + 0.12, 0.38, -1.9, 'yY'); g.box(-5.4, 0, 2.0, -4.9, 0.38, 2.12, 'yY');
  g.color('#F8F4EA'); for (let i = 0; i < 5; i++) g.soft(-5.4 + i * 2.18, 0.45, -2.45, -3.3 + i * 2.18, 0.58, -1.82, 0.03); g.soft(-5.45, 0.45, -1.75, -4.83, 0.58, 0.2, 0.03).soft(-5.45, 0.45, 0.25, -4.83, 0.58, 2.15, 0.03);
  const cols = [C.navy, C.sand, C.turq, '#FFFFFF', C.navy, C.sand, C.canvas]; cols.forEach((c, i) => g.add(new Geo().color(c).soft(-0.22, 0, -0.07, 0.22, 0.42, 0.07, 0.05), M(-4.3 + i * 1.42, 0.58, -2.32, i === 3 ? 0.5 : rr(-0.15, 0.15), -0.25, 1, i === 3 ? 0.35 : rr(-0.06, 0.06))));
  g.color(C.wood).box(-1.2, 0.36, -0.6, 1.2, 0.42, 0.4); for (const x of [-1.1, 1.0]) for (const z of [-0.5, 0.25]) g.box(x, 0, z, x + 0.08, 0.36, z + 0.08, 'yY');
  colored(P, 'pergola_frame', g, MAT.painted);
  const b = new Geo(); for (const z of [-1.8, 0, 1.8]) for (let i = 0; i < 16; i++) { const t = i / 15; b.lathe(-5.6 + 11.2 * t, z, [[0, -0.05], [0.045, 0], [0, 0.05]].map(([r, y]) => [r, 2.78 - 0.16 * Math.abs(Math.sin(t * Math.PI * 3)) + y]), 6, { cap0: false, cap1: false }); }
  put(P, 'pergola_lights', b, material('pergola_lights', { color: C.warm2, rough: 0.4, emissive: C.warm }));
}
/* aleea din lemn spre plaja, 3 x 30 m */
const slope = 0.05, sandY = (z) => -0.35 - slope * (z - PZ1), BWX = -20;
{
  const g = new Geo(); g.uvm = 1 / 2.24; const m = M(BWX, 0.0, PZ1, 0, Math.atan(slope)), q = new Geo(); q.uvm = 1 / 2.24; q.color(C.wood).box(-1.5, -0.12, 0, 1.5, 0, 30);
  const uv = []; for (let i = 0; i < q.uv.length; i += 2) uv.push(q.uv[i + 1], q.uv[i]); q.uv = uv; g.add(q, m); // scandurile stau de-a latul
  g.color(C.walnut); for (let z = 1.5; z < 30; z += 3) for (const x of [-1.35, 1.35]) { const y = -slope * z; g.box(BWX + x - 0.07, y - 0.8, PZ1 + z - 0.07, BWX + x + 0.07, y - 0.1, PZ1 + z + 0.07, 'yY'); }
  put(site, 'boardwalk', g, MAT.wood, { uv: true, color: true });
}
/* palmieri: un mesh fiecare, pivot la baza trunchiului */
[[-31, 20, 7.5], [-26.5, 37, 6.3], [-34, 52, 7.85], [15.5, 24, 6.8], [34.5, 38, 7.7], [28, 17.5, 6.0]].forEach(([x, z, h], pi) => {
  const g = new Geo(), n = 8, seg = 14, lx = rr(-1, 1) * 0.9, lz = rr(-1, 1) * 0.7, at = (t) => [lx * t * t, h * t, lz * t * t];
  for (let k = 0; k < seg; k++) { const a = at(k / seg), b = at((k + 1) / seg), r = (t) => 0.21 - 0.09 * t + (t < 0.08 ? 0.1 * (1 - t / 0.08) : 0), r0 = r(k / seg) * 0.94, r1 = r((k + 1) / seg) * 1.1; g.color(shade(C.trunk, k % 2 ? 0.92 : 1.1));
    for (let j = 0; j < n; j++) { const A0 = (j / n) * 2 * Math.PI, B0 = ((j + 1) / n) * 2 * Math.PI, P = (c, q, t) => [c[0] + Math.sin(t) * q, c[1], c[2] + Math.cos(t) * q], N = (t) => [Math.sin(t) * 0.98, -0.18, Math.cos(t) * 0.98]; const id = [[P(a, r0, A0), A0], [P(a, r0, B0), B0], [P(b, r1, B0), B0], [P(b, r1, A0), A0]].map(([p, t]) => g.v(p, N(t))); g.i.push(id[0], id[1], id[2], id[0], id[2], id[3]); } }
  const top = at(1); g.add(new Geo().color('#6E7A45').lathe(0, 0, [[0.13, -0.25], [0.2, 0], [0.05, 0.4]], 8), M(...top));
  g.add((() => { const c = new Geo().color('#8A5A2C'); for (let i = 0; i < 5; i++) c.lathe(Math.sin(i * 1.3) * 0.22, Math.cos(i * 1.3) * 0.22, [[0, -0.42], [0.1, -0.33], [0.1, -0.24], [0, -0.15]], 6, { cap0: false, cap1: false }); return c; })(), M(...top));
  const frond = (len, lift, tone) => { const f = new Geo(), S = 16, pt = (t) => new THREE.Vector3(0, Math.sin(lift) * len * t - (0.62 + 0.3 * Math.cos(lift)) * len * 0.55 * t * t, Math.cos(lift) * len * t * (1 - 0.16 * t)); const w = (t) => 0.62 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.1 + t * 0.86)), 0.7);
    f.color(shade(C.palm, tone * 1.15)); for (let k = 0; k < 6; k++) { const a = pt(k / 6), b = pt((k + 1) / 6), q = 0.028 * (1 - k / 7), q1 = 0.028 * (1 - (k + 1) / 7); f.quad([-q, a.y, a.z], [q, a.y, a.z], [q1, b.y, b.z], [-q1, b.y, b.z].map((v) => v)); }
    for (let k = 1; k <= S; k++) for (const s of [-1, 1]) { const t = k / S, a = pt(t - 0.045), b = pt(t + 0.02), W = w(t), tip = pt(Math.min(1.12, t + 0.13)); const T1 = [s * W, tip.y - 0.3 * W, tip.z]; const c0 = shade(C.palm, tone * 0.85), c1 = shade(C.palm, tone * 1.25), M1 = [s * W * 0.55, (a.y + tip.y) / 2 + 0.03, (a.z + tip.z) / 2 + 0.05]; const K = [s * W * 0.55, M1[1], M1[2] - 0.05], q0 = [s * 0.01, a.y, a.z], q1 = [s * 0.01, b.y, b.z]; if (s > 0) { f.tri(q0, K, T1, [c0, c1, c1]); f.tri(q0, T1, q1, [c0, c1, c0]); } else { f.tri(q1, T1, K, [c0, c1, c1]); f.tri(q1, K, q0, [c0, c1, c0]); } }
    return f; };
  for (let i = 0; i < 10; i++) g.add(frond(3 * rr(0.95, 1.03), i % 2 ? rr(0.15, 0.4) : rr(0.6, 0.95), rr(0.85, 1.1)), M(top[0], top[1] + 0.15, top[2], (i / 10) * 2 * Math.PI + rr(-0.12, 0.12)));
  colored(site, `palm_${p2(pi + 1)}`, g, MAT.fabric, { pos: [x, 0, z] });
});
/* jardiniere, tufe */
{
  const g = new Geo(), bush = (x, y, z, r, c) => { const e = new THREE.IcosahedronGeometry(1, 1), p = e.attributes.position, m = new Map(), b = new Geo().color(shade(c, rr(0.85, 1.15))); const V = (i) => { const q = [p.getX(i), p.getY(i), p.getZ(i)], k = q.map((v) => v.toFixed(2)).join(); if (!m.has(k)) m.set(k, rr(0.8, 1.12)); return q.map((v) => v * m.get(k)); };
    for (let i = 0; i < p.count; i += 3) { const T3 = [V(i), V(i + 1), V(i + 2)]; if (T3.every((q) => q[1] < -0.35)) continue; const id = T3.map((q) => { const l = Math.hypot(...q); return b.v([q[0] * r, q[1] * r * 0.8, q[2] * r], q.map((v) => v / l)); }); b.i.push(...id); } g.add(b, M(x, y, z)); };
  const planter = (x0, z0, x1, z1) => { g.color('#EFE9DC').box(x0, 0, z0, x1, 0.45, z1, 'yY'); const t = 0.08; g.box(x0, 0.45, z0, x1, 0.47, z0 + t, 'y').box(x0, 0.45, z1 - t, x1, 0.47, z1, 'y').box(x0, 0.45, z0 + t, x0 + t, 0.47, z1 - t, 'yzZ').box(x1 - t, 0.45, z0 + t, x1, 0.47, z1 - t, 'yzZ'); g.color('#5B4A38').quad([x0 + t, 0.45, z1 - t], [x1 - t, 0.45, z1 - t], [x1 - t, 0.45, z0 + t], [x0 + t, 0.45, z0 + t]);
    const len = Math.max(x1 - x0, z1 - z0), n = Math.round(len / 0.85); for (let i = 0; i < n; i++) { const t2 = (i + 0.5) / n; bush(x1 - x0 > z1 - z0 ? x0 + len * t2 : (x0 + x1) / 2, 0.62, x1 - x0 > z1 - z0 ? (z0 + z1) / 2 : z0 + len * t2, rr(0.42, 0.58), i % 4 === 1 ? '#B8688F' : i % 3 ? '#5E8F49' : '#7C9C62'); } };
  planter(2.5, 9.2, 12, 10.2); planter(16, 9.2, 25.5, 10.2); planter(-9, 33.0 - 4, -1, 34.0 - 4); planter(5, 33.0 - 4, 11, 34 - 4); planter(37, 12, 38, 30); planter(-38, 24, -37, 44);
  planter(-14, -10.4, -6, -9.4); planter(6, -10.4, 14, -9.4);
  for (const [x, , z] of [[-31, 0, 20], [-26.5, 0, 37], [-34, 0, 52], [15.5, 0, 24], [34.5, 0, 38], [28, 0, 17.5]]) { g.color('#E9E1D0').lathe(x, z, [[0.95, 0], [0.95, 0.28]], 16, { cap0: false, cap1: true }); }
  for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1; bush(s * rr(44, 92), -0.05, rr(-40, 54), rr(0.7, 1.9), i % 3 ? '#7E9A5C' : '#8FA06B'); }
  colored(site, 'planting', g, MAT.painted);
}
/* 16 stalpi de gradina: garden_light_NN = capul luminos */
{
  const pts = []; for (let i = 0; i < 5; i++) for (const s of [-1, 1]) pts.push([BWX + s * 2.1, 18 + i * 9.2]);
  pts.push([2, 13.5], [12, 13.5], [22, 13.5], [16, PL.z0 - 1], [29.5, PL.z0 + 1], [29.5, PZ1 - 1.4]);
  const posts = new Geo(), head = geom(new Geo().lathe(0, 0, [[0.06, 0], [0.06, 0.12]], 10, { cap0: false, cap1: false }));
  pts.slice(0, 16).forEach(([x, z], i) => { posts.cyl(x, z, 0, 0.46, 0.055, 10, { cap0: false }).lathe(x, z, [[0.085, 0.58], [0.075, 0.6]], 10); node(site, `garden_light_${p2(i + 1)}`, { mesh: mesh(head, material(`garden_light_${p2(i + 1)}`, { color: C.warm2, rough: 0.4, emissive: C.warm })), pos: [x, 0.46, z] }); });
  put(site, 'garden_light_posts', posts, MAT.frame);
}
/* plaja, uscatul, marea */
{
  const grid = (g, x0, x1, z0, z1, nx, nz, Y, Cc, k) => { const base = g.p.length / 3; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + (x1 - x0) * i / nx, t = j / nz, z = z0 + (z1 - z0) * (k ? Math.pow(t, k) : t); g.v([x, Y(x, z), z], [0, 1, 0], [x / 16, z / 16], Cc(x, z)); } for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = base + j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; g.i.push(a, c, b, b, c, d); } };
  const seaY = -2.0, waterline = PZ1 + (-0.35 - seaY) / slope, b = new Geo();
  grid(b, -100, 100, PZ1, PZ1 + 60, 40, 24, (x, z) => sandY(z), (x, z) => mix('#EFDDB6', '#B9A078', Math.min(1, Math.max(0, (z - waterline + 7) / 8))));
  for (let i = 1; i < b.n.length; i += 3) { b.n[i] = 1 / Math.hypot(1, slope); b.n[i + 1] = slope / Math.hypot(1, slope); }
  put(site, 'beach', b, MAT.sand, { uv: true, color: true });
  const co = new Geo(); // tarmul continua dincolo de plaja de 200 m, ca decorul sa nu se termine brusc
  for (const [a, c] of [[-700, -100], [100, 700]]) grid(co, a, c, PZ1, PZ1 + 60, 20, 24, (x, z) => sandY(z), (x, z) => mix('#EFDDB6', '#B9A078', Math.min(1, Math.max(0, (z - waterline + 7) / 8))));
  for (let i = 1; i < co.n.length; i += 3) { co.n[i] = 1 / Math.hypot(1, slope); co.n[i + 1] = slope / Math.hypot(1, slope); }
  put(site, 'coast', co, MAT.sand, { uv: true, color: true });
  const l = new Geo(), lc = () => mix('#D6CBA2', '#B5B988', rnd()), LY = -0.12;
  const strip = (x0, z0, x1, z1, c = 7) => grid(l, x0, x1, z0, z1, Math.max(2, Math.round((x1 - x0) / c)), Math.max(2, Math.round((z1 - z0) / c)), () => LY, lc);
  strip(-100, -60, -PX, PZ1); strip(PX, -60, 100, PZ1); strip(-PX, -60, PX, -28);
  strip(-700, -60, -100, PZ1, 30); strip(100, -60, 700, PZ1, 30); strip(-700, -500, 700, -60, 40);
  l.color('#D9C79C').quad([-700, -0.4, PZ1], [-PX, -0.4, PZ1], [-PX, LY, PZ1], [-700, LY, PZ1]).quad([PX, -0.4, PZ1], [700, -0.4, PZ1], [700, LY, PZ1], [PX, LY, PZ1]);
  put(site, 'land', l, MAT.sand, { uv: true, color: true });
  const s = new Geo(); grid(s, -700, 700, waterline - 4, waterline + 900, 48, 40, () => seaY, (x, z) => { const d = z - waterline + Math.sin(x * 0.08) * 0.6; if (d < 1.2) return lin('#DDF0EA'); return d < 60 ? mix('#5CC4BC', '#1E7F8C', Math.min(1, (d - 1) / 55)) : mix('#1E7F8C', '#0C4B60', Math.min(1, (d - 60) / 350)); }, 2.6);
  put(site, 'sea', s, MAT.sea, { uv: true, color: true });
}

/* ───────────── SCRIERE ───────────── */
await MeshoptEncoder.ready; await MeshoptDecoder.ready;
await doc.transform(reorder({ encoder: MeshoptEncoder, target: 'size' }));
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
const io = new NodeIO().registerExtensions([EXTMeshGPUInstancing, EXTMeshoptCompression, EXTTextureWebP, KHRMaterialsEmissiveStrength]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
fs.mkdirSync(OUT, { recursive: true });
const glb = await io.writeBinary(doc); fs.writeFileSync(path.join(OUT, 'hotel_radu.glb'), glb);

let tris = 0; for (const n of doc.getRoot().listNodes()) { const m = n.getMesh(); if (!m) continue; const k = n.getExtension('EXT_mesh_gpu_instancing')?.getAttribute('TRANSLATION').getCount() ?? 1; for (const p of m.listPrimitives()) tris += k * p.getIndices().getCount() / 3; }
const dup = names.filter((n, i) => names.indexOf(n) !== i); if (dup.length) throw new Error('Nume dublate: ' + dup.slice(0, 5));
const pick = (re) => names.filter((n) => re.test(n));
const rooms = pick(/^room_\d{4}$/);
fs.writeFileSync(path.join(OUT, 'hotel_radu_nodes.json'), JSON.stringify({
  file: 'hotel_radu.glb', units: 'm', up: '+Y', sea: '+Z',
  params: { floors: FLOORS, roomsPerSide: ROOMS_PER_SIDE, materials: MATERIALS },
  numbering: `01-${p2(ROOMS_PER_SIDE)} spre mare si ${p2(ROOMS_PER_SIDE + 1)}-${p2(2 * ROOMS_PER_SIDE)} in spate, de la stanga la dreapta cum privesti fiecare fatada din exterior`,
  counts: { nodes: names.length, rooms: rooms.length, triangles: tris, materials: doc.getRoot().listMaterials().length, bytes: glb.byteLength },
  floors: pick(/^(floor_\d\d|roof)$/),
  floorParts: pick(/^floor_\d\d_/),
  rooms,
  roomParts: Object.fromEntries(['body', 'glass', 'label', 'type', 'light'].map((k) => [k, rooms.map((r) => `${r}_${k}`)])),
  emissive: pick(/^(roof_sign|roof_beacon|entrance_light|pergola_lights|pool_light_\d\d|garden_light_\d\d|corner_led_\d\d|floor_\d\d_led)$/),
  uvPlanes: { label: 'room_XXXX_label', type: 'room_XXXX_type', floorSign: 'floor_NN_sign', water: 'pool_water', note: 'UV 0-1, conventia glTF: texture.flipY = false' },
  site: names.slice(names.indexOf('resort')),
  all: names,
}, null, 1));
console.log({ noduri: names.length, camere: rooms.length, triunghiuri: tris, materiale: doc.getRoot().listMaterials().length, MB: +(glb.byteLength / 1e6).toFixed(2), inaltimeAcoperis: ROOF_Y });
