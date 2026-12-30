import * as THREE from "three";
import { mat, goopMat, jitterGeometry } from "./materials.js";
import { add, box, cyl, cone, ico, sph, torus, pick, R, RI, chance, crate, barrel, rubble, sandPatch, tyre, goopBlob, corrugated, awning, skull, door, windowBox, signBoard, tankOnRoof } from "./gen-helpers.js";

// Buildings, part A: shack, tower, block, warehouse, workshop.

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

function roofVent(g, x, y, z, r) {
  add(g, box(0.5, 0.34, 0.5), mat("metal"), x, y + 0.17, z);
  add(g, cyl(0.12, 0.14, 0.5, 7), mat("metalDark"), x, y + 0.55, z);
  add(g, cone(0.28, 0.2, 6), mat("rust"), x, y + 0.86, z);
}

function dish(g, x, y, z, r, ry = 0) {
  const p = new THREE.Group();
  p.position.set(x, y, z);
  p.rotation.set(0.5, ry, 0.2);
  add(p, cyl(0.06, 0.06, 0.5, 5), mat("metalDark"), 0, 0.2, 0);
  const d = add(p, new THREE.CylinderGeometry(0.42, 0.14, 0.24, 9, 1, true), mat("cream"), 0, 0.6, 0, 0.9, 0, 0);
  d.material = mat("cream", { side: THREE.DoubleSide });
  add(p, ico(0.07, 0), mat("metal"), 0, 0.82, 0.12);
  g.add(p);
  return p;
}

function scrapShackFamily(r, v) {
  const g = new THREE.Group();
  const w = R(r, 2.8, 4.0), h = R(r, 2.0, 3.0), d = R(r, 2.4, 3.2);
  const wallN = pick(r, WALLS);
  const roofM = mat(pick(r, ROOFS));
  const trim = mat(pick(r, TRIMS));
  add(g, box(w + 0.3, 0.14, d + 0.3), mat("metalDark"), 0, 0.07, 0);
  corrugated(g, w, h, d, 0, 0.1 + h / 2, 0, wallN, pick(r, ["metalDark", "rustDark", "woodDark"]));
  // tilted roof slab with ribs
  add(g, box(w + 0.5, 0.14, d + 0.5), roofM, 0.05, 0.1 + h + 0.12, -0.05, 0.09, 0, 0.05);
  for (let i = 0; i < 5; i++) add(g, box(0.1, 0.06, d + 0.44), trim, -w / 2 + ((i + 0.5) * w) / 5, 0.1 + h + 0.21, -0.05, 0.09, 0, 0.05);
  // door and window
  const dx = R(r, -w * 0.22, -w * 0.02);
  door(g, dx, 0.1, d / 2 + 0.03, 0.86, 1.66, r, pick(r, ["rust", "metal", "wood", "goopDark", "accent"]));
  if (chance(r, 0.85)) windowBox(g, w / 2 - 0.72, 0.1 + h * 0.63, d / 2 + 0.04, 0.78, 0.6, r, { bars: chance(r, 0.4), boarded: chance(r, 0.3) });
  // roof water tank
  if (chance(r, 0.55)) tankOnRoof(g, R(r, -w * 0.25, w * 0.25), 0.1 + h + 0.2, -0.3, R(r, 0.36, 0.48), R(r, 0.8, 1.2), pick(r, ["metal", "rust", "olive", "accent"]));
  // chimney pipe
  if (chance(r, 0.5)) {
    const cx = w * 0.3, cz = -d * 0.22;
    add(g, cyl(0.12, 0.12, 1.3, 7), trim, cx, 0.1 + h + 0.7, cz);
    add(g, cyl(0.2, 0.14, 0.2, 7), mat("rust"), cx, 0.1 + h + 1.38, cz);
  }
  // antenna
  if (chance(r, 0.5)) {
    add(g, cyl(0.035, 0.035, 1.8, 5), mat("metal"), w * 0.24, 0.1 + h + 1.0, d * 0.24, 0.08, 0, -0.16);
    add(g, box(0.66, 0.05, 0.05), mat("metal"), w * 0.38, 0.1 + h + 1.55, d * 0.24, 0.08, 0, -0.16);
    add(g, box(0.46, 0.05, 0.05), mat("metal"), w * 0.34, 0.1 + h + 1.28, d * 0.24, 0.08, 0, -0.16);
  }
  // lean-to on one side
  if (chance(r, 0.55)) {
    const s = pick(r, [-1, 1]);
    const lw = R(r, 1.0, 1.4), lh = R(r, 1.2, 1.7), ld = R(r, 1.6, 2.2);
    add(g, box(lw, lh, ld), mat(pick(r, ["metal", "rust", "sandDark", "olive", "goopDark"])), s * (w / 2 + lw / 2 - 0.05), 0.1 + lh / 2, R(r, -0.2, 0.4));
    add(g, box(lw + 0.3, 0.1, ld + 0.3), roofM, s * (w / 2 + lw / 2 - 0.05), 0.14 + lh + 0.06, 0.1, 0, 0, s * 0.24);
  }
  // awning, sign and solar panel
  if (chance(r, 0.55)) awning(g, dx, 0.1 + h * 0.8, d / 2 + 0.07, 1.4, r, 0.8);
  if (chance(r, 0.5)) signBoard(g, dx, 0.1 + h + 0.5, d / 2 - 0.08, 1.25, 0.42, r, { skull: chance(r, 0.3) });
  if (chance(r, 0.3)) {
    add(g, box(1.1, 0.06, 0.8), mat("glass"), -w * 0.2, 0.1 + h + 0.32, d * 0.1, 0.3, 0.2, 0);
    for (const e of [-0.4, 0.4]) add(g, box(0.06, 0.26, 0.06), mat("metalDark"), -w * 0.2 + e, 0.1 + h + 0.24, d * 0.1);
  }
  if (chance(r, 0.4)) roofVent(g, -w * 0.28, 0.1 + h + 0.18, d * 0.16, r);
  // outside props
  if (chance(r, 0.6)) barrel(g, R(r, w / 2 + 0.2, w / 2 + 0.7), R(r, -0.6, 0.8), pick(r, BARRELS));
  if (chance(r, 0.55)) crate(g, R(r, -w / 2 - 0.2, w * 0.3), 0, d / 2 + R(r, 0.45, 0.7), R(r, 0.5, 0.66), r() * 0.6);
  if (chance(r, 0.4)) tyre(g, R(r, -w / 2, w / 2), 0.22, d / 2 + 0.6, 0.4, Math.PI / 2, 0, 0);
  if (chance(r, 0.35)) goopBlob(g, R(r, -0.8, 0.8), d / 2 + 0.85, 0.35, v * 101 + 3);
  if (chance(r, 0.45)) sandPatch(g, R(r, -w * 0.4, w * 0.4), d / 2 + 0.45, 0.9, v * 103 + 1, "sandDark", 0.2);
  return g;
}

function scrapTowerFamily(r, v) {
  const g = new THREE.Group();
  const floors = RI(r, 2, 3);
  const bw = R(r, 2.8, 3.6), bd = R(r, 2.6, 3.1), fh = R(r, 1.55, 1.9);
  const cols = [pick(r, WALLS), pick(r, WALLS)];
  const trim = mat(pick(r, TRIMS));
  add(g, box(bw + 0.5, 0.18, bd + 0.5), mat("metalDark"), 0, 0.09, 0);
  let y = 0.18;
  for (let i = 0; i < floors; i++) {
    const w = bw * (1 - i * 0.07), d = bd * (1 - i * 0.06);
    const ox = R(r, -0.12, 0.12), oz = R(r, -0.1, 0.1);
    corrugated(g, w, fh, d, ox, y + fh / 2, oz, cols[i % 2], "metalDark");
    add(g, box(w + 0.26, 0.1, d + 0.26), trim, ox, y + fh, oz);
    for (const wx of [-w * 0.24, w * 0.24]) windowBox(g, ox + wx, y + fh * 0.58, oz + d / 2 + 0.04, 0.56, 0.5, r, { bars: chance(r, 0.4), boarded: chance(r, 0.15) });
    if (chance(r, 0.75)) {
      const s = pick(r, [-1, 1]);
      windowBox(g, ox + s * (w / 2 + 0.04), y + fh * 0.58, oz, 0.6, 0.5, r, { ry: (s * Math.PI) / 2, bars: chance(r, 0.3) });
    }
    if (chance(r, 0.5)) {
      // balcony rail on the front
      add(g, box(w * 0.8, 0.07, 0.07), trim, ox, y + fh * 0.34, oz + d / 2 + 0.3);
      for (const e of [-0.36, 0, 0.36]) add(g, box(0.07, 0.4, 0.07), trim, ox + e * w, y + fh * 0.24, oz + d / 2 + 0.3);
    }
    // side pipes on the first floor
    if (i === 0 && chance(r, 0.6)) {
      for (const pz of [-0.3, 0, 0.3]) add(g, cyl(0.08, 0.08, fh * 0.9, 6), trim, ox - w / 2 - 0.12, 0.18 + fh / 2, oz + pz);
    }
    y += fh;
  }
  const rw = bw * (1 - (floors - 1) * 0.07), rd = bd * (1 - (floors - 1) * 0.06);
  // roof: tank or roof shack
  if (chance(r, 0.55)) {
    tankOnRoof(g, 0, y + 0.08, 0, rw * 0.32, R(r, 0.9, 1.25), pick(r, ["metal", "rust", "olive", "accent"]));
    add(g, cone(rw * 0.36, 0.4, 9), mat("rust"), 0, y + 1.55, 0);
  } else {
    corrugated(g, rw * 0.62, 0.85, rd * 0.55, 0, y + 0.5, 0, pick(r, ["rust", "metal", "goopDark"]), "metalDark");
    add(g, box(rw * 0.74, 0.1, rd * 0.66), mat("rust"), 0, y + 0.98, 0, 0, 0, 0.08);
  }
  // roof edge railing
  for (const s of [-1, 1]) {
    add(g, box(rw + 0.26, 0.06, 0.06), trim, 0, y + 0.55, s * (rd / 2 + 0.06));
    add(g, box(0.06, 0.06, rd + 0.26), trim, s * (rw / 2 + 0.06), y + 0.55, 0);
  }
  // antenna and flag
  add(g, cyl(0.04, 0.04, 2.0, 5), mat("metalDark"), -rw * 0.3, y + 1.4, -rd * 0.2, 0.08, 0, -0.1);
  add(g, box(0.7, 0.05, 0.05), mat("metal"), -rw * 0.24, y + 2.1, -rd * 0.2, 0.08, 0, -0.1);
  add(g, cyl(0.03, 0.03, 1.2, 5), mat("woodDark"), rw * 0.34, y + 1.0, rd * 0.2);
  add(g, box(0.05, 0.46, 0.72), mat("accent"), rw * 0.34, y + 1.4, rd * 0.2 + 0.36);
  // ladder up one side
  ladder(g, -bw / 2 - 0.14, 0.2, y - 0.3, 0.3, Math.PI / 2);
  // ground floor entry and sign
  door(g, 0.1, 0.18, bd / 2 + 0.04, 0.9, 1.75, r, pick(r, ["rust", "metal", "wood", "goopDark", "accent"]));
  if (chance(r, 0.6)) awning(g, 0.1, 2.42, bd / 2 + 0.07, 1.5, r, 0.8);
  if (chance(r, 0.6)) signBoard(g, 0.1, 2.95, bd / 2 + 0.02, 1.5, 0.5, r, { skull: chance(r, 0.4) });
  if (chance(r, 0.5)) dish(g, bw * 0.26, y - fh * 0.2, bd / 2 + 0.15, r, r() * 2);
  // ground props
  if (chance(r, 0.6)) barrel(g, bw / 2 + 0.6, 0.7, pick(r, BARRELS));
  if (chance(r, 0.6)) crate(g, -bw / 2 - 0.45, 0, 1.1, R(r, 0.55, 0.7), r() * 0.5);
  if (chance(r, 0.5)) rubble(g, r, 3, bw * 0.55, ["sandDark", "metal", "rust"]);
  if (chance(r, 0.35)) goopBlob(g, R(r, -1, 1), bd / 2 + 0.9, 0.4, v * 107 + 5);
  return g;
}

function scrapBlockFamily(r, v) {
  const g = new THREE.Group();
  const type = v % 4;
  const wallN = pick(r, WALLS);
  const roofM = mat(pick(r, ROOFS));
  const trim = mat(pick(r, TRIMS));
  const w = R(r, 4.2, 5.6), h = R(r, 2.3, 3.1), d = R(r, 2.6, 3.3);
  add(g, box(w + 0.4, 0.14, d + 0.4), mat("sandDark"), 0, 0.07, 0);
  corrugated(g, w, h, d, 0, 0.1 + h / 2, 0, wallN, "metalDark");
  const top = 0.1 + h;
  if (type === 0) {
    // flat roof with parapet and clutter
    add(g, box(w + 0.24, 0.16, d + 0.24), roofM, 0, top + 0.08, 0);
    for (const s of [-1, 1]) {
      add(g, box(w + 0.24, 0.18, 0.12), trim, 0, top + 0.25, s * (d / 2 + 0.06));
      add(g, box(0.12, 0.18, d + 0.24), trim, s * (w / 2 + 0.06), top + 0.25, 0);
    }
    const ax = R(r, -w * 0.28, w * 0.05);
    add(g, box(0.95, 0.5, 0.72), mat("metal"), ax, top + 0.42, R(r, -0.5, 0.4));
    add(g, cyl(0.24, 0.24, 0.06, 8), mat("glass"), ax, top + 0.69, -0.05);
    if (chance(r, 0.6)) tankOnRoof(g, w * 0.28, top + 0.16, -0.3, 0.44, 1.0, pick(r, ["metal", "rust", "olive", "accent"]));
    if (chance(r, 0.55)) roofVent(g, R(r, -0.2, 0.2), top + 0.16, d * 0.2, r);
    if (chance(r, 0.4)) dish(g, -w * 0.3, top + 0.2, d * 0.22, r, 0.4);
  } else if (type === 1) {
    // slanted corrugated roof
    add(g, box(w + 0.5, 0.14, d + 0.5), roofM, 0.05, top + 0.16, -0.05, 0.14, 0, 0.04);
    for (let i = 0; i < 5; i++) add(g, box(0.1, 0.07, d + 0.44), trim, -w / 2 + ((i + 0.5) * w) / 5, top + 0.27, -0.05, 0.14, 0, 0.04);
    if (chance(r, 0.6)) {
      const cx = w * 0.3;
      add(g, cyl(0.12, 0.12, 1.2, 7), trim, cx, top + 0.75, -d * 0.15);
      add(g, cyl(0.2, 0.14, 0.2, 7), mat("rust"), cx, top + 1.38, -d * 0.15);
    }
    if (chance(r, 0.5)) roofVent(g, -w * 0.26, top + 0.3, d * 0.1, r);
  } else if (type === 2) {
    // corner block with side wing
    const sw = R(r, 1.15, 1.6), sh = h * R(r, 0.72, 0.92);
    const s = pick(r, [-1, 1]);
    const sx = s * (w / 2 + sw / 2 - 0.05);
    add(g, box(sw, sh, d), mat(pick(r, WALLS)), sx, 0.1 + sh / 2, 0);
    add(g, box(sw + 0.3, 0.12, d + 0.3), roofM, sx, 0.1 + sh + 0.08, 0, 0, 0, s * 0.1);
    add(g, box(w + 0.3, 0.12, d + 0.3), roofM, 0, top + 0.08, 0, 0, 0, -s * 0.03);
    windowBox(g, sx, 0.1 + sh * 0.6, d / 2 + 0.04, 0.56, 0.5, r, { bars: chance(r, 0.4) });
  } else {
    // second storey set back
    const w2 = w * R(r, 0.6, 0.78), h2 = R(r, 1.5, 1.9), d2 = d * 0.8;
    add(g, box(w + 0.24, 0.1, d + 0.24), trim, 0, top + 0.04, 0);
    corrugated(g, w2, h2, d2, 0, top + 0.1 + h2 / 2, -0.1, pick(r, WALLS), "metalDark");
    add(g, box(w2 + 0.3, 0.12, d2 + 0.3), roofM, 0, top + 0.1 + h2 + 0.08, -0.1, 0.08, 0, 0.04);
    windowBox(g, 0, top + 0.1 + h2 * 0.58, -0.1 + d2 / 2 + 0.04, 0.8, 0.56, r, { bars: chance(r, 0.3) });
    for (const s of [-1, 1]) add(g, box(w2 + 0.24, 0.08, 0.08), mat("metalDark"), 0, top + 0.1 + h2 * 0.34, -0.1 + d2 / 2 + 0.3);
  }
  // ground floor front
  const doorType = r();
  const dz = d / 2 + 0.04;
  if (doorType < 0.4) {
    // roll-up roller door with hazard frame
    const rw = R(r, 1.7, 2.2), rh = R(r, 1.65, 1.95), rx = -R(r, 0.15, w * 0.2);
    add(g, box(rw + 0.24, rh + 0.16, 0.12), trim, rx, 0.1 + rh / 2 + 0.08, dz);
    for (let i = 0; i < 6; i++) add(g, box(rw, 0.1, 0.06), mat(i % 2 ? "metal" : "metalDark"), rx, 0.3 + i * ((rh - 0.12) / 6), dz + 0.08);
    add(g, box(rw + 0.34, 0.16, 0.16), mat("hazard"), rx, 0.1 + rh + 0.16, dz + 0.06);
    windowBox(g, w * 0.26, 1.5, dz, 1.0, 0.72, r, { bars: chance(r, 0.3) });
    if (chance(r, 0.6)) awning(g, rx, 2.42, dz + 0.05, rw + 0.3, r, 0.9);
  } else if (doorType < 0.7) {
    door(g, -w * 0.3, 0.1, dz - 0.01, 0.95, 1.85, r, pick(r, ["rust", "metal", "wood", "goopDark", "accent"]));
    windowBox(g, w * 0.1, 1.5, dz, 1.3, 0.9, r, { bars: chance(r, 0.3), boarded: chance(r, 0.25) });
    if (chance(r, 0.5)) awning(g, -w * 0.3, 2.22, dz + 0.04, 1.5, r, 0.75);
  } else {
    door(g, -w * 0.32, 0.1, dz - 0.01, 0.9, 1.8, r, pick(r, ["rust", "metal", "wood", "goopDark", "accent"]));
    windowBox(g, w * 0.06, 1.42, dz, 1.5, 1.0, r, { boarded: chance(r, 0.2) });
    if (chance(r, 0.6)) awning(g, -w * 0.05, 2.2, dz + 0.04, w * 0.7, r, 0.95);
  }
  if (chance(r, 0.65)) signBoard(g, R(r, -0.5, 0.5), top - 0.15, dz + 0.03, R(r, 1.5, 2.3), 0.5, r, { skull: chance(r, 0.3) });
  // side pipe run and ladder
  if (chance(r, 0.6)) {
    for (const pz of [-0.4, 0, 0.4]) add(g, cyl(0.08, 0.08, h * 0.9, 6), trim, -w / 2 - 0.14, 0.1 + h / 2, pz);
    add(g, box(0.16, 0.16, 0.9), trim, -w / 2 - 0.14, top - 0.2, 0);
  }
  if (chance(r, 0.4)) ladder(g, w / 2 + 0.14, 0.2, top + 0.2, 0.2, Math.PI / 2);
  // outside clutter
  if (chance(r, 0.65)) barrel(g, R(r, -w / 2, w / 2), d / 2 + R(r, 0.45, 0.8), pick(r, BARRELS));
  if (chance(r, 0.55)) {
    const cx = R(r, -w / 2 - 0.2, w * 0.3);
    crate(g, cx, 0, d / 2 + 0.55, R(r, 0.55, 0.72), r() * 0.6);
    if (chance(r, 0.5)) crate(g, cx + 0.1, 0.62, d / 2 + 0.58, 0.5, r() * 0.6);
  }
  if (chance(r, 0.45)) { tyre(g, R(r, -w / 2, w / 2), 0.22, d / 2 + 0.7, 0.4, Math.PI / 2, 0, 0); tyre(g, R(r, -w / 2, w / 2), 0.62, d / 2 + 0.7, 0.4, Math.PI / 2, 0.3, 0); }
  if (chance(r, 0.4)) goopBlob(g, R(r, -w * 0.35, w * 0.35), d / 2 + 1.0, 0.4, v * 109 + 7);
  if (chance(r, 0.5)) sandPatch(g, R(r, -w * 0.35, w * 0.35), d / 2 + 0.55, 1.0, v * 113 + 3, "sandDark", 0.2);
  return g;
}

function warehouseFamily(r, v) {
  const g = new THREE.Group();
  const w = R(r, 5.0, 6.0), h = R(r, 3.0, 3.8), d = R(r, 3.4, 4.0);
  const wallN = pick(r, WALLS);
  const roofM = mat(pick(r, ROOFS));
  const trim = mat(pick(r, TRIMS));
  const gable = chance(r, 0.5);
  add(g, box(w + 0.5, 0.2, d + 0.5), mat("metalDark"), 0, 0.1, 0);
  corrugated(g, w, h, d, 0, 0.2 + h / 2, 0, wallN, pick(r, ["metalDark", "rustDark", "woodDark"]));
  const top = 0.2 + h;
  // corner posts and beams
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(g, box(0.2, h, 0.2), trim, sx * (w / 2 - 0.02), 0.2 + h / 2, sz * (d / 2 - 0.02));
  if (gable) {
    // two roof slabs meeting at a ridge
    const rise = R(r, 0.8, 1.2);
    const slope = Math.atan2(rise, d / 2);
    const sl = Math.hypot(rise, d / 2) + 0.35;
    for (const s of [-1, 1]) add(g, box(w + 0.5, 0.14, sl), roofM, 0, top + rise / 2 - 0.02, s * (d / 4 + 0.08), -s * slope, 0, 0);
    for (let i = 0; i < 5; i++) {
      const px = -w / 2 + ((i + 0.5) * w) / 5;
      add(g, box(0.1, 0.07, sl), trim, px, top + rise / 2 + 0.08, d / 4 + 0.08, -slope, 0, 0);
      add(g, box(0.1, 0.07, sl), trim, px, top + rise / 2 + 0.08, -d / 4 - 0.08, slope, 0, 0);
    }
    add(g, box(w + 0.55, 0.12, 0.2), trim, 0, top + rise + 0.02, 0);
    // gable end triangles as stepped planks
    for (const s of [-1, 1]) {
      add(g, box(w * 0.8, 0.5, 0.1), mat(wallN), 0, top + rise * 0.25, s * (d / 2 - 0.02));
      add(g, box(w * 0.45, 0.5, 0.1), mat(wallN), 0, top + rise * 0.7, s * (d / 2 - 0.02));
    }
  } else {
    add(g, box(w + 0.4, 0.16, d + 0.4), roofM, 0, top + 0.1, 0, 0.03, 0, 0.02);
    for (const s of [-1, 1]) add(g, box(w + 0.3, 0.2, 0.14), trim, 0, top + 0.22, s * (d / 2 + 0.04));
    if (chance(r, 0.7)) tankOnRoof(g, R(r, -w * 0.25, w * 0.25), top + 0.18, -0.2, 0.5, R(r, 1.0, 1.4), pick(r, ["metal", "rust", "olive", "accent"]));
    if (chance(r, 0.6)) roofVent(g, R(r, -w * 0.3, w * 0.1), top + 0.2, d * 0.2, r);
    if (chance(r, 0.5)) roofVent(g, R(r, 0.1, w * 0.3), top + 0.2, -d * 0.15, r);
  }
  // loading dock: raised slab in front of the roller door
  const rw = R(r, 2.2, 2.9), rh = R(r, 2.0, 2.4), rx = -w * 0.14;
  const dz = d / 2 + 0.04;
  add(g, box(w * 0.62, 0.34, 1.3), mat("sandDark"), rx + w * 0.04, 0.17, d / 2 + 0.8);
  add(g, box(rw + 0.26, rh + 0.18, 0.12), trim, rx, 0.34 + rh / 2 + 0.08, dz);
  for (let i = 0; i < 7; i++) add(g, box(rw, 0.1, 0.06), mat(i % 2 ? "metal" : "metalDark"), rx, 0.52 + i * ((rh - 0.14) / 7), dz + 0.08);
  add(g, box(rw + 0.4, 0.2, 0.18), mat("hazard"), rx, 0.34 + rh + 0.2, dz + 0.08);
  for (let i = 0; i < 4; i++) add(g, box(rw * 0.22, 0.22, 0.19), mat("metalDark"), rx - rw * 0.37 + i * rw * 0.25, 0.34 + rh + 0.2, dz + 0.09, 0, 0, 0.5);
  // hazard strips on the dock edge
  add(g, box(w * 0.62, 0.08, 0.12), mat("hazard"), rx + w * 0.04, 0.36, d / 2 + 1.4);
  // man door and row of high windows
  door(g, w * 0.3, 0.2, dz - 0.01, 0.85, 1.75, r, pick(r, ["rust", "metal", "wood", "goopDark", "accent"]));
  const wins = RI(r, 2, 3);
  for (let i = 0; i < wins; i++) windowBox(g, -w * 0.36 + i * (w * 0.72 / Math.max(1, wins - 1)), top - 0.75, dz, 0.75, 0.5, r, { bars: chance(r, 0.5) });
  // sign board and outside clutter
  signBoard(g, rx, top - 0.15, dz + 0.02, R(r, 1.8, 2.6), 0.55, r, { skull: chance(r, 0.35) });
  for (let i = 0; i < RI(r, 1, 3); i++) crate(g, rx - rw / 2 - 0.4 - i * 0.75, 0.34, d / 2 + 0.7, R(r, 0.5, 0.66), r() * 0.5);
  if (chance(r, 0.7)) barrel(g, w * 0.36, d / 2 + 0.5, pick(r, BARRELS));
  if (chance(r, 0.5)) barrel(g, w * 0.36 + 0.7, d / 2 + 0.85, pick(r, BARRELS), true, 0.6);
  if (chance(r, 0.5)) tyre(g, R(r, -w * 0.4, w * 0.4), 0.22, d / 2 + 1.05, 0.42, Math.PI / 2, 0, 0);
  if (chance(r, 0.4)) goopBlob(g, R(r, -w * 0.3, w * 0.3), d / 2 + 1.1, 0.42, v * 127 + 3);
  // side pipes and ladder
  for (const pz of [-0.4, 0, 0.4]) add(g, cyl(0.09, 0.09, h * 0.92, 6), trim, -w / 2 - 0.16, 0.2 + h / 2, pz);
  if (chance(r, 0.5)) ladder(g, w / 2 + 0.16, 0.3, top - 0.2, -0.3, Math.PI / 2);
  return g;
}

function workshopFamily(r, v) {
  const g = new THREE.Group();
  const w = R(r, 4.0, 4.8), h = R(r, 2.6, 3.2), d = R(r, 3.0, 3.5);
  const wallN = pick(r, WALLS);
  const roofM = mat(pick(r, ROOFS));
  const trim = mat(pick(r, TRIMS));
  add(g, box(w + 0.3, 0.16, d + 0.3), mat("metalDark"), 0, 0.08, 0);
  // back wall and side walls
  corrugated(g, w, h, 0.24, 0, 0.16 + h / 2, -d / 2 + 0.12, wallN, "metalDark");
  for (const s of [-1, 1]) corrugated(g, 0.24, h, d * 0.82, s * (w / 2 - 0.12), 0.16 + h / 2, -d * 0.09, pick(r, WALLS), "metalDark");
  // front posts and beam
  for (const s of [-1, 1]) add(g, box(0.24, h, 0.24), trim, s * (w / 2 - 0.12), 0.16 + h / 2, d / 2 - 0.12);
  add(g, box(w, 0.26, 0.26), trim, 0, 0.16 + h - 0.1, d / 2 - 0.12);
  // roof slabs, one tilted
  add(g, box(w + 0.5, 0.14, d + 0.5), roofM, 0, 0.16 + h + 0.12, 0, 0.08, 0, 0.03);
  for (let i = 0; i < 5; i++) add(g, box(0.1, 0.07, d + 0.44), trim, -w / 2 + ((i + 0.5) * w) / 5, 0.16 + h + 0.22, 0, 0.08, 0, 0.03);
  // half-open roller door: hazard-striped slab hanging at the top of the opening
  add(g, box(w * 0.56, 0.44, 0.1), mat("metal"), -w * 0.04, 0.16 + h - 0.52, d / 2 - 0.2, 0.12, 0, 0);
  for (let i = -2; i <= 2; i++) add(g, box(0.24, 0.46, 0.12), mat("hazard"), -w * 0.04 + i * w * 0.11, 0.16 + h - 0.52, d / 2 - 0.15, 0.12, 0, 0.5);
  // workbench inside at the back
  add(g, box(w * 0.62, 0.12, 0.7), mat("wood"), -w * 0.08, 1.0, -d / 2 + 0.6);
  for (const e of [-0.28, 0.28]) add(g, box(0.12, 0.9, 0.12), mat("woodDark"), e * w * 0.62, 0.55, -d / 2 + 0.6);
  add(g, box(0.4, 0.3, 0.34), mat("accent"), -w * 0.26, 1.22, -d / 2 + 0.55);
  add(g, box(0.46, 0.26, 0.3), mat("metal"), w * 0.02, 1.2, -d / 2 + 0.6);
  add(g, box(0.3, 0.5, 0.3), mat("metalDark"), w * 0.2, 1.32, -d / 2 + 0.56);
  // tool board on the back wall
  add(g, box(w * 0.4, 0.7, 0.06), mat("rustDark"), 0, 2.0, -d / 2 + 0.26);
  for (let i = -1; i <= 1; i++) add(g, box(0.08, 0.42, 0.08), mat("metal"), i * w * 0.1, 2.0, -d / 2 + 0.3);
  // tyres and drum inside
  tyre(g, w * 0.24, 0.42, -d * 0.2, 0.42, Math.PI / 2, 0, 0);
  tyre(g, w * 0.24 + 0.06, 0.84, -d * 0.2, 0.42, Math.PI / 2, 0.3, 0);
  barrel(g, -w / 2 + 0.55, d * 0.04, pick(r, BARRELS));
  // lift arm / hoist gantry at the side
  if (chance(r, 0.6)) {
    const s = pick(r, [-1, 1]);
    add(g, box(0.14, h * 0.9, 0.14), trim, s * (w / 2 + 0.2), 0.16 + h * 0.45, d * 0.2);
    add(g, box(0.14, 0.14, 1.8), trim, s * (w / 2 + 0.2), 0.16 + h * 0.9, d * 0.2 - 0.6);
    add(g, cyl(0.04, 0.04, 0.8, 5), mat("metalDark"), s * (w / 2 + 0.2), 0.16 + h * 0.9 - 0.4, d * 0.2 - 1.3);
    add(g, torus(0.14, 0.045, 5, 9), mat("metal"), s * (w / 2 + 0.2), 0.16 + h * 0.9 - 0.86, d * 0.2 - 1.3, 0, 0.5, 0);
  }
  // sign above opening and clutter outside
  if (chance(r, 0.7)) signBoard(g, 0, 0.16 + h + 0.52, d / 2 - 0.1, R(r, 1.7, 2.3), 0.5, r, { skull: chance(r, 0.3) });
  if (chance(r, 0.6)) crate(g, R(r, w * 0.2, w / 2 + 0.4), 0, d / 2 + 0.5, R(r, 0.5, 0.68), r() * 0.5);
  if (chance(r, 0.55)) barrel(g, -w / 2 - 0.35, d / 2 + 0.4, pick(r, BARRELS), chance(r, 0.4), 0.8);
  if (chance(r, 0.5)) for (let i = 0; i < 2; i++) tyre(g, w * 0.36, 0.22 + i * 0.4, d / 2 + 0.6, 0.4, Math.PI / 2, 0, i * 0.5);
  if (chance(r, 0.45)) sandPatch(g, R(r, -w * 0.3, w * 0.3), d / 2 + 0.5, 0.95, v * 131 + 5, "sandDark", 0.2);
  if (chance(r, 0.35)) goopBlob(g, R(r, -0.6, 0.8), d / 2 + 0.95, 0.34, v * 137 + 2);
  return g;
}

export const BUILD_FAMILIES_A = [
  { key: "bld_shack", name: "Scrap Shack", cat: "Buildings", weight: 22, build: scrapShackFamily },
  { key: "bld_tower", name: "Scrap Tower", cat: "Buildings", weight: 14, build: scrapTowerFamily },
  { key: "bld_block", name: "Scrap Block", cat: "Buildings", weight: 22, build: scrapBlockFamily },
  { key: "bld_warehouse", name: "Warehouse", cat: "Buildings", weight: 18, build: warehouseFamily },
  { key: "bld_workshop", name: "Workshop Garage", cat: "Buildings", weight: 14, build: workshopFamily },
];
