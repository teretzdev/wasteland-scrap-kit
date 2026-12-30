import * as THREE from "three";
import { mat, goopMat, jitterGeometry, rng } from "./materials.js";
import { add, box, cyl, cone, ico, pick, R, RI, chance, crate, barrel, rubble, sandPatch, tyre, goopBlob } from "./gen-helpers.js";

// Scene-filler batch 2: remaining environment rows from the catalog.

export function flowers() {
  const g = new THREE.Group();
  const r = rng(9101);
  sandPatch(g, 0, 0, 0.95, 3, "sandDark", 0.16);
  const cols = ["accent", "hazard", "cream", "goop", "rust"];
  for (let i = 0; i < 7; i++) {
    const x = R(r, -0.7, 0.7), z = R(r, -0.7, 0.7);
    const h = R(r, 0.4, 0.85);
    add(g, cyl(0.025, 0.035, h, 4), mat("cactus"), x, h / 2, z, R(r, -0.15, 0.15), 0, R(r, -0.15, 0.15));
    const m = mat(pick(r, cols));
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      add(g, ico(0.09, 0), m, x + Math.cos(a) * 0.13, h + 0.02, z + Math.sin(a) * 0.13);
    }
    add(g, ico(0.08, 0), mat("hazard"), x, h + 0.08, z);
    add(g, ico(0.1, 0), mat("leaf"), x + 0.1, h * 0.4, z).scale.set(1.2, 0.4, 0.8);
  }
  return g;
}

export function ferns() {
  const g = new THREE.Group();
  const r = rng(9102);
  sandPatch(g, 0, 0, 0.9, 7, "sandDark", 0.16);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + R(r, -0.2, 0.2);
    const len = R(r, 0.8, 1.25);
    const f = new THREE.Group();
    f.rotation.y = a;
    const tilt = 0.45;
    add(f, box(len, 0.05, 0.34), mat(i % 2 ? "leaf" : "cactus"), len / 2, 0.45, 0, 0, 0, tilt);
    for (let k = 1; k <= 3; k++) {
      const lx = len * (k / 4);
      const ly = 0.45 + lx * Math.sin(tilt);
      add(f, ico(0.12, 0), mat("leaf"), lx, ly, 0.15, 0.4, 0, 0).scale.set(1.3, 0.35, 0.8);
      add(f, ico(0.12, 0), mat("leaf"), lx, ly, -0.15, -0.4, 0, 0).scale.set(1.3, 0.35, 0.8);
    }
    add(f, cone(0.1, 0.3, 4), mat("cactus"), len + 0.06, 0.45 + len * Math.sin(tilt) + 0.03, 0, 0, 0, tilt - Math.PI / 2);
    g.add(f);
  }
  add(g, jitterGeometry(ico(0.22, 0), 0.1, 11), mat("olive"), 0, 0.2, 0);
  return g;
}

export function vines() {
  const g = new THREE.Group();
  const r = rng(9103);
  for (const s of [-1, 1]) {
    add(g, box(0.16, 2.6, 0.16), mat("woodDark"), s * 0.85, 1.3, 0);
    add(g, box(0.3, 0.2, 0.3), mat("rustDark"), s * 0.85, 0.1, 0);
  }
  add(g, box(2.1, 0.16, 0.2), mat("wood"), 0, 2.55, 0, 0, 0, 0.04);
  add(g, box(1.9, 0.08, 0.08), mat("metalDark"), 0, 1.25, 0.1);
  for (let i = 0; i < 7; i++) {
    const x = -0.85 + i * 0.285;
    const len = R(r, 0.9, 1.9);
    const segs = Math.max(2, Math.round(len / 0.36));
    for (let k = 0; k < segs; k++) {
      const yy = 2.45 - (k + 0.5) * (len / segs);
      const sway = Math.sin(k * 1.3 + i) * 0.05;
      add(g, box(0.06, len / segs + 0.05, 0.06), mat(i % 2 ? "cactus" : "leaf"), x + sway, yy, 0.12);
      add(g, ico(0.13, 0), mat(k % 2 ? "leaf" : "olive"), x + sway + (k % 2 ? 0.12 : -0.12), yy - 0.04, 0.14).scale.set(1.2, 0.5, 0.7);
    }
    if (i % 2 === 0) add(g, ico(0.09, 0), mat(i % 4 ? "accent" : "hazard"), x, 2.45 - len, 0.16);
  }
  for (let i = 0; i < 5; i++) add(g, ico(0.22, 0), mat(i % 2 ? "leaf" : "olive"), R(r, -0.7, 0.7), 2.42, R(r, -0.05, 0.05)).scale.set(1.3, 0.6, 0.9);
  add(g, jitterGeometry(ico(0.3, 0), 0.12, 19), mat("sandDark"), 0.5, 0.14, 0.4);
  return g;
}

export function groundTile() {
  const g = new THREE.Group();
  const r = rng(9104);
  add(g, box(4, 0.12, 4), mat("sandDark"), 0, 0.06, 0);
  for (const z of [-0.8, 0.8]) add(g, box(4, 0.02, 0.42), mat("sand"), 0, 0.125, z);
  for (let i = 0; i < 5; i++) add(g, box(R(r, 0.4, 1.1), 0.025, 0.06), mat("glass"), R(r, -1.6, 1.6), 0.13, R(r, -1.6, 1.6), 0, R(r, -1.2, 1.2), 0);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    if ((i + j) % 3 === 0) add(g, box(0.86, 0.05, 0.86), mat(pick(r, ["metalDark", "sand"])), -1.5 + i, 0.13, -1.5 + j, 0, R(r, -0.05, 0.05), 0);
  }
  rubble(g, r, 4, 1.6, ["sandDark", "sand", "rustDark"]);
  for (const [x, z] of [[-1.3, 1.2], [1.4, -1.0]]) {
    for (let k = 0; k < 3; k++) add(g, cone(0.06, 0.42, 4), mat("olive"), x + (k - 1) * 0.12, 0.24, z, (k - 1) * 0.3, 0, (k - 1) * 0.35);
  }
  return g;
}

export function wharf() {
  const g = new THREE.Group();
  const r = rng(9105);
  const deckY = 0.8;
  for (let i = 0; i < 10; i++) add(g, box(0.37, 0.1, 2.4), mat(i % 2 ? "wood" : "woodDark"), -1.8 + i * 0.4, deckY, 0, 0, 0, i % 2 ? 0.015 : -0.015);
  for (const z of [-0.85, 0.85]) add(g, box(4, 0.22, 0.2), mat("woodDark"), 0, deckY - 0.16, z);
  for (const x of [-1.7, 0, 1.7]) for (const z of [-1.0, 1.0]) {
    add(g, cyl(0.13, 0.16, deckY + 0.95, 7), mat("woodDark"), x, (deckY + 0.95) / 2 - 0.45, z);
  }
  // bollard with rope
  add(g, cyl(0.16, 0.2, 0.7, 8), mat("rustDark"), 1.5, deckY + 0.4, 0.85);
  add(g, new THREE.TorusGeometry(0.24, 0.05, 5, 10), mat("fabric"), 1.5, deckY + 0.55, 0.85, Math.PI / 2, 0, 0);
  // tyre fenders on the edges
  add(g, new THREE.TorusGeometry(0.3, 0.09, 6, 11), mat("rubber"), -1.2, deckY - 0.12, -1.24, 0, 0.2, 0);
  add(g, new THREE.TorusGeometry(0.3, 0.09, 6, 11), mat("rubber"), 1.2, deckY - 0.12, 1.24, 0, 0.2, 0);
  add(g, box(4, 0.08, 0.12), mat("hazard"), 0, deckY + 0.1, 1.16);
  crate(g, -0.6, deckY + 0.05, 0.25, 0.62, 0.2);
  barrel(g, 1.45, 1.55, pick(r, ["accent", "rust", "goopDark"]));
  add(g, new THREE.CylinderGeometry(0.7, 0.8, 0.04, 9), goopMat(), 0.4, 0.02, 1.3);
  return g;
}

export function canyonWall() {
  const g = new THREE.Group();
  const r = rng(9106);
  const W = 5.6, D = 1.8, H = 4.0;
  const cols = ["sandDark", "rust", "sand", "rustDark"];
  const tiers = 4;
  let y = 0;
  for (let i = 0; i < tiers; i++) {
    const th = H / tiers;
    const w = W * (1 + (r() - 0.5) * 0.06 - i * 0.07);
    const geo = jitterGeometry(box(w, th + 0.1, D * (1 - i * 0.1)), 0.3, 501 + i * 9);
    add(g, geo, mat(cols[i % cols.length]), (r() - 0.5) * 0.5, y + th / 2, (r() - 0.5) * 0.25, 0, (r() - 0.5) * 0.2, 0);
    if (i === 1 || i === 2) {
      for (let k = -1; k <= 1; k++) {
        const cgeo = jitterGeometry(box(W * 0.24, th * 0.95, D * 0.5), 0.2, 530 + i * 7 + k * 3);
        add(g, cgeo, mat(cols[(i + k + 4) % cols.length]), k * W * 0.3 + (r() - 0.5) * 0.2, y + th / 2, D * 0.36 * (1 - i * 0.1));
      }
    }
    y += th * 0.97;
  }
  add(g, jitterGeometry(ico(0.7, 0), 0.3, 77), mat("sand"), 1.6, H + 0.2, 0, 0, 0.6, 0).scale.y = 0.5;
  rubble(g, r, 5, 2.3, ["sandDark", "rust", "sand"]);
  sandPatch(g, 0.4, D / 2 + 0.35, 1.2, 91, "sand", 0.22);
  for (let i = 0; i < 4; i++) add(g, cone(0.05, 0.5, 4), mat("woodDark"), -1.8 + i * 0.3, 0.3, D / 2 + 0.5, 0.2 * i, 0, 0.3 * (i - 1.5));
  return g;
}

export function swampWater() {
  const g = new THREE.Group();
  const r = rng(9107);
  add(g, box(4, 0.08, 4), mat("goopDark"), 0, 0.04, 0);
  add(g, new THREE.CylinderGeometry(1.5, 1.6, 0.03, 9), mat("glass"), 0.3, 0.1, 0.2);
  for (let i = 0; i < 6; i++) {
    const rad = R(r, 0.2, 0.34);
    add(g, cyl(rad, rad, 0.03, 8), mat(pick(r, ["cactus", "leaf", "olive"])), R(r, -1.5, 1.5), 0.12, R(r, -1.5, 1.5));
  }
  for (let i = 0; i < 8; i++) {
    const x = pick(r, [-1.55, 1.55]) + R(r, -0.2, 0.2);
    const z = R(r, -1.5, 1.5);
    const h = R(r, 0.8, 1.5);
    add(g, cyl(0.025, 0.04, h, 4), mat("olive"), x, h / 2, z);
    if (i % 2 === 0) add(g, cyl(0.06, 0.06, 0.3, 6), mat("woodDark"), x, h - 0.04, z);
  }
  for (let i = 0; i < 4; i++) add(g, ico(0.09, 0), goopMat(), R(r, -1.5, 1.5), 0.14, R(r, -1.5, 1.5));
  add(g, cyl(0.22, 0.26, 2.2, 7), mat("woodDark"), -0.5, 0.18, -0.9, Math.PI / 2, 0.5, 0);
  add(g, ico(0.12, 0), mat("goop"), R(r, -1.2, 1.2), 0.5, R(r, -1.2, 1.2));
  add(g, cyl(0.05, 0.06, 0.8, 5), mat("bone"), 1.0, 0.22, -1.0, 1.2, 0.4, 0);
  return g;
}
