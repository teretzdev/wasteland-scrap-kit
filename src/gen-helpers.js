import * as THREE from "three";
import { mat, goopMat, jitterGeometry } from "./materials.js";

// Shared helpers for the 1,200-asset generated kit.

export function add(parent, geo, material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const cyl = (rt, rb, h, s = 8) => new THREE.CylinderGeometry(rt, rb, h, s);
export const cone = (r, h, s = 8) => new THREE.ConeGeometry(r, h, s);
export const ico = (r, d = 0) => new THREE.IcosahedronGeometry(r, d);
export const torus = (r, t, rs = 6, ts = 10) => new THREE.TorusGeometry(r, t, rs, ts);
export const sph = (r, ws = 8, hs = 4) => new THREE.SphereGeometry(r, ws, hs);

export const pick = (r, a) => a[Math.min(a.length - 1, Math.floor(r() * a.length))];
export const R = (r, a, b) => a + (b - a) * r();
export const RI = (r, a, b) => Math.floor(R(r, a, b + 0.999));
export const chance = (r, p) => r() < p;

export function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function wheel(parent, x, y, z, rad = 0.45, w = 0.32) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  add(g, cyl(rad, rad, w, 10), mat("rubber"), 0, 0, 0, 0, 0, Math.PI / 2);
  add(g, cyl(rad * 0.45, rad * 0.45, w + 0.05, 6), mat("metal"), 0, 0, 0, 0, 0, Math.PI / 2);
  parent.add(g);
  return g;
}

export function crate(parent, x, y, z, s = 0.7, ry = 0, wood = "wood") {
  const c = new THREE.Group();
  c.position.set(x, y + s / 2, z);
  c.rotation.y = ry;
  add(c, box(s, s, s), mat(wood), 0, 0, 0);
  for (const e of [-1, 1]) {
    add(c, box(s + 0.04, 0.08, s + 0.04), mat("woodDark"), 0, e * (s / 2 - 0.05), 0);
    add(c, box(0.08, s + 0.04, s + 0.04), mat("woodDark"), e * (s / 2 - 0.02), 0, 0);
  }
  parent.add(c);
  return c;
}

export function barrel(parent, x, z, m = "accent", lying = false, ry = 0) {
  const b = new THREE.Group();
  if (lying) {
    b.position.set(x, 0.42, z);
    b.rotation.set(0, ry, Math.PI / 2);
  } else {
    b.position.set(x, 0, z);
    b.rotation.y = ry;
  }
  add(b, cyl(0.4, 0.4, 1.0, 10), mat(m), 0, 0.5, 0);
  for (const y of [0.28, 0.72]) add(b, torus(0.41, 0.045, 5, 12), mat("metalDark"), 0, y, 0, Math.PI / 2, 0, 0);
  add(b, cyl(0.36, 0.36, 0.04, 10), mat("metalDark"), 0, 1.0, 0);
  if (!lying) add(b, cyl(0.42, 0.42, 0.18, 10), mat("hazard"), 0, 0.5, 0);
  parent.add(b);
  return b;
}

export function rubble(parent, r, count, spread, mats = ["metalDark", "rust", "sandDark"]) {
  for (let i = 0; i < count; i++) {
    const rad = R(r, 0.12, 0.3);
    add(
      parent,
      jitterGeometry(ico(rad, 0), rad * 0.5, Math.floor(r() * 9999)),
      mat(pick(r, mats)),
      R(r, -spread, spread),
      rad * 0.55,
      R(r, -spread, spread),
      r(),
      r() * 3,
      r()
    );
  }
}

export function sandPatch(parent, x, z, rad, seed, m = "sandDark", flat = 0.24) {
  const mesh = add(parent, jitterGeometry(ico(rad, 0), rad * 0.45, seed), mat(m), x, 0, z);
  mesh.scale.y = flat;
  return mesh;
}

export function tyre(parent, x, y, z, rad = 0.42, rx = Math.PI / 2, ry = 0, rz = 0) {
  return add(parent, torus(rad, rad * 0.45, 7, 11), mat("rubber"), x, y, z, rx, ry, rz);
}

// Small goop blob with optional bubbles.
export function goopBlob(parent, x, z, rad = 0.5, seed = 1) {
  add(parent, new THREE.CylinderGeometry(rad * 1.15, rad * 1.3, 0.05, 9), goopMat(), x, 0.03, z);
  const a = add(parent, jitterGeometry(ico(rad * 0.6, 0), rad * 0.25, seed), goopMat(), x + rad * 0.2, 0.12, z + rad * 0.1);
  a.scale.y = 0.5;
  add(parent, ico(rad * 0.28, 1), goopMat(), x - rad * 0.3, rad * 0.2, z + rad * 0.3);
  add(parent, ico(rad * 0.08, 1), mat("goop"), x + rad * 0.1, rad * 0.75, z - rad * 0.15);
}

export function awning(g, x, y, z, w, r, depth = 0.9, cols = ["fabric", "accent"], ry = 0) {
  const p = new THREE.Group();
  p.position.set(x, y, z);
  p.rotation.y = ry;
  const n = Math.max(3, Math.round(w / 0.46));
  for (let i = 0; i < n; i++) {
    const sx = -w / 2 + ((i + 0.5) * w) / n;
    add(p, box(w / n, 0.06, depth), mat(cols[i % 2]), sx, 0, 0, 0.28, 0, 0);
    add(p, box(w / n, 0.28, 0.05), mat(cols[i % 2]), sx, -0.24, depth / 2 + 0.03);
  }
  add(p, box(w + 0.12, 0.09, 0.09), mat("woodDark"), 0, 0.15, -depth / 2);
  g.add(p);
  return p;
}

export function skull(g, x, y, z, s = 1) {
  add(g, ico(0.34 * s, 0), mat("bone"), x, y, z);
  add(g, box(0.44 * s, 0.3 * s, 0.4 * s), mat("bone"), x, y - 0.24 * s, z + 0.04 * s);
  add(g, ico(0.09 * s, 0), mat("glass"), x - 0.12 * s, y + 0.04 * s, z + 0.3 * s);
  add(g, ico(0.09 * s, 0), mat("glass"), x + 0.12 * s, y + 0.04 * s, z + 0.3 * s);
}

export function door(g, x, y, z, w, h, r, leafM, ry = 0) {
  const p = new THREE.Group();
  p.position.set(x, y, z);
  p.rotation.y = ry;
  add(p, box(w + 0.18, h + 0.12, 0.1), mat("metalDark"), 0, h / 2 + 0.04, 0);
  add(p, box(w, h, 0.14), mat(leafM), 0, h / 2, 0.02);
  add(p, box(w * 0.7, 0.08, 0.16), mat("metalDark"), 0, h * 0.72, 0.04);
  add(p, box(w * 0.7, 0.08, 0.16), mat("metalDark"), 0, h * 0.28, 0.04);
  add(p, ico(0.07, 0), mat("hazard"), w / 2 - 0.14, h * 0.48, 0.11);
  g.add(p);
  return p;
}

export function windowBox(g, x, y, z, w, h, r, opts = {}) {
  const p = new THREE.Group();
  p.position.set(x, y, z);
  p.rotation.y = opts.ry ?? 0;
  add(p, box(w + 0.14, h + 0.14, 0.08), mat("metalDark"), 0, 0, 0);
  add(p, box(w, h, 0.12), mat("glass"), 0, 0, 0.02);
  add(p, box(w + 0.22, 0.09, 0.14), mat("metalDark"), 0, -h / 2 - 0.08, 0.05);
  if (opts.bars) for (let i = -1; i <= 1; i++) add(p, box(0.05, h, 0.06), mat("metal"), (i * w) / 3, 0, 0.09);
  if (opts.boarded) for (let i = 0; i < 2; i++) add(p, box(w + 0.1, 0.16, 0.06), mat("wood"), 0, -h * 0.2 + i * h * 0.4, 0.1, 0, 0, (i ? 1 : -1) * 0.18);
  g.add(p);
  return p;
}

export function signBoard(g, x, y, z, w, h, r, opts = {}) {
  const p = new THREE.Group();
  p.position.set(x, y, z);
  p.rotation.y = opts.ry ?? 0;
  add(p, box(w + 0.12, h + 0.12, 0.1), mat("rustDark"), 0, 0, 0);
  add(p, box(w, h, 0.12), mat(opts.base ?? "cream"), 0, 0, 0.02);
  add(p, box(w * 0.66, h * 0.2, 0.06), mat(pick(r, ["rustDark", "accent", "metalDark"])), w * 0.06, h * 0.14, 0.1);
  add(p, box(w * 0.4, h * 0.16, 0.06), mat("metalDark"), -w * 0.08, -h * 0.18, 0.1);
  add(p, box(w * 0.16, h * 0.16, 0.06), mat("accent"), w * 0.3, -h * 0.18, 0.1);
  if (opts.skull) skull(p, -w * 0.34, 0.02, 0.1, Math.min(0.8, h * 1.05));
  g.add(p);
  return p;
}

export function tankOnRoof(g, x, y, z, rad, h, m) {
  add(g, cyl(rad, rad, h, 9), mat(m), x, y + h / 2, z);
  add(g, cyl(rad * 0.86, rad * 0.86, 0.06, 9), mat("metalDark"), x, y + h + 0.02, z);
  add(g, torus(rad + 0.02, 0.05, 5, 12), mat("metalDark"), x, y + h * 0.35, z, Math.PI / 2, 0, 0);
  add(g, torus(rad + 0.02, 0.05, 5, 12), mat("metalDark"), x, y + h * 0.75, z, Math.PI / 2, 0, 0);
  for (const s of [-1, 1]) add(g, box(0.1, 0.26, rad * 1.6), mat("metalDark"), x + s * rad * 0.8, y + 0.12, z);
}

// Corrugated wall panel with ribs standing on y = 0.
export function corrugated(parent, w, h, d, x, y, z, m = "rustDark", rib = "metalDark", ry = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = ry;
  add(g, box(w, h, d), mat(m), 0, 0, 0);
  const n = Math.max(1, Math.floor(w / 0.46));
  for (let i = 0; i < n; i++) {
    const rx = -w / 2 + (i + 0.5) * (w / n);
    add(g, box(0.11, h - 0.16, 0.05), mat(rib), rx, 0, d / 2 + 0.02);
    add(g, box(0.11, h - 0.16, 0.05), mat(rib), rx, 0, -d / 2 - 0.02);
  }
  parent.add(g);
  return g;
}
