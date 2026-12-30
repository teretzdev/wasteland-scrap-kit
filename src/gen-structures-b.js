import * as THREE from "three";
import { mat, goopMat, jitterGeometry } from "./materials.js";
import { add, box, cyl, cone, ico, sph, torus, pick, R, RI, chance, crate, barrel, rubble, sandPatch, tyre, goopBlob, corrugated, awning, skull, door, windowBox, signBoard, tankOnRoof } from "./gen-helpers.js";

// Buildings, part D: camp, bridge, platform, scrap wall, crane.

const ROOFS = ["rust", "metal", "rustDark", "sandDark", "accent", "goopDark", "olive"];
const TRIMS = ["metalDark", "rustDark", "woodDark", "metal"];
const BARRELS = ["accent", "rust", "goopDark", "metal", "olive", "hazard"];

function campFamily(r, v) {
  const g = new THREE.Group();
  const type = v % 3; // 0 tent, 1 tarp shelter, 2 camp with fire
  const cols = pick(r, [["fabric", "olive"], ["accent", "fabric"], ["sand", "olive"], ["goopDark", "fabric"], ["rust", "fabric"]]);
  const wood = mat("woodDark");
  if (type === 0 || type === 2) {
    // A-frame tent: two tilted cloth panels, a back panel and a ridge pole
    const tw = R(r, 2.2, 2.8), tl = R(r, 2.6, 3.2), th = R(r, 1.5, 1.9);
    const slope = Math.atan2(th, tw / 2);
    const sl = Math.hypot(th, tw / 2);
    const tx = type === 0 ? 0 : -R(r, 0.6, 0.9);
    const tz = type === 0 ? 0 : -0.3;
    for (const s of [-1, 1]) {
      add(g, box(sl, 0.08, tl), mat(cols[0]), tx + (s * tw) / 4, th / 2, tz, 0, 0, s * (slope - Math.PI / 2));
      add(g, box(0.06, 0.2, tl), mat(cols[1]), tx + s * (tw / 2), 0.1, tz);
    }
    add(g, cyl(0.07, 0.07, tl + 0.3, 6), wood, tx, th + 0.05, tz, Math.PI / 2, 0, 0);
    for (const s of [-1, 1]) add(g, box(0.08, th + 0.1, 0.08), wood, tx, (th + 0.1) / 2, tz + s * (tl / 2 - 0.1));
    add(g, box(0.08, 0.08, tl + 0.2), wood, tx, th, tz);
    // back cloth triangle and door flap
    const tri = add(g, cone(tw * 0.5, th, 4), mat(cols[1]), tx, th / 2, tz - tl / 2 + 0.02, 0, Math.PI / 4, 0);
    tri.scale.z = 0.06;
    const flap = add(g, box(0.05, th * 0.8, 0.9), mat("glass"), tx, th * 0.42, tz + tl / 2 - 0.05);
    flap.rotation.y = 0.3;
    // guy ropes and pegs
    for (const s of [-1, 1]) for (const e of [-1, 1]) {
      add(g, box(0.03, 0.03, 1.0), mat("fabric"), tx + s * (tw / 2 + 0.35), 0.55, tz + e * tl * 0.3, s * 0.9, 0, 0);
      add(g, box(0.08, 0.3, 0.08), wood, tx + s * (tw / 2 + 0.7), 0.1, tz + e * tl * 0.3);
    }
    // bedroll and pack
    add(g, box(0.62, 0.1, tl * 0.72), mat(pick(r, ["olive", "accent", "fabric", "goopDark"])), tx + 0.2, 0.08, tz);
  } else {
    // tarp lean-to on four poles with a table underneath
    const lw = R(r, 2.8, 3.4), ld = R(r, 2.2, 2.6), h1 = R(r, 2.0, 2.4), h2 = R(r, 1.4, 1.7);
    for (const sx of [-1, 1]) {
      add(g, cyl(0.07, 0.08, h1, 6), wood, sx * lw * 0.4, h1 / 2, ld * 0.42);
      add(g, cyl(0.07, 0.08, h2, 6), wood, sx * lw * 0.4, h2 / 2, -ld * 0.42);
      add(g, box(0.07, 0.07, ld * 0.9), wood, sx * lw * 0.4, h1 - 0.05, 0, 0.2, 0, 0);
    }
    const drop = h1 - h2;
    const sl = Math.hypot(ld * 0.86, drop);
    const tilt = Math.atan2(drop, ld * 0.86);
    add(g, box(lw * 0.96, 0.07, sl + 0.2), mat(cols[0]), 0, (h1 + h2) / 2 + 0.08, 0, -tilt, 0, 0.03);
    for (let i = 0; i < 3; i++) add(g, box(0.07, 0.05, sl + 0.2), mat(cols[1]), -lw * 0.32 + i * lw * 0.32, (h1 + h2) / 2 + 0.13, 0, -tilt, 0, 0.03);
    // table, crates and cooking pot under the tarp
    add(g, box(1.2, 0.1, 0.7), mat("wood"), -0.2, 0.8, 0);
    for (const e of [-0.5, 0.5]) add(g, box(0.1, 0.78, 0.6), wood, -0.2 + e, 0.4, 0);
    add(g, cyl(0.18, 0.15, 0.26, 8), mat("metal"), 0.1, 0.98, 0.05);
    add(g, box(0.3, 0.14, 0.24), mat("accent"), -0.5, 0.92, 0.1);
    crate(g, 0.95, 0, 0.2, 0.6, 0.2);
    barrel(g, -1.3, 0.5, pick(r, BARRELS));
  }
  // campfire with pot and log seats (for type 2 and sometimes type 1)
  if (type === 2 || (type === 1 && chance(r, 0.5))) {
    const fx = type === 2 ? R(r, 1.0, 1.4) : R(r, 0.6, 1.0), fz = R(r, 0.4, 0.8);
    if (type === 2) {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        add(g, jitterGeometry(ico(0.16, 0), 0.07, v * 251 + i), mat(pick(r, ["sandDark", "metalDark", "rustDark"])), fx + Math.cos(a) * 0.55, 0.09, fz + Math.sin(a) * 0.55);
      }
      for (let i = 0; i < 3; i++) add(g, cyl(0.08, 0.09, 0.9, 6), wood, fx + (i - 1) * 0.14, 0.14, fz, 0.2 * (i - 1), i * 0.6, Math.PI / 2 - 0.2);
      add(g, cone(0.28, 0.7, 6), mat("hazard"), fx, 0.5, fz);
      add(g, cone(0.16, 0.5, 6), mat("accent"), fx, 0.42, fz);
      // tripod and hanging pot
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        add(g, cyl(0.04, 0.04, 1.5, 5), mat("metalDark"), fx + Math.cos(a) * 0.42, 0.7, fz + Math.sin(a) * 0.42, Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
      }
      add(g, cyl(0.03, 0.03, 0.3, 5), mat("metalDark"), fx, 1.25, fz);
      add(g, cyl(0.24, 0.18, 0.3, 8), mat("metal"), fx, 1.0, fz);
      // log seats
      add(g, cyl(0.2, 0.22, 1.3, 7), wood, fx - 1.0, 0.2, fz - 0.3, 0, 0.5, Math.PI / 2);
      add(g, cyl(0.2, 0.22, 1.2, 7), wood, fx + 0.5, 0.2, fz + 0.9, 0, -0.4, Math.PI / 2);
    } else {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        add(g, jitterGeometry(ico(0.14, 0), 0.06, v * 257 + i), mat("sandDark"), fx + Math.cos(a) * 0.42, 0.08, fz + Math.sin(a) * 0.42);
      }
      add(g, cone(0.2, 0.5, 6), mat("hazard"), fx, 0.38, fz);
    }
  }
  // banner pole, crate, goop puddle, sand
  const px = pick(r, [-1, 1]) * R(r, 1.3, 1.7);
  add(g, cyl(0.05, 0.06, 3.0, 6), wood, px, 1.5, -0.8, 0, 0, 0.04);
  add(g, box(0.06, 0.7, 0.9), mat(pick(r, ["accent", "goopDark", "hazard", "rust"])), px + 0.04, 2.5, -0.35);
  add(g, box(0.07, 0.14, 0.92), mat("fabric"), px + 0.04, 2.88, -0.35);
  if (chance(r, 0.6)) crate(g, R(r, -1.5, 1.5), 0, R(r, 0.8, 1.3), R(r, 0.5, 0.66), r() * 0.6);
  if (chance(r, 0.5)) tyre(g, R(r, -1.5, 1.5), 0.22, R(r, 0.6, 1.2), 0.4, Math.PI / 2, 0, 0);
  if (chance(r, 0.45)) goopBlob(g, R(r, -1.3, 1.3), R(r, 0.5, 1.0), 0.36, v * 263 + 3);
  sandPatch(g, R(r, -0.8, 0.8), 0.6, 1.2, v * 269 + 1, "sandDark", 0.18);
  return g;
}

function genBridge(r, v) {
  const g = new THREE.Group();
  const metal = v % 2 === 1;
  const L = R(r, 5.4, 6.2), W = R(r, 2.5, 3.0), deckY = R(r, 0.9, 1.5);
  const broken = v % 5 === 4;
  const deckM = mat(metal ? pick(r, ["metalDark", "metal", "olive", "rustDark"]) : pick(r, ["wood", "woodDark", "rustDark"]));
  const railM = mat(pick(r, metal ? ["rust", "metal", "rustDark"] : ["wood", "woodDark", "rust"]));
  const trim = mat("metalDark");
  if (!metal) {
    // plank deck
    const n = 11;
    for (let i = 0; i < n; i++) {
      if (broken && i === 7) continue;
      const x = -L / 2 + ((i + 0.5) * L) / n;
      add(g, box(L / n * 0.94, 0.12, W), mat(i % 2 ? "wood" : "woodDark"), x, deckY - 0.06 + (broken && i === 6 ? -0.06 : 0), 0, 0, 0, i % 2 ? 0.012 : -0.012);
    }
    // stringers
    for (const z of [-W * 0.3, W * 0.3]) add(g, box(L * 0.94, 0.24, 0.26), mat("woodDark"), 0, deckY - 0.24, z);
    // trestle bents
    for (const x of [-L * 0.3, 0, L * 0.3]) {
      for (const z of [-W * 0.34, W * 0.34]) add(g, box(0.24, deckY - 0.26, 0.24), mat("woodDark"), x, (deckY - 0.26) / 2, z);
      add(g, box(0.2, 0.2, W * 0.8), mat("wood"), x, 0.55, 0);
      add(g, box(0.16, 0.16, W * 0.72), mat("wood"), x, Math.min(1.25, deckY - 0.4), 0, 0.25, 0, 0);
    }
    // railings
    for (const s of [-1, 1]) {
      const z = s * (W / 2 - 0.08);
      for (const x of [-L * 0.42, -L * 0.14, L * 0.14, L * 0.42]) {
        if (broken && s === 1 && x > 0.2) continue;
        add(g, box(0.14, 1.0, 0.14), mat("woodDark"), x, deckY + 0.45, z, 0, 0, 0.03 * s);
      }
      add(g, box(L * 0.9, 0.12, 0.1), railM, 0, deckY + 0.93, z);
      add(g, box(L * 0.86, 0.06, 0.06), mat("wood"), 0, deckY + 0.5, z + s * 0.04);
    }
    // ramps at both ends
    for (const s of [-1, 1]) add(g, box(1.6, 0.12, W * 0.92), mat("wood"), s * (L / 2 + 0.7), Math.max(0.25, deckY / 2 - 0.1), 0, 0, 0, -s * Math.atan2(deckY, 1.6));
    if (chance(r, 0.7)) {
      add(g, box(0.06, 0.62, 0.84), mat("accent"), -L * 0.24, deckY + 0.55, W / 2 - 0.08);
      add(g, box(0.06, 0.14, 0.86), mat("fabric"), -L * 0.24, deckY + 0.9, W / 2 - 0.08);
    }
    if (chance(r, 0.5)) add(g, cone(0.16, 0.36, 6), mat("hazard"), L * 0.18, deckY + 0.2, W / 2 - 0.3);
  } else {
    // metal deck with grip ribs and hazard edges
    add(g, box(L, 0.2, W), deckM, 0, deckY, 0);
    for (let i = 0; i < Math.floor(L / 0.52); i++) add(g, box(0.14, 0.08, W), metal ? mat("metal") : deckM, -L / 2 + 0.3 + i * 0.52, deckY + 0.13, 0);
    for (const s of [-1, 1]) add(g, box(L, 0.06, 0.28), mat("hazard"), 0, deckY + 0.14, s * (W / 2 - 0.16));
    add(g, box(1.5, 0.04, W * 0.6), mat("rust"), -L * 0.24, deckY + 0.12, 0.2, 0, 0.3, 0);
    add(g, box(1.2, 0.04, W * 0.5), mat("rust"), L * 0.2, deckY + 0.12, -0.2, 0, -0.2, 0);
    // side trusses
    for (const s of [-1, 1]) {
      const z = s * (W / 2 - 0.06);
      add(g, box(L * 0.98, 0.2, 0.2), railM, 0, deckY + 1.3, z);
      add(g, box(L * 0.98, 0.2, 0.2), railM, 0, deckY + 0.2, z);
      for (let i = 0; i <= 4; i++) {
        const x = -L * 0.46 + i * (L * 0.92 / 4);
        if (broken && s === -1 && i === 3) continue;
        add(g, box(0.18, 1.24, 0.18), railM, x, deckY + 0.74, z);
        if (i < 4) {
          const dx = L * 0.92 / 4;
          add(g, box(Math.hypot(dx, 1.0), 0.14, 0.14), mat("metal"), x + dx / 2, deckY + 0.76, z, 0, 0, (i % 2 ? -1 : 1) * Math.atan2(1.0, dx));
        }
      }
    }
    // cross beams and pillars
    for (const x of [-L * 0.36, -L * 0.12, L * 0.12, L * 0.36]) add(g, box(0.24, 0.24, W * 0.96), trim, x, deckY - 0.22, 0);
    for (const x of [-L * 0.36, L * 0.36]) for (const z of [-W * 0.36, W * 0.36]) add(g, box(0.3, deckY - 0.14, 0.3), trim, x, (deckY - 0.14) / 2, z);
    // ramps
    for (const s of [-1, 1]) add(g, box(1.5, 0.14, W), mat("metal"), s * (L / 2 + 0.62), Math.max(0.25, deckY / 2 - 0.1), 0, 0, 0, -s * Math.atan2(deckY, 1.5));
    if (broken) add(g, box(1.6, 0.16, W * 0.8), mat("rust"), L * 0.2, deckY - 0.1, 0.3, 0.2, 0, 0.14);
  }
  // broken bits, sand, goop and props under the bridge
  if (broken) {
    rubble(g, r, 5, L * 0.4, ["sandDark", "metal", "rust", "wood"]);
    for (let i = 0; i < 3; i++) add(g, box(0.8, 0.05, 0.05), mat("rustDark"), 0.8 + i * 0.34, deckY - 0.3, -W * 0.3, 0, 0, 0.4);
  }
  if (chance(r, 0.7)) add(g, new THREE.CylinderGeometry(0.65, 0.75, 0.05, 8), goopMat(), R(r, -L * 0.2, L * 0.2), 0.03, W / 2 + 0.5);
  if (chance(r, 0.6)) sandPatch(g, R(r, -L * 0.3, L * 0.3), -W / 2 - 0.4, 1.0, v * 271 + 3, "sandDark", 0.2);
  if (chance(r, 0.5)) barrel(g, R(r, -L * 0.4, L * 0.4), -W / 2 - 0.55, pick(r, BARRELS), chance(r, 0.4), 0.6);
  if (chance(r, 0.4)) rubble(g, r, 3, L * 0.42, ["sandDark", "sand", "metal"]);
  return g;
}

function platformFamily(r, v) {
  const g = new THREE.Group();
  const type = v % 4; // 0 wood deck, 1 metal scaffold, 2 catwalk, 3 corner platform
  const woodDeck = mat(pick(r, ["wood", "woodDark"]));
  const trim = mat(pick(r, TRIMS));
  const railM = mat("rust");
  if (type === 0) {
    const w = R(r, 3.2, 4.0), d = R(r, 2.6, 3.2), h = R(r, 1.0, 1.8);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(g, box(0.2, h, 0.2), mat("woodDark"), sx * (w / 2 - 0.2), h / 2, sz * (d / 2 - 0.2));
    add(g, box(w + 0.3, 0.2, 0.16), mat("wood"), 0, 0.45, d / 2 - 0.2);
    add(g, box(w + 0.3, 0.2, 0.16), mat("wood"), 0, 0.45, -d / 2 + 0.2);
    const n = 8;
    for (let i = 0; i < n; i++) add(g, box(w / n * 0.94, 0.12, d), mat(i % 2 ? "wood" : "woodDark"), -w / 2 + ((i + 0.5) * w) / n, h + 0.06, 0);
    // railings on three sides
    const rails = [
      [0, h + 0.95, -d / 2 + 0.08, w, 0],
      [-w / 2 + 0.08, h + 0.95, 0, 0, d],
      [w / 2 - 0.08, h + 0.95, 0, 0, d],
    ];
    for (const [rx, ry, rz, lx, lz] of rails) {
      add(g, box(lx || 0.1, 0.1, lz || 0.1), railM, rx, ry, rz);
      for (const t of [-0.35, 0, 0.35]) add(g, box(0.1, 1.0, 0.1), mat("woodDark"), rx + (lx ? lx * t : 0), h + 0.5, rz + (lz ? lz * t : 0));
    }
    // stairs at the open front
    const steps = 4, sh = h / steps;
    for (let i = 0; i < steps; i++) add(g, box(R(r, 1.2, 1.6), 0.1, 0.42), mat(i % 2 ? "wood" : "woodDark"), R(r, -0.5, 0.5), h - i * sh - sh / 2, d / 2 + 0.25 + i * 0.4);
    for (const s of [-0.7, 0.7]) add(g, box(0.1, 0.14, Math.hypot(h, steps * 0.4) + 0.3), mat("woodDark"), s + R(r, -0.5, 0.5), h / 2 + 0.05, d / 2 + steps * 0.2, -Math.atan2(h, steps * 0.4), 0, 0);
    if (chance(r, 0.6)) crate(g, R(r, -w * 0.25, w * 0.25), h + 0.12, R(r, -d * 0.2, d * 0.2), 0.6, r());
    if (chance(r, 0.5)) barrel(g, R(r, -w * 0.3, w * 0.3), R(r, -d * 0.25, d * 0.25), pick(r, BARRELS));
    if (chance(r, 0.5)) add(g, box(0.06, 0.9, 0.06), trim, w / 2 - 0.2, h + 1.4, -d / 2 + 0.2);
    if (chance(r, 0.5)) add(g, box(0.06, 0.5, 0.7), mat("accent"), w / 2 - 0.2, h + 1.7, -d / 2 + 0.2 + 0.34);
  } else if (type === 1) {
    const w = R(r, 3.4, 4.2), d = R(r, 2.2, 2.8), h = R(r, 1.6, 2.4);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      add(g, cyl(0.07, 0.07, h + 0.9, 6), mat("metal"), sx * (w / 2 - 0.15), (h + 0.9) / 2, sz * (d / 2 - 0.15));
      add(g, box(0.3, 0.12, 0.3), mat("metalDark"), sx * (w / 2 - 0.15), 0.06, sz * (d / 2 - 0.15));
    }
    for (const y of [h * 0.5, h]) {
      for (const s of [-1, 1]) {
        add(g, box(w - 0.2, 0.08, 0.08), mat("metal"), 0, y, s * (d / 2 - 0.15));
        add(g, box(0.08, 0.08, d - 0.2), mat("metal"), s * (w / 2 - 0.15), y, 0);
      }
    }
    // diagonal braces
    for (const s of [-1, 1]) {
      const len = Math.hypot(w - 0.3, h * 0.8);
      const ang = Math.atan2(h * 0.8, w - 0.3);
      add(g, box(len, 0.07, 0.07), mat("metal"), 0, h * 0.5, s * (d / 2 - 0.15), 0, 0, s * ang);
      add(g, box(0.07, 0.07, len), mat("metal"), s * (w / 2 - 0.15), h * 0.5, 0, s * ang, 0, 0);
    }
    // plank deck
    const n = 7;
    for (let i = 0; i < n; i++) add(g, box(w / n * 0.9, 0.1, d), mat(pick(r, ["wood", "metal", "metalDark"])), -w / 2 + ((i + 0.5) * w) / n, h + 0.08, 0);
    add(g, box(w + 0.05, 0.08, 0.12), mat("hazard"), 0, h + 0.06, d / 2 + 0.02);
    add(g, box(w + 0.05, 0.08, 0.12), mat("hazard"), 0, h + 0.06, -d / 2 - 0.02);
    // top rails, ladder and paint buckets
    for (const s of [-1, 1]) {
      add(g, box(w, 0.07, 0.07), railM, 0, h + 0.95, s * (d / 2 - 0.15));
      add(g, box(0.07, 0.07, d - 0.2), railM, s * (w / 2 - 0.15), h + 0.95, 0);
    }
    for (let i = 0; i < 5; i++) add(g, box(0.42, 0.06, 0.06), mat("metal"), w / 2 - 0.15, 0.3 + i * 0.42, d / 2 + 0.05);
    for (const e of [-0.2, 0.2]) add(g, box(0.06, h + 0.4, 0.06), mat("metal"), w / 2 - 0.15 + e, (h + 0.4) / 2, d / 2 + 0.05);
    add(g, cyl(0.18, 0.15, 0.3, 7), mat("metal"), R(r, -w * 0.2, w * 0.2), h + 0.28, R(r, -d * 0.2, d * 0.1));
    add(g, cyl(0.16, 0.16, 0.04, 7), mat("hazard"), R(r, -w * 0.2, w * 0.2), h + 0.42, 0);
    if (chance(r, 0.6)) add(g, box(0.36, 0.3, 0.3), mat("metalDark"), R(r, -w * 0.25, 0, 0.1), h + 0.28, -d * 0.18);
  } else if (type === 2) {
    // catwalk: long and narrow on three posts
    const L = R(r, 5.0, 5.8), W = R(r, 1.3, 1.6), h = R(r, 1.2, 2.0);
    for (const x of [-L * 0.4, 0, L * 0.4]) for (const z of [-W * 0.34, W * 0.34]) add(g, box(0.2, h, 0.2), mat("woodDark"), x, h / 2, z);
    add(g, box(L, 0.12, 0.2), mat("woodDark"), 0, h - 0.08, -W * 0.34);
    add(g, box(L, 0.12, 0.2), mat("woodDark"), 0, h - 0.08, W * 0.34);
    const n = 9;
    for (let i = 0; i < n; i++) add(g, box(L / n * 0.94, 0.1, W), mat(i % 2 ? "wood" : "woodDark"), -L / 2 + ((i + 0.5) * L) / n, h + 0.02, 0);
    for (const s of [-1, 1]) {
      add(g, box(L, 0.09, 0.09), railM, 0, h + 0.92, s * (W / 2 - 0.04), 0, 0, s * 0.015);
      for (const x of [-L * 0.46, -L * 0.23, 0, L * 0.23, L * 0.46]) add(g, box(0.1, 0.95, 0.1), mat("woodDark"), x, h + 0.48, s * (W / 2 - 0.04));
      add(g, box(0.06, 0.06, W * 0.7), mat("wood"), -L * 0.4, h + 0.4, 0, 0, 0, 0.7);
      add(g, box(0.06, 0.06, W * 0.7), mat("wood"), L * 0.4, h + 0.4, 0, 0, 0, 0.7);
    }
    // ladder and hanging sign
    for (const e of [-0.22, 0.22]) add(g, box(0.07, h + 0.5, 0.07), mat("metalDark"), -L * 0.2 + e, (h + 0.5) / 2, W / 2 + 0.1);
    for (let i = 0; i < 5; i++) add(g, box(0.44, 0.06, 0.06), mat("metal"), -L * 0.2, 0.45 + i * ((h - 0.2) / 5), W / 2 + 0.1);
    if (chance(r, 0.7)) awning(g, L * 0.24, h + 1.9, 0, 1.6, r, 0.8, pick(r, [["fabric", "accent"], ["olive", "fabric"]]));
    if (chance(r, 0.6)) add(g, box(0.1, h + 2.3, 0.1), mat("metalDark"), L * 0.24, (h + 2.3) / 2, -W * 0.3);
  } else {
    // corner platform: L-shaped deck
    const w = R(r, 3.0, 3.6), d = R(r, 2.8, 3.4), h = R(r, 1.0, 1.6), arm = R(r, 1.0, 1.3);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(g, box(0.2, h, 0.2), mat("woodDark"), sx * (w / 2 - 0.2), h / 2, sz * (d / 2 - 0.2));
    add(g, box(0.2, h, 0.2), mat("woodDark"), 0, h / 2, d / 2 - 0.2);
    add(g, box(w, 0.12, d), woodDeck, 0, h + 0.06, 0);
    add(g, box(arm, 0.12, arm), woodDeck, w / 2 + arm / 2 - 0.05, h + 0.06, d / 2 - arm / 2 + 0.05);
    add(g, box(0.2, h, 0.2), mat("woodDark"), w / 2 + arm - 0.2, h / 2, d / 2 - 0.2);
    for (let i = 0; i < 3; i++) add(g, box(w / 3 * 0.94, 0.04, d * 0.96), mat("woodDark"), -w / 2 + ((i + 0.5) * w) / 3, h + 0.14, 0);
    // rails on the outer edges
    add(g, box(w, 0.09, 0.09), railM, 0, h + 0.95, -d / 2 + 0.08);
    add(g, box(0.09, 0.09, d), railM, -w / 2 + 0.08, h + 0.95, 0);
    add(g, box(0.09, 0.09, arm), railM, w / 2 + arm - 0.08, h + 0.95, d / 2 - arm / 2);
    for (const x of [-w * 0.38, -w * 0.12, w * 0.14]) add(g, box(0.1, 1.0, 0.1), mat("woodDark"), x, h + 0.5, -d / 2 + 0.08);
    for (const z of [-d * 0.3, 0, d * 0.3]) add(g, box(0.1, 1.0, 0.1), mat("woodDark"), -w / 2 + 0.08, h + 0.5, z);
    add(g, box(0.1, 1.0, 0.1), mat("woodDark"), w / 2 + arm - 0.08, h + 0.5, d / 2 - 0.1);
    // steps or a ramp on the open side
    if (chance(r, 0.5)) {
      for (let i = 0; i < 3; i++) add(g, box(w * 0.5, 0.1, 0.42), mat("wood"), -w * 0.12, h - i * (h / 3) - h / 6, d / 2 + 0.2 + i * 0.4);
    } else {
      add(g, box(1.3, 0.12, Math.hypot(h, 1.6) + 0.2), mat("wood"), -w * 0.14, h / 2, d / 2 + 0.75, Math.atan2(h, 1.6), 0, 0);
    }
    if (chance(r, 0.6)) crate(g, w * 0.2, h + 0.12, -d * 0.15, 0.6, r());
    if (chance(r, 0.55)) barrel(g, -w * 0.22, h + 0.12, -d * 0.2, pick(r, BARRELS));
    if (chance(r, 0.5)) tankOnRoof(g, 0, 0, 0, 0.01, 0.01, "metal");
  }
  if (chance(r, 0.6)) sandPatch(g, R(r, -1, 1), R(r, 0.4, 1.0), 1.0, v * 277 + 3, "sandDark", 0.2);
  if (chance(r, 0.5)) rubble(g, r, 3, 1.8, ["sandDark", "metal", "rust"]);
  return g;
}

function scrapWallFamily(r, v) {
  const g = new THREE.Group();
  const L = R(r, 4.2, 5.4), h = R(r, 1.4, 2.2), gate = v % 4 === 3;
  const wallN = pick(r, ["rustDark", "metalDark", "sandDark", "woodDark", "olive", "goopDark", "metal", "rust"]);
  const trim = mat(pick(r, TRIMS));
  const capM = mat(pick(r, ROOFS));
  const posts = gate ? [-L / 2 + 0.1, -0.9, 0.9, L / 2 - 0.1] : [-L / 2 + 0.1, -L / 6, L / 6, L / 2 - 0.1];
  for (const x of posts) {
    add(g, box(0.2, h + 0.3, 0.2), mat(pick(r, ["woodDark", "metalDark"])), x, (h + 0.3) / 2, 0, 0, 0, R(r, -0.04, 0.04));
    add(g, box(0.34, 0.18, 0.34), mat("metalDark"), x, 0.09, 0);
  }
  for (let i = 0; i < posts.length - 1; i++) {
    const x0 = posts[i], x1 = posts[i + 1];
    const pw = x1 - x0 - 0.22, px = (x0 + x1) / 2;
    if (gate && i === 1) {
      // gate: two leaves a little open, one hanging off its hinge
      for (const s of [-1, 1]) {
        add(g, box(pw * 0.46, h * 0.86, 0.1), mat(wallN), px + s * pw * 0.24, 0.2 + h * 0.42, s * 0.18, 0, s * 0.35, 0);
        add(g, box(pw * 0.46, 0.12, 0.14), trim, px + s * pw * 0.24, 0.2 + h * 0.72, s * 0.18, 0, s * 0.35, 0);
        add(g, box(pw * 0.46, 0.12, 0.14), trim, px + s * pw * 0.24, 0.2 + h * 0.14, s * 0.18, 0, s * 0.35, 0);
      }
      add(g, box(pw * 0.7, 0.06, 0.06), mat("metalDark"), px, 0.2 + h * 0.5, 0.25);
      add(g, box(0.16, 0.2, 0.12), mat("hazard"), px - 0.2, 0.2 + h * 0.46, 0.32);
      skull(g, 0, 0.2 + h + 0.48, 0.06, 0.9);
      add(g, box(pw + 0.5, 0.16, 0.16), trim, px, h + 0.32, 0);
    } else {
      const ph = h * R(r, 0.72, 1.0);
      add(g, box(pw, ph, 0.12), mat(pick(r, [wallN, pick(r, ["rustDark", "metalDark", "sandDark", "olive"])])), px, 0.2 + ph / 2, 0, 0, 0, R(r, -0.03, 0.03));
      add(g, box(pw + 0.06, 0.1, 0.18), capM, px, 0.2 + ph + 0.03, 0);
      for (let k = -1; k <= 1; k++) add(g, box(0.08, ph - 0.15, 0.16), trim, px + k * pw * 0.3, 0.2 + ph / 2, 0);
      if (chance(r, 0.6)) add(g, box(pw * 0.5, 0.18, 0.05), mat(pick(r, ["hazard", "accent", "rust"])), px, 0.2 + ph * 0.55, 0.09);
      if (chance(r, 0.6)) for (let k = -1; k <= 1; k++) add(g, cone(0.08, 0.34, 5), mat("metal"), px + k * pw * 0.3, 0.2 + ph + 0.24, 0);
    }
  }
  // barbed wire coils along the top of the solid sections
  for (let i = 0; i < 4; i++) add(g, torus(0.22, 0.045, 5, 9), mat("metalDark"), -L * 0.36 + i * L * 0.24, h + 0.38, 0, Math.PI / 2, 0, 0);
  // tyres, drums, sandbags, goop at the base
  if (chance(r, 0.6)) {
    tyre(g, R(r, -L * 0.4, L * 0.4), 0.2, 0.42, 0.4, Math.PI / 2, 0, 0);
    tyre(g, R(r, -L * 0.4, L * 0.4), 0.2, -0.42, 0.4, Math.PI / 2, 0, 0);
  }
  if (chance(r, 0.6)) barrel(g, R(r, -L * 0.4, L * 0.4), 0.52, pick(r, BARRELS));
  if (chance(r, 0.5)) pileBags(g, r, R(r, -L * 0.3, L * 0.3));
  if (chance(r, 0.6)) rubble(g, r, 4, L * 0.45, ["sandDark", "metal", "rust", "sand"]);
  if (chance(r, 0.45)) goopBlob(g, R(r, -L * 0.4, L * 0.4), R(r, 0.6, 0.9), 0.36, v * 281 + 31);
  if (chance(r, 0.5)) sandPatch(g, R(r, -L * 0.35, L * 0.35), 0.55, 0.95, v * 283 + 1, "sandDark", 0.2);
  return g;
}

function pileBags(g, r, x) {
  for (let i = 0; i < 3; i++) {
    add(g, box(0.68, 0.28, 0.42), mat(i % 2 ? "fabric" : "sandDark"), x + i * 0.66, 0.14, 0.5, 0, 0.08 * i, 0);
    if (i % 2 === 0) add(g, box(0.68, 0.28, 0.42), mat("fabric"), x + i * 0.66 + 0.2, 0.42, 0.5, 0, -0.06, 0);
  }
}

function craneFamily(r, v) {
  const g = new THREE.Group();
  const trim = mat(pick(r, TRIMS));
  const bodyN = pick(r, ["rust", "accent", "hazard", "olive", "metalDark", "sandDark"]);
  const bodyM = mat(bodyN);
  const mastH = R(r, 3.0, 4.0), bx = -1.4;
  // crawler tracks / base blocks
  for (const s of [-1, 1]) {
    add(g, box(2.6, 0.6, 0.5), mat("metalDark"), bx, 0.36, s * 0.75);
    for (const e of [-1, 1]) add(g, cyl(0.32, 0.32, 0.54, 10), mat("rubber"), bx + e * 1.0, 0.36, s * 0.75, 0, 0, Math.PI / 2);
    add(g, box(2.0, 0.14, 0.56), mat("metal"), bx, 0.68, s * 0.75);
  }
  add(g, box(2.0, 0.36, 1.4), trim, bx, 0.82, 0);
  // cab with glass and hazard stripes
  add(g, box(1.5, 1.3, 1.5), bodyM, bx + 0.1, 1.65, 0);
  add(g, box(1.1, 0.5, 1.54), mat("glass"), bx + 0.1, 1.85, 0);
  add(g, box(0.08, 0.46, 1.2), mat("glass"), bx + 0.86, 1.85, 0);
  add(g, box(1.7, 0.12, 1.7), trim, bx + 0.1, 2.36, 0);
  add(g, box(1.52, 0.2, 1.54), mat("hazard"), bx + 0.1, 1.08, 0);
  add(g, cyl(0.09, 0.09, 1.0, 6), mat("metalDark"), bx - 0.55, 2.85, 0.4);
  add(g, cyl(0.16, 0.11, 0.18, 6), mat("rust"), bx - 0.55, 3.38, 0.4);
  // counterweight block at the back
  add(g, box(0.7, 0.8, 1.4), mat("sandDark"), bx - 0.95, 1.5, 0);
  // lattice mast
  const mx = bx + 0.25;
  for (const sx of [-0.3, 0.3]) for (const sz of [-0.3, 0.3]) add(g, box(0.1, mastH, 0.1), trim, mx + sx, 2.3 + mastH / 2, sz);
  for (let i = 0; i <= 4; i++) {
    const y = 2.4 + i * (mastH / 4);
    add(g, box(0.68, 0.07, 0.07), trim, mx, y, 0.3);
    add(g, box(0.68, 0.07, 0.07), trim, mx, y, -0.3);
    add(g, box(0.07, 0.07, 0.68), trim, mx + 0.3, y, 0);
    add(g, box(0.07, 0.07, 0.68), trim, mx - 0.3, y, 0);
    if (i < 4) {
      add(g, box(0.07, mastH / 4 * 1.2, 0.07), mat("metalDark"), mx, y + mastH / 8, 0.31, 0, 0, 0.6);
      add(g, box(0.07, mastH / 4 * 1.2, 0.07), mat("metalDark"), mx, y + mastH / 8, -0.31, 0, 0, -0.6);
    }
  }
  const topY = 2.3 + mastH;
  // boom: lattice beam angled up, reaching away over the scrap
  const bl = R(r, 3.2, 4.0);
  const boom = new THREE.Group();
  boom.position.set(mx, topY - 0.1, 0);
  boom.rotation.z = R(r, 0.42, 0.62);
  add(boom, box(bl, 0.16, 0.16), bodyM, bl / 2, 0.26, 0.24);
  add(boom, box(bl, 0.16, 0.16), bodyM, bl / 2, 0.26, -0.24);
  add(boom, box(bl, 0.16, 0.16), bodyM, bl / 2, -0.26, 0.24);
  add(boom, box(bl, 0.16, 0.16), bodyM, bl / 2, -0.26, -0.24);
  for (let i = 0; i <= 5; i++) {
    const x = (i / 5) * bl;
    add(boom, box(0.08, 0.62, 0.08), trim, x, 0, 0.24);
    add(boom, box(0.08, 0.62, 0.08), trim, x, 0, -0.24);
    add(boom, box(0.08, 0.08, 0.6), trim, x, 0.26, 0);
    add(boom, box(0.08, 0.08, 0.6), trim, x, -0.26, 0);
    if (i < 5) add(boom, box(bl / 5 * 1.15, 0.07, 0.07), mat("metalDark"), x + bl / 10, 0.26, 0.3, 0, 0, 0.6);
  }
  add(boom, box(0.5, 0.5, 0.7), trim, bl, 0, 0);
  add(boom, cyl(0.16, 0.16, 0.7, 8), mat("hazard"), bl, 0, 0, Math.PI / 2, 0, 0);
  g.add(boom);
  // cable, hook/magnet and hanging scrap load
  const tipX = mx + Math.cos(boom.rotation.z) * (bl - 0.1);
  const tipY = topY - 0.1 + Math.sin(boom.rotation.z) * (bl - 0.1);
  const drop = R(r, 1.4, 2.6);
  add(g, box(0.04, drop, 0.04), mat("rubber"), tipX, tipY - drop / 2 - 0.1, 0);
  const load = chance(r, 0.5) ? "magnet" : "hook";
  if (load === "magnet") {
    add(g, cyl(0.5, 0.5, 0.26, 10), mat("metal"), tipX, tipY - drop - 0.2, 0);
    add(g, cyl(0.52, 0.52, 0.12, 10), mat("hazard"), tipX, tipY - drop - 0.12, 0);
    // carried scrap: a crushed car shell and a drum stuck to the magnet
    add(g, box(1.2, 0.5, 1.3), mat(pick(r, ["rust", "accent", "olive", "goopDark"])), tipX, Math.max(0.5, tipY - drop - 0.75), 0.05, 0.15, 0.3, 0.12);
    add(g, box(0.8, 0.34, 1.0), mat("glass"), tipX - 0.06, Math.max(0.84, tipY - drop - 0.64), 0.1, 0.15, 0.3, 0.12);
  } else {
    add(g, torus(0.2, 0.06, 5, 10), mat("metalDark"), tipX, tipY - drop - 0.16, 0);
    add(g, box(0.12, 0.5, 0.12), mat("metal"), tipX, tipY - drop - 0.46, 0);
    add(g, box(0.7, 0.12, 0.12), mat("metal"), tipX, tipY - drop - 0.7, 0, 0, 0, 0.5);
    add(g, box(0.12, 0.7, 0.7), mat("rustDark"), tipX + 0.3, tipY - drop - 1.05, 0);
    if (chance(r, 0.5)) crate(g, tipX + 0.26, Math.max(0.2, tipY - drop - 1.6), 0.1, 0.5, r());
  }
  // tie rods from the mast top to the boom
  add(g, box(0.06, 0.06, Math.hypot(bl * 0.5, 0.9), 0), mat("metalDark"), mx + bl * 0.2, topY + 0.5, 0.25, 0, 0, 0);
  add(g, box(0.06, 0.06, 0.06), mat("metalDark"), mx - 0.4, topY + 0.2, 0.25);
  // ground clutter under the crane
  rubble(g, r, 5, 2.2, ["sandDark", "metal", "rust"]);
  if (chance(r, 0.6)) barrel(g, R(r, -2.4, 0.5), 1.02, pick(r, BARRELS), chance(r, 0.4), 0.6);
  if (chance(r, 0.5)) crate(g, R(r, -2.2, 0.5), 0, 1.05, R(r, 0.55, 0.7), r() * 0.6);
  if (chance(r, 0.5)) sandPatch(g, R(r, -1.4, 0.8), 0.4, 1.2, v * 293 + 3, "sandDark", 0.2);
  if (chance(r, 0.35)) goopBlob(g, R(r, -1.6, 0.8), 0.9, 0.36, v * 307 + 1);
  return g;
}

export const BUILD_FAMILIES_D = [
  { key: "bld_camp", name: "Camp", cat: "Buildings", weight: 14, build: campFamily },
  { key: "bld_bridge", name: "Bridge", cat: "Buildings", weight: 14, build: genBridge },
  { key: "bld_platform", name: "Platform", cat: "Buildings", weight: 12, build: platformFamily },
  { key: "bld_scrapwall", name: "Scrap Wall", cat: "Buildings", weight: 10, build: scrapWallFamily },
  { key: "bld_crane", name: "Scrap Crane", cat: "Buildings", weight: 8, build: craneFamily },
];
