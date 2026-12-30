import * as THREE from "three";
import { mat, goopMat, jitterGeometry } from "./materials.js";
import { add, box, cyl, cone, ico, sph, torus, pick, R, RI, chance, crate, barrel, rubble, sandPatch, tyre, goopBlob, corrugated, awning, skull, door, windowBox, signBoard, tankOnRoof } from "./gen-helpers.js";

// Buildings, part C: watch tower, bunker, city wall, fight pit, ruin, container home.

const WALLS = ["rustDark", "metalDark", "goopDark", "sandDark", "olive", "rust", "metal", "fabric"];
const ROOFS = ["rust", "metal", "rustDark", "sandDark", "accent", "goopDark", "olive"];
const TRIMS = ["metalDark", "rustDark", "woodDark", "metal"];
const BARRELS = ["accent", "rust", "goopDark", "metal", "olive", "hazard"];

function ladder(g, x, y0, y1, z, ry = 0, w = 0.56) {
  const p = new THREE.Group();
  p.position.set(x, 0, z);
  p.rotation.y = ry;
  for (const sx of [-w / 2, w / 2]) add(p, box(0.07, y1 - y0, 0.07), mat("metalDark"), sx, (y0 + y1) / 2, 0);
  const n = Math.max(2, Math.floor((y1 - y0) / 0.36));
  for (let i = 0; i < n; i++) add(p, box(w, 0.06, 0.06), mat("metal"), 0, y0 + 0.2 + i * ((y1 - y0 - 0.3) / n), 0);
  g.add(p);
  return p;
}

function watchTowerFamily(r, v) {
  const g = new THREE.Group();
  const legH = R(r, 3.2, 4.0);
  const spread = R(r, 1.0, 1.25);
  const legM = mat(pick(r, ["woodDark", "metalDark", "rustDark", "wood"]));
  const trim = mat(pick(r, TRIMS));
  const roofM = mat(pick(r, ROOFS));
  const cw = R(r, 1.9, 2.3);
  // four legs with braces
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    add(g, box(0.22, legH, 0.22), legM, sx * spread, legH / 2, sz * spread, sz * 0.05, 0, -sx * 0.05);
    add(g, box(0.42, 0.2, 0.42), mat("metalDark"), sx * spread, 0.1, sz * spread);
  }
  for (const t of [0.3, 0.62]) {
    const y = legH * t;
    for (const s of [-1, 1]) {
      add(g, box(spread * 2, 0.12, 0.12), legM, 0, y, s * spread);
      add(g, box(0.12, 0.12, spread * 2), legM, s * spread, y, 0);
    }
  }
  for (const s of [-1, 1]) {
    const len = Math.hypot(spread * 2, legH * 0.36);
    const ang = Math.atan2(legH * 0.36, spread * 2);
    add(g, box(len, 0.1, 0.1), legM, 0, legH * 0.28, s * spread, 0, 0, ang);
    add(g, box(len, 0.1, 0.1), legM, 0, legH * 0.48, s * spread, 0, 0, -ang);
    add(g, box(0.1, 0.1, len), legM, s * spread, legH * 0.28, 0, ang, 0, 0);
  }
  // platform and railings
  add(g, box(cw + 0.8, 0.18, cw + 0.8), legM, 0, legH + 0.05, 0);
  for (const s of [-1, 1]) {
    const ex = (cw + 0.8) / 2;
    for (let i = -1; i <= 1; i++) {
      add(g, box(0.1, 0.8, 0.1), trim, i * (ex - 0.06), legH + 0.52, s * ex);
      add(g, box(0.1, 0.8, 0.1), trim, s * ex, legH + 0.52, i * (ex - 0.06));
    }
    add(g, box(cw + 0.8, 0.1, 0.1), mat("rust"), 0, legH + 0.9, s * ex);
    add(g, box(0.1, 0.1, cw + 0.8), mat("rust"), s * ex, legH + 0.9, 0);
  }
  // cabin
  const cy = legH + 0.14;
  const ch = R(r, 1.25, 1.5);
  add(g, box(cw, ch, cw), mat(pick(r, WALLS)), 0, cy + ch / 2, 0);
  if (chance(r, 0.6)) {
    for (let i = -1; i <= 1; i++) for (const s of [-1, 1]) add(g, box(0.1, ch - 0.2, 0.06), mat("metalDark"), i * cw * 0.28, cy + ch / 2, s * (cw / 2 + 0.02));
  }
  add(g, box(cw * 0.62, ch * 0.34, 0.08), mat("glass"), 0, cy + ch * 0.62, cw / 2 + 0.03);
  add(g, box(0.08, ch * 0.34, cw * 0.62), mat("glass"), cw / 2 + 0.03, cy + ch * 0.62, 0);
  add(g, box(0.08, ch * 0.34, cw * 0.62), mat("glass"), -cw / 2 - 0.03, cy + ch * 0.62, 0);
  if (chance(r, 0.5)) door(g, 0, legH + 0.14, -cw / 2 - 0.02, 0.7, 1.2, r, pick(r, ["rust", "metal", "wood"]));
  // roof: cone or slab
  if (chance(r, 0.55)) {
    add(g, cone(cw * 0.86, R(r, 0.8, 1.1), 4), roofM, 0, cy + ch + 0.42, 0, 0, Math.PI / 4, 0);
    add(g, ico(0.1, 0), mat("metal"), 0, cy + ch + 0.96, 0);
  } else {
    add(g, box(cw + 0.5, 0.14, cw + 0.5), roofM, 0.04, cy + ch + 0.1, 0, 0.08, 0, 0.05);
    for (let i = 0; i < 4; i++) add(g, box(0.09, 0.06, cw + 0.42), trim, -cw / 2 + ((i + 0.5) * cw) / 4, cy + ch + 0.2, 0, 0.08, 0, 0.05);
  }
  // ladder, searchlight, flag, winch
  for (const e of [-0.26, 0.26]) add(g, box(0.07, legH + 0.3, 0.07), trim, e, (legH + 0.3) / 2, spread + 0.16, 0.05, 0, 0);
  for (let i = 0; i < 8; i++) add(g, box(0.52, 0.06, 0.06), trim, 0, 0.5 + i * ((legH - 0.2) / 8), spread + 0.16 + 0.02 * i);
  const s = pick(r, [-1, 1]);
  add(g, cyl(0.15, 0.2, 0.4, 8), mat("metal"), s * (cw / 2 - 0.1), cy + ch - 0.28, cw / 2 + 0.3, 1.0, 0, 0);
  add(g, cyl(0.18, 0.18, 0.06, 8), mat("hazard"), s * (cw / 2 - 0.1), cy + ch - 0.14, cw / 2 + 0.48, 1.0, 0, 0);
  add(g, cyl(0.04, 0.04, 1.9, 5), mat("metalDark"), -s * (cw / 2 - 0.1), cy + ch + 0.7, -cw / 2 + 0.1);
  add(g, box(0.06, 0.5, 0.8), mat("accent"), -s * (cw / 2 - 0.1), cy + ch + 1.3, -cw / 2 + 0.1 + 0.4);
  add(g, new THREE.TorusGeometry(0.26, 0.05, 5, 9), mat("metalDark"), s * spread * 0.5, legH + 0.3, legH > 0 ? 0 : 0, 0, 0, 0);
  // ground props: sandbags, barrel, crate, goop
  if (chance(r, 0.65)) for (let i = 0; i < 3; i++) add(g, box(0.7, 0.28, 0.42), mat(i % 2 ? "fabric" : "sandDark"), -spread + 0.3 + i * 0.66, 0.15 + Math.floor(i / 2) * 0.28, -spread - 0.35, 0, 0.08 * i, 0);
  if (chance(r, 0.6)) barrel(g, spread + 0.45, -spread * 0.6, pick(r, BARRELS));
  if (chance(r, 0.55)) crate(g, -spread - 0.5, 0, spread * 0.5, R(r, 0.55, 0.68), r() * 0.5);
  if (chance(r, 0.45)) sandPatch(g, R(r, -0.8, 0.8), spread + 0.6, 0.95, v * 193 + 1, "sandDark", 0.2);
  if (chance(r, 0.35)) goopBlob(g, R(r, -0.8, 0.8), spread + 0.9, 0.36, v * 197 + 5);
  return g;
}

function bunkerFamily(r, v) {
  const g = new THREE.Group();
  const w = R(r, 4.2, 5.4), h = R(r, 1.7, 2.3), d = R(r, 2.8, 3.5);
  const wallN = pick(r, ["sandDark", "metalDark", "sand", "olive", "rustDark", "metal"]);
  const trim = mat(pick(r, TRIMS));
  // thick two-tier concrete body
  add(g, box(w + 0.5, 0.3, d + 0.5), mat("metalDark"), 0, 0.15, 0);
  const geo = jitterGeometry(box(w, h, d), 0.08, v * 199 + 7);
  add(g, geo, mat(wallN), 0, 0.3 + h / 2, 0);
  add(g, box(w + 0.3, 0.22, d + 0.3), mat("sandDark"), 0, 0.3 + h + 0.08, 0, 0.03, 0, 0.02);
  // stepped roof block
  add(g, box(w * 0.62, 0.4, d * 0.6), mat("sandDark"), R(r, -w * 0.12, w * 0.12), 0.3 + h + 0.37, -0.1);
  // firing slits
  for (const sx of [-0.3, 0.22]) add(g, box(w * 0.24, 0.16, 0.08), mat("glass"), sx * w, 0.3 + h * 0.68, d / 2 + 0.03);
  add(g, box(0.08, 0.16, d * 0.42), mat("glass"), w / 2 + 0.03, 0.3 + h * 0.68, 0);
  // blast door with wheel lock on the front
  const dz = d / 2 + 0.04;
  add(g, box(1.4, 1.9, 0.22), trim, -w * 0.18, 0.3 + 0.95, dz + 0.02);
  add(g, box(1.16, 1.66, 0.14), mat(pick(r, ["metal", "rust", "metalDark", "goopDark"])), -w * 0.18, 0.3 + 0.95, dz + 0.1);
  add(g, torus(0.34, 0.07, 5, 12), mat("hazard"), -w * 0.18, 0.3 + 1.0, dz + 0.22);
  for (let i = 0; i < 3; i++) add(g, box(0.7, 0.07, 0.07), mat("metal"), -w * 0.18, 0.3 + 1.0, dz + 0.22, 0, 0, (i * Math.PI) / 3);
  for (const e of [-0.4, 0.4]) add(g, box(0.14, 0.2, 0.12), trim, -w * 0.18 + e, 0.3 + 1.6, dz + 0.12);
  // hazard stripes on the door frame
  for (let i = 0; i < 3; i++) add(g, box(0.26, 1.8, 0.06), mat(i % 2 ? "hazard" : "metalDark"), -w * 0.18 - 0.88 + i * 0.88, 0.3 + 0.95, dz + 0.16, 0, 0, 0.3);
  // sandbag wall in front of the slit side
  for (let i = 0; i < 5; i++) {
    const sx = w * 0.08 + i * 0.64;
    add(g, box(0.68, 0.28, 0.42), mat(i % 2 ? "fabric" : "sandDark"), sx, 0.3 + 0.14, d / 2 + 0.75, 0, 0.1 * i, 0);
    if (i % 2 === 0) add(g, box(0.68, 0.28, 0.42), mat("fabric"), sx + 0.1, 0.3 + 0.42, d / 2 + 0.75, 0, -0.08, 0);
  }
  // vents, antenna, periscope, dish, gun barrel
  add(g, cyl(0.14, 0.14, 0.8, 7), trim, w * 0.3, 0.3 + h + 0.55, -d * 0.2);
  add(g, cyl(0.22, 0.16, 0.2, 7), mat("rust"), w * 0.3, 0.3 + h + 1.0, -d * 0.2);
  add(g, cyl(0.04, 0.04, 2.2, 5), mat("metalDark"), -w * 0.36, 0.3 + h + 1.2, -d * 0.32, 0.06, 0, 0.12);
  add(g, box(0.7, 0.05, 0.05), mat("metal"), -w * 0.28, 0.3 + h + 1.9, -d * 0.32);
  add(g, box(0.34, 0.24, 0.34), mat("hazard"), -w * 0.36, 0.3 + h + 2.34, -d * 0.32);
  if (chance(r, 0.55)) {
    // turret barrel poking out of the firing slit side
    add(g, cyl(0.1, 0.12, 1.6, 7), mat("metalDark"), w * 0.36, 0.3 + h * 0.72, d / 2 + 0.5, Math.PI / 2, 0, 0);
    add(g, cyl(0.16, 0.16, 0.3, 7), mat("rust"), w * 0.36, 0.3 + h * 0.72, d / 2 + 1.1, Math.PI / 2, 0, 0);
    add(g, box(0.6, 0.5, 0.7), mat("metal"), w * 0.36, 0.3 + h * 0.72, d / 2 + 0.2);
  }
  if (chance(r, 0.5)) {
    // searchlight on the roof block
    add(g, box(0.3, 0.3, 0.3), trim, 0, 0.3 + h + 0.72, 0);
    add(g, cyl(0.24, 0.28, 0.42, 8), mat("metal"), 0, 0.3 + h + 0.98, 0.1, 1.0, 0, 0);
    add(g, cyl(0.26, 0.26, 0.06, 8), mat("hazard"), 0, 0.3 + h + 1.1, 0.3, 1.0, 0, 0);
  }
  // ladder rungs on the side and clutter
  for (let i = 0; i < 4; i++) add(g, box(0.5, 0.07, 0.07), trim, -w / 2 - 0.08, 0.5 + i * 0.42, 0.4);
  for (const e of [-0.26, 0.26]) add(g, box(0.07, 1.9, 0.07), trim, -w / 2 - 0.08, 1.15, 0.4 + e);
  if (chance(r, 0.6)) barrel(g, w / 2 + 0.4, -d * 0.2, pick(r, BARRELS));
  if (chance(r, 0.5)) crate(g, -w / 2 - 0.5, 0, d / 2 + 0.4, R(r, 0.55, 0.68), r() * 0.5);
  if (chance(r, 0.5)) rubble(g, r, 4, w * 0.5, ["sandDark", "metal", "rust"]);
  if (chance(r, 0.35)) goopBlob(g, R(r, -w * 0.3, w * 0.3), d / 2 + 1.05, 0.36, v * 211 + 3);
  return g;
}

function cityWallFamily(r, v) {
  const g = new THREE.Group();
  const type = v % 4; // 0 plain, 1 spikes, 2 walkway, 3 gate arch
  const wallN = pick(r, WALLS);
  const trim = mat(pick(r, TRIMS));
  const capM = mat(pick(r, ROOFS));
  if (type === 3) {
    // gate arch: two pillars and a beam, open below
    const span = R(r, 2.5, 3.0), ph = R(r, 2.6, 3.2), pw = R(r, 0.85, 1.1), pd = R(r, 0.9, 1.2);
    for (const s of [-1, 1]) {
      corrugated(g, pw, ph, pd, s * (span / 2 + pw / 2), ph / 2, 0, wallN, "metalDark");
      add(g, box(pw + 0.3, 0.16, pd + 0.3), capM, s * (span / 2 + pw / 2), ph + 0.06, 0);
      for (let i = 0; i < 4; i++) add(g, box(pw * 0.5, 0.18, 0.08), mat("hazard"), s * (span / 2 + pw / 2), 0.7 + i * 0.6, pd / 2 + 0.03, 0, 0, 0.5);
    }
    const bh = R(r, 0.7, 0.95), bw2 = span + pw * 2 + 0.2;
    add(g, box(bw2, bh, pd + 0.1), mat(wallN), 0, ph + 0.14 + bh / 2, 0);
    add(g, box(bw2 + 0.3, 0.14, pd + 0.3), capM, 0, ph + 0.14 + bh + 0.07, 0, 0, 0, 0.03);
    // spikes along the top and a skull emblem in the middle
    for (let i = -3; i <= 3; i++) add(g, cone(0.11, 0.5, 5), mat("metal"), i * (bw2 / 7.4), ph + 0.14 + bh + 0.3, 0);
    skull(g, 0, ph + 0.14 + bh / 2, pd / 2 + 0.08, 0.9);
    add(g, box(1.2, 0.16, 0.12), mat("hazard"), 0, ph + 0.14 + bh - 0.35, pd / 2 + 0.06);
    // planks over the opening and a hanging banner
    add(g, box(span + 0.4, 0.14, 0.3), trim, 0, ph - 0.25, 0, 0, 0, 0.05);
    add(g, box(0.06, 0.9, 0.5), mat("accent"), -span * 0.3, ph - 0.8, 0.12);
    // posts and chain
    for (const s of [-1, 1]) add(g, cyl(0.05, 0.05, 0.7, 5), mat("metalDark"), s * span * 0.3, ph - 0.65, 0.1);
    add(g, box(span * 0.64, 0.05, 0.05), mat("metalDark"), 0, ph - 1.0, 0.1, 0, 0, 0.12);
    rubble(g, r, 4, 2.2, ["sandDark", "metal", "rust"]);
    if (chance(r, 0.6)) barrel(g, span / 2 + pw + 0.4, 0.7, pick(r, BARRELS));
    return g;
  }
  const L = R(r, 4.4, 5.6), h = R(r, 2.5, 3.4), d = R(r, 0.8, 1.15);
  add(g, box(L + 0.3, 0.2, d + 0.4), mat("metalDark"), 0, 0.1, 0);
  corrugated(g, L, h, d, 0, 0.2 + h / 2, 0, wallN, "metalDark");
  const top = 0.2 + h;
  // cap and buttress posts
  add(g, box(L + 0.36, 0.18, d + 0.36), capM, 0, top + 0.08, 0);
  for (const x of [-L / 2 + 0.1, 0, L / 2 - 0.1]) {
    add(g, box(0.42, h + 0.3, d + 0.36), trim, x, 0.2 + (h + 0.3) / 2, 0);
    add(g, box(0.56, 0.16, d + 0.5), mat("metalDark"), x, 0.26, 0);
  }
  // patches, hazard bands, a ladder and a lamp
  add(g, box(R(r, 1.0, 1.8), 0.7, 0.05), mat(pick(r, ["rust", "metalDark", "accent", "goopDark"])), R(r, -L * 0.28, L * 0.28), 0.9 + R(r, 0, 1.2), d / 2 + 0.03);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) add(g, box(0.6, 0.18, 0.06), mat(i % 2 ? "hazard" : "metalDark"), -L * 0.36 + i * (L * 0.24), 0.72, s * (d / 2 + 0.03), 0, 0, 0.45);
  if (type === 1) {
    // row of spikes and coil of wire on top
    for (let i = 0; i < 9; i++) add(g, cone(0.1, R(r, 0.4, 0.6), 5), mat("metal"), -L / 2 + 0.35 + i * ((L - 0.7) / 8), top + 0.42, 0);
    for (let i = 0; i < 4; i++) add(g, torus(0.26, 0.05, 5, 9), mat("metalDark"), -L * 0.36 + i * L * 0.24, top + 0.38, 0, Math.PI / 2, 0, 0);
  } else if (type === 2) {
    // walkway with railing on one side
    add(g, box(L * 0.86, 0.1, 0.62), mat("wood"), 0, top + 0.36, d / 2 + 0.1);
    for (let i = 0; i < 4; i++) add(g, box(0.08, 0.66, 0.08), trim, -L * 0.36 + i * L * 0.24, top + 0.72, d / 2 + 0.38);
    add(g, box(L * 0.84, 0.08, 0.08), mat("rust"), 0, top + 1.06, d / 2 + 0.38);
    for (const x of [-L * 0.34, L * 0.1]) add(g, box(0.1, 0.5, 0.5), trim, x, top + 0.24, 0);
    if (chance(r, 0.6)) ladder(g, -L * 0.3, 0.2, top + 0.4, d / 2 + 0.42);
  } else {
    // plain top with a few stacked tyres and a banner
    for (let i = 0; i < 3; i++) add(g, cone(0.1, 0.42, 5), mat("metal"), R(r, -L * 0.38, L * 0.38), top + 0.4, 0);
  }
  if (chance(r, 0.7)) {
    const lx = R(r, -L * 0.3, L * 0.3);
    add(g, box(0.1, 0.1, 0.6), trim, lx, top + 0.5, d / 2 + 0.2);
    add(g, box(0.28, 0.18, 0.3), mat("hazard"), lx, top + 0.42, d / 2 + 0.5);
  }
  // ground clutter
  if (chance(r, 0.65)) rubble(g, r, 4, L * 0.45, ["sandDark", "metal", "rust"]);
  if (chance(r, 0.6)) barrel(g, R(r, -L * 0.42, L * 0.42), d / 2 + 0.55, pick(r, BARRELS));
  if (chance(r, 0.5)) tyre(g, R(r, -L * 0.42, L * 0.42), 0.22, -d / 2 - 0.45, 0.42, Math.PI / 2, 0, 0);
  if (chance(r, 0.4)) goopBlob(g, R(r, -L * 0.3, L * 0.3), d / 2 + 0.9, 0.36, v * 223 + 3);
  if (chance(r, 0.5)) sandPatch(g, R(r, -L * 0.35, L * 0.35), d / 2 + 0.5, 1.0, v * 227 + 1, "sandDark", 0.2);
  return g;
}

function fightPitFamily(r, v) {
  const g = new THREE.Group();
  const rad = R(r, 1.9, 2.3);
  const segs = RI(r, 9, 11);
  const wallM = mat(pick(r, ["rustDark", "metalDark", "goopDark", "sandDark", "woodDark", "olive"]));
  const trim = mat(pick(r, TRIMS));
  const accent = mat(pick(r, ["accent", "hazard", "rust", "goop"]));
  // arena floor
  add(g, new THREE.CylinderGeometry(rad * 0.92, rad, 0.12, 12), mat("sandDark"), 0, 0.06, 0);
  add(g, new THREE.CylinderGeometry(rad * 0.6, rad * 0.6, 0.03, 12), mat("sand"), 0, 0.13, 0);
  // ring of scrap wall panels with a gate gap at the front
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const deg = (a * 180) / Math.PI;
    if (deg > 70 && deg < 110) continue; // gate gap towards +z
    const px = Math.cos(a) * rad, pz = Math.sin(a) * rad;
    const hh = R(r, 0.75, 1.1), ww = ((2 * Math.PI * rad) / segs) * 0.94;
    const seg = new THREE.Group();
    seg.position.set(px, 0, pz);
    seg.rotation.y = -a + Math.PI / 2;
    add(seg, box(ww, hh, 0.22), wallM, 0, 0.1 + hh / 2, 0);
    for (let k = -1; k <= 1; k++) add(seg, box(0.1, hh - 0.1, 0.26), trim, k * ww * 0.3, 0.1 + hh / 2, 0);
    add(seg, box(ww + 0.16, 0.12, 0.32), trim, 0, 0.1 + hh, 0);
    if (chance(r, 0.5)) add(seg, cone(0.09, 0.42, 5), mat("metal"), R(r, -ww * 0.3, ww * 0.3), 0.1 + hh + 0.24, 0);
    if (chance(r, 0.35)) add(seg, box(ww * 0.6, 0.2, 0.06), accent, 0, 0.1 + hh * 0.55, 0.14);
    g.add(seg);
  }
  // gate posts and top beam
  for (const s of [-1, 1]) {
    const px = Math.sin((72 * Math.PI) / 180) * rad * s;
    const pz = Math.cos((72 * Math.PI) / 180) * rad;
    add(g, box(0.3, 2.6, 0.3), trim, px, 1.3, pz);
    add(g, box(0.46, 0.2, 0.46), mat("metalDark"), px, 0.1, pz);
    add(g, cone(0.14, 0.5, 5), mat("metal"), px, 2.85, pz);
    add(g, box(0.5, 0.35, 0.5), mat("hazard"), px, 1.15, pz);
    if (s > 0) {
      add(g, box(0.06, 0.9, 0.8), mat("accent"), px + 0.22, 2.0, pz - 0.5);
      add(g, cone(0.4, 0.3, 3), mat("accent"), px + 0.22, 1.4, pz - 0.5, Math.PI, 0, 0);
    }
  }
  const gz = Math.cos((72 * Math.PI) / 180) * rad;
  const gx = Math.sin((72 * Math.PI) / 180) * rad;
  add(g, box(gx * 2 + 0.5, 0.24, 0.3), wallM, 0, 2.66, gz);
  skull(g, 0, 2.95, gz, 0.95);
  for (let i = -2; i <= 2; i++) if (i !== 0) add(g, cone(0.1, 0.44, 5), mat("metal"), i * gx * 0.42, 2.92, gz);
  // corner posts with torches and hanging bones
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const px = Math.cos(a) * rad * 0.94, pz = Math.sin(a) * rad * 0.94;
    add(g, cyl(0.09, 0.12, 2.7, 6), mat("woodDark"), px, 1.35, pz);
    add(g, ico(0.16, 0), mat("hazard"), px, 2.78, pz);
    add(g, ico(0.08, 0), mat("goop"), px, 2.92, pz);
    if (i % 2 === 0) {
      add(g, box(0.9, 0.12, 0.12), mat("wood"), px, 2.3, pz, 0, a, 0);
      add(g, box(0.05, 0.5, 0.05), mat("metalDark"), px, 2.0, pz);
      add(g, ico(0.13, 0), mat("bone"), px, 1.72, pz);
    } else {
      add(g, box(0.05, 1.0, 0.6), mat("accent"), px, 1.9, pz, 0, a + Math.PI / 2, 0);
    }
  }
  // centre pieces: weapon rack, skull pile, crates and tyres
  add(g, box(0.9, 0.12, 0.5), mat("wood"), -0.5, 0.5, -0.6, 0, 0.5, 0);
  for (const e of [-0.34, 0.34]) add(g, box(0.1, 0.42, 0.1), mat("woodDark"), -0.5 + e * 0.88, 0.24, -0.6 - e * 0.5);
  for (let i = -1; i <= 1; i++) add(g, cyl(0.04, 0.04, 1.0, 5), mat("metal"), -0.5 + i * 0.26, 0.95, -0.6 + i * 0.14, 0.3, 0.5, 0.3);
  add(g, ico(0.34, 0), mat("bone"), 0.7, 0.36, -0.5);
  add(g, box(0.5, 0.3, 0.4), mat("bone"), 0.76, 0.26, -0.3);
  add(g, box(0.5, 0.06, 0.4), mat("sand"), 1.2, 0.16, 0.9, 0, 0.5, 0);
  if (chance(r, 0.6)) tyre(g, -1.3, 0.22, 0.9, 0.4, Math.PI / 2, 0, 0);
  if (chance(r, 0.5)) barrel(g, 1.6, 0.6, pick(r, BARRELS));
  rubble(g, r, 4, rad * 1.15, ["sandDark", "sand", "rust"]);
  return g;
}

function ruinFamily(r, v) {
  const g = new THREE.Group();
  const w = R(r, 3.8, 5.0), d = R(r, 2.6, 3.4), h = R(r, 2.4, 3.4);
  const wallN = pick(r, WALLS);
  const trim = mat(pick(r, TRIMS));
  const roofM = mat(pick(r, ROOFS));
  const hw = w / 2, hd = d / 2;
  add(g, box(w + 0.2, 0.16, d + 0.2), mat("sandDark"), 0, 0.08, 0);
  // back wall: one tall section, one broken low section
  const split = R(r, -0.3, 0.3);
  const h1 = h * R(r, 0.82, 1.0), h2 = h * R(r, 0.35, 0.65);
  const aw = (split + hw) * 1;
  add(g, jitterGeometry(box(aw, h1, 0.24), 0.1, v * 229 + 1), mat(wallN), -hw + aw / 2, 0.16 + h1 / 2, -hd + 0.12);
  add(g, jitterGeometry(box(w - aw, h2, 0.24), 0.1, v * 229 + 2), mat(wallN), -hw + aw + (w - aw) / 2, 0.16 + h2 / 2, -hd + 0.12);
  add(g, box(w + 0.1, 0.14, 0.34), trim, 0, 0.24, -hd + 0.12);
  // left side wall: broken height with window gap made from two posts
  const sh = h * R(r, 0.6, 0.9);
  add(g, jitterGeometry(box(0.24, sh * 0.55, d * 0.4), 0.08, v * 229 + 3), mat(pick(r, WALLS)), -hw + 0.12, 0.16 + sh * 0.275, -hd + d * 0.2);
  add(g, jitterGeometry(box(0.24, sh * 0.42, d * 0.4), 0.08, v * 229 + 4), mat(wallN), -hw + 0.12, 0.16 + sh * 0.21, hd - d * 0.2);
  add(g, box(0.3, 0.16, d * 0.26), trim, -hw + 0.12, 0.16 + sh * 0.55, 0);
  // front: one column and a broken stub with a lintel
  const fh = h * R(r, 0.5, 0.8);
  add(g, jitterGeometry(box(0.34, fh, 0.34), 0.08, v * 229 + 5), mat(pick(r, WALLS)), hw - 0.2, 0.16 + fh / 2, hd - 0.2);
  add(g, jitterGeometry(box(0.3, fh * 0.45, 0.3), 0.08, v * 229 + 6), mat(wallN), hw * 0.15, 0.16 + fh * 0.225, hd - 0.2);
  const lin = add(g, box(1.9, 0.16, 0.3), trim, hw * 0.62, 0.16 + fh + 0.02, hd - 0.2, 0, 0, 0.14);
  lin.castShadow = true;
  // rebar sticking out of broken walls
  for (let i = 0; i < 4; i++) {
    const bx = -hw + 0.3 + r() * (w - 0.6);
    add(g, box(0.04, R(r, 0.4, 0.8), 0.04), mat("rustDark"), bx, 0.16 + (bx < -hw + aw ? h1 : h2) + 0.2, -hd + 0.12 + R(r, -0.06, 0.06), R(r, -0.4, 0.4), 0, R(r, -0.4, 0.4));
  }
  // collapsed roof slabs and a fallen beam
  add(g, box(R(r, 2.0, 2.8), 0.14, R(r, 1.4, 1.9)), roofM, R(r, -0.5, 0.7), 0.52, R(r, -0.4, 0.4), R(r, 0.15, 0.4), R(r, -0.4, 0.4), R(r, 0.1, 0.35));
  for (let i = -1; i <= 1; i++) add(g, box(0.1, 0.07, 1.6), trim, i * 0.6, 0.63, 0, 0.26, 0, 0);
  add(g, box(0.2, 0.2, d * 0.9), mat("woodDark"), -hw * 0.3, 0.24, 0.1, 0, 0.3, 0.12);
  // window frame still hanging in the back wall
  windowBox(g, -hw + aw * 0.5, 0.16 + h1 * 0.6, -hd + 0.26, 0.8, 0.7, r, { boarded: chance(r, 0.5) });
  // rubble, sand drift, props
  rubble(g, r, 7, w * 0.5, ["sandDark", "rust", "metal", "sand"]);
  sandPatch(g, R(r, -1, 1), hd + 0.3, 1.2, v * 233 + 2, "sandDark", 0.2);
  if (chance(r, 0.55)) crate(g, R(r, -1, 1), 0, R(r, -0.5, 0.8), R(r, 0.5, 0.68), r() * 0.7);
  if (chance(r, 0.5)) barrel(g, R(r, -hw - 0.3, hw + 0.3), hd + R(r, 0.3, 0.6), pick(r, BARRELS), chance(r, 0.4), 0.6);
  if (chance(r, 0.4)) goopBlob(g, R(r, -1.2, 1.2), R(r, 0.4, 1.0), 0.4, v * 239 + 3);
  if (chance(r, 0.4)) {
    tyre(g, R(r, -1.2, 1.2), 0.22, -hd - 0.4, 0.42, Math.PI / 2, 0, 0);
    tyre(g, R(r, -1.2, 1.2), 0.62, -hd - 0.4, 0.42, Math.PI / 2, 0.4, 0);
  }
  return g;
}

function containerHomeFamily(r, v) {
  const g = new THREE.Group();
  const L = R(r, 4.4, 5.2), W = 2.1, H = 2.2;
  const bodyN = pick(r, ["goopDark", "rust", "accent", "olive", "metalDark", "sandDark", "metal"]);
  const bodyM = mat(bodyN);
  const trim = mat(pick(r, ["metalDark", "rustDark", "metal", "woodDark"]));
  const roofM = mat(pick(r, ["rust", "metal", "olive", "goopDark", "sandDark"]));
  const floorY = 0.22;
  add(g, box(L + 0.2, 0.2, W + 0.2), mat("metalDark"), 0, 0.1, 0);
  // floor, roof, back wall, end walls (open long side faces +z)
  add(g, box(L, 0.1, W), mat("wood"), 0, floorY, 0);
  add(g, box(L, 0.12, W), roofM, 0, floorY + H, 0);
  add(g, box(L, H, 0.14), bodyM, 0, floorY + H / 2, -W / 2 + 0.07);
  for (const s of [-1, 1]) add(g, box(0.14, H, W), bodyM, s * (L / 2 - 0.07), floorY + H / 2, 0);
  // corner posts and top edge beams
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(g, box(0.18, H, 0.18), trim, sx * (L / 2 - 0.02), floorY + H / 2, sz * (W / 2 - 0.02));
  for (const y of [0.05, H - 0.05]) add(g, box(L + 0.08, 0.14, 0.12), trim, 0, floorY + y, W / 2 - 0.02);
  // corrugation ribs on the back and ends
  for (let i = 0; i < Math.floor(L / 0.46); i++) add(g, box(0.11, H - 0.24, 0.05), mat("metalDark"), -L / 2 + 0.25 + i * 0.46, floorY + H / 2, -W / 2 - 0.01);
  // interior: bed, pillow, blanket, table, lamp, shelf, rug
  const bx = -L * 0.26;
  add(g, box(1.7, 0.36, 1.1), mat("woodDark"), bx, floorY + 0.24, -W / 2 + 0.72);
  add(g, box(1.64, 0.16, 1.04), mat(pick(r, ["accent", "goopDark", "olive", "fabric"])), bx, floorY + 0.48, -W / 2 + 0.72);
  add(g, box(0.52, 0.14, 0.86), mat("cream"), bx - 0.52, floorY + 0.62, -W / 2 + 0.72);
  add(g, box(1.76, 0.5, 0.1), mat("woodDark"), bx, floorY + 0.5, -W / 2 + 0.14);
  // table and stool
  const tx = L * 0.24;
  add(g, box(1.1, 0.1, 0.75), mat("wood"), tx, floorY + 0.78, -W / 2 + 0.85);
  for (const e of [-0.45, 0.45]) add(g, box(0.1, 0.72, 0.7), mat("woodDark"), tx + e, floorY + 0.36, -W / 2 + 0.85);
  add(g, cyl(0.2, 0.17, 0.42, 8), mat("metalDark"), tx + 0.9, floorY + 0.21, -W / 2 + 1.0);
  add(g, box(0.2, 0.24, 0.2), mat("hazard"), tx - 0.2, floorY + 0.95, -W / 2 + 0.8);
  add(g, cyl(0.2, 0.26, 0.32, 7), mat("metal"), tx + 0.25, floorY + 1.0, -W / 2 + 0.9);
  // shelf on the back wall
  add(g, box(1.0, 0.08, 0.34), mat("wood"), L * 0.22, floorY + 1.5, -W / 2 + 0.3);
  for (let i = 0; i < 3; i++) add(g, cyl(0.08, 0.09, 0.24, 6), mat(pick(r, ["accent", "olive", "goopDark"])), tx - 0.25 + i * 0.26, floorY + 1.66, -W / 2 + 0.3);
  add(g, box(1.6, 0.03, 0.9), mat(pick(r, ["rust", "fabric", "accent"])), 0.1, floorY + 0.07, -0.1);
  // ramp and steps at the open side
  const rx = L * 0.22;
  for (let i = 0; i < 3; i++) add(g, box(1.1, 0.12, 0.42), mat("metal"), rx, floorY - 0.06 - i * 0.02, W / 2 + 0.2 + i * 0.36);
  add(g, box(0.9, 0.5, 0.1), trim, -L * 0.3, floorY + 0.3, W / 2 + 1.05, 0.25, 0, 0);
  // awning over the open side
  const cols = pick(r, [["fabric", "accent"], ["accent", "cream"], ["olive", "fabric"]]);
  const strips = Math.round(L * 0.72 / 0.5);
  for (let i = 0; i < strips; i++) add(g, box((L * 0.72) / strips * 0.96, 0.06, 1.2), mat(cols[i % 2]), -L * 0.06 + (i + 0.5 - strips / 2) * ((L * 0.72) / strips), floorY + H + 0.12, W / 2 + 0.42, 0.3, 0, 0);
  for (const e of [-1, 1]) add(g, box(0.07, 0.7, 0.07), trim, -L * 0.06 + e * L * 0.34, floorY + H - 0.1, W / 2 + 0.98);
  // roof deck with rail
  add(g, box(L * 0.6, 0.08, W * 0.7), mat("wood"), -L * 0.12, floorY + H + 0.1, -0.1);
  for (const x of [-L * 0.4, -L * 0.12, L * 0.16]) add(g, box(0.07, 0.6, 0.07), trim, x, floorY + H + 0.42, W * 0.24);
  add(g, box(L * 0.58, 0.06, 0.06), trim, -L * 0.12, floorY + H + 0.72, W * 0.24);
  // stove pipe, tank, solar panel, plant pot, crates
  add(g, cyl(0.1, 0.1, 1.2, 7), trim, L * 0.36, floorY + H + 0.6, -W * 0.24);
  add(g, cyl(0.16, 0.11, 0.2, 7), mat("rust"), L * 0.36, floorY + H + 1.24, -W * 0.24);
  if (chance(r, 0.55)) {
    add(g, box(1.1, 0.06, 0.8), mat("glass"), -L * 0.26, floorY + H + 0.36, -0.1, 0.32, 0, 0);
    for (const e of [-0.4, 0.4]) add(g, box(0.06, 0.26, 0.06), trim, -L * 0.26 + e, floorY + H + 0.25, -0.1);
  } else {
    // roof water tank
    add(g, cyl(0.38, 0.38, 0.9, 9), mat(pick(r, ["metal", "rust", "olive"])), -L * 0.26, floorY + H + 0.55, -0.1);
    add(g, cyl(0.32, 0.32, 0.05, 9), mat("metalDark"), -L * 0.26, floorY + H + 1.02, -0.1);
  }
  if (chance(r, 0.6)) {
    add(g, cyl(0.2, 0.15, 0.34, 8), mat("rust"), L / 2 + 0.3, floorY + 0.2, W / 2 + 0.5);
    add(g, ico(0.24, 0), mat("cactus"), L / 2 + 0.3, floorY + 0.56, W / 2 + 0.5);
  }
  if (chance(r, 0.6)) crate(g, -L / 2 - 0.35, 0, W / 2 + 0.45, 0.62, 0.25);
  if (chance(r, 0.5)) barrel(g, -L / 2 - 0.2, -W / 2 - 0.3, pick(r, BARRELS));
  sandPatch(g, R(r, -1.2, 1.2), W / 2 + 1.0, 1.0, v * 241 + 3, "sandDark", 0.2);
  return g;
}

export const BUILD_FAMILIES_C = [
  { key: "bld_watch", name: "Watch Tower", cat: "Buildings", weight: 12, build: watchTowerFamily },
  { key: "bld_bunker", name: "Bunker", cat: "Buildings", weight: 12, build: bunkerFamily },
  { key: "bld_wall", name: "City Wall", cat: "Buildings", weight: 18, build: cityWallFamily },
  { key: "bld_pit", name: "Fight Pit", cat: "Buildings", weight: 10, build: fightPitFamily },
  { key: "bld_ruin", name: "Ruin", cat: "Buildings", weight: 18, build: ruinFamily },
  { key: "bld_container", name: "Container Home", cat: "Buildings", weight: 12, build: containerHomeFamily },
];
