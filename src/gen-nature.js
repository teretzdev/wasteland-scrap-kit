import * as THREE from "three";
import { mat, goopMat, jitterGeometry } from "./materials.js";
import { add, box, cyl, cone, ico, sph, torus, pick, R, RI, chance, crate, barrel, rubble, sandPatch, tyre, goopBlob } from "./gen-helpers.js";

// Landscape and ground pieces: 17 families, 180 seeded variants in total.

function tuft(g, x, z, r, n = 3, m = "olive", h = 0.5) {
  for (let i = 0; i < n; i++) {
    add(g, cone(0.06, h * R(r, 0.7, 1.2), 4), mat(m), x + (i - (n - 1) / 2) * 0.12, h * 0.4, z, (i - 1) * 0.28, r() * 3, (i - 1) * 0.38);
  }
}

function rockFamily(r, v) {
  const g = new THREE.Group();
  const mats = ["sandDark", "sand", "rustDark", "metalDark", "rust"];
  const n = RI(r, 2, 4);
  for (let i = 0; i < n; i++) {
    const rad = R(r, 0.5, 1.15);
    add(g, jitterGeometry(ico(rad, 0), rad * 0.5, Math.floor(r() * 9999)), mat(pick(r, mats)), R(r, -1.1, 1.1), rad * 0.6, R(r, -1.1, 1.1), r(), r() * 6, r());
  }
  if (chance(r, 0.7)) tuft(g, R(r, -1.2, 1.2), R(r, 0.9, 1.4), r, 3, pick(r, ["olive", "cactus"]));
  if (chance(r, 0.3)) goopBlob(g, R(r, -1, 1), R(r, -1.4, -0.9), 0.35, v * 13 + 3);
  return g;
}

function boulderFamily(r, v) {
  const g = new THREE.Group();
  const n = RI(r, 3, 5);
  for (let i = 0; i < n; i++) {
    const rad = R(r, 0.6, 1.35);
    const m = add(g, jitterGeometry(ico(rad, 0), rad * 0.48, v * 17 + i * 7), mat(pick(r, ["sandDark", "sand", "rustDark"])), R(r, -1.5, 1.5), rad * 0.62, R(r, -1.2, 1.2), r(), r() * 6, r());
    m.scale.y = R(r, 0.9, 1.6);
  }
  sandPatch(g, 0, 0, 1.9, v * 5 + 1, "sandDark", 0.16);
  if (chance(r, 0.6)) tuft(g, R(r, -1.6, 1.6), R(r, 1.2, 1.7), r, 4);
  return g;
}

function cliffFamily(r, v) {
  const g = new THREE.Group();
  const W = R(r, 4.4, 6.2);
  const D = R(r, 2.2, 3.2);
  const H = R(r, 2.6, 4.4);
  const tiers = RI(r, 3, 5);
  const strata = pick(r, [["sandDark", "rust", "sand", "sandDark"], ["rust", "rustDark", "sandDark", "rust"], ["sand", "sandDark", "rust", "sand"]]);
  let y = 0;
  for (let i = 0; i < tiers; i++) {
    const th = H / tiers;
    const wr = W * (1 - i * 0.13);
    const dr = D * (1 - i * 0.13);
    const ox = R(r, -0.2, 0.2);
    add(g, jitterGeometry(box(wr, th + 0.05, dr), 0.28, v * 19 + i * 5), mat(strata[i % strata.length]), ox, y + th / 2, R(r, -0.15, 0.15), 0, R(r, -0.15, 0.15), 0);
    y += th * 0.94;
  }
  // fallen blocks and sand
  rubble(g, r, 4, W * 0.45, ["sandDark", "rust", "sand"]);
  sandPatch(g, R(r, -1, 1), D / 2 + 0.6, 1.1, v * 7 + 2, "sand", 0.2);
  if (chance(r, 0.6)) tuft(g, R(r, -W * 0.35, W * 0.35), D / 2 + 0.5, r, 3);
  if (chance(r, 0.4)) {
    // dry waterfall stain
    add(g, box(0.5, H * 0.7, 0.08), mat("glass"), R(r, -W * 0.2, W * 0.2), H * 0.4, D / 2 + 0.06);
  }
  return g;
}

function butteFamily(r, v) {
  const g = new THREE.Group();
  const tiers = RI(r, 5, 7);
  const base = R(r, 1.7, 2.6);
  const H = R(r, 3.4, 4.8);
  const cols = pick(r, [["sandDark", "rust", "sand"], ["rust", "sandDark", "sand", "rustDark"], ["sandDark", "sand", "rustDark"]]);
  let y = 0;
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1);
    const h = (H / tiers) * 1.25;
    const rb = base * (1 - t * 0.72);
    const geo = new THREE.CylinderGeometry(rb * 0.88, rb, h, 7, 1);
    jitterGeometry(geo, 0.2, v * 23 + i * 11);
    add(g, geo, mat(cols[i % cols.length]), R(r, -0.18, 0.18), y + h / 2, R(r, -0.18, 0.18), 0, r() * Math.PI, 0);
    y += h * 0.86;
  }
  rubble(g, r, 3, base + 0.7, ["sandDark", "rustDark", "sand"]);
  if (chance(r, 0.5)) tuft(g, R(r, -base, base), base + 0.6, r, 3);
  return g;
}

function moundFamily(r, v) {
  const g = new THREE.Group();
  const n = RI(r, 2, 4);
  for (let i = 0; i < n; i++) {
    const rx = R(r, 1.0, 2.2);
    const geo = new THREE.SphereGeometry(1, 8, 4);
    jitterGeometry(geo, 0.2, v * 29 + i * 3);
    const m = add(g, geo, mat(pick(r, ["sand", "sandDark"])), i === 0 ? 0 : R(r, -1.8, 1.8), 0, i === 0 ? 0 : R(r, -1.2, 1.2));
    m.scale.set(rx, R(r, 0.32, 0.6), rx * R(r, 0.55, 0.8));
  }
  for (let i = 0; i < 3; i++) add(g, box(R(r, 1.8, 3.0), 0.04, 0.14), mat("sandDark"), R(r, -0.6, 0.6), 0.2 + i * 0.1, R(r, -0.8, 0.8), 0, R(r, -0.4, 0.4), 0.05);
  if (chance(r, 0.6)) tuft(g, R(r, -1.8, 1.8), R(r, 0.6, 1.6), r, 3);
  if (chance(r, 0.35)) tyre(g, R(r, -1.2, 1.2), 0.16, R(r, 0.2, 1.4), 0.4, Math.PI / 2, 0, 0.4);
  if (chance(r, 0.3)) add(g, cone(0.24, 0.4, 5), mat("bone"), R(r, -1.2, 1.2), 0.3, R(r, 0.4, 1.3), 0.6, 0, 0.5);
  return g;
}

function cactusFamily(r, v) {
  const g = new THREE.Group();
  if (chance(r, 0.25)) {
    // barrel cactus
    const rad = R(r, 0.45, 0.8);
    const b = add(g, ico(rad, 1), mat("cactus"), 0, rad * 0.85, 0);
    b.scale.y = R(r, 0.95, 1.25);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      add(g, box(0.06, 0.1, rad), mat("cream"), Math.cos(a) * rad * 0.78, rad * 1.25, Math.sin(a) * rad * 0.78, 0, -a, 0);
    }
    add(g, ico(0.14, 0), mat(pick(r, ["accent", "hazard", "cream"])), 0, rad * 1.95, 0);
    sandPatch(g, 0.3, 0.3, 0.5, v * 31 + 1, "sandDark", 0.2);
    return g;
  }
  const h = R(r, 1.6, 3.0);
  const rm = 0.26 + h * 0.035;
  add(g, cyl(rm * 0.85, rm, h, 7), mat("cactus"), 0, h / 2, 0);
  add(g, ico(rm * 0.85, 0), mat("cactus"), 0, h, 0);
  const arms = RI(r, 1, 3);
  for (let i = 0; i < arms; i++) {
    const side = i % 2 ? 1 : -1;
    const ah = R(r, 0.55, 0.95);
    const ay = R(r, h * 0.32, h * 0.7);
    const ext = R(r, 0.45, 0.75);
    const ar = rm * R(r, 0.5, 0.68);
    add(g, cyl(ar, ar, ext, 6), mat("cactus"), side * (rm + ext * 0.35), ay, 0, 0, 0, Math.PI / 2);
    add(g, cyl(ar * 0.9, ar, ah, 6), mat("cactus"), side * (rm + ext * 0.7), ay + ah * 0.45, 0);
    add(g, ico(ar * 0.9, 0), mat("cactus"), side * (rm + ext * 0.7), ay + ah * 0.9, 0);
  }
  for (let i = 0; i < 4; i++) {
    const sy = R(r, 0.5, h - 0.3);
    const a = r() * Math.PI * 2;
    add(g, cone(0.05, 0.28, 4), mat("cream"), Math.cos(a) * rm, sy, Math.sin(a) * rm, 0, -a, Math.PI / 2);
  }
  if (chance(r, 0.6)) add(g, ico(0.13, 0), mat(pick(r, ["accent", "hazard", "cream"])), 0, h + 0.14, 0);
  sandPatch(g, R(r, -0.4, 0.4), R(r, -0.4, 0.4), 0.6, v * 31 + 1, "sandDark", 0.2);
  if (chance(r, 0.4)) tuft(g, 0.5, 0.4, r, 3);
  return g;
}

function deadTreeFamily(r, v) {
  const g = new THREE.Group();
  const H = R(r, 2.4, 3.6);
  const woodM = mat(pick(r, ["woodDark", "wood", "rustDark"]));
  const lean = R(r, -0.14, 0.14);
  add(g, cyl(0.17, 0.36 + H * 0.03, H, 6), woodM, 0, H / 2, 0, lean, 0, R(r, -0.1, 0.1));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    add(g, cone(0.18, R(r, 0.6, 1.0), 5), woodM, Math.cos(a) * 0.42, 0.22, Math.sin(a) * 0.42, Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1);
  }
  const bn = RI(r, 2, 5);
  for (let i = 0; i < bn; i++) {
    const a = r() * Math.PI * 2;
    const by = R(r, H * 0.5, H * 0.95);
    const len = R(r, 0.9, 1.6);
    const tilt = R(r, 0.5, 1.05);
    const b = add(g, cyl(0.04, 0.11, len, 5), woodM, Math.cos(a) * len * 0.3, by, Math.sin(a) * len * 0.3, Math.sin(a) * tilt, 0, -Math.cos(a) * tilt);
    b.castShadow = true;
    add(g, cyl(0.025, 0.05, len * 0.55, 4), woodM, Math.cos(a) * len * 0.58, by + len * 0.26, Math.sin(a) * len * 0.58, Math.sin(a) * tilt + 0.5, 0, -Math.cos(a) * tilt - 0.4);
  }
  if (chance(r, 0.35)) {
    add(g, cyl(0.03, 0.03, 0.7, 5), mat("metalDark"), 0.55, H * 0.7, 0.3);
    add(g, ico(0.16, 0), mat("bone"), 0.55, H * 0.7 - 0.5, 0.3);
  }
  if (chance(r, 0.3)) add(g, box(0.06, 0.5, 0.6), mat("accent"), -0.5, H * 0.62, 0.35, 0.1, 0.2, 0.1);
  sandPatch(g, 0.2, 0.2, 0.7, v * 37 + 1, "sandDark", 0.18);
  return g;
}

function palmFamily(r, v) {
  const g = new THREE.Group();
  if (chance(r, 0.25)) {
    // short fan palm
    add(g, cyl(0.16, 0.26, 1.1, 6), mat("woodDark"), 0, 0.55, 0);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      add(g, cone(0.2, 1.1, 4), mat(i % 2 ? "leaf" : "cactus"), Math.cos(a) * 0.45, 0.85, Math.sin(a) * 0.45, Math.sin(a) * 1.0, -a, -Math.cos(a) * 1.0).scale.z = 0.35;
    }
    sandPatch(g, 0.2, 0.2, 0.6, v * 41 + 1, "sandDark", 0.18);
    return g;
  }
  let x = 0, y = 0, lean = 0;
  const segs = RI(r, 5, 7);
  for (let i = 0; i < segs; i++) {
    const h = R(r, 0.62, 0.76);
    lean += R(r, 0.02, 0.1);
    const r0 = 0.24 - i * 0.014;
    add(g, cyl(r0 - 0.02, r0 + 0.03, h, 6), mat(i % 2 ? "wood" : "woodDark"), x + Math.sin(lean) * h * 0.5, y + Math.cos(lean) * h * 0.5, 0, 0, 0, -lean);
    x += Math.sin(lean) * h;
    y += Math.cos(lean) * h;
  }
  const top = new THREE.Group();
  top.position.set(x, y, 0);
  g.add(top);
  add(top, ico(0.24, 0), mat("olive"), 0, 0.05, 0);
  const fn = RI(r, 6, 9);
  for (let i = 0; i < fn; i++) {
    const a = (i / fn) * Math.PI * 2 + r() * 0.3;
    const f = new THREE.Group();
    f.rotation.set(0, a, R(r, -0.1, 0.25));
    const len = R(r, 1.3, 1.8);
    add(f, box(len, 0.06, 0.42), mat(i % 2 ? "leaf" : "cactus"), len / 2, 0.16, 0, 0, 0, -0.35);
    add(f, cone(0.2, len * 0.45, 4), mat(i % 2 ? "cactus" : "leaf"), len * 0.96, -0.22, 0, 0, 0, -1.25);
    top.add(f);
  }
  if (chance(r, 0.75)) for (const [cx, cz] of [[0.16, 0.1], [-0.14, 0.14], [0.02, -0.18]]) add(top, ico(0.13, 0), mat("woodDark"), cx, -0.16, cz);
  if (chance(r, 0.35)) add(top, ico(0.3, 0), goopMat(), 0.15, -0.3, 0.1);
  sandPatch(g, 0.3, 0.2, 0.7, v * 41 + 1, "sandDark", 0.18);
  return g;
}

function mutantPalmFamily(r, v) {
  const g = new THREE.Group();
  let x = 0, y = 0, lean = 0;
  const segs = RI(r, 4, 6);
  for (let i = 0; i < segs; i++) {
    const h = 0.72;
    lean += R(r, 0.06, 0.14);
    const r0 = 0.27 - i * 0.02;
    add(g, cyl(r0 - 0.025, r0 + 0.02, h, 6), mat(pick(r, ["wood", "woodDark", "goopDark"])), x + Math.sin(lean) * h * 0.5, y + Math.cos(lean) * h * 0.5, 0, 0, 0, -lean);
    x += Math.sin(lean) * h;
    y += Math.cos(lean) * h;
    if (chance(r, 0.5)) add(g, ico(0.2, 0), goopMat(), x - 0.2, y - 0.2, R(r, -0.2, 0.2));
  }
  const top = new THREE.Group();
  top.position.set(x, y, 0);
  g.add(top);
  add(top, ico(0.28, 0), mat("goopDark"), 0, 0.1, 0);
  const fn = RI(r, 5, 8);
  for (let i = 0; i < fn; i++) {
    const a = (i / fn) * Math.PI * 2 + 0.2;
    const frond = new THREE.Group();
    frond.rotation.set(0, a, 0);
    add(frond, box(R(r, 1.2, 1.6), 0.07, 0.42), mat(i % 2 ? "leaf" : "cactus"), 0.72, 0.2, 0, 0, 0, -0.45);
    add(frond, cone(0.21, 0.6, 4), mat(i % 2 ? "cactus" : "leaf"), 1.45, -0.22, 0, 0, 0, -1.3);
    top.add(frond);
  }
  add(top, ico(0.32, 0), goopMat(), 0.12, -0.28, 0.1);
  add(top, ico(0.2, 0), goopMat(), -0.15, -0.42, 0.2);
  add(top, ico(0.08, 1), mat("goop"), R(r, -0.3, 0.3), 0.55, R(r, -0.3, 0.3));
  sandPatch(g, 0.35, 0.25, 0.65, v * 43 + 1, "sandDark", 0.18);
  return g;
}

function bushFamily(r, v) {
  const g = new THREE.Group();
  if (chance(r, 0.3)) {
    // dry shrub
    for (let i = 0; i < 7; i++) {
      add(g, cone(0.05, R(r, 0.6, 1.1), 4), mat("woodDark"), R(r, -0.3, 0.3), 0.4, R(r, -0.3, 0.3), R(r, -0.6, 0.6), 0, R(r, -0.7, 0.7));
    }
    sandPatch(g, 0, 0, 0.6, v * 47 + 1, "sandDark", 0.18);
    return g;
  }
  const n = RI(r, 3, 6);
  const ms = ["olive", "leaf", "cactus"];
  for (let i = 0; i < n; i++) {
    const rad = R(r, 0.3, 0.56);
    add(g, jitterGeometry(ico(rad, 0), rad * 0.36, v * 47 + i * 9), mat(pick(r, ms)), R(r, -0.55, 0.55), rad * 0.85, R(r, -0.5, 0.5));
  }
  add(g, cone(0.06, 0.7, 4), mat("woodDark"), 0.15, 0.8, 0.15, 0.3, 0, 0.2);
  if (chance(r, 0.7)) {
    for (let i = 0; i < 3; i++) add(g, ico(0.1, 0), mat(pick(r, ["accent", "hazard", "goop"])), R(r, -0.5, 0.5), R(r, 0.5, 0.9), R(r, -0.4, 0.5));
  }
  sandPatch(g, 0, 0, 0.6, v * 47 + 2, "sandDark", 0.16);
  return g;
}

function grassFamily(r, v) {
  const g = new THREE.Group();
  if (chance(r, 0.45)) {
    // reeds
    const n = RI(r, 8, 14);
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2;
      const d = r() * 0.8;
      const h = R(r, 0.9, 1.9);
      const x = Math.cos(a) * d;
      const z = Math.sin(a) * d;
      add(g, cyl(0.025, 0.04, h, 4), mat(i % 3 ? "olive" : "cactus"), x, h / 2, z, R(r, -0.12, 0.12), 0, R(r, -0.12, 0.12));
      if (i % 2 === 0) add(g, cyl(0.07, 0.07, 0.32, 6), mat("woodDark"), x, h - 0.04, z);
    }
    add(g, new THREE.CylinderGeometry(0.95, 1.05, 0.08, 9), mat("sandDark"), 0, 0.04, 0);
    return g;
  }
  const n = RI(r, 5, 9);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r();
    const h = R(r, 0.4, 0.8);
    add(g, cone(0.07, h, 4), mat(pick(r, ["olive", "cactus", "leaf"])), Math.cos(a) * 0.25, h * 0.35, Math.sin(a) * 0.25, Math.sin(a) * 0.7, -a, -Math.cos(a) * 0.7);
  }
  if (chance(r, 0.5)) add(g, ico(0.09, 0), mat(pick(r, ["accent", "hazard", "cream"])), R(r, -0.25, 0.25), 0.5, R(r, -0.25, 0.25));
  sandPatch(g, 0, 0, 0.5, v * 53 + 1, "sandDark", 0.16);
  return g;
}

function stumpFamily(r, v) {
  const g = new THREE.Group();
  if (chance(r, 0.55)) {
    // fallen log
    const L = R(r, 2.4, 3.8);
    add(g, cyl(0.34, R(r, 0.36, 0.46), L, 7), mat(pick(r, ["woodDark", "wood"])), 0, 0.42, 0, 0, R(r, -0.3, 0.3), Math.PI / 2);
    add(g, cyl(0.3, 0.3, 0.06, 7), mat("wood"), R(r, -0.4, 0.4), 0.44, L / 2 + 0.1, 0, 0, Math.PI / 2);
    for (let i = 0; i < 3; i++) add(g, cone(0.1, 0.3, 5), mat("woodDark"), R(r, -0.5, 0.5), 0.58, R(r, -L / 2 + 0.4, L / 2 - 0.4), R(r, -0.8, 0.8), 0, R(r, -0.8, 0.8));
    add(g, jitterGeometry(ico(0.32, 0), 0.12, v * 59 + 1), mat("olive"), R(r, -0.6, 0.6), 0.62, R(r, -0.6, 0.6));
    if (chance(r, 0.5)) for (let i = 0; i < 3; i++) add(g, cyl(0.1, 0.14, 0.1, 6), mat("hazard"), R(r, -0.8, 0.8), 0.8, R(r, -L / 2 + 0.4, L / 2 - 0.4));
    return g;
  }
  const s = R(r, 0.85, 1.25);
  add(g, cyl(0.5 * s, 0.68 * s, 0.8 * s, 7), mat("woodDark"), 0, 0.4 * s, 0);
  add(g, cyl(0.46 * s, 0.5 * s, 0.08, 7), mat("wood"), 0, 0.83 * s, 0, 0, r(), 0);
  add(g, torus(0.2 * s, 0.025, 4, 10), mat("woodDark"), 0, 0.88 * s, 0, Math.PI / 2, 0, 0);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    add(g, cone(0.17 * s, 0.85 * s, 5), mat("woodDark"), Math.cos(a) * 0.72 * s, 0.2 * s, Math.sin(a) * 0.72 * s, Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.15);
  }
  if (chance(r, 0.6)) add(g, cyl(0.1, 0.16, 0.8, 5), mat("woodDark"), 0.62 * s, 0.72 * s, 0.15, 0, 0, -1.0);
  if (chance(r, 0.6)) add(g, jitterGeometry(ico(0.3, 0), 0.12, v * 61 + 1), mat("olive"), -0.45 * s, 0.18, 0.55 * s);
  if (chance(r, 0.4)) add(g, ico(0.16, 0), goopMat(), R(r, -0.4, 0.4), 0.9 * s, R(r, -0.4, 0.4));
  return g;
}

function bonesFamily(r, v) {
  const g = new THREE.Group();
  const bone = mat("bone");
  const dark = mat("glass");
  const big = chance(r, 0.35);
  if (big) {
    // rib cage
    add(g, cyl(0.28, 0.32, R(r, 3.2, 4.2), 7), bone, 0, 0.34, 0, 0, R(r, -0.3, 0.3), Math.PI / 2);
    const ribs = RI(r, 4, 6);
    for (let i = 0; i < ribs; i++) {
      const x = -1.4 + i * (2.8 / (ribs - 1));
      add(g, ico(0.32, 0), bone, x, 0.5, 0);
      for (const s of [-1, 1]) {
        add(g, cyl(0.07, 0.1, 1.8, 5), bone, x, 1.05, s * 0.8, s * 0.5, 0, 0.15);
        add(g, cyl(0.06, 0.08, 1.5, 5), bone, x, 1.75, s * 1.2, s * 1.1, 0, -0.2);
      }
    }
    add(g, ico(0.6, 0), bone, -R(r, 2.2, 2.8), 0.5, 0.3);
    add(g, box(0.85, 0.45, 0.75), bone, -R(r, 2.6, 3.1), 0.28, 0.3);
    add(g, ico(0.14, 0), dark, -2.35, 0.62, 0.82);
    sandPatch(g, 0.2, -0.3, 1.6, v * 67 + 1, "sandDark", 0.2);
    return g;
  }
  // scattered bones and a skull
  const n = RI(r, 3, 6);
  for (let i = 0; i < n; i++) {
    const L = R(r, 0.6, 1.2);
    add(g, cyl(0.07, 0.09, L, 5), bone, R(r, -1.2, 1.2), 0.12, R(r, -1.0, 1.0), Math.PI / 2, r() * 3, 0);
    for (const e of [-1, 1]) add(g, ico(0.11, 0), bone, R(r, -1.2, 1.2), 0.12, R(r, -1.0, 1.0));
  }
  const sx = R(r, -0.9, 0.9);
  const sz = R(r, -0.7, 0.7);
  add(g, ico(0.34, 0), bone, sx, 0.3, sz, 0, r(), 0);
  add(g, box(0.48, 0.28, 0.4), bone, sx + 0.1, 0.16, sz + 0.22, 0, r(), 0);
  add(g, ico(0.09, 0), dark, sx - 0.1, 0.34, sz + 0.3);
  add(g, ico(0.09, 0), dark, sx + 0.14, 0.34, sz + 0.3);
  if (chance(r, 0.5)) add(g, cone(0.1, 0.5, 5), bone, sx + 0.3, 0.5, sz, 0, 0, -0.5);
  if (chance(r, 0.6)) add(g, cyl(0.06, 0.08, 0.9, 5), bone, sx - 0.5, 0.3, sz - 0.3, 0.4, 0, 0.6);
  sandPatch(g, 0, 0, 1.2, v * 67 + 2, "sandDark", 0.16);
  return g;
}

function goopPuddleFamily(r, v) {
  const g = new THREE.Group();
  const rad = R(r, 0.85, 1.5);
  add(g, new THREE.CylinderGeometry(rad, rad * 1.14, 0.06, 10), goopMat(), 0, 0.03, 0);
  const nb = RI(r, 2, 4);
  for (let i = 0; i < nb; i++) {
    const a = r() * Math.PI * 2;
    const d = r() * rad * 0.6;
    const rr = R(r, 0.16, 0.36);
    add(g, jitterGeometry(ico(rr, 0), rr * 0.42, v * 71 + i * 3), goopMat(), Math.cos(a) * d, rr * 0.4, Math.sin(a) * d);
  }
  for (let i = 0; i < 3; i++) add(g, ico(R(r, 0.07, 0.14), 1), goopMat(), R(r, -rad * 0.5, rad * 0.5), R(r, 0.12, 0.3), R(r, -rad * 0.5, rad * 0.5));
  for (let i = 0; i < 2; i++) add(g, ico(0.07, 1), mat("goop"), R(r, -rad * 0.6, rad * 0.6), R(r, 0.5, 1.0), R(r, -rad * 0.6, rad * 0.6));
  const extra = r();
  if (extra < 0.35) tyre(g, -rad * 0.6, 0.1, -rad * 0.4, 0.4, Math.PI / 2, 0, 0.5);
  else if (extra < 0.55) barrel(g, rad * 0.65, rad * 0.3, pick(r, ["accent", "rust", "metal"]), true, 0.7);
  else if (extra < 0.75) crate(g, -rad * 0.5, 0, rad * 0.5, 0.55, 0.4);
  else if (extra < 0.9) add(g, cyl(0.08, 0.08, 0.8, 5), mat("bone"), rad * 0.3, 0.4, -rad * 0.25, 0.4, 0, 0.5);
  return g;
}

function goopVentFamily(r, v) {
  const g = new THREE.Group();
  const rad = R(r, 0.9, 1.5);
  add(g, new THREE.CylinderGeometry(rad * 0.8, rad * 1.1, 0.34, 9), mat("sandDark"), 0, 0.17, 0);
  add(g, torus(rad * 0.72, 0.14, 6, 10), mat("rustDark"), 0, 0.36, 0, Math.PI / 2, 0, 0);
  add(g, new THREE.CylinderGeometry(rad * 0.62, rad * 0.62, 0.08, 9), goopMat(), 0, 0.36, 0);
  const col = R(r, 0.5, 1.5);
  add(g, cyl(rad * 0.18, rad * 0.34, col, 7), goopMat(), R(r, -0.1, 0.1), 0.36 + col / 2, R(r, -0.1, 0.1));
  const nb = RI(r, 2, 4);
  for (let i = 0; i < nb; i++) add(g, ico(R(r, 0.14, 0.28), 1), goopMat(), R(r, -0.35, 0.35), 0.46 + col + r() * 0.6, R(r, -0.35, 0.35));
  for (let i = 0; i < 3; i++) add(g, ico(0.07, 1), mat("goop"), R(r, -0.5, 0.5), 0.6 + col + r() * 0.8, R(r, -0.5, 0.5));
  rubble(g, r, 3, rad + 0.4, ["rustDark", "sandDark", "metalDark"]);
  add(g, new THREE.CylinderGeometry(rad * 0.8, rad, 0.04, 9), goopMat(), R(r, -rad * 0.6, rad * 0.6), 0.025, R(r, -rad * 0.6, rad * 0.6));
  return g;
}

function groundTileFamily(r, v) {
  const g = new THREE.Group();
  const style = v % 4;
  const base = ["sandDark", "metalDark", "sand", "goopDark"][style];
  add(g, box(4, 0.14, 4), mat(base), 0, 0.07, 0);
  if (style === 0) {
    // cracked dirt with ruts
    for (const z of [-0.7, 0.7]) add(g, box(4, 0.02, 0.45), mat("sand"), 0, 0.15, z);
    for (let i = 0; i < 4; i++) add(g, box(R(r, 0.4, 0.9), 0.02, 0.06), mat("sandDark"), R(r, -1.6, 1.6), 0.155, R(r, -1.6, 1.6), 0, r() * 3, 0);
  } else if (style === 1) {
    // cracked slabs
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) add(g, box(0.9, 0.05, 0.9), mat(pick(r, ["metal", "metalDark", "sandDark"])), -1.5 + i, 0.16, -1.5 + j, 0, R(r, -0.04, 0.04), 0);
    for (let i = 0; i < 3; i++) add(g, box(R(r, 0.6, 1.2), 0.03, 0.08), mat("glass"), R(r, -1.4, 1.4), 0.2, R(r, -1.4, 1.4), 0, r() * 3, 0);
  } else if (style === 2) {
    // sandy patch with stones
    sandPatch(g, R(r, -0.6, 0.6), R(r, -0.6, 0.6), 1.2, v * 73 + 1, "sand", 0.1);
    rubble(g, r, 4, 1.6, ["sandDark", "rustDark"]);
  } else {
    // goop stained tile
    add(g, new THREE.CylinderGeometry(1.1, 1.3, 0.05, 9), goopMat(), R(r, -0.4, 0.4), 0.16, R(r, -0.4, 0.4));
    for (let i = 0; i < 3; i++) add(g, ico(R(r, 0.12, 0.2), 1), goopMat(), R(r, -1, 1), 0.24, R(r, -1, 1));
    rubble(g, r, 2, 1.5, ["rustDark", "metalDark"]);
  }
  if (chance(r, 0.5)) tuft(g, R(r, -1.5, 1.5), R(r, -1.5, 1.5), r, 3);
  return g;
}

function roadPieceFamily(r, v) {
  const g = new THREE.Group();
  const style = v % 4;
  if (style === 0) {
    // cracked asphalt with ruts
    add(g, box(6, 0.16, 4), mat("metalDark"), 0, 0.08, 0);
    add(g, box(5.6, 0.03, 0.24), mat("hazard"), 0, 0.17, 0);
    for (const z of [-1.0, 1.0]) add(g, box(6, 0.02, 0.5), mat("sandDark"), 0, 0.17, z);
    for (let i = 0; i < 4; i++) add(g, box(R(r, 0.5, 1.3), 0.03, 0.07), mat("glass"), R(r, -2.4, 2.4), 0.175, R(r, -1.7, 1.7), 0, R(r, -0.6, 0.6), 0);
    if (chance(r, 0.5)) add(g, box(1.4, 0.05, 1.0), mat("sandDark"), R(r, -1.5, 1.5), 0.18, pick(r, [-1.2, 1.2]), 0, r(), 0);
  } else if (style === 1) {
    // dirt track
    add(g, box(6, 0.12, 4), mat("sandDark"), 0, 0.06, 0);
    for (const z of [-1.0, 1.0]) add(g, box(6, 0.02, 0.5), mat("sand"), 0, 0.125, z);
    for (const x of [-2.2, -0.7, 0.8, 2.3]) add(g, box(0.9, 0.02, 0.18), mat("cream"), x, 0.13, 0);
    for (let i = 0; i < 6; i++) add(g, jitterGeometry(ico(R(r, 0.14, 0.24), 0), 0.1, v * 79 + i), mat("sand"), R(r, -2.8, 2.8), 0.12, pick(r, [-1, 1]) * R(r, 1.9, 2.15));
  } else if (style === 2) {
    // broken edge: only one half is solid
    add(g, box(3.2, 0.16, 4), mat("metalDark"), -1.4, 0.08, 0);
    add(g, box(1.5, 0.16, 2.4), mat("metalDark"), 1.1, 0.1, 0.4, 0, 0.2, -0.12);
    for (let i = 0; i < 3; i++) add(g, box(0.8, 0.04, 0.04), mat("rustDark"), 0.5 + i * 0.35, 0.2, -1.3 + i * 0.45, 0, 0, 0.35);
    rubble(g, r, 5, 2.2, ["sandDark", "metal", "rust"]);
  } else {
    // highway with guard rail on both sides
    add(g, box(6, 0.3, 4), mat("metal"), 0, 0.15, 0);
    add(g, box(6, 0.1, 4.1), mat("metalDark"), 0, 0.34, 0);
    for (const x of [-2.1, -0.7, 0.7, 2.1]) add(g, box(0.9, 0.02, 0.2), mat("hazard"), x, 0.4, 0);
    for (const s of [-1, 1]) {
      add(g, box(6, 0.16, 0.1), mat("rust"), 0, 0.92, s * 2.14);
      for (const x of [-2.6, -0.9, 0.9, 2.6]) add(g, box(0.1, 0.5, 0.1), mat("metalDark"), x, 0.62, s * 2.14);
    }
  }
  return g;
}

export const NATURE_FAMILIES = [
  { key: "nat_rock", name: "Rock", cat: "Nature", weight: 14, build: rockFamily },
  { key: "nat_boulder", name: "Boulder Cluster", cat: "Nature", weight: 12, build: boulderFamily },
  { key: "nat_cliff", name: "Canyon Cliff", cat: "Nature", weight: 10, build: cliffFamily },
  { key: "nat_butte", name: "Painted Butte", cat: "Nature", weight: 10, build: butteFamily },
  { key: "nat_mound", name: "Sand Mound", cat: "Nature", weight: 10, build: moundFamily },
  { key: "nat_cactus", name: "Cactus", cat: "Nature", weight: 12, build: cactusFamily },
  { key: "nat_deadtree", name: "Dead Tree", cat: "Nature", weight: 12, build: deadTreeFamily },
  { key: "nat_palm", name: "Palm Tree", cat: "Nature", weight: 10, build: palmFamily },
  { key: "nat_mutantpalm", name: "Mutant Palm", cat: "Nature", weight: 10, build: mutantPalmFamily },
  { key: "nat_bush", name: "Bush", cat: "Nature", weight: 12, build: bushFamily },
  { key: "nat_grass", name: "Grass Tuft", cat: "Nature", weight: 10, build: grassFamily },
  { key: "nat_stump", name: "Stump and Log", cat: "Nature", weight: 10, build: stumpFamily },
  { key: "nat_bones", name: "Bones", cat: "Nature", weight: 10, build: bonesFamily },
  { key: "nat_goopuddle", name: "Goop Puddle", cat: "Nature", weight: 10, build: goopPuddleFamily },
  { key: "nat_goopvent", name: "Goop Vent", cat: "Nature", weight: 10, build: goopVentFamily },
  { key: "nat_ground", name: "Ground Tile", cat: "Nature", weight: 8, build: groundTileFamily },
  { key: "nat_road", name: "Road Piece", cat: "Nature", weight: 10, build: roadPieceFamily },
];
