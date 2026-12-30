import * as THREE from "three";
import { mat, goopMat, jitterGeometry, rng } from "./materials.js";
import { add, box, cyl, cone, ico, pick, R, RI, chance, crate, barrel, rubble, sandPatch, tyre, goopBlob, torus, skull, signBoard, windowBox, door, tankOnRoof } from "./gen-helpers.js";

// Scene-filler batch 2: missing prop rows, part 1.

export function silo() {
  const g = new THREE.Group();
  const r = rng(9201);
  const rad = 1.15, h = 3.4;
  const bodyN = pick(r, ["metal", "rust", "sand", "olive", "cream", "sandDark"]);
  const trim = mat("metalDark");
  add(g, box(rad * 2 + 0.8, 0.14, rad * 2 + 0.8), mat("metalDark"), 0, 0.07, 0);
  add(g, new THREE.CylinderGeometry(rad + 0.25, rad + 0.35, 0.4, 12), mat("sandDark"), 0, 0.27, 0);
  add(g, cyl(rad, rad * 1.03, h, 12), mat(bodyN), 0, 0.4 + h / 2, 0);
  for (const yy of [0.15, 0.5, 0.85]) add(g, torus(rad + 0.03, 0.06, 5, 16), trim, 0, 0.4 + h * yy, 0, Math.PI / 2, 0, 0);
  add(g, cone(rad * 1.08, 0.9, 12), mat(pick(r, ["rust", "metal", "goopDark", "rustDark"])), 0, 0.4 + h + 0.45, 0);
  add(g, cyl(0.32, 0.34, 0.2, 8), trim, 0, 0.4 + h + 0.98, 0);
  add(g, cyl(0.36, 0.36, 0.06, 8), mat("rust"), 0, 0.4 + h + 1.1, 0);
  add(g, ico(0.12, 0), mat("metal"), 0, 0.4 + h + 1.22, 0);
  // ladder with cage rails
  for (const e of [-0.22, 0.22]) add(g, box(0.07, h + 0.6, 0.07), trim, e, 0.5 + (h + 0.6) / 2, rad + 0.06);
  for (let i = 0; i < 9; i++) add(g, box(0.44, 0.06, 0.06), mat("metal"), 0, 0.75 + i * ((h - 0.2) / 9), rad + 0.06);
  for (let i = 0; i < 3; i++) add(g, box(0.52, 0.06, 0.3), trim, 0, 1.4 + i * 1.1, rad + 0.2);
  // outlet pipe and valve wheel
  add(g, cyl(0.14, 0.14, 1.0, 7), trim, rad * 0.7, 0.6, -rad * 0.7, 0, 0.8, Math.PI / 2);
  add(g, torus(0.2, 0.05, 5, 10), mat("hazard"), rad * 0.9, 0.82, -rad * 0.55, 0, 0.8, 0);
  // labels, streaks, clutter
  add(g, box(0.9, 0.6, 0.06), mat("hazard"), 0.1, 1.45, rad + 0.05);
  add(g, box(0.62, 0.14, 0.08), mat("metalDark"), 0.1, 1.45, rad + 0.09);
  signBoard(g, 0, 2.6, rad + 0.05, 1.5, 0.5, r, { skull: chance(r, 0.3) });
  add(g, box(0.4, 1.0, 0.04), mat("rust"), -0.6, 1.8, rad + 0.04);
  crate(g, 1.45, 0, 0.9, 0.62, 0.3);
  barrel(g, -1.45, 0.85, "accent");
  goopBlob(g, 0.4, 1.7, 0.36, 33);
  return g;
}

export function crane() {
  const g = new THREE.Group();
  const r = rng(9202);
  const bodyM = mat(pick(r, ["rust", "accent", "hazard", "olive", "metalDark"]));
  const trim = mat("metalDark");
  // base skid and wheels
  add(g, box(2.4, 0.3, 1.8), mat("metalDark"), -1.0, 0.42, 0);
  for (const sx of [-1.8, -0.25]) for (const s of [-1, 1]) add(g, cyl(0.34, 0.34, 0.28, 10), mat("rubber"), sx, 0.34, s * 0.95, 0, 0, Math.PI / 2);
  // cab
  add(g, box(1.4, 1.2, 1.5), bodyM, -1.15, 1.15, 0);
  add(g, box(1.0, 0.45, 1.54), mat("glass"), -1.15, 1.35, 0);
  add(g, box(1.5, 0.12, 1.6), trim, -1.15, 1.78, 0);
  add(g, box(1.44, 0.18, 1.56), mat("hazard"), -1.15, 0.64, 0);
  // lattice mast
  const mastH = 2.8, mx = -0.5;
  for (const sx of [-0.24, 0.24]) for (const sz of [-0.24, 0.24]) add(g, box(0.09, mastH, 0.09), trim, mx + sx, 1.8 + mastH / 2, sz);
  for (let i = 0; i <= 3; i++) {
    const y = 1.95 + i * (mastH / 3);
    add(g, box(0.56, 0.06, 0.06), trim, mx, y, 0.24);
    add(g, box(0.56, 0.06, 0.06), trim, mx, y, -0.24);
    add(g, box(0.06, 0.06, 0.56), trim, mx + 0.24, y, 0);
    add(g, box(0.06, 0.06, 0.56), trim, mx - 0.24, y, 0);
  }
  add(g, box(0.06, (mastH / 3) * 1.3, 0.06), mat("metal"), mx, 1.95 + mastH / 6, 0.26, 0, 0, 0.55);
  add(g, box(0.06, (mastH / 3) * 1.3, 0.06), mat("metal"), mx, 1.95 + mastH / 2, 0.26, 0, 0, -0.55);
  // boom
  const bl = 3.6, tilt = 0.55;
  const boom = new THREE.Group();
  boom.position.set(mx, 1.8 + mastH - 0.1, 0);
  boom.rotation.z = tilt;
  for (const sz of [-0.22, 0.22]) {
    add(boom, box(bl, 0.14, 0.14), mat("rust"), bl / 2, 0.22, sz);
    add(boom, box(bl, 0.14, 0.14), mat("rust"), bl / 2, -0.22, sz);
  }
  for (let i = 0; i <= 5; i++) {
    const x = (i / 5) * bl;
    for (const sz of [-0.22, 0.22]) add(boom, box(0.07, 0.58, 0.07), mat("rust"), x, 0, sz);
    add(boom, box(0.06, 0.06, 0.5), trim, x, 0.22, 0);
    add(boom, box(0.06, 0.06, 0.5), trim, x, -0.22, 0);
    if (i < 5) add(boom, box((bl / 5) * 1.15, 0.06, 0.06), trim, x + bl / 10, 0.24, 0.26, 0, 0, 0.6);
  }
  add(boom, box(0.42, 0.42, 0.62), trim, bl, 0, 0);
  add(boom, cyl(0.18, 0.18, 0.66, 8), mat("hazard"), bl, 0, 0, Math.PI / 2, 0, 0);
  g.add(boom);
  // cable and magnet with a scrap load
  const tipX = mx + Math.cos(tilt) * (bl - 0.05);
  const tipY = 1.8 + mastH - 0.1 + Math.sin(tilt) * (bl - 0.05);
  const drop = 2.0;
  add(g, box(0.04, drop, 0.04), mat("rubber"), tipX, tipY - drop / 2 - 0.1, 0);
  add(g, cyl(0.46, 0.46, 0.24, 10), mat("metal"), tipX, tipY - drop - 0.2, 0);
  add(g, cyl(0.48, 0.48, 0.1, 10), mat("hazard"), tipX, tipY - drop - 0.12, 0);
  add(g, box(1.1, 0.44, 1.2), mat(pick(r, ["rust", "accent", "olive", "goopDark"])), tipX + 0.05, Math.max(0.5, tipY - drop - 0.68), 0.05, 0.14, 0.3, 0.12);
  add(g, box(0.7, 0.3, 0.9), mat("glass"), tipX - 0.05, Math.max(0.82, tipY - drop - 0.58), 0.1, 0.14, 0.3, 0.12);
  // counterweight, warning lamp, exhaust
  add(g, box(0.7, 0.8, 1.3), mat("sandDark"), -1.75, 1.0, 0);
  add(g, ico(0.12, 0), mat("hazard"), -1.2, 1.92, 0.6);
  add(g, cyl(0.09, 0.09, 0.9, 6), trim, -1.5, 2.2, 0.5);
  rubble(g, r, 4, 1.8, ["sandDark", "metal", "rust"]);
  barrel(g, -2.3, 0.9, "accent");
  sandPatch(g, 0.4, 0.6, 1.2, 21, "sandDark", 0.2);
  return g;
}

export function aerial() {
  const g = new THREE.Group();
  const r = rng(9203);
  const trim = mat(pick(r, ["metalDark", "rustDark", "metal"]));
  const H = 4.2;
  add(g, box(1.6, 0.18, 1.6), mat("sandDark"), 0, 0.09, 0);
  add(g, cyl(0.12, 0.2, H, 6), trim, 0, 0.18 + H / 2, 0);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    add(g, box(0.08, 1.8, 0.08), trim, Math.cos(a) * 0.35, 0.9, Math.sin(a) * 0.35, Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35);
  }
  // crossbars with antenna elements
  for (const y of [2.4, 3.0, 3.6, 4.0]) {
    const w = 1.2 + (y - 2.4) * 0.5;
    add(g, box(w, 0.07, 0.07), mat("metal"), 0, 0.18 + y, 0);
    for (const s of [-1, 0, 1]) add(g, box(0.05, 0.7, 0.05), mat("metal"), s * w * 0.42, 0.18 + y, 0);
  }
  add(g, cyl(0.035, 0.035, 1.6, 5), mat("metalDark"), 0, 0.18 + H + 0.8, 0);
  add(g, ico(0.11, 0), mat("hazard"), 0, 0.18 + H + 1.65, 0);
  // satellite dish partway up
  add(g, box(0.12, 0.5, 0.12), trim, 0.35, 1.9, 0.2, 0, 0, 0.3);
  add(g, new THREE.CylinderGeometry(0.5, 0.16, 0.28, 9, 1, true), mat("cream", { side: THREE.DoubleSide }), 0.62, 2.15, 0.42, 0.9, 0.5, 0.2);
  add(g, ico(0.08, 0), mat("metal"), 0.7, 2.32, 0.56);
  // control box, cable and guy wires
  add(g, box(0.6, 0.7, 0.42), mat(pick(r, ["olive", "accent", "metal", "goopDark"])), 0.8, 0.53, 0.3);
  add(g, box(0.34, 0.24, 0.05), mat("hazard"), 0.8, 0.66, 0.52);
  add(g, cyl(0.04, 0.04, 0.5, 5), mat("rubber"), 0.55, 1.0, -0.3, 0, 0, 0.8);
  for (const [x, z] of [[-1.1, 0.8], [1.1, -0.8], [0.9, 1.0]]) {
    add(g, box(0.03, 0.03, 2.6), mat("rubber"), x * 0.6, 1.8, z * 0.6, 0.5 * Math.sign(z), Math.atan2(x, z), 0);
    add(g, box(0.14, 0.3, 0.14), mat("rustDark"), x, 0.14, z);
  }
  crate(g, -0.85, 0, 0.6, 0.56, 0.3);
  barrel(g, -0.9, -0.65, "rust");
  sandPatch(g, 0.3, 0.5, 1.0, 41, "sandDark", 0.18);
  return g;
}

export function fireplace() {
  const g = new THREE.Group();
  const r = rng(9204);
  const brick = mat(pick(r, ["rust", "rustDark", "sandDark", "metal"]));
  add(g, box(2.8, 0.16, 1.6), mat("sandDark"), 0, 0.08, 0);
  // two stacked pillars, open fire bay between them
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) add(g, box(0.75, 0.34, 0.9), brick, s * 0.78, 0.33 + i * 0.34, 0, 0, R(r, -0.06, 0.06), 0);
    add(g, box(0.85, 0.12, 1.0), mat("metalDark"), s * 0.78, 1.66, 0);
  }
  // back wall, mantel shelf and chimney
  add(g, box(2.3, 1.2, 0.26), brick, 0, 0.76, -0.42);
  add(g, box(2.4, 0.14, 0.34), mat("metalDark"), 0, 1.36, -0.42);
  add(g, box(1.1, 0.26, 0.34), mat("metalDark"), 0, 1.72, -0.42);
  add(g, box(2.7, 0.16, 1.05), mat("woodDark"), 0, 1.82, -0.05);
  add(g, box(0.9, 1.3, 0.7), mat(pick(r, ["sandDark", "metalDark", "rustDark"])), 0, 2.3, -0.42);
  add(g, box(1.05, 0.16, 0.85), mat("metalDark"), 0, 2.98, -0.42);
  add(g, box(0.72, 0.9, 0.56), brick, 0, 3.5, -0.42);
  add(g, box(0.9, 0.14, 0.74), mat("metalDark"), 0, 3.98, -0.42);
  add(g, cyl(0.22, 0.26, 0.42, 8), mat("metalDark"), 0, 4.22, -0.42);
  add(g, cyl(0.28, 0.28, 0.06, 8), mat("rust"), 0, 4.44, -0.42);
  // grate, logs and fire
  add(g, box(0.9, 0.1, 0.6), mat("metalDark"), 0, 0.22, 0.1);
  for (let i = -1; i <= 1; i++) add(g, cyl(0.09, 0.1, 0.85, 6), mat("woodDark"), i * 0.16, 0.34, 0.1, 0, 0.3 * i, Math.PI / 2 - 0.15);
  add(g, cone(0.34, 0.9, 6), mat("hazard"), 0, 0.82, 0.05);
  add(g, cone(0.22, 0.65, 6), mat("accent"), 0.05, 0.74, 0.12);
  add(g, cone(0.12, 0.42, 5), mat("cream"), -0.04, 0.66, 0.05);
  // cauldron on a hook
  add(g, box(0.08, 0.05, 0.9), mat("metalDark"), 0, 1.3, 0.16);
  add(g, cyl(0.3, 0.24, 0.36, 9), mat("metal"), 0, 1.02, 0.16);
  add(g, cyl(0.03, 0.03, 0.3, 5), mat("metalDark"), 0, 1.26, 0.16);
  // mantel clutter: bottle, skull, clock box
  add(g, cyl(0.07, 0.08, 0.32, 6), mat("goopDark"), 0.6, 2.04, -0.1);
  add(g, box(0.36, 0.44, 0.2), mat("wood"), -0.65, 2.12, -0.1);
  add(g, cyl(0.12, 0.12, 0.06, 9), mat("cream"), -0.65, 2.14, 0.02, Math.PI / 2, 0, 0);
  skull(g, 0.05, 2.1, -0.1, 0.6);
  // spare logs and bucket
  for (let i = 0; i < 4; i++) add(g, cyl(0.1, 0.11, 0.85, 6), mat("wood"), 1.62 + (i % 2) * 0.1, 0.12 + Math.floor(i / 2) * 0.19, -0.3 + (i % 2) * 0.12, 0, 0.2, Math.PI / 2);
  add(g, new THREE.CylinderGeometry(0.2, 0.16, 0.34, 8), mat("metal"), -1.5, 0.3, 0.3);
  add(g, cyl(0.03, 0.03, 1.6, 5), mat("woodDark"), -0.95, 1.05, 0.5, 0.3, 0, 0.8);
  add(g, ico(0.1, 0), mat("accent"), -0.2, 1.36, 0.82);
  sandPatch(g, 0.3, 0.7, 1.1, 51, "sandDark", 0.18);
  return g;
}

export function fridge() {
  const g = new THREE.Group();
  const r = rng(9205);
  const f1 = mat(pick(r, ["cream", "metal", "olive", "sand", "accent"]));
  const trim = mat("metalDark");
  add(g, box(0.95, 1.8, 0.8), f1, -0.35, 1.0, 0, 0, 0.08, 0);
  add(g, box(0.9, 0.08, 0.72), trim, -0.35, 1.92, 0.02, 0, 0.08, 0);
  const open = chance(r, 0.5);
  if (open) {
    add(g, box(0.82, 1.5, 0.08), f1, 0.22, 1.05, 0.5, 0, -0.9, 0);
    add(g, box(0.78, 1.46, 0.06), mat("glass"), -0.35, 1.05, 0.33);
    for (let i = 0; i < 3; i++) {
      add(g, box(0.72, 0.05, 0.34), mat("cream"), -0.35, 0.62 + i * 0.44, 0.12);
      add(g, cyl(0.07, 0.07, 0.2, 6), mat(pick(r, ["goopDark", "accent", "olive"])), -0.55 + i * 0.2, 0.76 + i * 0.44, 0.12);
    }
    add(g, box(0.6, 0.4, 0.5), mat("goopDark"), -0.35, 0.44, 0.1);
    add(g, box(0.06, 0.5, 0.1), mat("metal"), 0.6, 1.1, 0.52);
  } else {
    add(g, box(0.86, 0.62, 0.08), f1, -0.35, 1.58, 0.42, 0, 0.08, 0);
    add(g, box(0.86, 1.05, 0.08), f1, -0.35, 0.74, 0.42, 0, 0.08, 0);
    add(g, box(0.08, 0.5, 0.1), mat("metal"), -0.02, 1.55, 0.5);
    add(g, box(0.08, 0.5, 0.1), mat("metal"), -0.02, 0.95, 0.5);
    add(g, box(0.7, 0.34, 0.05), mat("hazard"), -0.42, 1.5, 0.47);
  }
  add(g, box(0.4, 0.5, 0.05), mat("rust"), -0.5, 0.52, 0.47);
  // stuff on top
  add(g, box(0.34, 0.24, 0.34), mat("rustDark"), -0.5, 2.05, -0.1);
  add(g, cyl(0.08, 0.09, 0.24, 6), mat("goopDark"), -0.15, 2.06, 0.12);
  // gas bottles on a small rack
  const cols = ["accent", "rust", "olive", "metal"];
  const bx0 = 0.8;
  add(g, box(1.0, 0.1, 0.9), mat("woodDark"), bx0, 0.05, 0);
  for (const ex of [-0.45, 0.45]) for (const ez of [-0.38, 0.38]) add(g, box(0.08, 1.0, 0.08), trim, bx0 + ex, 0.55, ez);
  add(g, box(1.0, 0.08, 0.6), trim, bx0, 0.75, 0);
  for (let i = 0; i < 4; i++) {
    const x = bx0 - 0.24 + (i % 2) * 0.48, z = -0.2 + Math.floor(i / 2) * 0.4;
    add(g, cyl(0.2, 0.2, 0.9, 9), mat(cols[(i + r()) % 4 | 0]), x, 0.55, z);
    add(g, ico(0.2, 0), mat(cols[(i + r()) % 4 | 0]), x, 1.02, z).scale.y = 0.55;
    add(g, cyl(0.07, 0.07, 0.16, 6), mat("metalDark"), x, 1.16, z);
    add(g, torus(0.1, 0.03, 4, 8), mat("metal"), x, 1.26, z, Math.PI / 2, 0, 0);
    add(g, box(0.24, 0.14, 0.04), mat("hazard"), x, 0.6, z + 0.21);
  }
  goopBlob(g, -0.3, 1.0, 0.34, 55);
  sandPatch(g, 0.3, 0.3, 1.2, 57, "sandDark", 0.16);
  return g;
}

export function furniture() {
  const g = new THREE.Group();
  const r = rng(9206);
  const wood = mat(pick(r, ["wood", "rust", "olive", "sandDark", "goopDark"]));
  const woodD = mat("woodDark");
  // table
  add(g, box(1.7, 0.1, 0.95), wood, -0.4, 0.86, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(g, box(0.1, 0.82, 0.1), woodD, -0.4 + sx * 0.72, 0.42, sz * 0.36);
  add(g, box(1.4, 0.08, 0.08), woodD, -0.4, 0.35, 0);
  // things on the table
  add(g, cyl(0.2, 0.16, 0.04, 9), mat("cream"), -0.75, 0.93, 0.1);
  add(g, ico(0.1, 0), mat("accent"), -0.75, 0.99, 0.1);
  add(g, cyl(0.06, 0.07, 0.26, 6), mat("goopDark"), -0.2, 1.04, -0.2);
  add(g, cyl(0.03, 0.035, 0.12, 5), mat("goopDark"), -0.2, 1.22, -0.2);
  add(g, cyl(0.08, 0.07, 0.14, 7), mat("metal"), 0.05, 0.98, 0.22);
  add(g, cyl(0.03, 0.03, 0.24, 5), mat("cream"), -0.45, 1.03, 0.22);
  add(g, ico(0.05, 0), mat("hazard"), -0.45, 1.16, 0.22);
  add(g, box(0.36, 0.05, 0.1), mat("metal"), 0.3, 0.94, 0.1, 0, 0.4, 0);
  // chair
  add(g, box(0.62, 0.08, 0.6), wood, 0.95, 0.52, 0.25, 0, 0.4, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(g, box(0.08, 0.5, 0.08), woodD, 0.95 + sx * 0.24, 0.26, 0.25 + sz * 0.22);
  add(g, box(0.62, 0.62, 0.08), wood, 1.1, 0.9, -0.08, 0, 0.4, 0);
  // second chair, tipped over
  const c = new THREE.Group();
  c.position.set(-1.65, 0.34, 0.5);
  c.rotation.set(0.2, 0.5, 1.5);
  add(c, box(0.62, 0.08, 0.6), wood, 0, 0, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(c, box(0.08, 0.5, 0.08), woodD, sx * 0.24, 0.22, sz * 0.22);
  add(c, box(0.62, 0.6, 0.08), wood, 0, 0.55, -0.26);
  g.add(c);
  // cabinet against the back with bottles on top
  add(g, box(0.95, 1.8, 0.5), mat(pick(r, ["olive", "rustDark", "metalDark", "goopDark"])), -0.45, 0.94, -0.85);
  add(g, box(0.42, 1.6, 0.06), wood, -0.7, 0.95, -0.58);
  add(g, box(0.42, 1.6, 0.06), wood, -0.24, 0.95, -0.58);
  add(g, ico(0.05, 0), mat("metal"), -0.52, 1.0, -0.54);
  add(g, ico(0.05, 0), mat("metal"), -0.42, 1.0, -0.54);
  add(g, box(0.34, 0.26, 0.36), mat("rustDark"), -0.45, 1.98, -0.85);
  add(g, cyl(0.08, 0.08, 0.26, 6), mat("hazard"), -0.72, 1.98, -0.82);
  rubble(g, r, 2, 1.4, ["sandDark", "wood"]);
  return g;
}

export function bottles() {
  const g = new THREE.Group();
  const r = rng(9207);
  const cols = ["goopDark", "olive", "accent", "glass", "goop", "rust"];
  // open crate with a grid of bottles
  const cw = 1.0, ch = 0.46, cx0 = -0.45;
  add(g, box(cw, 0.06, cw), mat("wood"), cx0, 0.1, 0);
  for (const s of [-1, 1]) {
    add(g, box(cw, ch, 0.06), mat("woodDark"), cx0, 0.33, s * cw / 2 + (s > 0 ? -0.03 : 0.03) * 0);
    add(g, box(0.06, ch, cw), mat("woodDark"), cx0 + s * (cw / 2 - 0.03), 0.33, 0);
  }
  add(g, box(cw - 0.1, ch, 0.05), mat("woodDark"), cx0, 0.33, 0);
  add(g, box(0.05, ch, cw - 0.1), mat("woodDark"), cx0, 0.33, 0);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    if (chance(r, 0.15)) continue;
    const bx = cx0 - 0.29 + i * 0.29, bz = -0.29 + j * 0.29;
    const m = mat(pick(r, cols));
    const bh = R(r, 0.3, 0.4);
    add(g, cyl(0.09, 0.1, bh, 7), m, bx, 0.13 + bh / 2, bz);
    add(g, cyl(0.035, 0.05, 0.16, 6), m, bx, 0.13 + bh + 0.07, bz);
    if (chance(r, 0.5)) add(g, ico(0.075, 0), mat("rustDark"), bx, 0.13 + bh + 0.17, bz);
  }
  // tipped crate with loose bottles
  add(g, box(0.8, 0.36, 0.8), mat("woodDark"), 0.9, 0.36, 0.35, 0, 0.4, 0.2);
  add(g, box(0.7, 0.05, 0.7), mat("glass"), 0.9, 0.55, 0.35, 0, 0.4, 0.2);
  for (let i = 0; i < 6; i++) {
    const m = mat(pick(r, cols));
    add(g, cyl(0.085, 0.095, R(r, 0.32, 0.4), 7), m, R(r, 0.7, 2.0), 0.1, R(r, 0.3, 1.4), Math.PI / 2, R(r, 0, 3), 0);
    if (i < 3) add(g, ico(0.07, 0), mat("goop"), R(r, 0.7, 1.8), 0.12, R(r, 0.4, 1.4));
  }
  // standing bottles and a jerry can
  for (const [bx, bz] of [[-1.2, 0.6], [-1.25, 0.9]]) {
    add(g, cyl(0.1, 0.11, 0.36, 7), mat(pick(r, cols)), bx, 0.18, bz);
    add(g, cyl(0.04, 0.055, 0.16, 6), mat("goopDark"), bx, 0.42, bz);
  }
  add(g, box(0.5, 0.7, 0.34), mat(pick(r, ["accent", "olive", "rust"])), 1.9, 0.35, -0.6, 0, 0.3, 0);
  add(g, torus(0.14, 0.04, 5, 8), mat("metalDark"), 1.9, 0.74, -0.6, 0, 0.3, 0);
  add(g, box(0.12, 0.08, 0.12), mat("metalDark"), 1.9, 0.76, -0.5, 0, 0.3, 0);
  goopBlob(g, -0.2, 1.1, 0.36, 61);
  sandPatch(g, 0.6, 0.6, 1.2, 63, "sandDark", 0.18);
  return g;
}

export function foodProps() {
  const g = new THREE.Group();
  const r = rng(9208);
  const sack = (x, z, ry, tilt, m) => {
    const s = add(g, ico(0.42, 0), mat(m), x, 0.38, z, 0, ry, tilt);
    s.scale.set(0.95, 1.2, 0.82);
    add(g, cyl(0.12, 0.1, 0.2, 6), mat("fabric"), x, 0.84, z);
    add(g, box(0.26, 0.06, 0.26), mat("woodDark"), x, 0.9, z, 0, ry, 0);
  };
  sack(-0.55, -0.25, 0.3, 0.08, "fabric");
  sack(0.3, -0.4, 1.2, -0.06, "sand");
  sack(0.05, 0.35, 0.7, 0.14, "fabric");
  // open sack showing grain
  add(g, ico(0.42, 0), mat("cream"), 0.0, 0.66, 0.95).scale.set(0.9, 0.55, 0.9);
  // stacked tin cans
  const cans = ["rust", "metal", "accent", "olive", "cream"];
  for (let i = 0; i < 7; i++) {
    const cx = 1.2 + (i % 3) * 0.34, cz = -0.6 + Math.floor(i / 3) * 0.36;
    const lift = i === 6 ? 0.36 : 0;
    add(g, cyl(0.15, 0.15, 0.34, 9), mat(cans[i % cans.length]), cx, 0.18 + lift, cz);
    add(g, cyl(0.155, 0.155, 0.03, 9), mat("metalDark"), cx, 0.36 + lift, cz);
  }
  // bread loaves on a board
  add(g, box(1.0, 0.08, 0.6), mat("wood"), -1.3, 0.06, 0.6);
  for (let i = 0; i < 3; i++) add(g, ico(0.2, 0), mat("wood"), -1.6 + i * 0.3, 0.2, 0.6, 0, 0.3 * i, 0).scale.set(1.4, 0.65, 0.8);
  // cooking pot with stew and a ladle
  add(g, cyl(0.36, 0.32, 0.46, 9), mat("metalDark"), 0.6, 0.24, 0.55);
  add(g, cyl(0.34, 0.34, 0.05, 9), mat("sandDark"), 0.6, 0.47, 0.55);
  add(g, cyl(0.02, 0.02, 0.5, 5), mat("metal"), 0.98, 0.52, 0.55);
  add(g, torus(0.18, 0.03, 5, 9), mat("metal"), 0.6, 0.56, 0.55);
  // roots, pods and a bowl of berries
  for (let i = 0; i < 4; i++) add(g, cone(0.07, 0.3, 5), mat("accent"), -1.15 + i * 0.13, 0.1, 0.15, Math.PI / 2, 0.4 * i, 0);
  add(g, cyl(0.26, 0.18, 0.14, 9), mat("rustDark"), -0.95, 0.08, -0.8);
  for (let i = 0; i < 5; i++) add(g, ico(0.1, 0), mat(pick(r, ["accent", "cactus", "hazard"])), -1.1 + (i % 3) * 0.15, 0.2, -0.85 + Math.floor(i / 3) * 0.14);
  add(g, box(0.5, 0.3, 0.4), mat("wood"), -0.45, 0.16, -1.25, 0, 0.3, 0);
  sandPatch(g, 0.2, 0.3, 1.2, 71, "sandDark", 0.16);
  return g;
}

export function baskets() {
  const g = new THREE.Group();
  const r = rng(9209);
  const cols = ["accent", "rust", "metal", "olive", "hazard"];
  // nested stack of shopping baskets
  for (let i = 0; i < 3; i++) {
    const m = mat(cols[i % cols.length]);
    const s = 1 - i * 0.1;
    add(g, box(0.9 * s, 0.06, 0.64 * s), mat("metalDark"), -0.5, 0.06 + i * 0.2, 0);
    for (const sz of [-1, 1]) add(g, box(0.94 * s, 0.3, 0.05), m, -0.5, 0.2 + i * 0.2, sz * 0.33 * s);
    for (const sx of [-1, 1]) add(g, box(0.05, 0.3, 0.7 * s), m, -0.5 + sx * 0.46 * s, 0.2 + i * 0.2, 0);
    add(g, torus(0.26 * s, 0.035, 5, 10), mat("metalDark"), -0.5, 0.4 + i * 0.2, 0, 0, 0.2 * i, 0);
  }
  // one basket tipped over with goods spilling out
  add(g, box(0.86, 0.06, 0.6), mat("metalDark"), 0.95, 0.3, 0.45, 0.3, 0.5, 1.1);
  add(g, box(0.9, 0.3, 0.05), mat(cols[3]), 0.95, 0.36, 0.45, 0.3, 0.5, 1.1);
  add(g, box(0.05, 0.3, 0.66), mat(cols[3]), 1.2, 0.42, 0.45, 0.3, 0.5, 1.1);
  add(g, torus(0.25, 0.035, 5, 10), mat("metalDark"), 1.08, 0.56, 0.55, 0.3, 0.5, 1.1);
  for (let i = 0; i < 6; i++) add(g, ico(R(r, 0.1, 0.16), 0), mat(pick(r, ["accent", "hazard", "goopDark", "olive", "rust"])), 0.95 + R(r, -0.5, 0.7), 0.14, 0.55 + R(r, -0.2, 0.7));
  // shopping cart
  const cart = new THREE.Group();
  cart.position.set(1.35, 0, -0.55);
  cart.rotation.y = -0.4;
  const cm = mat(cols[2]);
  add(cart, box(1.0, 0.05, 0.66), cm, 0, 0.62, 0);
  for (const s of [-1, 1]) {
    add(cart, box(1.0, 0.05, 0.05), cm, 0, 0.92, s * 0.33);
    add(cart, box(0.05, 0.05, 0.66), cm, s * 0.5, 0.92, 0);
    for (let k = -2; k <= 2; k++) add(cart, box(0.04, 0.3, 0.04), mat("metal"), k * 0.22, 0.77, s * 0.33);
    add(cart, box(0.05, 0.95, 0.05), mat("metal"), -0.5, 0.82, s * 0.3, 0, 0, 0.25);
  }
  add(cart, box(0.06, 0.06, 0.7), mat("rubber"), -0.62, 1.28, 0);
  add(cart, box(0.6, 0.04, 0.6), cm, -0.1, 0.34, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    add(cart, box(0.04, 0.3, 0.04), mat("metal"), -0.1 + sx * 0.24, 0.48, sz * 0.26);
    add(cart, cyl(0.1, 0.1, 0.06, 8), mat("rubber"), -0.1 + sx * 0.3, 0.1, sz * 0.3, Math.PI / 2, 0, 0);
  }
  crate(cart, 0.1, 0.64, 0.02, 0.46, 0.2);
  add(cart, cyl(0.13, 0.15, 0.26, 8), mat("accent"), -0.28, 0.78, -0.12);
  g.add(cart);
  sandPatch(g, 0.4, 0.2, 1.4, 81, "sandDark", 0.16);
  return g;
}

export function umbrella() {
  const g = new THREE.Group();
  const r = rng(9210);
  const cols = pick(r, [["accent", "fabric"], ["rust", "cream"], ["olive", "fabric"], ["goopDark", "hazard"], ["accent", "cream"]]);
  const trim = mat("metalDark");
  // pole and weighted base
  add(g, new THREE.CylinderGeometry(0.42, 0.5, 0.22, 9), mat("sandDark"), 0, 0.11, 0);
  add(g, cyl(0.2, 0.28, 0.2, 8), trim, 0, 0.3, 0);
  add(g, cyl(0.06, 0.07, 2.7, 7), mat("metal"), 0, 1.6, 0);
  add(g, ico(0.11, 0), trim, 0, 3.0, 0);
  // parasol canopy: 8 tilted wedge panels, alternating colours
  const panels = 8, rad = 2.0, topY = 3.02, drop = 0.6;
  const tilt = Math.atan2(drop, rad);
  const pl = Math.hypot(rad, drop);
  for (let i = 0; i < panels; i++) {
    const p = new THREE.Group();
    p.rotation.y = (i / panels) * Math.PI * 2;
    add(p, box(pl, 0.05, 0.58), mat(cols[i % 2]), rad / 2, topY - drop / 2, 0, 0, 0, -tilt);
    add(p, box(0.05, 0.26, 0.56), mat(cols[i % 2]), rad - 0.04, topY - drop - 0.1, 0);
    const tip = add(p, cone(0.09, 0.26, 4), mat(cols[i % 2]), rad - 0.02, topY - drop - 0.26, 0, Math.PI, 0, 0);
    tip.scale.z = 0.08;
    // rib under the panel
    add(p, cyl(0.025, 0.025, pl * 0.94, 4), trim, rad / 2, topY - drop / 2 - 0.07, 0, 0, 0, Math.PI / 2 - tilt);
    g.add(p);
  }
  add(g, cyl(0.14, 0.1, 0.2, 8), mat(cols[0]), 0, topY + 0.02, 0);
  add(g, cone(0.08, 0.3, 5), mat("metal"), 0, topY + 0.24, 0);
  // small table and two stools under the canopy
  add(g, cyl(0.58, 0.58, 0.08, 10), mat(pick(r, ["wood", "metal", "olive"])), 0, 0.82, 0);
  add(g, cyl(0.06, 0.06, 0.78, 6), trim, 0, 0.42, 0);
  add(g, cyl(0.32, 0.38, 0.08, 9), trim, 0, 0.04, 0);
  add(g, cyl(0.1, 0.12, 0.22, 7), mat("goopDark"), 0.15, 0.97, 0.1);
  add(g, cyl(0.04, 0.05, 0.12, 5), mat("goopDark"), 0.15, 1.14, 0.1);
  add(g, cyl(0.16, 0.12, 0.06, 9), mat("cream"), -0.18, 0.89, -0.1);
  for (const [sx, sz] of [[-0.95, 0.55], [0.9, -0.55]]) {
    add(g, cyl(0.24, 0.24, 0.08, 9), mat(cols[1]), sx, 0.46, sz);
    add(g, cyl(0.05, 0.06, 0.42, 6), trim, sx, 0.22, sz);
    add(g, cyl(0.22, 0.26, 0.06, 9), trim, sx, 0.03, sz);
  }
  // crate with bottles and a bucket
  crate(g, 1.65, 0, 0.65, 0.62, 0.25);
  add(g, cyl(0.09, 0.1, 0.3, 6), mat("goopDark"), 1.6, 0.78, 0.6);
  add(g, cyl(0.09, 0.1, 0.26, 6), mat("olive"), 1.8, 0.76, 0.72);
  add(g, new THREE.CylinderGeometry(0.2, 0.16, 0.32, 8), mat("metal"), -1.5, 0.17, 0.75);
  add(g, torus(0.2, 0.03, 4, 8), mat("metalDark"), -1.5, 0.34, 0.75, Math.PI / 2, 0, 0);
  sandPatch(g, 0.3, 0.3, 1.5, 83, "sandDark", 0.16);
  return g;
}
