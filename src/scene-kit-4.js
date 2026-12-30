import * as THREE from "three";
import { mat, goopMat, jitterGeometry, rng } from "./materials.js";
import { add, box, cyl, cone, ico, pick, R, RI, chance, crate, barrel, rubble, sandPatch, tyre, goopBlob, torus, skull, signBoard } from "./gen-helpers.js";

// Scene-filler batch 2: missing prop rows, part 2.

export function barCounter() {
  const g = new THREE.Group();
  const r = rng(9211);
  const wood = mat(pick(r, ["wood", "woodDark", "rustDark"]));
  const trim = mat("metalDark");
  const L = 3.6, bz = -0.75;
  // counter top, front panel, foot rail
  add(g, box(L, 0.14, 0.8), mat(pick(r, ["wood", "metal", "rust"])), 0, 1.12, 0);
  add(g, box(L - 0.1, 0.9, 0.12), mat(pick(r, ["woodDark", "rustDark", "olive", "goopDark"])), 0, 0.6, 0.34);
  for (const e of [-1, 1]) add(g, box(0.14, 1.1, 0.8), wood, e * (L / 2 - 0.07), 0.56, 0);
  for (let i = -2; i <= 2; i++) add(g, box(0.08, 0.86, 0.1), trim, i * L * 0.19, 0.58, 0.42);
  add(g, box(L, 0.06, 0.12), mat("hazard"), 0, 1.0, 0.42);
  add(g, cyl(0.05, 0.05, L - 0.4, 8), mat("metal"), 0, 0.26, 0.42, 0, 0, Math.PI / 2);
  add(g, box(L - 0.9, 0.06, 0.36), mat("woodDark"), 0, 0.42, 0.16);
  // back bar: posts, shelves, bottles
  for (const e of [-1, 1]) add(g, box(0.12, 2.4, 0.12), trim, e * (L / 2 - 0.15), 1.2, bz);
  add(g, box(L, 0.12, 0.1), trim, 0, 2.36, bz);
  add(g, box(L - 0.1, 1.7, 0.3), mat("woodDark"), 0, 1.3, bz - 0.05);
  for (const y of [1.15, 1.6, 2.05]) {
    add(g, box(L - 0.4, 0.07, 0.4), wood, 0, y, bz + 0.16);
    for (let i = 0; i < 7; i++) {
      if (chance(r, 0.15)) continue;
      const bx = -L / 2 + 0.42 + i * ((L - 0.84) / 6);
      const m = mat(pick(r, ["goopDark", "olive", "accent", "goop", "glass", "rust"]));
      const bh = R(r, 0.22, 0.36);
      add(g, cyl(0.06, 0.07, bh, 6), m, bx, y + 0.05 + bh / 2, bz + 0.16);
      add(g, cyl(0.025, 0.03, 0.12, 5), m, bx, y + 0.05 + bh + 0.05, bz + 0.16);
    }
  }
  // tap on the counter, bottles, mugs, bowl
  add(g, cyl(0.08, 0.1, 0.42, 7), mat("rustDark"), 0.2, 1.4, -0.15);
  add(g, cyl(0.03, 0.04, 0.2, 5), mat("metal"), 0.2, 1.7, -0.15);
  add(g, box(0.06, 0.06, 0.34), mat("metal"), 0.35, 1.62, -0.04);
  add(g, torus(0.12, 0.04, 5, 8), mat("hazard"), 0.44, 1.56, 0.12, Math.PI / 2, 0, 0);
  for (let i = 0; i < 3; i++) {
    const m = mat(pick(r, ["goopDark", "olive", "accent"]));
    const bh = R(r, 0.3, 0.4);
    add(g, cyl(0.07, 0.08, bh, 6), m, -1.2 + i * 0.28, 1.19 + bh / 2, 0.1);
    add(g, cyl(0.03, 0.035, 0.14, 5), m, -1.2 + i * 0.28, 1.19 + bh + 0.07, 0.1);
  }
  for (let i = 0; i < 2; i++) {
    add(g, cyl(0.08, 0.07, 0.16, 7), mat("metal"), 0.95 + i * 0.26, 1.27, 0.15);
    add(g, torus(0.06, 0.025, 4, 8), mat("metal"), 1.04 + i * 0.26, 1.27, 0.15, 0, 0.5, 0);
  }
  add(g, cyl(0.26, 0.18, 0.14, 9), mat("cream"), -0.55, 1.26, 0.05);
  for (let i = 0; i < 4; i++) add(g, ico(0.09, 0), mat(pick(r, ["accent", "cactus", "hazard"])), -0.68 + (i % 2) * 0.24, 1.36, 0.05 + Math.floor(i / 2) * 0.16);
  // three stools in front
  for (const sx of [-1.1, 0, 1.1]) {
    add(g, cyl(0.26, 0.26, 0.1, 9), mat(pick(r, ["accent", "rust", "fabric", "olive"])), sx, 0.86, 0.95);
    add(g, cyl(0.06, 0.06, 0.8, 6), trim, sx, 0.42, 0.95);
    add(g, cyl(0.26, 0.3, 0.08, 9), trim, sx, 0.05, 0.95);
    add(g, torus(0.2, 0.035, 5, 9), trim, sx, 0.42, 0.95, Math.PI / 2, 0, 0);
  }
  // lamp posts and top beam with two hanging lamps
  for (const e of [-1, 1]) add(g, box(0.1, 3.05, 0.1), trim, e * (L / 2 - 0.1), 1.52, 0.62);
  add(g, box(L, 0.1, 0.1), trim, 0, 3.08, 0.62);
  for (const sx of [-0.9, 0.9]) {
    add(g, box(0.03, 0.4, 0.03), trim, sx, 2.83, 0.62);
    add(g, cyl(0.22, 0.1, 0.16, 8), trim, sx, 2.62, 0.62);
    add(g, ico(0.15, 0), mat("hazard"), sx, 2.5, 0.62);
  }
  // floor cloth and clutter
  add(g, box(0.9, 0.03, 0.7), mat("fabric"), 0.3, 0.16, 0.5, 0, 0.2, 0);
  sandPatch(g, 0.3, 0.5, 1.4, 85, "sandDark", 0.16);
  return g;
}

export function decals() {
  const g = new THREE.Group();
  const r = rng(9212);
  add(g, box(4, 0.06, 4), mat("metalDark"), 0, 0.03, 0);
  const type = RI(r, 0, 3);
  const paint = mat(pick(r, ["hazard", "cream", "accent"]));
  if (type === 0) {
    // arrow
    add(g, box(1.7, 0.02, 0.32), paint, -0.35, 0.07, 0);
    add(g, new THREE.CylinderGeometry(0.55, 0.55, 0.02, 3), paint, 0.72, 0.07, 0, 0, 0, 0);
  } else if (type === 1) {
    // zebra crossing stripes
    for (let i = -2; i <= 2; i++) add(g, box(0.36, 0.02, 2.7), paint, i * 0.7, 0.07, 0);
  } else if (type === 2) {
    // framed hazard square with cross
    for (const s of [-1, 1]) {
      add(g, box(2.9, 0.02, 0.22), paint, 0, 0.07, s * 1.35);
      add(g, box(0.22, 0.02, 2.9), paint, s * 1.35, 0.07, 0);
    }
    add(g, box(2.6, 0.02, 0.24), mat("accent"), 0, 0.07, 0, 0, 0.7, 0);
    add(g, box(2.6, 0.02, 0.24), mat("accent"), 0, 0.07, 0, 0, -0.7, 0);
  } else {
    // painted skull mark
    add(g, cyl(0.75, 0.75, 0.02, 9), mat("cream"), 0, 0.07, 0);
    add(g, box(0.9, 0.02, 0.3), mat("cream"), 0, 0.07, 0);
    for (const s of [-1, 1]) add(g, cyl(0.16, 0.16, 0.03, 8), mat("glass"), s * 0.26, 0.09, -0.14);
    add(g, box(0.3, 0.03, 0.14), mat("glass"), 0, 0.09, 0.2);
    for (const s of [-1, 1]) add(g, box(0.16, 0.02, 0.5), mat("cream"), s * 0.55, 0.07, -0.55, 0, s * 0.6, 0);
  }
  // cracks, sand patches, skid marks
  for (let i = 0; i < 4; i++) add(g, box(R(r, 0.5, 1.3), 0.02, 0.06), mat("glass"), R(r, -1.5, 1.5), 0.065, R(r, -1.5, 1.5), 0, R(r, -1.2, 1.2), 0);
  sandPatch(g, R(r, -1.2, 1.2), R(r, -1.2, 1.2), 0.9, 87, "sandDark", 0.12);
  rubble(g, r, 3, 1.6, ["sandDark", "sand"]);
  return g;
}

export function arcade() {
  const g = new THREE.Group();
  const r = rng(9213);
  const bodyN = pick(r, ["accent", "rust", "olive", "goopDark", "hazard", "metalDark", "sandDark"]);
  const trim = mat("metalDark");
  add(g, box(1.0, 0.24, 0.9), trim, 0, 0.12, 0);
  add(g, box(0.94, 1.5, 0.86), mat(bodyN), 0, 0.98, 0);
  // top housing with slanted screen and marquee
  const top = new THREE.Group();
  top.position.set(0, 1.74, 0.02);
  add(top, box(0.96, 0.6, 0.82), mat(bodyN), 0, 0.12, -0.04, 0.2, 0, 0);
  add(top, box(0.76, 0.5, 0.08), mat("glass"), 0, 0.2, 0.36, 0.2, 0, 0);
  add(top, box(0.82, 0.08, 0.1), trim, 0, 0.44, 0.38, 0.2, 0, 0);
  add(top, box(0.9, 0.34, 0.14), mat("hazard"), 0, 0.62, 0.2);
  add(top, box(0.62, 0.16, 0.16), mat(pick(r, ["accent", "goop", "cream"])), 0, 0.62, 0.24);
  g.add(top);
  // glowing pixels on the screen
  for (let i = 0; i < 4; i++) add(g, box(0.12, 0.1, 0.03), mat(pick(r, ["goop", "hazard", "accent"])), -0.25 + (i % 2) * 0.4, 1.92 + Math.floor(i / 2) * 0.12, 0.43, 0.2, 0, 0);
  // control panel with joystick and buttons
  add(g, box(1.04, 0.1, 0.5), trim, 0, 1.44, 0.62, 0.3, 0, 0);
  add(g, box(1.0, 0.06, 0.44), mat(bodyN), 0, 1.47, 0.62, 0.3, 0, 0);
  add(g, cyl(0.035, 0.035, 0.24, 6), mat("metal"), -0.26, 1.62, 0.66);
  add(g, ico(0.09, 0), mat("rust"), -0.26, 1.76, 0.68);
  for (let i = 0; i < 3; i++) add(g, cyl(0.075, 0.075, 0.08, 8), mat(pick(r, ["hazard", "accent", "goop", "cream"])), 0.02 + i * 0.18, 1.57, 0.66, 0.3, 0, 0);
  // side art and coin door
  for (const s of [-1, 1]) {
    add(g, box(0.04, 1.0, 0.24), mat(pick(r, ["hazard", "accent", "cream", "goop"])), s * 0.48, 1.1, 0.1, 0, 0, 0.3 * s);
    add(g, box(0.04, 0.3, 0.6), mat(pick(r, ["accent", "goop", "hazard"])), s * 0.49, 0.62, 0.06);
  }
  add(g, box(0.5, 0.4, 0.05), trim, 0, 0.62, 0.44);
  add(g, ico(0.05, 0), mat("hazard"), -0.12, 0.7, 0.47);
  add(g, ico(0.05, 0), mat("hazard"), 0.12, 0.7, 0.47);
  add(g, box(0.36, 0.08, 0.06), mat("metal"), 0, 0.5, 0.47);
  // top vent and cable
  add(g, box(0.6, 0.06, 0.3), trim, 0, 2.08, -0.1);
  add(g, cyl(0.035, 0.035, 0.9, 5), mat("rubber"), 0.5, 0.45, -0.4, 0.2, 0, 0.4);
  sandPatch(g, 0.2, 0.4, 1.0, 91, "sandDark", 0.16);
  return g;
}

export function plushies() {
  const g = new THREE.Group();
  const r = rng(9214);
  // tipped crate under the heap
  add(g, box(1.0, 0.7, 0.9), mat("woodDark"), -0.6, 0.35, 0.1, 0, 0.4, 0.12);
  add(g, box(0.86, 0.08, 0.76), mat("wood"), -0.6, 0.72, 0.1, 0, 0.4, 0.12);
  const cols = ["accent", "fabric", "sand", "olive", "cream", "goopDark", "hazard", "rust"];
  const soft = (x, y, z, s, m) => {
    const b = new THREE.Group();
    b.position.set(x, y, z);
    b.rotation.set(R(r, -0.5, 0.5), r() * 6, R(r, -0.5, 0.5));
    add(b, ico(0.3 * s, 0), mat(m), 0, 0.36 * s, 0).scale.set(1, 1.1, 0.95);
    add(b, ico(0.24 * s, 0), mat(m), 0, 0.82 * s, 0.04 * s);
    for (const e of [-1, 1]) {
      add(b, ico(0.1 * s, 0), mat(m), e * 0.18 * s, 1.0 * s, 0);
      add(b, ico(0.11 * s, 0), mat(m), e * 0.3 * s, 0.4 * s, 0.06 * s, 0, 0, e * -0.5);
      add(b, ico(0.13 * s, 0), mat(m), e * 0.16 * s, 0.08 * s, 0.1 * s);
      add(b, ico(0.045 * s, 0), mat("glass"), e * 0.09 * s, 0.87 * s, 0.26 * s);
    }
    add(b, ico(0.08 * s, 0), mat(pick(r, ["cream", "fabric", "hazard"])), 0, 0.77 * s, 0.26 * s);
    add(b, ico(0.05 * s, 0), mat("glass"), 0, 0.82 * s, 0.33 * s);
    add(b, box(0.14 * s, 0.14 * s, 0.04 * s), mat(pick(r, ["rust", "olive", "hazard", "goop"])), 0.12 * s, 0.34 * s, 0.28 * s);
    if (chance(r, 0.4)) add(b, box(0.05 * s, 0.5 * s, 0.05 * s), mat("fabric"), 0.26 * s, 0.6 * s, 0);
    g.add(b);
    return b;
  };
  for (let i = 0; i < 6; i++) soft(R(r, -0.3, 1.3), i < 2 ? 0.55 : 0.02, R(r, -0.4, 1.0), R(r, 0.75, 1.05), cols[i]);
  soft(-0.6, 0.78, 0.1, 1.2, cols[0]);
  for (let i = 0; i < 5; i++) add(g, ico(R(r, 0.12, 0.2), 0), mat("cream"), R(r, -1.2, 1.8), 0.1, R(r, 0.2, 1.4)).scale.y = 0.5;
  sandPatch(g, 0.4, 0.3, 1.3, 93, "sandDark", 0.16);
  return g;
}

export function wrappedBody() {
  const g = new THREE.Group();
  const r = rng(9215);
  const cloths = ["fabric", "sand", "cream", "fabric", "olive"];
  // pallet with two wrapped bundles and rope bands
  add(g, box(2.6, 0.14, 1.7), mat("wood"), 0, 0.07, 0);
  for (let i = 0; i < 5; i++) add(g, box(0.3, 0.08, 1.74), mat("woodDark"), -1.1 + i * 0.55, 0.16, 0);
  const wrap = (x, z, len, s, ry, m) => {
    const b = new THREE.Group();
    b.position.set(x, 0.16 + 0.3 * s, z);
    b.rotation.y = ry;
    add(b, ico(0.5, 0), mat(m), 0, 0.12, 0).scale.set(len / 2.1, 0.62 * s, 0.42 * s);
    add(b, ico(0.26, 0), mat(m), len * 0.3, 0.16 * s, 0).scale.set(1, 0.85, 0.8);
    add(b, ico(0.18, 0), mat(m), len * 0.42, 0.06 * s, 0);
    for (const t of [-0.5, 0, 0.4]) add(b, box(0.1, 0.66 * s, 0.5 * s), mat("fabric"), t * len * 0.5, 0.1, 0);
    add(b, box(0.34, 0.06, 0.3), mat(pick(r, ["accent", "hazard", "rust"])), R(r, -0.3, 0.3), 0.42 * s, R(r, -0.1, 0.1), 0.2, 0.4, 0.1);
    add(b, box(0.16, 0.24, 0.03), mat("cream"), len * 0.2, 0.3 * s, 0.4 * s);
    g.add(b);
    return b;
  };
  wrap(-0.35, -0.35, 1.8, 1.0, 0.1, cloths[0]);
  wrap(-0.2, 0.4, 1.6, 0.9, -0.12, cloths[1]);
  wrap(0.85, -0.3, 1.3, 0.75, 0.5, cloths[3]);
  // small bundle sitting up
  const b = new THREE.Group();
  b.position.set(1.05, 0.16, 0.5);
  b.rotation.z = -0.2;
  add(b, ico(0.42, 0), mat(cloths[2]), 0, 0.42, 0).scale.set(0.8, 1.1, 0.75);
  add(b, ico(0.26, 0), mat(cloths[2]), 0, 0.9, 0).scale.set(0.9, 0.9, 0.85);
  for (const yy of [0.35, 0.7, 1.0]) add(b, box(0.62, 0.08, 0.56), mat("fabric"), 0, yy, 0);
  g.add(b);
  // spilled bones, skull, tags, goop
  add(g, cyl(0.06, 0.07, 0.6, 5), mat("bone"), -1.25, 0.12, 0.65, 0, 0.5, Math.PI / 2);
  add(g, ico(0.08, 0), mat("bone"), -1.5, 0.12, 0.8);
  skull(g, 0.15, 0.38, 0.9, 0.7);
  goopBlob(g, -1.0, 1.0, 0.34, 97);
  sandPatch(g, 0.2, 0.3, 1.4, 99, "sandDark", 0.18);
  return g;
}

export function shredder() {
  const g = new THREE.Group();
  const r = rng(9216);
  const bodyM = mat(pick(r, ["rust", "accent", "olive", "metalDark", "goopDark"]));
  const trim = mat("metalDark");
  // skid frame
  add(g, box(3.4, 0.24, 2.0), mat("metalDark"), 0, 0.32, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(g, box(0.3, 0.3, 0.36), trim, sx * 1.3, 0.15, sz * 0.8);
  // main housing with hazard stripes and lettering plate
  add(g, box(1.9, 1.5, 1.5), bodyM, -0.5, 1.25, 0);
  add(g, box(2.0, 0.16, 1.6), trim, -0.5, 2.05, 0);
  for (let i = -2; i <= 2; i++) add(g, box(0.24, 0.5, 0.05), mat("hazard"), -0.5 + i * 0.36, 1.42, 0.77, 0, 0, 0.5);
  add(g, box(0.7, 0.42, 0.06), mat("cream"), -0.5, 1.66, 0.78);
  add(g, box(0.52, 0.08, 0.08), mat("rustDark"), -0.5, 1.72, 0.82);
  add(g, box(0.4, 0.08, 0.08), mat("rustDark"), -0.56, 1.6, 0.82);
  // motor and gear box on the back
  add(g, box(0.7, 0.9, 0.6), mat("metal"), -1.85, 1.1, 0);
  for (let i = 0; i < 4; i++) add(g, box(0.06, 0.86, 0.66), trim, -2.1 + i * 0.16, 1.1, 0);
  add(g, cyl(0.32, 0.32, 1.1, 10), mat("metalDark"), -1.85, 1.42, 0.5, 0, 0, Math.PI / 2);
  add(g, torus(0.35, 0.07, 5, 12), mat("rust"), -1.4, 1.42, 0.5, 0, Math.PI / 2, 0);
  add(g, torus(0.35, 0.07, 5, 12), mat("rust"), -2.3, 1.42, 0.5, 0, Math.PI / 2, 0);
  add(g, cyl(0.13, 0.13, 1.2, 7), trim, -1.6, 2.5, -0.4);
  add(g, cyl(0.2, 0.15, 0.22, 7), mat("rust"), -1.6, 3.18, -0.4);
  // hopper mouth on top
  for (const s of [-1, 1]) add(g, box(2.0, 0.08, 0.9), mat("metal"), -0.5, 2.15, s * 0.7, s * 0.6, 0, 0);
  for (const s of [-1, 1]) add(g, box(0.08, 1.0, 1.5), mat("metal"), -0.5 + s * 1.0, 2.5, 0, 0, 0, -s * 0.35);
  for (let i = 0; i < 6; i++) add(g, cone(0.09, 0.36, 5), mat("metalDark"), -1.3 + i * 0.32, 2.3, 0.05, 0, 0, Math.PI);
  // shredder rollers with teeth in the mouth
  for (const s of [-1, 1]) {
    add(g, cyl(0.24, 0.24, 1.6, 8), mat("metal"), -0.5, 2.1, s * 0.26, 0, 0, Math.PI / 2);
    for (let i = 0; i < 4; i++) add(g, box(0.22, 0.14, 0.14), mat("metalDark"), -1.0 + i * 0.34, 2.18, s * 0.26, i * 0.8, 0, 0);
  }
  // conveyor feeding the hopper
  const belt = new THREE.Group();
  belt.position.set(2.0, 0.5, 0);
  belt.rotation.z = 0.7;
  for (const s of [-1, 1]) add(belt, box(2.4, 0.1, 0.08), trim, 0, 0, s * 0.56);
  add(belt, box(2.4, 0.05, 1.04), mat("rubber"), 0, 0.06, 0);
  for (const e of [-1, 1]) add(belt, cyl(0.16, 0.16, 1.18, 8), mat("metal"), e * 1.18, 0.02, 0, Math.PI / 2, 0, 0);
  for (let i = 0; i < 6; i++) add(belt, box(0.14, 0.06, 1.06), mat("metalDark"), -0.95 + i * 0.38, 0.1, 0);
  crate(belt, 0.3, 0.1, 0, 0.5, 0.3);
  add(belt, cyl(0.16, 0.16, 0.5, 8), mat("accent"), -0.3, 0.3, 0.1, Math.PI / 2, 0.3, 0);
  add(belt, box(0.5, 0.06, 0.5), mat("rust"), 0.75, 0.16, -0.1, 0.2, 0.4, 0.1);
  g.add(belt);
  add(g, box(0.16, 1.1, 1.1), trim, 2.15, 0.7, 0);
  add(g, box(0.16, 1.9, 1.1), trim, 1.05, 1.0, 0);
  add(g, box(0.7, 0.14, 1.1), mat("metal"), 0.7, 1.8, 0, 0, 0, 0.9);
  // control box, lamp, outlet chute and scrap heap
  add(g, box(0.36, 0.7, 0.3), mat("olive"), 1.2, 1.1, 0.7);
  add(g, box(0.12, 0.34, 0.08), mat("hazard"), 1.2, 1.18, 0.86);
  add(g, ico(0.1, 0), mat("hazard"), 1.2, 1.52, 0.7);
  add(g, box(0.9, 0.3, 0.9), trim, 0.65, 0.55, 0.9, 0.4, 0, 0.3);
  for (let i = 0; i < 4; i++) add(g, ico(R(r, 0.14, 0.22), 0), mat(pick(r, ["rust", "metal", "accent", "goopDark"])), 0.9 + R(r, -0.4, 0.6), 0.16, 1.3 + R(r, -0.3, 0.5));
  add(g, ico(0.16, 0), goopMat(), -1.5, 1.7, 0.65);
  add(g, new THREE.CylinderGeometry(0.6, 0.7, 0.04, 9), goopMat(), -1.5, 0.02, 1.1);
  rubble(g, r, 3, 1.8, ["sandDark", "metal", "rust"]);
  sandPatch(g, 0.6, 0.4, 1.3, 101, "sandDark", 0.18);
  return g;
}

export function shipwreck() {
  const g = new THREE.Group();
  const r = rng(9217);
  const hullN = pick(r, ["rust", "wood", "woodDark", "rustDark", "olive", "metal"]);
  const hullM = mat(hullN);
  const trim = mat(pick(r, ["rustDark", "woodDark", "metalDark"]));
  const ribs = 7;
  // ribs from bow to stern, hull planking near the ends, open amidships
  for (let i = 0; i < ribs; i++) {
    const x = -2.0 + i * 0.66;
    const t = i / (ribs - 1);
    const w = 0.6 + Math.sin(t * Math.PI) * 1.0 + 0.4;
    const h = 1.0 + Math.sin(t * Math.PI) * 0.7;
    for (const s of [-1, 1]) add(g, box(0.16, h, 0.2), hullM, x, 0.55 + h * 0.32, s * w * 0.5, s * -0.35, 0, 0);
    add(g, box(0.16, 0.16, w + 0.3), trim, x, 0.9, 0);
    if (i < ribs - 1 && (i < 3 || i > 4)) {
      const w2 = 0.75 + Math.sin(((i + 0.5) / (ribs - 1)) * Math.PI) * 0.95 + 0.35;
      for (const s of [-1, 1]) add(g, box(0.62, 0.42, 0.08), mat(pick(r, ["wood", "woodDark", hullN])), x + 0.33, 0.5, s * w2 * 0.6, s * -0.35, 0, 0);
    }
  }
  // keel beam and part of the deck at the bow
  add(g, box(4.6, 0.24, 0.3), trim, -0.25, 0.3, 0, 0, 0, 0.05);
  for (let i = 0; i < 4; i++) add(g, box(0.5, 0.08, 1.9 - i * 0.1), mat(pick(r, ["wood", "woodDark"])), -1.55 + i * 0.5, 0.86, 0, 0, 0.1 * i, 0.02);
  // broken mast and tattered sail
  add(g, cyl(0.16, 0.2, 2.2, 7), mat("woodDark"), -0.4, 1.7, 0, 0, 0, 0.14);
  add(g, box(1.3, 0.1, 0.1), mat("wood"), -0.55, 2.5, 0, 0, 0, 0.5);
  add(g, box(0.06, 1.0, 1.3), mat(pick(r, ["fabric", "cream", "accent"])), -0.9, 1.9, 0.3, 0.25, 0.4, 0.14);
  add(g, cone(0.65, 0.4, 3), mat("fabric"), -0.86, 1.24, 0.42, Math.PI, 0.4, 0);
  // bow post, rudder, rope coil
  add(g, box(0.22, 1.6, 0.3), trim, 2.15, 0.95, 0, 0, 0, 0.25);
  add(g, box(0.16, 1.0, 0.7), trim, -2.5, 0.65, 0, 0, 0, -0.2);
  add(g, torus(0.26, 0.07, 5, 10), mat("fabric"), 1.3, 0.12, 1.0, Math.PI / 2, 0, 0);
  // spilled cargo, bones, goop and sand drifts
  crate(g, 1.5, 0, -0.9, 0.66, 0.4);
  barrel(g, 0.4, 1.1, "accent", true, 0.8);
  add(g, cyl(0.08, 0.08, 0.8, 5), mat("bone"), -1.4, 0.2, 1.1, 0.4, 0, 0.6);
  goopBlob(g, -0.8, 1.0, 0.36, 103);
  sandPatch(g, 0, 0, 2.2, 105, "sand", 0.16);
  sandPatch(g, 1.4, 0.6, 1.2, 107, "sandDark", 0.2);
  return g;
}

export function skulls() {
  const g = new THREE.Group();
  const r = rng(9218);
  // scrap plate and low bone mound
  add(g, box(2.0, 0.08, 1.6), mat(pick(r, ["rustDark", "woodDark", "fabric"])), 0, 0.04, 0);
  add(g, jitterGeometry(ico(0.75, 0), 0.3, 111), mat("bone"), 0.1, 0.3, 0).scale.set(1.25, 0.6, 0.95);
  for (let i = 0; i < 9; i++) {
    const x = R(r, -0.85, 0.85), z = R(r, -0.6, 0.6);
    const y = 0.34 + (i < 4 ? 0.42 : 0) + R(r, 0, 0.16);
    const ry = r() * 6;
    const s = R(r, 0.75, 1.0);
    skull(g, x, y, z, s);
    for (let k = 1; k <= 4; k++) g.children[g.children.length - k].rotation.y = ry;
  }
  // long bones, ribs, horn, top skull and banner
  for (let i = 0; i < 5; i++) {
    const x = R(r, -1.1, 1.1), z = R(r, -0.9, 0.9);
    add(g, cyl(0.055, 0.07, R(r, 0.6, 1.0), 5), mat("bone"), x, 0.1, z, Math.PI / 2, r() * 3, 0);
    add(g, ico(0.09, 0), mat("bone"), x, 0.1, z);
  }
  for (let i = 0; i < 4; i++) add(g, cyl(0.05, 0.07, 1.0, 5), mat("bone"), 0.3 + i * 0.1, 1.25, -0.25, 0.4 * i, 0.2, 0.3);
  add(g, cone(0.14, 0.8, 6), mat("bone"), -0.95, 0.85, -0.3, 0, 0, 0.7);
  skull(g, 0.05, 1.42, -0.2, 1.1);
  add(g, box(0.9, 0.06, 0.06), mat("metalDark"), 0.05, 1.72, -0.2);
  add(g, box(0.05, 0.55, 0.4), mat("accent"), -0.35, 1.45, -0.2);
  add(g, cyl(0.06, 0.08, 0.3, 6), mat("cream"), 0.95, 0.3, 0.5);
  add(g, ico(0.06, 0), mat("hazard"), 0.95, 0.48, 0.5);
  add(g, new THREE.CylinderGeometry(0.45, 0.55, 0.03, 8), goopMat(), -0.9, 0.02, 0.8);
  return g;
}

export function octopusThrone() {
  const g = new THREE.Group();
  const r = rng(9219);
  const bodyM = mat(pick(r, ["goopDark", "rustDark", "olive", "accent", "glass"]));
  const armM = mat(pick(r, ["goopDark", "rustDark", "olive", "accent", "woodDark"]));
  // stone base and seat step
  add(g, box(3.2, 0.3, 2.8), mat("sandDark"), 0, 0.15, 0);
  add(g, box(2.2, 0.24, 2.0), mat("metalDark"), 0, 0.4, -0.1);
  // seat and tall backrest
  add(g, box(1.4, 0.34, 1.2), mat("rustDark"), 0, 0.9, 0.1);
  add(g, box(1.2, 0.16, 1.0), mat("fabric"), 0, 1.12, 0.1);
  add(g, box(1.6, 2.3, 0.36), bodyM, 0, 2.0, -0.62, -0.08, 0, 0);
  add(g, ico(0.55, 1), mat(pick(r, ["accent", "hazard", "goopDark"])), 0, 3.2, -0.72).scale.set(1.25, 0.8, 0.42);
  // jointed tentacle from a list of points
  const limb = (pts, rad, m) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const rr = rad * (1 - (i / (pts.length + 1)) * 0.75);
      const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const mesh = add(g, cyl(rr * 0.82, rr, len + 0.08, 6), m, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize());
      add(g, ico(rr * 1.05, 0), m, b[0], b[1], b[2]);
      if (i % 2 === 0) add(g, ico(rr * 0.42, 0), mat("cream"), b[0] + 0.12, b[1] - 0.08, b[2] + 0.12);
    }
    const tip = pts[pts.length - 1], prev = pts[pts.length - 2];
    const tp = add(g, cone(rad * 0.3, 0.5, 5), goopMat(), tip[0] + (tip[0] - prev[0]) * 0.4, tip[1] + (tip[1] - prev[1]) * 0.4, tip[2] + (tip[2] - prev[2]) * 0.4);
    tp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(tip[0] - prev[0], tip[1] - prev[1], tip[2] - prev[2]).normalize());
  };
  // front arms spilling over the seat
  limb([[-0.85, 0.7, 0.15], [-1.35, 0.95, 0.65], [-1.55, 1.45, 1.2], [-1.3, 1.7, 1.85]], 0.26, armM);
  limb([[0.85, 0.7, 0.15], [1.35, 0.9, 0.7], [1.6, 1.3, 1.3], [1.45, 1.1, 1.95]], 0.26, armM);
  // arms climbing the backrest
  limb([[-0.65, 2.5, -0.65], [-1.0, 3.0, -0.95], [-1.25, 3.55, -0.7], [-1.0, 3.9, -0.25]], 0.22, armM);
  limb([[0.65, 2.6, -0.65], [1.05, 3.15, -0.9], [1.3, 3.7, -0.55], [1.05, 4.05, -0.05]], 0.22, armM);
  // ground arms
  limb([[1.2, 0.35, -0.55], [1.85, 0.28, -0.85], [2.35, 0.22, -0.25], [2.55, 0.2, 0.55]], 0.24, armM);
  limb([[-1.2, 0.35, -0.6], [-1.85, 0.3, -0.35], [-2.3, 0.22, 0.35], [-2.1, 0.2, 1.0]], 0.24, armM);
  limb([[0.2, 0.55, -1.0], [0.6, 0.45, -1.55], [1.2, 0.3, -1.8], [1.7, 0.24, -1.55]], 0.2, armM);
  // goop over the seat and down the steps, bubbles, skulls on the armrests
  add(g, jitterGeometry(ico(0.34, 0), 0.14, 113), goopMat(), 0.35, 1.22, 0.15).scale.set(1.3, 0.4, 1.0);
  add(g, jitterGeometry(ico(0.3, 0), 0.12, 115), goopMat(), 0.7, 0.52, 1.0);
  add(g, new THREE.CylinderGeometry(0.75, 0.85, 0.04, 9), goopMat(), 0.25, 0.02, 1.35);
  for (let i = 0; i < 3; i++) add(g, ico(R(r, 0.12, 0.2), 1), goopMat(), R(r, -0.4, 0.5), 1.3 + i * 0.28, R(r, 0.0, 0.4));
  skull(g, -0.72, 1.4, 0.35, 0.8);
  skull(g, 0.72, 1.4, 0.35, 0.8);
  add(g, box(0.06, 0.9, 0.6), mat("accent"), -0.95, 3.0, -0.7, 0.1, 0.3, 0.1);
  sandPatch(g, 0.4, 0.8, 1.4, 117, "sandDark", 0.16);
  rubble(g, r, 3, 2.0, ["sandDark", "rust", "metalDark"]);
  return g;
}

export function whaleTunnel() {
  const g = new THREE.Group();
  const r = rng(9220);
  const boneM = mat("bone");
  const seg = (x, y1, z1, y2, z2, rad) => {
    const len = Math.hypot(y2 - y1, z2 - z1);
    const ang = Math.atan2(z2 - z1, y2 - y1);
    add(g, cyl(rad * 0.82, rad, len + 0.08, 6), boneM, x, (y1 + y2) / 2, (z1 + z2) / 2, ang, 0, 0);
  };
  // arched ribs over a 3.6-wide path; several of the ribs are broken
  const ribs = 5;
  for (let i = 0; i < ribs; i++) {
    const x = -2.2 + i * 1.1 + R(r, -0.08, 0.08);
    const h = R(r, 3.2, 3.7);
    const brokenSide = i === 2 ? pick(r, [-1, 1]) : 0;
    const ribsEach = [
      [1.65, 0, 1.5, 1.0, 1.6],
      [1.5, 1.0, 0.75, 2.25, 1.6],
      [0.75, 2.25, 0.05, 2.9, 1.5],
    ];
    for (const s of [-1, 1]) {
      if (brokenSide === s) {
        seg(x, 0, s * 1.65, 1.0, s * 1.5, 0.2);
        seg(x, 1.0, s * 1.5, 2.1, s * 0.8, 0.18);
        add(g, ico(0.22, 0), boneM, x, 2.15, s * 0.75);
        continue;
      }
      for (const [y1, z1, y2, z2, rad] of ribsEach) seg(x, y1, s * z1, y2 * (h / 3.6), s * z2, rad);
      add(g, ico(0.24, 0), boneM, x, h, 0);
    }
    add(g, ico(0.3, 0), boneM, x, 0.2, 1.72);
    add(g, ico(0.3, 0), boneM, x, 0.2, -1.72);
  }
  // spine along the top with vertebrae and a tail curl
  add(g, cyl(0.16, 0.2, 5.4, 7), boneM, 0, 3.62, 0, 0, 0, Math.PI / 2);
  for (let i = 0; i < 7; i++) add(g, ico(0.26, 0), boneM, -2.5 + i * 0.84, 3.66, 0, 0, 0.4 * i, 0).scale.set(0.9, 0.9, 1.15);
  add(g, cone(0.2, 0.9, 5), boneM, 3.0, 3.5, 0, 0, 0, -1.1);
  add(g, ico(0.3, 0), boneM, 2.85, 3.75, 0);
  // skull half buried at the entrance
  add(g, ico(0.72, 0), boneM, -3.05, 0.5, 0.55);
  add(g, box(1.0, 0.5, 0.8), boneM, -3.5, 0.26, 0.55, 0, 0.2, 0);
  add(g, ico(0.17, 0), mat("glass"), -2.9, 0.62, 1.1);
  add(g, ico(0.17, 0), mat("glass"), -3.3, 0.62, 1.12);
  add(g, cone(0.2, 0.9, 5), boneM, -2.75, 1.1, 0.3, 0, 0, 0.5);
  // goop puddle, small bones and sand along the path and edges
  add(g, new THREE.CylinderGeometry(0.8, 0.95, 0.05, 9), goopMat(), 0.4, 0.03, 0.3);
  for (let i = 0; i < 3; i++) add(g, ico(R(r, 0.07, 0.12), 1), goopMat(), R(r, -0.5, 0.9), 0.12, R(r, -0.4, 0.6));
  for (let i = 0; i < 5; i++) add(g, cyl(0.05, 0.07, R(r, 0.5, 0.9), 5), boneM, R(r, -2.2, 2.2), 0.12, pick(r, [-1, 1]) * R(r, 1.3, 1.9), Math.PI / 2, r() * 3, 0);
  sandPatch(g, 0.2, 1.9, 1.3, 119, "sandDark", 0.2);
  sandPatch(g, -1.6, -1.6, 1.1, 121, "sand", 0.2);
  rubble(g, r, 4, 2.6, ["sandDark", "sand", "rustDark"]);
  return g;
}
