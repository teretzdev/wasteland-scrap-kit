import * as THREE from "three";
import { mat, goopMat, jitterGeometry } from "./materials.js";
import { add, box, cyl, cone, ico, torus, pick, R, RI, chance, wheel, crate, barrel, rubble, sandPatch, tyre } from "./gen-helpers.js";

// Vehicles: 16 families, 150 seeded variants in total.

const BODY_COLORS = ["rust", "rustDark", "metal", "metalDark", "olive", "accent", "sandDark", "goopDark", "cream", "glass", "wood"];

function baseCar(r, o) {
  const g = new THREE.Group();
  const wr = o.wr ?? R(r, 0.36, 0.46);
  const ww = o.ww ?? R(r, 0.26, 0.36);
  const L = o.L ?? R(r, 3.4, 4.0);
  const W = o.W ?? R(r, 1.55, 1.8);
  const bh = o.bh ?? R(r, 0.48, 0.62);
  const lift = o.lift ?? 0;
  const by = wr + 0.22 + bh / 2 + lift;
  const bodyM = mat(pick(r, o.bodies ?? BODY_COLORS));
  const trimM = mat(pick(r, o.trims ?? ["metalDark", "rust", "metal"]));
  const glassM = mat("glass");
  add(g, box(L, bh, W), bodyM, 0, by, 0);
  add(g, box(L - 0.25, 0.2, W + 0.06), trimM, 0, wr * 0.95 + lift * 0.6, 0);
  for (const s of [-1, 1]) add(g, box(0.16, 0.22, W + 0.1), trimM, s * (L / 2 + 0.05), by - 0.1, 0);
  // lights
  for (const s of [-1, 1]) {
    add(g, box(0.06, 0.16, 0.3), mat("hazard"), L / 2 + 0.13, by + 0.08, s * W * 0.3);
    add(g, box(0.06, 0.14, 0.28), mat("rustDark"), -L / 2 - 0.13, by + 0.08, s * W * 0.3);
  }
  const cl = o.cl ?? L * 0.45;
  const ch = o.ch ?? R(r, 0.5, 0.7);
  const cx = o.cx ?? -L * 0.06;
  const topY = by + bh / 2;
  if (o.cabin !== false) {
    add(g, box(cl, ch, W - 0.22), glassM, cx, topY + ch / 2, 0);
    add(g, box(cl + 0.14, 0.12, W - 0.12), o.roofM ? mat(o.roofM) : bodyM, cx, topY + ch + 0.04, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(g, box(0.12, ch, 0.12), bodyM, cx + sx * cl / 2, topY + ch / 2, sz * (W / 2 - 0.14));
    for (const s of [-1, 1]) add(g, box(cl * 0.62, ch * 0.5, 0.06), bodyM, cx, topY + ch * 0.55, s * (W / 2 - 0.14));
  }
  const ax = L / 2 - Math.max(0.62, wr * 1.5);
  const missing = o.missing;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    if (missing && missing[0] === sx && missing[1] === sz) continue;
    wheel(g, sx * ax, wr, sz * (W / 2 + ww * 0.05), wr * 0.95, ww);
  }
  if (lift > 0.2) for (const sx of [-1, 1]) add(g, cyl(0.1, 0.1, W + 0.1, 6), mat("metalDark"), sx * ax, wr, 0, Math.PI / 2, 0, 0);
  g.userData = { wr, ww, L, W, bh, by, topY, ax, cx, cl, ch, bodyM, trimM, lift };
  return g;
}

function wreck(g, r, d, opts = {}) {
  // buckled hood and rust patches
  add(g, box(R(r, 0.7, 1.1), 0.1, d.W * 0.8), mat("metal"), d.L / 2 - 0.55, d.topY - 0.02, 0, 0, R(r, -0.3, 0.3), R(r, 0.15, 0.5));
  add(g, cone(0.17, 0.44, 3), mat("glass"), R(r, -0.4, 0.4), d.topY + (d.ch ?? 0.5) + 0.02, R(r, -0.3, 0.3), R(r, -0.5, 0.5), 0, R(r, -0.5, 0.5));
  for (const s of [-1, 1]) add(g, box(R(r, 0.5, 0.9), R(r, 0.18, 0.32), 0.04), mat("rust"), R(r, -d.L * 0.3, d.L * 0.3), d.by + R(r, -0.15, 0.15), s * (d.W / 2 + 0.02));
  if (opts.missing !== false) {
    // empty hub
    const sx = pick(r, [-1, 1]);
    const sz = pick(r, [-1, 1]);
    add(g, cyl(0.16, 0.16, 0.14, 6), mat("metalDark"), sx * d.ax, d.wr * 0.95, sz * (d.W / 2 + 0.1), Math.PI / 2, 0, 0);
    add(g, box(0.2, d.wr, 0.14), mat("metalDark"), sx * d.ax, d.wr * 0.5, sz * (d.W / 2 + 0.08));
  }
  rubble(g, r, 2, 1.2, ["sandDark", "metal", "rust"]);
  g.rotation.z = R(r, -0.06, 0.06);
  g.rotation.x = R(r, -0.05, 0.05);
}

function wreckedCar(r, v) {
  const g = baseCar(r, { missing: [pick(r, [-1, 1]), pick(r, [-1, 1])] });
  const d = g.userData;
  wreck(g, r, d);
  // exposed engine
  add(g, box(0.5, 0.34, 0.6), mat("accent"), d.L / 2 - 0.7, d.by + 0.26, 0);
  add(g, cyl(0.13, 0.13, 0.4, 6), mat("metalDark"), d.L / 2 - 0.55, d.by + 0.5, 0.22, 0, 0, 0.5);
  if (chance(r, 0.5)) add(g, box(0.9, 0.1, 1.2), mat("accent"), -0.2, d.topY + 0.8, 0, 0.3, 0, 0);
  return g;
}

function muscleCar(r, v) {
  const g = baseCar(r, {
    L: R(r, 3.9, 4.4), W: R(r, 1.7, 1.9), bh: R(r, 0.46, 0.56),
    cl: R(r, 1.3, 1.6), ch: R(r, 0.42, 0.52), cx: R(r, -0.35, -0.15),
    wr: R(r, 0.42, 0.5), ww: R(r, 0.34, 0.44),
    bodies: ["rust", "accent", "glass", "olive", "metalDark", "goopDark", "sandDark"],
  });
  const d = g.userData;
  const stripe = mat(pick(r, ["hazard", "accent", "cream", "rust", "goop"]));
  // racing stripes
  for (const z of [-0.22, 0.22]) {
    add(g, box(d.L * 0.96, 0.03, 0.2), stripe, 0, d.by + d.bh / 2 + 0.02, z);
    add(g, box(d.cl * 0.9, 0.03, 0.2), stripe, d.cx, d.topY + d.ch + 0.11, z);
  }
  // hood blower or scoop
  if (chance(r, 0.6)) {
    add(g, box(0.5, 0.2, 0.5), mat("metalDark"), d.L / 2 - 0.95, d.by + d.bh / 2 + 0.12, 0);
    add(g, cyl(0.12, 0.14, 0.24, 7), mat("metal"), d.L / 2 - 0.95, d.by + d.bh / 2 + 0.3, 0);
    add(g, box(0.46, 0.07, 0.46), mat("rust"), d.L / 2 - 0.95, d.by + d.bh / 2 + 0.45, 0);
  } else {
    add(g, box(0.6, 0.1, 0.6), mat("metalDark"), d.L / 2 - 0.95, d.by + d.bh / 2 + 0.06, 0);
  }
  // spoiler
  add(g, box(0.12, 0.3, d.W * 0.9), mat("metalDark"), -d.L / 2 + 0.25, d.by + d.bh / 2 + 0.2, 0);
  add(g, box(0.42, 0.08, d.W * 0.94), mat(pick(r, ["metal", "rust", "accent"])), -d.L / 2 + 0.25, d.by + d.bh / 2 + 0.36, 0);
  // side exhausts and armoured skirts
  for (const s of [-1, 1]) {
    add(g, cyl(0.08, 0.08, 1.3, 6), mat("metal"), -d.L * 0.1, d.wr + 0.12, s * (d.W / 2 + 0.06), 0, 0, Math.PI / 2);
    if (chance(r, 0.6)) add(g, box(d.L * 0.5, 0.24, 0.08), mat("rustDark"), 0, d.wr + 0.36, s * (d.W / 2 + 0.05));
  }
  // ram spikes or roof gun
  if (chance(r, 0.5)) for (let i = -1; i <= 1; i++) add(g, cone(0.08, 0.42, 5), mat("metal"), d.L / 2 + 0.26, d.by - 0.05, i * 0.5, 0, 0, -Math.PI / 2);
  if (chance(r, 0.4)) {
    add(g, cyl(0.07, 0.07, 0.5, 6), mat("metalDark"), d.cx, d.topY + d.ch + 0.33, 0);
    add(g, box(0.7, 0.1, 0.1), mat("metalDark"), d.cx + 0.25, d.topY + d.ch + 0.56, 0);
    add(g, cyl(0.06, 0.06, 0.8, 6), mat("metal"), d.cx + 0.7, d.topY + d.ch + 0.56, 0, 0, 0, Math.PI / 2);
  }
  return g;
}

function classicCar(r, v) {
  const g = baseCar(r, {
    L: R(r, 3.9, 4.5), W: R(r, 1.6, 1.8), bh: R(r, 0.52, 0.66),
    cl: R(r, 1.4, 1.7), ch: R(r, 0.5, 0.62), cx: R(r, -0.25, -0.1),
    wr: R(r, 0.4, 0.48), trims: ["metal", "metalDark"],
    bodies: ["rust", "sandDark", "olive", "cream", "glass", "goopDark", "accent", "wood"],
  });
  const d = g.userData;
  // chrome bumpers and grille
  for (const s of [-1, 1]) add(g, box(0.22, 0.14, d.W + 0.22), mat("metal"), s * (d.L / 2 + 0.12), d.by - 0.12, 0);
  add(g, box(0.08, 0.3, d.W * 0.55), mat("metalDark"), d.L / 2 + 0.11, d.by + 0.08, 0);
  for (let i = -2; i <= 2; i++) add(g, box(0.1, 0.28, 0.06), mat("metal"), d.L / 2 + 0.14, d.by + 0.08, i * 0.17 * d.W);
  // whitewall rings
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(g, torus(d.wr * 0.72, 0.05, 5, 12), mat("cream"), sx * d.ax, d.wr * 0.95, sz * (d.W / 2 + d.ww * 0.45), 0, 0, Math.PI / 2);
  // hood ornament
  add(g, cone(0.07, 0.36, 5), mat("metal"), d.L / 2 - 0.4, d.by + d.bh / 2 + 0.15, 0, 0, 0, -0.4);
  // roof rack with luggage
  if (chance(r, 0.6)) {
    add(g, box(d.cl * 0.8, 0.06, d.W * 0.7), mat("metalDark"), d.cx, d.topY + d.ch + 0.18, 0);
    crate(g, d.cx - 0.25, d.topY + d.ch + 0.2, 0.1, 0.45, 0.2);
    add(g, box(0.5, 0.16, 0.7), mat("accent"), d.cx + 0.3, d.topY + d.ch + 0.3, 0.1);
  }
  // patina: rust patches and weld plates
  const n = RI(r, 0, 3);
  for (let i = 0; i < n; i++) {
    const s = pick(r, [-1, 1]);
    add(g, box(R(r, 0.5, 1.2), R(r, 0.18, 0.36), 0.05), mat(pick(r, ["rust", "rustDark", "metalDark"])), R(r, -d.L * 0.35, d.L * 0.35), d.by + R(r, -0.15, 0.15), s * (d.W / 2 + 0.03));
  }
  // armour plate on the door
  if (chance(r, 0.5)) {
    add(g, box(1.1, 0.42, 0.08), mat("rustDark"), 0, d.by, d.W / 2 + 0.08);
    for (const x of [-0.4, 0.4]) add(g, ico(0.06, 0), mat("metal"), x, d.by + 0.12, d.W / 2 + 0.13);
  }
  if (chance(r, 0.35)) add(g, cyl(0.06, 0.06, 0.9, 6), mat("metal"), d.cx, d.topY + d.ch + 0.24, d.W * 0.3);
  return g;
}

function duneBuggy(r, v) {
  const g = new THREE.Group();
  const bodyM = mat(pick(r, ["rust", "accent", "olive", "metal", "sandDark", "goopDark", "hazard"]));
  const L = R(r, 2.6, 3.1), W = R(r, 1.2, 1.45);
  const wr = R(r, 0.42, 0.5);
  const baseY = wr * 1.15;
  add(g, box(L, 0.16, W), mat("metalDark"), 0, baseY, 0);
  add(g, box(L * 0.8, 0.42, W * 0.9), bodyM, 0, baseY + 0.28, 0);
  const topY = baseY + 0.95;
  for (const sz of [-1, 1]) {
    add(g, box(0.11, 0.9, 0.11), mat("metal"), L * 0.22, baseY + 0.65, sz * W * 0.42, 0, 0, 0.18);
    add(g, box(0.11, 0.75, 0.11), mat("metal"), -L * 0.28, baseY + 0.58, sz * W * 0.42, 0, 0, -0.28);
  }
  add(g, box(0.11, 0.11, W * 0.9), mat("metal"), L * 0.14, topY + 0.12, 0);
  add(g, box(0.1, 0.1, W * 0.86), mat("metal"), -L * 0.19, topY * 0.93, 0);
  for (const sz of [-0.5, 0.5]) {
    add(g, box(0.5, 0.18, 0.42), mat("woodDark"), -L * 0.08, baseY + 0.56, sz * W * 0.48);
    add(g, box(0.14, 0.5, 0.42), mat("woodDark"), -L * 0.08 - 0.24, baseY + 0.82, sz * W * 0.48, 0, 0, 0.2);
  }
  add(g, torus(0.2, 0.05, 6, 10), mat("rubber"), L * 0.08, baseY + 0.86, W * 0.22, 0, 0.4, 1.2);
  add(g, box(0.65, 0.5, 0.85), mat("metal"), -L * 0.42, baseY + 0.7, 0);
  add(g, cyl(0.12, 0.12, 0.7, 7), mat("metalDark"), -L * 0.55, baseY + 0.95, W * 0.2, 0.5, 0, 0.3);
  add(g, cyl(0.12, 0.12, 0.7, 7), mat("metalDark"), -L * 0.55, baseY + 0.95, -W * 0.2, -0.5, 0, 0.3);
  add(g, box(0.1, 0.1, W * 0.7), mat("metal"), L * 0.36, baseY + 0.95, 0);
  for (const z of [-0.3, 0, 0.3]) add(g, cyl(0.09, 0.11, 0.1, 8), mat("hazard"), L * 0.41, baseY + 0.95, z * W, 0, 0, Math.PI / 2);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) wheel(g, sx * L * 0.36, wr, sz * (W / 2 + wr * 0.22), wr, 0.34);
  if (chance(r, 0.5)) add(g, box(0.9, 0.06, W * 0.8), mat("accent"), -0.5, topY + 0.22, 0);
  if (chance(r, 0.5)) add(g, box(0.06, 0.5, 0.7), mat("accent"), -L * 0.44, topY + 0.3, W * 0.3);
  if (chance(r, 0.4)) for (const s of [-1, 1]) add(g, box(1.1, 0.08, 0.1), mat("hazard"), L * 0.36, baseY + 0.62, s * W * 0.45);
  rubble(g, r, 2, 1.1, ["sandDark", "sand"]);
  return g;
}

function beachBuggy(r, v) {
  const g = new THREE.Group();
  const wr = R(r, 0.48, 0.58);
  const L = R(r, 2.8, 3.3), W = R(r, 1.4, 1.65);
  const body = add(g, ico(1, 1), mat(pick(r, ["accent", "hazard", "goop", "olive", "sand", "rust"])), 0, wr + 0.45, 0);
  body.scale.set(L / 2, 0.62, W / 2);
  // cut open top: dark cockpit
  add(g, box(L * 0.42, 0.2, W * 0.62), mat("glass"), -0.25, wr + 0.88, 0);
  // fenders
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const f = add(g, ico(0.46, 0), mat("metalDark"), sx * L * 0.36, wr + 0.78, sz * (W / 2 + 0.05));
    f.scale.set(1.0, 0.3, 0.8);
  }
  // roll bar
  for (const sz of [-1, 1]) add(g, box(0.09, 0.8, 0.09), mat("metal"), 0.1, wr + 1.3, sz * W * 0.36, 0, 0, 0.15);
  add(g, box(0.09, 0.09, W * 0.78), mat("metal"), 0.16, wr + 1.68, 0);
  // seats, engine and lights
  for (const sz of [-0.3, 0.3]) add(g, box(0.46, 0.3, 0.44), mat("woodDark"), -0.3, wr + 1.0, sz);
  add(g, box(0.6, 0.42, 0.7), mat("metal"), -L * 0.36, wr + 0.95, 0);
  for (const z of [-0.3, 0, 0.3]) add(g, cyl(0.1, 0.12, 0.12, 8), mat("hazard"), L * 0.46, wr + 0.85, z * W * 0.6, 0, 0, Math.PI / 2);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) wheel(g, sx * L * 0.4, wr, sz * (W / 2 + 0.08), wr * 0.92, 0.36);
  // pennant
  add(g, cyl(0.03, 0.03, 1.3, 5), mat("metalDark"), -L * 0.38, wr + 1.6, W * 0.35);
  add(g, box(0.05, 0.4, 0.65), mat("accent"), -L * 0.38, wr + 2.0, W * 0.35 + 0.3);
  if (chance(r, 0.5)) add(g, box(0.7, 0.06, W * 0.85), mat("wood"), -0.9, wr + 1.74, 0);
  rubble(g, r, 2, 1.0, ["sand", "sandDark"]);
  return g;
}

function monsterTruck(r, v) {
  const wr = R(r, 0.7, 0.9);
  const L = R(r, 3.3, 3.9), W = R(r, 1.8, 2.1);
  const g = baseCar(r, {
    L, W, wr, ww: R(r, 0.52, 0.66), lift: wr * 1.05, bh: R(r, 0.5, 0.62),
    cl: R(r, 1.2, 1.5), ch: R(r, 0.52, 0.66), cx: R(r, -0.15, 0.05),
    bodies: ["rust", "accent", "olive", "metalDark", "goopDark", "hazard", "sandDark"],
  });
  const d = g.userData;
  // axles and suspension
  for (const sx of [-1, 1]) {
    add(g, cyl(0.13, 0.13, W + 0.2, 6), mat("metalDark"), sx * d.ax, wr, 0, Math.PI / 2, 0, 0);
    for (const s of [-1, 1]) add(g, box(0.12, d.lift, 0.12), mat("metal"), sx * d.ax * 0.7, wr + d.lift / 2, s * W * 0.32);
  }
  // roll bar and stacks
  for (const sz of [-1, 1]) add(g, box(0.14, 0.9, 0.14), mat("metal"), -d.L * 0.28, d.topY + 0.42, sz * d.W * 0.42);
  add(g, box(0.14, 0.14, d.W * 0.9), mat("metal"), -d.L * 0.28, d.topY + 0.88, 0);
  for (const z of [-0.44, 0.44]) {
    add(g, cyl(0.11, 0.13, 1.4, 7), mat("metalDark"), -d.L * 0.34, d.topY + 0.45, z);
    add(g, cyl(0.16, 0.16, 0.18, 7), mat("rust"), -d.L * 0.34, d.topY + 1.2, z);
  }
  // bull bar and spikes
  const barM = mat("rustDark");
  add(g, box(0.18, 0.5, d.W * 0.96), barM, d.L / 2 + 0.22, d.by - 0.1, 0);
  for (let i = -2; i <= 2; i++) add(g, cone(0.08, 0.44, 5), mat("metal"), d.L / 2 + 0.36, d.by - 0.1, i * d.W * 0.19, 0, 0, -Math.PI / 2);
  if (chance(r, 0.6)) {
    add(g, box(0.7, 0.14, 1.1), mat("hazard"), d.L * 0.14, d.topY + d.ch + 0.12, 0);
    for (const z of [-0.36, 0, 0.36]) add(g, cyl(0.1, 0.12, 0.14, 8), mat("metal"), d.L * 0.48, d.topY + d.ch + 0.12, z, 0, 0, Math.PI / 2);
  }
  if (chance(r, 0.55)) {
    // roof gun
    add(g, cyl(0.08, 0.08, 0.44, 6), mat("metalDark"), d.cx, d.topY + d.ch + 0.4, 0);
    add(g, box(0.6, 0.14, 0.16), mat("metalDark"), d.cx + 0.22, d.topY + d.ch + 0.58, 0);
    add(g, cyl(0.05, 0.05, 0.9, 6), mat("metal"), d.cx + 0.75, d.topY + d.ch + 0.58, 0, 0, 0, Math.PI / 2);
  }
  if (chance(r, 0.5)) add(g, box(1.0, 0.5, d.W * 1.02), mat(pick(r, ["rust", "metal", "accent"])), -d.L * 0.45, d.by + 0.1, 0);
  return g;
}

function pickupTruck(r, v) {
  const g = baseCar(r, {
    L: R(r, 3.9, 4.5), W: R(r, 1.65, 1.85), bh: R(r, 0.5, 0.62),
    cl: R(r, 1.2, 1.5), ch: R(r, 0.55, 0.68), cx: R(r, 0.25, 0.5),
    wr: R(r, 0.42, 0.5), ww: R(r, 0.32, 0.4),
    bodies: ["rust", "olive", "sandDark", "metalDark", "accent", "goopDark", "cream"],
  });
  const d = g.userData;
  // open bed at the back with side walls and tailgate
  const bedL = d.L * 0.4;
  const bx = -d.L / 2 + bedL / 2 + 0.08;
  const wallH = R(r, 0.26, 0.4);
  for (const s of [-1, 1]) add(g, box(bedL, wallH, 0.1), d.bodyM, bx, d.topY + wallH / 2, s * (d.W / 2 - 0.06));
  add(g, box(0.1, wallH, d.W), d.bodyM, -d.L / 2 + 0.1, d.topY + wallH / 2, 0);
  add(g, box(bedL, 0.06, d.W - 0.1), mat("metalDark"), bx, d.topY + 0.03, 0);
  // cargo
  const cargo = r();
  if (cargo < 0.3) crate(g, bx - 0.25, d.topY + 0.06, 0.1, R(r, 0.5, 0.66), 0.2);
  else if (cargo < 0.5) barrel(g, bx, 0.1, pick(r, ["accent", "rust", "goopDark", "metal"]));
  else if (cargo < 0.7) {
    add(g, box(bedL * 0.9, 0.08, d.W * 0.85), mat(pick(r, ["olive", "fabric", "accent"])), bx, d.topY + 0.2, 0, 0, 0, 0.04);
    for (let i = 0; i < 2; i++) add(g, box(0.08, 0.26, d.W * 0.86), mat("woodDark"), bx - 0.5 + i, d.topY + wallH + 0.06, 0);
  } else if (cargo < 0.85) {
    add(g, box(0.14, 0.14, 0.9), mat("metalDark"), bx, d.topY + wallH + 0.1, 0);
    add(g, box(0.9, 0.14, 0.16), mat("metalDark"), bx - 0.45, d.topY + wallH + 0.22, 0);
    add(g, cyl(0.07, 0.07, 0.8, 6), mat("metal"), bx - 0.9, d.topY + wallH + 0.22, 0, 0, 0, Math.PI / 2);
  }
  // bull bar, roof rack, spotlights, exhaust stack
  add(g, box(0.16, 0.44, d.W * 0.9), mat("metalDark"), d.L / 2 + 0.18, d.by - 0.08, 0);
  for (let i = -1; i <= 1; i++) add(g, cone(0.07, 0.4, 5), mat("metal"), d.L / 2 + 0.32, d.by - 0.08, i * 0.5, 0, 0, -Math.PI / 2);
  if (chance(r, 0.6)) {
    for (const s of [-1, 1]) add(g, box(0.9, 0.06, 0.06), mat("metal"), d.cx, d.topY + d.ch + 0.3, s * d.W * 0.34);
    add(g, box(0.06, 0.3, d.W * 0.7), mat("metal"), d.cx - 0.4, d.topY + d.ch + 0.16, 0);
    add(g, box(0.06, 0.3, d.W * 0.7), mat("metal"), d.cx + 0.4, d.topY + d.ch + 0.16, 0);
    crate(g, d.cx, d.topY + d.ch + 0.1, 0, 0.5, 0.1);
  }
  for (const z of [-0.4, 0.4]) add(g, cyl(0.07, 0.08, 1.2, 6), mat("metalDark"), -d.L / 2 + 0.18, d.by + 0.5, z);
  if (chance(r, 0.5)) for (const z of [-0.55, 0.55]) add(g, cyl(0.09, 0.11, 0.1, 8), mat("hazard"), d.cx + d.cl / 2 + 0.05, d.topY + d.ch + 0.14, z * 0.6, 0, 0, Math.PI / 2);
  return g;
}

function cargoTruck(r, v) {
  const g = new THREE.Group();
  const L = R(r, 3.9, 4.5), W = R(r, 1.75, 2.0);
  const wr = R(r, 0.44, 0.52), ww = R(r, 0.34, 0.42);
  const cabM = mat(pick(r, ["rust", "olive", "accent", "metalDark", "goopDark", "sandDark"]));
  const boxM = mat(pick(r, ["rust", "sandDark", "metal", "olive", "goopDark", "cream", "rustDark"]));
  const trim = mat(pick(r, ["metalDark", "rustDark", "metal"]));
  const baseY = wr + 0.3;
  // chassis rails
  add(g, box(L - 0.2, 0.24, W * 0.8), trim, 0, baseY, 0);
  // cab at the front
  const cabL = L * 0.3;
  const cabX = L / 2 - cabL / 2 - 0.05;
  const cabH = R(r, 1.1, 1.35);
  add(g, box(cabL, cabH, W), cabM, cabX, baseY + 0.12 + cabH / 2, 0);
  add(g, box(cabL * 0.2, cabH * 0.42, W * 0.86), mat("glass"), cabX + cabL / 2 - 0.02, baseY + 0.3 + cabH * 0.72, 0, 0, 0, -0.12);
  for (const s of [-1, 1]) add(g, box(cabL * 0.7, cabH * 0.34, 0.06), mat("glass"), cabX, baseY + 0.42 + cabH * 0.65, s * (W / 2 + 0.01));
  add(g, box(cabL + 0.1, 0.1, W + 0.06), trim, cabX, baseY + 0.12 + cabH + 0.03, 0);
  // grille, bumper, bull bar
  add(g, box(0.08, 0.4, W * 0.6), mat("metalDark"), L / 2 + 0.02, baseY + 0.45, 0);
  add(g, box(0.2, 0.26, W + 0.12), trim, L / 2 + 0.1, baseY + 0.1, 0);
  for (let i = -1; i <= 1; i++) add(g, cone(0.08, 0.44, 5), mat("metal"), L / 2 + 0.28, baseY + 0.16, i * W * 0.3, 0, 0, -Math.PI / 2);
  // cargo box
  const cargoL = L - cabL - 0.22;
  const cargoX = -L / 2 + cargoL / 2 + 0.05;
  const cargoH = R(r, 1.5, 1.9);
  const cargoY = baseY + 0.3 + cargoH / 2;
  add(g, box(cargoL, cargoH, W + 0.06), boxM, cargoX, cargoY, 0);
  for (let i = 0; i < 5; i++) {
    const rx = -cargoL / 2 + (i + 0.5) * (cargoL / 5);
    for (const s of [-1, 1]) add(g, box(0.1, cargoH - 0.2, 0.05), trim, cargoX + rx, cargoY, s * (W / 2 + 0.06));
  }
  for (const y of [-1, 1]) add(g, box(cargoL + 0.04, 0.12, W + 0.1), trim, cargoX, cargoY + y * (cargoH / 2 - 0.08), 0);
  add(g, box(cargoL * 0.98, 0.08, W + 0.04), mat(pick(r, ["olive", "fabric", "accent", "metalDark"])), cargoX, cargoY + cargoH / 2 + 0.04, 0);
  add(g, box(0.9, 0.5, 0.05), mat("hazard"), cargoX + 0.1, cargoY + 0.15, W / 2 + 0.1);
  if (chance(r, 0.5)) add(g, box(0.8, 0.08, 0.7), mat("hazard"), cargoX - 0.3, cargoY + cargoH / 2 + 0.1, 0);
  // exhaust stack behind the cab
  add(g, cyl(0.09, 0.1, 1.6, 7), mat("metalDark"), cabX - cabL / 2 - 0.08, baseY + 0.95 + 0.8, W * 0.4);
  add(g, cyl(0.14, 0.11, 0.2, 7), mat("rust"), cabX - cabL / 2 - 0.08, baseY + 0.95 + 1.65, W * 0.4);
  // wheels: front pair and two rear axles
  const wz = [0, 1].map((i) => (i === 0 ? 1 : -1));
  for (const sz of [-1, 1]) {
    wheel(g, cabX, wr, sz * (W / 2 + ww * 0.02), wr, ww);
    wheel(g, cargoX + cargoL * 0.24, wr, sz * (W / 2 + ww * 0.02), wr, ww);
    wheel(g, cargoX - cargoL * 0.22, wr, sz * (W / 2 + ww * 0.02), wr, ww);
  }
  for (const sx of [cabX, cargoX + cargoL * 0.02]) add(g, cyl(0.1, 0.1, W + 0.14, 6), mat("metalDark"), sx, wr, 0, Math.PI / 2, 0, 0);
  if (chance(r, 0.4)) {
    add(g, box(cargoL * 0.8, 0.14, 0.9), mat("paper", { color: 0xe8dcc0 }), cargoX, cargoY - cargoH / 2 - 0.02, W / 2 + 0.1, 0.2, 0, 0);
  }
  rubble(g, r, 2, 1.4, ["sandDark", "sand", "metal"]);
  return g;
}

function tankerTruck(r, v) {
  const g = new THREE.Group();
  const L = R(r, 4.0, 4.6), W = R(r, 1.75, 1.95);
  const wr = R(r, 0.44, 0.52), ww = R(r, 0.34, 0.42);
  const cabM = mat(pick(r, ["rust", "olive", "accent", "metalDark", "goopDark"]));
  const tankM = mat(pick(r, ["metal", "rust", "cream", "sandDark", "olive", "goopDark"]));
  const trim = mat("metalDark");
  const baseY = wr + 0.3;
  add(g, box(L - 0.2, 0.24, W * 0.78), trim, 0, baseY, 0);
  const cabL = L * 0.3;
  const cabX = L / 2 - cabL / 2 - 0.05;
  const cabH = R(r, 1.05, 1.3);
  add(g, box(cabL, cabH, W), cabM, cabX, baseY + 0.12 + cabH / 2, 0);
  add(g, box(cabL * 0.2, cabH * 0.42, W * 0.86), mat("glass"), cabX + cabL / 2 - 0.02, baseY + 0.3 + cabH * 0.72, 0, 0, 0, -0.12);
  for (const s of [-1, 1]) add(g, box(cabL * 0.7, cabH * 0.34, 0.06), mat("glass"), cabX, baseY + 0.42 + cabH * 0.65, s * (W / 2 + 0.01));
  add(g, box(0.2, 0.26, W + 0.12), trim, L / 2 + 0.1, baseY + 0.1, 0);
  add(g, box(0.08, 0.4, W * 0.6), mat("metalDark"), L / 2 + 0.02, baseY + 0.45, 0);
  // tank drum
  const tr = R(r, 0.75, 0.95);
  const tL = L - cabL - 0.3;
  const tx = -L / 2 + tL / 2 + 0.08;
  const ty = baseY + 0.3 + tr;
  add(g, cyl(tr, tr, tL, 12), tankM, tx, ty, 0, 0, 0, Math.PI / 2);
  for (const e of [-1, 1]) add(g, ico(tr * 0.98, 1), tankM, tx + e * (tL / 2 - 0.05), ty, 0);
  for (const e of [-1, 1]) add(g, torus(tr + 0.03, 0.06, 5, 14), trim, tx + e * tL * 0.28, ty, 0, 0, Math.PI / 2, 0);
  add(g, box(tL * 0.34, 0.06, tr * 1.9), mat("hazard"), tx + 0.2, ty + 0.05, 0, 0, 0, 0);
  // top hatch and walkway
  add(g, cyl(0.3, 0.32, 0.2, 8), mat("metal"), tx - tL * 0.1, ty + tr - 0.04, 0);
  add(g, cyl(0.34, 0.34, 0.06, 8), trim, tx - tL * 0.1, ty + tr + 0.08, 0);
  add(g, box(tL * 0.5, 0.05, 0.4), trim, tx, ty + tr + 0.01, 0);
  // ladder and side hose
  add(g, box(0.06, tr * 1.9, 0.06), trim, tx - tL * 0.28, ty, tr + 0.05);
  add(g, box(0.06, tr * 1.9, 0.06), trim, tx - tL * 0.28 + 0.34, ty, tr + 0.05);
  for (let i = 0; i < 4; i++) add(g, box(0.36, 0.05, 0.05), trim, tx - tL * 0.28 + 0.17, ty - tr * 0.6 + i * 0.35, tr + 0.05);
  add(g, torus(0.16, 0.05, 5, 10), mat("hazard"), tx + tL * 0.18, ty - tr * 0.55, W / 2 + 0.02, 0, 0, 0);
  add(g, cyl(0.07, 0.07, 0.9, 6), mat("rubber"), tx + tL * 0.32, ty - tr - 0.05, W * 0.34, 0, 0, Math.PI / 2);
  // exhaust and wheels
  add(g, cyl(0.09, 0.1, 1.5, 7), mat("metalDark"), cabX - cabL / 2 - 0.08, baseY + 0.95 + 0.75, -W * 0.4);
  for (const sz of [-1, 1]) {
    wheel(g, cabX, wr, sz * (W / 2 + ww * 0.02), wr, ww);
    wheel(g, tx + tL * 0.22, wr, sz * (W / 2 + ww * 0.02), wr, ww);
    wheel(g, tx - tL * 0.22, wr, sz * (W / 2 + ww * 0.02), wr, ww);
  }
  for (const sx of [cabX, tx]) add(g, cyl(0.1, 0.1, W + 0.14, 6), mat("metalDark"), sx, wr, 0, Math.PI / 2, 0, 0);
  if (chance(r, 0.4)) {
    // goop spill from the tank
    add(g, ico(0.28, 0), goopMat(), tx - tL * 0.1, ty + tr - 0.3, W / 2 - 0.05);
    add(g, new THREE.CylinderGeometry(0.7, 0.8, 0.05, 9), goopMat(), tx - tL * 0.1, 0.03, W / 2 + 0.6);
  }
  return g;
}

function busWreck(r, v) {
  const g = new THREE.Group();
  const L = R(r, 5.2, 6.0), W = R(r, 1.9, 2.2), H = R(r, 1.8, 2.2);
  const wr = R(r, 0.44, 0.52);
  const bodyM = mat(pick(r, ["rust", "hazard", "sandDark", "olive", "metalDark", "goopDark", "accent"]));
  const trim = mat(pick(r, ["metalDark", "rust", "metal"]));
  const by = wr + 0.3 + H / 2;
  add(g, box(L, H, W), bodyM, 0, by, 0);
  add(g, box(L + 0.06, 0.16, W + 0.06), trim, 0, by + H / 2, 0);
  add(g, box(L - 0.3, 0.2, W + 0.06), trim, 0, wr * 0.95, 0);
  // window strip both sides
  for (const s of [-1, 1]) {
    add(g, box(L * 0.86, H * 0.42, 0.06), mat("glass"), 0, by + H * 0.18, s * (W / 2 + 0.01));
    for (let i = 0; i < 6; i++) add(g, box(0.12, H * 0.46, 0.08), bodyM, -L * 0.4 + i * L * 0.16, by + H * 0.18, s * (W / 2 + 0.02));
    add(g, box(L * 0.2, H * 0.8, 0.07), mat("glass"), L * 0.08, by - H * 0.05, s * (W / 2 + 0.03)); // door
  }
  // windscreen and destination board
  add(g, box(0.08, H * 0.42, W * 0.86), mat("glass"), L / 2 + 0.02, by + H * 0.16, 0);
  add(g, box(0.1, 0.3, W * 0.6), mat("hazard"), L / 2 + 0.05, by + H * 0.48, 0);
  add(g, box(0.1, 0.3, W * 0.8), mat("glass"), -L / 2 - 0.02, by + H * 0.14, 0);
  // roof rack with luggage
  for (const s of [-1, 1]) add(g, box(L * 0.8, 0.06, 0.06), mat("metal"), 0, by + H / 2 + 0.3, s * W * 0.32);
  for (const x of [-L * 0.32, 0, L * 0.32]) add(g, box(0.06, 0.3, W * 0.7), mat("metal"), x, by + H / 2 + 0.16, 0);
  crate(g, -L * 0.18, by + H / 2 + 0.1, 0, 0.62, 0.2);
  crate(g, L * 0.2, by + H / 2 + 0.1, 0.15, 0.55, -0.3);
  if (chance(r, 0.6)) tyre(g, L * 0.02, by + H / 2 + 0.42, -0.2, 0.34, Math.PI / 2, 0, 0);
  // wheels
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    if (chance(r, 0.25)) continue;
    wheel(g, sx * (L / 2 - 1.0), wr, sz * (W / 2 + 0.02), wr, 0.36);
  }
  // wrecked bits: broken glass, dent, rust
  add(g, cone(0.2, 0.5, 3), mat("glass"), L * 0.3, by + H * 0.3, W * 0.3, 0.4, 0, 0.5);
  add(g, box(1.2, 0.08, 1.4), mat("metal"), L / 2 - 0.6, by + H / 2 + 0.12, 0.2, 0.1, 0.3, 0.25);
  for (const s of [-1, 1]) add(g, box(R(r, 1.2, 2.0), 0.36, 0.05), mat("rust"), R(r, -1.2, 1.2), by + R(r, -0.4, 0.4), s * (W / 2 + 0.04));
  add(g, box(0.2, 0.3, W * 0.9), mat("rustDark"), L / 2 + 0.2, wr * 0.95 + 0.1, 0);
  rubble(g, r, 4, L * 0.45, ["sandDark", "metal", "rust"]);
  g.rotation.z = R(r, -0.07, 0.07);
  return g;
}

function camperWreck(r, v) {
  const g = new THREE.Group();
  const L = R(r, 4.4, 5.0), W = R(r, 1.8, 2.05);
  const wr = R(r, 0.42, 0.5), ww = R(r, 0.32, 0.4);
  const cabM = mat(pick(r, ["rust", "olive", "accent", "metalDark", "goopDark", "sandDark"]));
  const bodyM = mat(pick(r, ["cream", "sand", "rust", "fabric", "olive", "goopDark", "metal"]));
  const trim = mat(pick(r, ["metalDark", "rustDark", "metal"]));
  const baseY = wr + 0.3;
  add(g, box(L - 0.2, 0.24, W * 0.8), trim, 0, baseY, 0);
  const cabL = L * 0.27;
  const cabX = L / 2 - cabL / 2 - 0.04;
  add(g, box(cabL, 1.0, W * 0.96), cabM, cabX, baseY + 0.62, 0);
  add(g, box(cabL * 0.2, 0.42, W * 0.84), mat("glass"), cabX + cabL / 2 - 0.02, baseY + 0.98, 0, 0, 0, -0.14);
  for (const s of [-1, 1]) add(g, box(cabL * 0.66, 0.36, 0.06), mat("glass"), cabX, baseY + 1.0, s * (W / 2 + 0.01));
  add(g, box(0.2, 0.24, W + 0.08), trim, L / 2 + 0.08, baseY + 0.08, 0);
  // living box with over-cab bunk
  const homeL = L - cabL - 0.1;
  const homeX = -L / 2 + homeL / 2 + 0.02;
  const homeH = R(r, 1.8, 2.15);
  const homeY = baseY + 0.24 + homeH / 2;
  add(g, box(homeL, homeH, W), bodyM, homeX, homeY, 0);
  add(g, box(homeL * 0.34, 0.6, W * 0.94), bodyM, cabX - cabL * 0.15, baseY + 0.5 + homeH - 0.3, 0); // bunk over cab
  add(g, box(homeL + 0.06, 0.12, W + 0.06), trim, homeX, homeY + homeH / 2, 0);
  // window, door, awning rail
  add(g, box(homeL * 0.34, homeH * 0.3, 0.07), mat("glass"), homeX + homeL * 0.15, homeY + 0.25, W / 2 + 0.01);
  add(g, box(0.72, homeH * 0.72, 0.07), mat(pick(r, ["accent", "rust", "metalDark", "olive"])), homeX - homeL * 0.28, homeY - 0.1, W / 2 + 0.01);
  add(g, box(0.08, 0.1, 0.1), mat("metal"), homeX - homeL * 0.28 + 0.24, homeY - 0.05, W / 2 + 0.07);
  add(g, box(homeL * 0.9, 0.08, 0.12), mat(pick(r, ["hazard", "accent", "olive"])), homeX, homeY + homeH / 2 - 0.3, W / 2 + 0.1);
  // roof luggage and vent
  crate(g, homeX - 0.5, homeY + homeH / 2 + 0.06, 0, 0.62, 0.2);
  add(g, box(1.0, 0.34, W * 0.7), mat(pick(r, ["accent", "olive", "fabric"])), homeX + 0.5, homeY + homeH / 2 + 0.3, 0);
  add(g, cyl(0.14, 0.14, 0.3, 8), mat("metal"), homeX - 1.1, homeY + homeH / 2 + 0.2, 0.4);
  // spare wheel on the back
  wheel(g, -L / 2 - 0.12, baseY + 0.6, 0, wr * 0.95, ww);
  // wrecked: flat tyre, tilt, rust, missing hub, smoke? no smoke
  add(g, box(1.0, 0.06, 1.2), mat("rust"), -L / 2 + 0.8, homeY + homeH / 2 - 0.04, 0.3, 0.15, 0.4, 0.1);
  add(g, cone(0.16, 0.42, 3), mat("glass"), homeX + homeL * 0.15, homeY + 0.55, W / 2 + 0.1, -0.3, 0, 0.4);
  for (const s of [-1, 1]) add(g, box(R(r, 0.8, 1.5), R(r, 0.16, 0.3), 0.05), mat("rust"), R(r, -1, 1), homeY + R(r, -0.5, 0.4), s * (W / 2 + 0.04));
  for (const sz of [-1, 1]) {
    wheel(g, cabX, wr, sz * (W / 2 + ww * 0.02), wr, ww);
    wheel(g, homeX - homeL * 0.1, wr * 0.9, sz * (W / 2 + ww * 0.02), wr, ww);
  }
  add(g, box(0.3, 0.3, W + 0.1), trim, cabX, baseY + 0.7, 0);
  rubble(g, r, 3, 1.6, ["sandDark", "metal", "rust"]);
  g.rotation.z = R(r, -0.07, 0.03);
  return g;
}

function motorbike(r, v) {
  const g = new THREE.Group();
  const bodyM = mat(pick(r, ["rust", "accent", "glass", "olive", "metalDark", "hazard", "goopDark"]));
  const trim = mat("metalDark");
  const wr = R(r, 0.34, 0.42);
  const L = R(r, 2.0, 2.4);
  const wrf = wr, wrr = wr * R(r, 1.0, 1.2);
  const type = v % 4; // 0 plain, 1 sidecar, 2 trailer, 3 spikes and armour
  // wheels
  for (const [x, rad, w] of [[-L * 0.42, wrr, 0.24], [L * 0.42, wrf, 0.2]]) {
    add(g, cyl(rad, rad, w, 10), mat("rubber"), x, rad, 0, 0, 0, Math.PI / 2);
    add(g, cyl(rad * 0.5, rad * 0.5, w + 0.05, 6), mat("metal"), x, rad, 0, 0, 0, Math.PI / 2);
    add(g, torus(rad * 0.82, 0.04, 5, 12), mat("metalDark"), x, rad, 0, 0, Math.PI / 2, 0);
  }
  // frame
  add(g, box(L * 0.7, 0.1, 0.12), trim, 0, wr + 0.34, 0, 0, 0, 0.1);
  add(g, box(0.14, 0.6, 0.14), trim, L * 0.24, wr + 0.42, 0, 0, 0, -0.35);
  add(g, box(0.14, 0.6, 0.14), trim, -L * 0.22, wr + 0.42, 0, 0, 0, 0.3);
  // engine block
  add(g, box(0.55, 0.42, 0.42), mat("metal"), 0, wr + 0.3, 0);
  for (let i = 0; i < 3; i++) add(g, box(0.46, 0.06, 0.48), mat("metalDark"), 0, wr + 0.4 + i * 0.1, 0);
  for (const s of [-1, 1]) add(g, cyl(0.07, 0.07, 0.7, 6), mat("metal"), 0.1, wr + 0.25, s * 0.3, 0, 0, 0.15);
  // tank and seat
  const tank = add(g, ico(0.42, 1), bodyM, 0.12, wr + 0.72, 0);
  tank.scale.set(1.3, 0.62, 0.78);
  add(g, box(0.72, 0.14, 0.34), mat("woodDark"), -0.48, wr + 0.74, 0, 0, 0, 0.08);
  add(g, box(0.3, 0.28, 0.34), mat("woodDark"), -L * 0.42, wr + 0.98, 0, 0, 0, -0.2);
  // handlebars and headlight
  add(g, box(0.08, 0.5, 0.08), trim, L * 0.32, wr + 0.9, 0, 0, 0, -0.3);
  add(g, box(0.08, 0.08, 0.8), trim, L * 0.36, wr + 1.13, 0);
  add(g, cyl(0.15, 0.11, 0.2, 8), mat("hazard"), L * 0.47, wr + 0.88, 0, 0, 0, Math.PI / 2);
  add(g, box(0.08, 0.34, 0.52), bodyM, L * 0.44, wr + 0.62, 0, 0.4, 0, 0);
  // exhaust
  add(g, cyl(0.06, 0.08, 1.0, 6), mat("metal"), -L * 0.18, wr + 0.12, 0.3, 0, 0, Math.PI / 2 - 0.12);
  add(g, cyl(0.09, 0.09, 0.3, 6), mat("rust"), -L * 0.46, wr + 0.2, 0.3, 0, 0, Math.PI / 2 - 0.12);
  // rear fender and flag
  add(g, box(0.5, 0.06, 0.3), bodyM, -L * 0.44, wr * 2 + 0.18, 0, 0, 0, 0.2);
  if (chance(r, 0.6)) {
    add(g, cyl(0.025, 0.025, 1.1, 5), trim, -L * 0.42, wr * 2 + 0.6, 0.2);
    add(g, box(0.04, 0.36, 0.56), mat("accent"), -L * 0.42, wr * 2 + 1.0, 0.5);
  }
  if (type === 1) {
    // sidecar
    const sx = 0.85;
    add(g, box(1.5, 0.46, 0.72), bodyM, -0.05, wr + 0.5, sx);
    add(g, box(1.2, 0.16, 0.6), mat("woodDark"), -0.05, wr + 0.74, sx);
    add(g, box(0.6, 0.04, 0.6), mat("glass"), 0.2, wr + 0.02, sx, 0, 0, 0.25);
    add(g, cyl(0.3, 0.3, 0.2, 10), mat("rubber"), 0.2, 0.3, sx + 0.42, 0, 0, Math.PI / 2);
    add(g, box(0.08, 0.1, 0.7), trim, 0.4, wr + 0.4, sx * 0.5);
    add(g, box(0.08, 0.1, 0.7), trim, -0.5, wr + 0.4, sx * 0.5);
    add(g, box(0.7, 0.06, 0.7), mat("olive"), -0.2, wr + 0.86, sx);
  } else if (type === 2) {
    // trailer
    add(g, box(0.08, 0.08, 0.1), trim, -L * 0.5, wr + 0.2, 0);
    add(g, box(0.9, 0.1, 0.08), trim, -L * 0.5 - 0.4, wr + 0.25, 0, 0, 0, 0.1);
    add(g, box(1.2, 0.52, 0.9), bodyM, -L * 0.5 - 0.95, wr + 0.48, 0);
    add(g, box(1.0, 0.16, 0.94), mat("woodDark"), -L * 0.5 - 0.95, wr + 0.78, 0);
    for (const s of [-1, 1]) add(g, cyl(0.3, 0.3, 0.2, 10), mat("rubber"), -L * 0.5 - 0.95, 0.3, s * 0.52, 0, 0, Math.PI / 2);
    add(g, box(0.6, 0.08, 0.6), mat("hazard"), -L * 0.5 - 0.95, wr + 0.9, 0);
  } else if (type === 3) {
    // spikes and armour
    for (let i = -1; i <= 1; i++) add(g, cone(0.06, 0.36, 5), mat("metal"), L * 0.47, wr + 1.1, i * 0.22, 0, 0, -Math.PI / 2);
    for (const s of [-1, 1]) add(g, box(0.9, 0.34, 0.06), mat("rust"), 0, wr + 0.5, s * 0.3);
    add(g, box(0.2, 0.3, 0.5), mat("hazard"), L * 0.44, wr + 0.55, 0);
  }
  rubble(g, r, 2, 0.9, ["sandDark", "sand"]);
  return g;
}

function trainEngine(r, v) {
  const g = new THREE.Group();
  const L = R(r, 5.0, 5.8), W = R(r, 1.8, 2.1);
  const bodyM = mat(pick(r, ["rust", "metalDark", "olive", "sandDark", "accent", "goopDark"]));
  const trim = mat(pick(r, ["metal", "metalDark", "rustDark"]));
  const wr = 0.46;
  const frameY = 0.95;
  // frame and boiler
  add(g, box(L, 0.24, W * 0.86), trim, 0, frameY, 0);
  add(g, cyl(0.68, 0.72, L * 0.62, 10), bodyM, L * 0.12, frameY + 0.86, 0, 0, 0, Math.PI / 2);
  add(g, torus(0.7, 0.07, 5, 14), trim, L * 0.12 + L * 0.2, frameY + 0.86, 0, 0, Math.PI / 2, 0);
  add(g, torus(0.7, 0.07, 5, 14), trim, L * 0.12 - L * 0.2, frameY + 0.86, 0, 0, Math.PI / 2, 0);
  add(g, ico(0.7, 1), bodyM, L * 0.44, frameY + 0.86, 0);
  // smokestack and dome
  add(g, cyl(0.2, 0.26, 0.9, 8), mat("metalDark"), L * 0.36, frameY + 1.85, 0);
  add(g, cyl(0.34, 0.26, 0.24, 8), mat("rust"), L * 0.36, frameY + 2.35, 0);
  add(g, ico(0.34, 0), mat("hazard"), L * 0.12, frameY + 1.6, 0);
  // cab at the back
  const cabX = -L * 0.34;
  add(g, box(L * 0.26, 1.5, W), bodyM, cabX, frameY + 0.86, 0);
  add(g, box(L * 0.26 + 0.4, 0.14, W + 0.12), trim, cabX, frameY + 1.66, 0);
  for (const s of [-1, 1]) add(g, box(L * 0.18, 0.5, 0.06), mat("glass"), cabX, frameY + 1.25, s * (W / 2 + 0.01));
  add(g, box(0.08, 0.5, W * 0.7), mat("glass"), cabX + L * 0.13, frameY + 1.25, 0);
  // cowcatcher
  for (let i = -2; i <= 2; i++) add(g, box(0.9, 0.14, 0.16), mat("rustDark"), L / 2 - 0.05, 0.28, i * W * 0.2, 0, 0, -0.6);
  add(g, box(0.16, 0.5, W * 0.9), mat("hazard"), L / 2 + 0.08, 0.52, 0);
  add(g, cyl(0.18, 0.2, 0.24, 8), mat("hazard"), L * 0.46, frameY + 1.6, 0, 0, 0, Math.PI / 2);
  // wheels
  for (const sx of [-L * 0.36, -L * 0.18, L * 0.04, L * 0.24]) {
    for (const s of [-1, 1]) {
      add(g, cyl(wr, wr, 0.2, 10), mat("metalDark"), sx, wr, s * (W / 2), 0, 0, Math.PI / 2);
      add(g, cyl(wr * 0.78, wr * 0.78, 0.24, 10), mat("rust"), sx, wr, s * (W / 2), 0, 0, Math.PI / 2);
      add(g, box(wr * 1.5, 0.1, 0.1), mat("metal"), sx, wr, s * (W / 2 + 0.08), 0, 0, 0.4);
      add(g, box(wr * 1.5, 0.1, 0.1), mat("metal"), sx, wr, s * (W / 2 + 0.08), 0, 0, -0.4);
    }
    add(g, cyl(0.1, 0.1, W + 0.3, 6), trim, sx, wr, 0, Math.PI / 2, 0, 0);
  }
  if (chance(r, 0.5)) {
    // snowplough blade
    add(g, box(0.18, 1.0, W * 1.1), mat("rust"), L / 2 + 0.42, 0.6, 0, 0, 0, 0.5);
    add(g, box(0.12, 0.16, W * 1.1), mat("hazard"), L / 2 + 0.34, 1.02, 0);
  }
  rubble(g, r, 2, 1.6, ["sandDark", "metal", "rust"]);
  return g;
}

function trainCarriage(r, v) {
  const g = new THREE.Group();
  const L = R(r, 5.0, 5.8), W = R(r, 1.8, 2.05), H = R(r, 1.5, 1.85);
  const bodyM = mat(pick(r, ["rust", "olive", "goopDark", "sandDark", "metalDark", "accent", "cream"]));
  const trim = mat(pick(r, ["metalDark", "rustDark", "metal"]));
  const wr = 0.42;
  const by = 0.9 + H / 2;
  add(g, box(L, 0.22, W * 0.86), trim, 0, 0.9, 0);
  add(g, box(L * 0.84, H, W), bodyM, 0, by, 0);
  add(g, box(L * 0.88, 0.14, W + 0.12), trim, 0, by + H / 2, 0);
  // window strip
  const n = 5;
  for (const s of [-1, 1]) {
    for (let i = 0; i < n; i++) add(g, box(L * 0.11, H * 0.34, 0.06), mat("glass"), -L * 0.3 + i * L * 0.15, by + H * 0.16, s * (W / 2 + 0.01));
    add(g, box(L * 0.04, H * 0.7, 0.06), mat("glass"), L * 0.42, by - H * 0.02, s * (W / 2 + 0.02));
  }
  // ends and gangways
  for (const s of [-1, 1]) {
    add(g, box(0.5, 0.1, W * 0.9), trim, s * (L * 0.44 + 0.22), 0.82, 0);
    add(g, box(0.1, H * 0.7, W * 0.5), mat("glass"), s * (L * 0.45), by, 0);
    for (const z of [-W * 0.36, W * 0.36]) add(g, box(0.12, H * 0.9, 0.12), trim, s * (L * 0.44 + 0.26), by, z);
    add(g, box(0.12, 0.12, W * 0.84), trim, s * (L * 0.44 + 0.26), by + H * 0.44, 0);
    for (const z of [-0.34, 0.34]) add(g, cyl(0.1, 0.12, 0.2, 8), mat("rustDark"), s * (L * 0.45 + 0.05), 0.9, z * W, 0, 0, Math.PI / 2);
  }
  // roof vents and ribs
  for (let i = -2; i <= 2; i++) {
    add(g, box(0.1, 0.08, W * 0.96), trim, i * L * 0.14, by + H / 2 + 0.1, 0);
    if (i % 2 === 0) add(g, box(0.42, 0.14, 0.42), mat("metal"), i * L * 0.14, by + H / 2 + 0.2, 0);
  }
  if (chance(r, 0.5)) {
    crate(g, -L * 0.2, by + H / 2 + 0.12, 0, 0.62, 0.2);
    add(g, box(1.0, 0.3, 0.8), mat("olive"), L * 0.14, by + H / 2 + 0.28, 0);
  }
  if (chance(r, 0.4)) add(g, box(L * 0.3, H * 0.3, 0.05), mat("hazard"), -L * 0.12, by + H * 0.12, W / 2 + 0.05);
  // wheel bogies
  for (const bx of [-L * 0.28, L * 0.28]) {
    add(g, box(L * 0.2, 0.14, W * 0.9), trim, bx, wr + 0.16, 0);
    for (const dx of [-0.45, 0.45]) for (const s of [-1, 1]) {
      add(g, cyl(wr, wr, 0.18, 10), mat("metalDark"), bx + dx, wr, s * (W / 2 - 0.05), 0, 0, Math.PI / 2);
      add(g, cyl(wr * 0.45, wr * 0.45, 0.22, 6), mat("metal"), bx + dx, wr, s * (W / 2 - 0.05), 0, 0, Math.PI / 2);
    }
  }
  // graffiti / damage
  add(g, box(1.2, 0.56, 0.04), mat(pick(r, ["accent", "hazard", "rust", "goop"])), R(r, -L * 0.25, L * 0.25), by - H * 0.16, W / 2 + 0.04);
  rubble(g, r, 2, 1.5, ["sandDark", "metal", "rust"]);
  return g;
}

function airboat(r, v) {
  const g = new THREE.Group();
  const L = R(r, 3.4, 4.2), W = R(r, 1.6, 1.95);
  const hullM = mat(pick(r, ["metal", "rust", "olive", "sandDark", "accent", "goopDark"]));
  add(g, box(L, 0.42, W), hullM, 0, 0.4, 0);
  add(g, box(L, 0.16, W * 0.78), mat("rustDark"), 0, 0.12, 0);
  add(g, box(0.9, 0.42, W), hullM, L / 2 + 0.25, 0.55, 0, 0, 0, -0.55);
  add(g, box(L + 0.1, 0.1, W + 0.08), mat("rust"), 0, 0.64, 0);
  add(g, box(L * 0.42, 0.08, W * 0.86), mat("wood"), -L * 0.16, 0.7, 0);
  for (const sz of [-1, 1]) {
    add(g, box(0.55, 0.18, 0.5), mat("woodDark"), L * 0.06, 0.98, sz * W * 0.22);
    add(g, box(0.15, 0.55, 0.5), mat("woodDark"), L * 0.06 + 0.28, 1.2, sz * W * 0.22, 0, 0, -0.18);
  }
  // engine + fan cage
  add(g, box(0.8, 0.6, 0.7), mat("metalDark"), -L * 0.3, 1.02, 0);
  add(g, box(0.9, 0.14, 0.8), mat("rust"), -L * 0.3, 1.38, 0);
  const fx = -L / 2 + 0.1;
  add(g, cyl(0.58, 0.58, 0.5, 12), mat("metal"), fx, 1.4, 0, 0, 0, Math.PI / 2);
  add(g, torus(0.6, 0.1, 6, 14), mat("metalDark"), fx - 0.27, 1.4, 0, 0, Math.PI / 2, 0);
  add(g, torus(0.3, 0.04, 5, 12), mat("metalDark"), fx - 0.28, 1.4, 0, 0, Math.PI / 2, 0);
  for (let i = 0; i < 4; i++) add(g, box(0.05, 1.1, 0.15), mat("metalDark"), fx - 0.28, 1.4, 0, (i * Math.PI) / 4, 0, 0);
  for (const s of [-1, 1]) add(g, box(0.1, 0.9, 0.5), mat("rustDark"), fx - 0.42, 1.45, s * 0.45);
  add(g, cyl(0.24, 0.24, 0.75, 8), mat("accent"), -L * 0.24, 0.88, W * 0.38, 0, 0, Math.PI / 2);
  add(g, cyl(0.04, 0.04, 2.0, 5), mat("metalDark"), fx + 0.3, 1.95, W * 0.34);
  add(g, box(0.06, 0.5, 0.7), mat("accent"), fx + 0.3, 2.65, W * 0.34 + 0.36);
  if (chance(r, 0.5)) {
    // roof canopy on posts
    for (const sx of [-0.3, 0.5]) for (const sz of [-1, 1]) add(g, box(0.08, 1.1, 0.08), mat("metal"), sx * L * 0.3, 1.7, sz * W * 0.36);
    add(g, box(L * 0.42, 0.08, W * 0.84), mat(pick(r, ["olive", "fabric", "accent"])), L * 0.05, 2.28, 0);
  }
  if (chance(r, 0.6)) {
    // harpoon or gun on the bow
    add(g, cyl(0.06, 0.06, 1.3, 6), mat("metalDark"), L * 0.36, 1.1, 0.3);
    add(g, cone(0.09, 0.3, 5), mat("metal"), L * 0.36, 1.85, 0.3);
    add(g, box(0.2, 0.2, 0.3), mat("rust"), L * 0.36, 0.86, 0.3);
  }
  sandPatch(g, 0.4, 0.6, 1.0, v * 83 + 5, "sandDark", 0.1);
  return g;
}

function raft(r, v) {
  const g = new THREE.Group();
  const W = R(r, 2.0, 2.6), L = R(r, 2.8, 3.4);
  const logs = RI(r, 5, 7);
  for (let i = 0; i < logs; i++) {
    const z = -W / 2 + (i + 0.5) * (W / logs);
    const rad = R(r, 0.18, 0.24);
    add(g, cyl(rad, rad * R(r, 0.85, 1.1), L + R(r, -0.3, 0.3), 7), mat(pick(r, ["wood", "woodDark", "rustDark"])), R(r, -0.08, 0.08), rad + 0.02, z, 0, R(r, -0.04, 0.04), Math.PI / 2);
  }
  // cross beams and rope
  for (const x of [-L * 0.32, 0, L * 0.32]) {
    add(g, box(0.16, 0.1, W + 0.2), mat("woodDark"), x, 0.44, 0);
    for (const s of [-1, 1]) add(g, torus(0.14, 0.035, 5, 8), mat("fabric"), x, 0.34, s * (W / 2 - 0.1), 0, 0, Math.PI / 2);
  }
  const type = v % 3;
  if (type === 0) {
    // mast and sail
    add(g, cyl(0.08, 0.1, 3.0, 6), mat("woodDark"), 0.2, 1.9, 0);
    add(g, box(2.0, 0.1, 0.1), mat("wood"), 0.2, 3.2, 0);
    add(g, box(1.8, 1.6, 0.06), mat(pick(r, ["fabric", "accent", "cream", "olive"])), 0.2, 2.35, 0.06);
    add(g, box(1.8, 0.14, 0.09), mat("accent"), 0.2, 3.12, 0.08);
    add(g, box(0.06, 0.9, 0.9), mat("accent"), 0.2, 3.75, 0.45);
  } else if (type === 1) {
    // lean-to shelter
    for (const sx of [-0.9, 0.9]) for (const sz of [-0.9, 0.9]) add(g, cyl(0.06, 0.07, 1.8, 6), mat("woodDark"), sx, 1.3, sz);
    add(g, box(2.2, 0.08, 2.2), mat(pick(r, ["fabric", "olive", "sandDark"])), 0, 2.24, 0, 0.12, 0, 0.05);
    crate(g, -0.5, 0.46, 0.2, 0.56, 0.2);
    barrel(g, 0.5, -0.4, pick(r, ["accent", "rust", "goopDark"]));
  } else {
    // cargo raft
    crate(g, -0.6, 0.46, 0.2, 0.66, 0.15);
    crate(g, 0.2, 0.46, -0.3, 0.58, -0.3);
    barrel(g, 0.65, 0.45, pick(r, ["accent", "rust", "metal"]));
    add(g, box(0.9, 0.3, 0.6), mat("olive"), 0.1, 1.1, 0.3);
  }
  // paddle and life ring
  add(g, cyl(0.04, 0.04, 1.6, 5), mat("wood"), L * 0.4, 0.62, W * 0.3, 0, 0.3, Math.PI / 2 - 0.25);
  add(g, box(0.34, 0.05, 0.44), mat("woodDark"), L * 0.4 + 0.78, 0.4, W * 0.3 + 0.2, 0, 0.3, 0);
  add(g, torus(0.3, 0.09, 6, 12), mat(pick(r, ["accent", "hazard"])), -L * 0.38, 0.62, W * 0.36, Math.PI / 2, 0.3, 0);
  sandPatch(g, 0.3, 0.2, 1.2, v * 89 + 7, "sandDark", 0.1);
  return g;
}

export const VEHICLE_FAMILIES = [
  { key: "veh_wreck", name: "Wrecked Car", cat: "Vehicles", weight: 12, build: wreckedCar },
  { key: "veh_muscle", name: "Muscle Car", cat: "Vehicles", weight: 10, build: muscleCar },
  { key: "veh_classic", name: "Classic Car", cat: "Vehicles", weight: 10, build: classicCar },
  { key: "veh_dunebuggy", name: "Dune Buggy", cat: "Vehicles", weight: 12, build: duneBuggy },
  { key: "veh_beachbuggy", name: "Beach Buggy", cat: "Vehicles", weight: 8, build: beachBuggy },
  { key: "veh_monster", name: "Monster Truck", cat: "Vehicles", weight: 10, build: monsterTruck },
  { key: "veh_pickup", name: "Pickup Truck", cat: "Vehicles", weight: 10, build: pickupTruck },
  { key: "veh_cargo", name: "Cargo Truck", cat: "Vehicles", weight: 10, build: cargoTruck },
  { key: "veh_tanker", name: "Tanker Truck", cat: "Vehicles", weight: 8, build: tankerTruck },
  { key: "veh_bus", name: "Bus Wreck", cat: "Vehicles", weight: 10, build: busWreck },
  { key: "veh_camper", name: "Camper Wreck", cat: "Vehicles", weight: 8, build: camperWreck },
  { key: "veh_bike", name: "Motorbike", cat: "Vehicles", weight: 10, build: motorbike },
  { key: "veh_trainengine", name: "Train Engine", cat: "Vehicles", weight: 8, build: trainEngine },
  { key: "veh_carriage", name: "Train Carriage", cat: "Vehicles", weight: 8, build: trainCarriage },
  { key: "veh_airboat", name: "Airboat", cat: "Vehicles", weight: 8, build: airboat },
  { key: "veh_raft", name: "Scrap Raft", cat: "Vehicles", weight: 8, build: raft },
];
