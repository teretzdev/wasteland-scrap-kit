import * as THREE from "three";
import { mat, goopMat, jitterGeometry, rng } from "./materials.js";
import { add, box, cyl, cone, ico, torus, sph, pick, R, chance, crate, barrel, rubble, sandPatch, tyre, goopBlob, awning, skull, door, windowBox, signBoard, tankOnRoof, corrugated } from "./gen-helpers.js";

// Buildings batch: missing rows from catalog group 5 (buildings and large structures).

// ---------- 6. Bar entrance ----------

export function barEntrance() {
  const g = new THREE.Group();
  const r = rng(4101);
  add(g, box(7.2, 0.16, 5.0), mat("sandDark"), 0, 0.08, 0);
  // back and side walls
  add(g, box(6.6, 3.2, 0.24), mat("rustDark"), 0, 1.76, -2.2);
  corrugated(g, 4.6, 3.2, 0.22, -3.3, 1.76, 0, "rust", "metalDark", Math.PI / 2);
  corrugated(g, 4.6, 3.2, 0.22, 3.3, 1.76, 0, "rustDark", "metalDark", Math.PI / 2);
  // front wall with a wide open doorway
  corrugated(g, 2.0, 3.2, 0.2, -2.15, 1.76, 2.15, "rustDark", "metalDark");
  corrugated(g, 2.0, 3.2, 0.2, 2.15, 1.76, 2.15, "rust", "metalDark");
  add(g, box(2.7, 0.9, 0.36), mat("rustDark"), 0, 2.95, 2.15);
  add(g, box(0.32, 2.36, 0.4), mat("metalDark"), -1.2, 1.34, 2.15);
  add(g, box(0.32, 2.36, 0.4), mat("metalDark"), 1.2, 1.34, 2.15);
  // roof and ribs
  add(g, box(7.2, 0.18, 5.4), mat("rust"), 0, 3.46, 0, 0, 0, 0.02);
  for (let i = -3; i <= 3; i++) add(g, box(0.14, 0.1, 5.3), mat("metalDark"), i * 0.92, 3.58, 0, 0, 0, 0.02);
  // roof sign with two posts
  signBoard(g, 0, 4.25, 2.35, 3.6, 1.0, r, { skull: true });
  for (const x of [-1.5, 1.5]) add(g, box(0.1, 0.8, 0.1), mat("metalDark"), x, 3.86, 2.35);
  // awning over the entrance
  awning(g, 0, 3.15, 2.55, 3.2, r, 1.0, ["accent", "fabric"]);
  // side door on the right panel
  door(g, 2.15, 0.16, 2.3, 0.85, 1.9, r, "woodDark");
  // interior: bar counter, shelves, bottles, lamp
  add(g, box(3.6, 0.92, 0.7), mat("wood"), 0, 0.62, -1.15);
  add(g, box(3.86, 0.14, 0.96), mat("woodDark"), 0, 1.14, -1.15);
  add(g, box(3.72, 0.06, 0.1), mat("hazard"), 0, 0.98, -0.82);
  for (const y of [1.55, 2.05, 2.55]) {
    add(g, box(3.6, 0.07, 0.36), mat("woodDark"), -0.4, y, -1.95);
    for (let i = 0; i < 8; i++) {
      if (chance(r, 0.15)) continue;
      const bx = -2.0 + i * 0.46;
      const m = mat(pick(r, ["goopDark", "olive", "accent", "goop", "glass", "rust"]));
      const bh = R(r, 0.22, 0.36);
      add(g, cyl(0.06, 0.07, bh, 6), m, bx, y + 0.05 + bh / 2, -1.95);
      add(g, cyl(0.025, 0.03, 0.12, 5), m, bx, y + 0.05 + bh + 0.05, -1.95);
    }
  }
  add(g, cyl(0.03, 0.03, 0.6, 5), mat("metalDark"), 0, 3.0, 0.2);
  add(g, cone(0.34, 0.3, 8), mat("hazard"), 0, 2.66, 0.2);
  // stools at the counter
  for (const x of [-1.1, 0, 1.1]) {
    add(g, cyl(0.24, 0.24, 0.1, 8), mat(pick(r, ["accent", "rust", "olive"])), x, 0.72, -0.35);
    add(g, cyl(0.05, 0.05, 0.6, 6), mat("metalDark"), x, 0.4, -0.35);
  }
  // outside: barrels, crate, tyre, skull pole
  barrel(g, -3.0, 3.0, "accent");
  barrel(g, -3.6, 2.3, "rust");
  crate(g, 3.0, 0.16, 3.0, 0.6, 0.35);
  crate(g, 3.5, 0.16, 2.4, 0.45, 0.9, "woodDark");
  tyre(g, -2.5, 0.2, 2.6, 0.36);
  add(g, cyl(0.06, 0.07, 2.2, 6), mat("woodDark"), 3.7, 1.1, 1.6);
  skull(g, 3.7, 2.35, 1.6, 0.7);
  return g;
}

// ---------- 7. Scrap building A (tall) ----------

export function scrapBuildingA() {
  const g = new THREE.Group();
  const r = rng(4202);
  add(g, box(4.0, 0.2, 3.6), mat("metalDark"), 0, 0.1, 0);
  add(g, box(3.8, 8.2, 3.4), mat("rustDark"), 0, 4.3, 0);
  for (const y of [2.9, 5.6, 8.3]) add(g, box(4.0, 0.2, 3.6), mat("metalDark"), 0, y, 0);
  // corrugated patches
  corrugated(g, 1.1, 2.3, 0.08, 1.2, 1.65, 1.74, "rust", "metalDark");
  corrugated(g, 1.1, 2.3, 0.08, -1.2, 4.35, 1.74, "metal", "metalDark");
  corrugated(g, 1.0, 2.1, 0.08, -0.9, 7.05, 1.74, "rust", "metalDark");
  // front door and windows
  door(g, -0.9, 0.2, 1.76, 1.0, 2.0, r, "woodDark");
  windowBox(g, 0.8, 1.85, 1.74, 0.9, 0.8, r, { bars: true });
  windowBox(g, -0.9, 4.5, 1.74, 0.9, 0.9, r, { boarded: true });
  windowBox(g, 0.8, 4.5, 1.74, 0.9, 0.9, r);
  windowBox(g, 0, 7.1, 1.74, 1.2, 0.9, r, { bars: true });
  // side windows
  windowBox(g, 1.92, 4.5, 0, 0.8, 0.8, r, { ry: Math.PI / 2 });
  windowBox(g, -1.92, 7.1, 0.3, 0.8, 0.8, r, { ry: Math.PI / 2, boarded: true });
  windowBox(g, 1.92, 7.1, -0.3, 0.8, 0.8, r, { ry: Math.PI / 2, bars: true });
  // balcony on the second floor
  add(g, box(2.4, 0.12, 0.9), mat("woodDark"), 0.2, 3.2, 2.15);
  for (const x of [-0.85, 0.2, 1.25]) add(g, box(0.08, 0.9, 0.08), mat("metal"), x, 3.72, 2.58);
  add(g, box(2.4, 0.08, 0.08), mat("metal"), 0.2, 4.18, 2.58);
  // roof: deck, tank, antenna, railing
  add(g, box(4.0, 0.16, 3.6), mat("rust"), 0, 8.52, 0);
  tankOnRoof(g, -0.9, 8.6, -0.5, 0.72, 1.5, "olive");
  add(g, cyl(0.05, 0.05, 3.0, 6), mat("metal"), 1.3, 10.1, -0.7);
  add(g, box(1.0, 0.06, 0.06), mat("metal"), 1.3, 10.8, -0.7);
  add(g, box(0.7, 0.06, 0.06), mat("metal"), 1.3, 11.3, -0.7);
  for (let i = 0; i < 4; i++) add(g, box(0.06, 0.7, 0.06), mat("metalDark"), 1.85, 8.95, -1.55 + i * 1.03);
  add(g, box(0.08, 0.07, 3.1), mat("metalDark"), 1.85, 9.32, 0);
  // side pipe and wall sign
  add(g, cyl(0.1, 0.1, 8.0, 6), mat("metalDark"), 2.0, 4.3, -1.2);
  signBoard(g, 0.15, 5.85, 1.76, 1.5, 0.5, r, {});
  // base clutter
  barrel(g, 2.9, 1.8, "rust");
  crate(g, -2.9, 0.2, 1.9, 0.55, 0.4);
  rubble(g, r, 5, 2.6);
  return g;
}

// ---------- 8. Scrap building B (low) ----------

export function scrapBuildingB() {
  const g = new THREE.Group();
  const r = rng(4303);
  add(g, box(5.8, 0.18, 4.2), mat("sandDark"), 0, 0.09, 0);
  add(g, box(5.4, 2.9, 3.4), mat("metal"), 0, 1.63, -0.1);
  corrugated(g, 1.3, 2.9, 0.16, -2.0, 1.63, 1.62, "rustDark", "metalDark");
  corrugated(g, 1.3, 2.9, 0.16, 2.0, 1.63, 1.62, "rust", "metalDark");
  // rolled shutter over the open shop front and a serving counter
  for (let i = 0; i < 4; i++) add(g, box(2.6, 0.15, 0.2), mat(i % 2 ? "metal" : "metalDark"), 0, 2.62 + i * 0.16, 1.66);
  add(g, box(2.7, 0.5, 0.5), mat("woodDark"), 0, 1.05, 1.5);
  add(g, box(2.9, 0.12, 0.62), mat("wood"), 0, 1.35, 1.52);
  for (let i = 0; i < 5; i++) {
    add(g, box(0.34, 0.26, 0.3), mat(pick(r, ["accent", "olive", "goopDark", "rust", "cream"])), -1.0 + i * 0.5, 1.55, 1.5, 0, R(r, -0.3, 0.3), 0);
  }
  // slanted ribbed roof
  add(g, box(6.0, 0.16, 4.0), mat("rustDark"), 0, 3.16, -0.1, 0.06, 0, 0.02);
  for (let i = -3; i <= 3; i++) add(g, box(0.13, 0.09, 3.9), mat("metalDark"), i * 0.86, 3.28, -0.1, 0.06, 0, 0.02);
  awning(g, 0, 2.95, 2.05, 2.8, r, 1.0, ["accent", "fabric"]);
  signBoard(g, 0, 3.98, 1.6, 2.6, 0.72, r, {});
  // roof tank, chimney pipe, side window and door
  add(g, cyl(0.42, 0.42, 1.1, 10), mat("olive"), 2.35, 3.75, -1.1);
  add(g, cyl(0.12, 0.12, 2.2, 6), mat("metalDark"), -2.3, 4.1, -1.2);
  windowBox(g, 2.72, 1.9, -0.4, 0.7, 0.7, r, { ry: Math.PI / 2, bars: true });
  door(g, -2.0, 0.18, 1.76, 0.8, 1.9, r, "wood");
  // outside goods
  crate(g, 2.8, 0.18, 2.3, 0.65, 0.4);
  crate(g, 3.4, 0.18, 1.55, 0.5, 0.9, "woodDark");
  barrel(g, -3.0, 2.4, "rust");
  barrel(g, -3.5, 1.7, "olive");
  tyre(g, 3.15, 0.2, 1.0, 0.36);
  rubble(g, r, 4, 2.8);
  return g;
}

// ---------- 9. Scrap building C (corner) ----------

export function scrapBuildingC() {
  const g = new THREE.Group();
  const r = rng(4404);
  // two slab pads for the L shape
  add(g, box(3.8, 0.2, 6.4), mat("metalDark"), -1.7, 0.1, 0);
  add(g, box(4.8, 0.2, 3.6), mat("metalDark"), 1.4, 0.1, -1.4);
  // tall wing and low wing
  add(g, box(3.2, 6.6, 6.0), mat("rustDark"), -1.7, 3.5, 0);
  add(g, box(4.4, 4.4, 3.2), mat("olive"), 1.3, 2.4, -1.4);
  for (const y of [2.4, 4.6, 6.8]) add(g, box(3.4, 0.18, 6.2), mat("metalDark"), -1.7, y, 0);
  add(g, box(4.6, 0.18, 3.4), mat("metalDark"), 1.3, 4.64, -1.4);
  add(g, box(3.5, 0.16, 6.3), mat("rust"), -1.7, 6.95, 0);
  add(g, box(4.7, 0.16, 3.5), mat("rust"), 1.3, 4.78, -1.4);
  // corrugated panels
  corrugated(g, 1.3, 1.9, 0.08, -2.4, 1.5, 3.03, "rust", "metalDark");
  corrugated(g, 1.3, 1.9, 0.08, -1.0, 3.8, 3.03, "metal", "metalDark");
  corrugated(g, 1.3, 1.8, 0.08, 2.4, 1.4, 0.23, "rustDark", "metalDark");
  // windows and doors
  windowBox(g, -2.4, 3.8, 3.03, 0.8, 0.8, r, { boarded: true });
  windowBox(g, -1.0, 1.55, 3.03, 0.8, 0.8, r, { bars: true });
  windowBox(g, -1.0, 6.05, 3.03, 0.9, 0.8, r);
  windowBox(g, -3.33, 3.8, 0, 0.9, 0.8, r, { ry: Math.PI / 2, bars: true });
  windowBox(g, -3.33, 6.05, -1.2, 0.8, 0.8, r, { ry: Math.PI / 2 });
  windowBox(g, 2.4, 3.0, 0.23, 0.9, 0.8, r);
  windowBox(g, 3.53, 3.0, -1.4, 0.8, 0.8, r, { ry: Math.PI / 2, boarded: true });
  door(g, -1.0, 0.2, 3.05, 0.9, 1.9, r, "woodDark");
  door(g, 0.5, 0.2, 0.25, 1.2, 2.1, r, "rust");
  // balcony on the tall front
  add(g, box(2.2, 0.12, 0.85), mat("woodDark"), -2.2, 2.6, 3.45);
  for (const x of [-3.1, -2.2, -1.3]) add(g, box(0.08, 0.85, 0.08), mat("metal"), x, 3.08, 3.85);
  add(g, box(2.2, 0.08, 0.08), mat("metal"), -2.2, 3.5, 3.85);
  // roof details: tank, antenna, sign
  tankOnRoof(g, -2.2, 7.03, -1.5, 0.68, 1.4, "rust");
  add(g, cyl(0.05, 0.05, 2.6, 6), mat("metal"), -0.7, 8.3, -2.4);
  add(g, box(0.9, 0.06, 0.06), mat("metal"), -0.7, 8.9, -2.4);
  signBoard(g, -1.7, 5.75, 3.03, 1.7, 0.6, r, { skull: true });
  add(g, cyl(0.11, 0.11, 4.2, 6), mat("metalDark"), 0.4, 2.3, 0.05);
  // base clutter
  crate(g, 2.9, 0.2, 0.6, 0.6, 0.5);
  crate(g, 3.4, 0.2, -0.1, 0.45, 0.2, "woodDark");
  barrel(g, 0.4, 0.9, "accent");
  rubble(g, r, 6, 3.0);
  return g;
}

// ---------- 10. Fight pit ----------

export function fightPit() {
  const g = new THREE.Group();
  const r = rng(4505);
  const RING = 3.5;
  add(g, cyl(RING, RING, 0.12, 20), mat("sandDark"), 0, 0.06, 0);
  add(g, cyl(RING * 0.72, RING * 0.74, 0.06, 20), mat("sand"), 0, 0.13, 0);
  // ring wall made of stacked scrap, with a gate gap at the front
  const N = 14;
  for (let i = 0; i < N; i++) {
    if (i === 0 || i === N - 1) continue;
    const a = (i / N) * Math.PI * 2;
    const x = Math.sin(a) * RING;
    const z = Math.cos(a) * RING;
    const m = pick(r, ["rust", "rustDark", "metal", "metalDark"]);
    add(g, box(1.15, R(r, 1.0, 1.5), 0.5), mat(m), x, 0.62, z, 0, a, R(r, -0.08, 0.08));
    add(g, box(1.25, 0.18, 0.64), mat("metalDark"), x, R(r, 1.28, 1.5), z, 0, a, 0);
    if (chance(r, 0.45)) add(g, box(0.5, 0.7, 0.42), mat(pick(r, ["rust", "metal"])), x * 1.03, R(r, 1.55, 1.8), z, 0, a + 0.4, R(r, -0.3, 0.3));
  }
  // gate posts with skulls and a top beam
  for (const s of [-1, 1]) {
    const x = Math.sin(((s < 0 ? -1 : 1) * Math.PI * 2) / N) * RING;
    const z = Math.cos((Math.PI * 2) / N) * RING;
    add(g, box(0.46, 2.7, 0.46), mat("woodDark"), s * 0.85, 1.35, 3.15);
    skull(g, s * 0.85, 2.95, 3.15, 0.85);
  }
  add(g, box(2.4, 0.2, 0.34), mat("woodDark"), 0, 2.6, 3.15);
  for (let i = 0; i < 5; i++) add(g, cone(0.09, 0.4, 4), mat("rustDark"), -0.9 + i * 0.45, 2.95, 3.15);
  // six tall posts around the ring with skulls, spikes and banners
  for (let i = 0; i < 6; i++) {
    const a = Math.PI / 6 + (i / 6) * Math.PI * 2;
    const x = Math.sin(a) * (RING + 0.55);
    const z = Math.cos(a) * (RING + 0.55);
    add(g, box(0.26, 2.9, 0.26), mat("woodDark"), x, 1.45, z);
    add(g, cone(0.2, 0.6, 5), mat("rustDark"), x, 3.2, z);
    if (i % 2 === 0) skull(g, x, 2.3, z, 0.75);
    else {
      add(g, box(0.08, 1.0, 0.7), mat(pick(r, ["accent", "fabric", "goopDark"])), x, 2.1, z);
    }
  }
  // tyres on the wall rim, bone spikes, torch buckets and a weapon rack
  for (let i = 0; i < 5; i++) {
    const a = -1.9 + i * 0.55;
    tyre(g, Math.sin(a) * (RING - 0.15), 0.5, Math.cos(a) * (RING - 0.15), 0.4, 0.3, a, 0.4);
  }
  for (const [a, s] of [[1.2, 0.9], [2.2, -0.8], [-1.4, 0.8]]) {
    add(g, cyl(0.1, 0.14, 1.3, 5), mat("bone"), Math.sin(a) * (RING - 0.4), 1.9, Math.cos(a) * (RING - 0.4), 0.5, 0, s);
  }
  for (const a of [2.7, -2.7]) {
    add(g, cyl(0.26, 0.2, 0.5, 8), mat("metalDark"), Math.sin(a) * (RING + 1.3), 0.25, Math.cos(a) * (RING + 1.3));
    add(g, cone(0.2, 0.6, 6), mat("accent"), Math.sin(a) * (RING + 1.3), 0.75, Math.cos(a) * (RING + 1.3));
    add(g, ico(0.12, 0), mat("hazard"), Math.sin(a) * (RING + 1.3), 1.08, Math.cos(a) * (RING + 1.3));
  }
  // scrap greebles, crates and blood-red sand patch inside
  add(g, box(1.4, 0.06, 0.9), mat("rustDark"), 0.6, 0.18, -0.4, 0, 0.4, 0);
  crate(g, -3.9, 0.05, 2.2, 0.5, 0.5);
  rubble(g, r, 7, 4.0);
  return g;
}

// ---------- 11. Refinery ----------

export function refinery() {
  const g = new THREE.Group();
  const r = rng(4606);
  add(g, box(8.2, 0.2, 5.2), mat("sandDark"), 0, 0.1, 0);
  // main storage tanks
  tankOnRoof(g, -2.5, 0.2, -0.6, 1.15, 3.6, "rust");
  tankOnRoof(g, 0.4, 0.2, -0.9, 0.95, 2.9, "olive");
  add(g, cyl(1.18, 1.18, 0.3, 14), mat("hazard"), -2.5, 1.5, -0.6);
  add(g, cyl(0.98, 0.98, 0.24, 14), mat("hazard"), 0.4, 1.45, -0.9);
  // pipes linking the tanks
  add(g, cyl(0.12, 0.12, 1.7, 8), mat("metal"), -1.15, 1.25, -0.7, 0, 0, Math.PI / 2);
  add(g, cyl(0.1, 0.1, 2.2, 8), mat("metalDark"), 1.85, 1.05, -0.8, 0, 0, Math.PI / 2);
  add(g, cyl(0.14, 0.14, 3.0, 8), mat("metalDark"), 2.95, 1.8, -0.9);
  // flare stack
  add(g, cyl(0.16, 0.3, 5.6, 8), mat("metalDark"), 2.9, 3.0, -1.7);
  add(g, torus(0.36, 0.08, 6, 10), mat("metal"), 2.9, 5.75, -1.7, Math.PI / 2, 0, 0);
  add(g, ico(0.36, 0), mat("accent"), 2.9, 6.12, -1.7);
  add(g, cone(0.22, 0.75, 6), mat("hazard"), 2.9, 6.55, -1.7);
  for (const s of [-1, 1]) add(g, box(0.1, 2.8, 0.1), mat("metal"), 2.9 + s * 0.42, 1.6, -1.7, 0, 0, s * 0.1);
  // control hut with roof, window and door
  add(g, box(2.2, 1.9, 1.8), mat("metal"), -0.6, 1.15, 1.45);
  add(g, box(2.6, 0.16, 2.2), mat("rustDark"), -0.6, 2.2, 1.45, 0.08, 0, 0.04);
  windowBox(g, -0.95, 1.55, 2.37, 0.7, 0.55, r);
  door(g, -0.1, 0.2, 2.37, 0.6, 1.3, r, "rust");
  // pump drum with lever pipe
  add(g, cyl(0.55, 0.55, 1.3, 10), mat("metal"), 2.2, 0.85, 1.2);
  add(g, torus(0.57, 0.07, 5, 12), mat("metalDark"), 2.2, 1.25, 1.2, Math.PI / 2, 0, 0);
  add(g, cyl(0.08, 0.08, 1.4, 6), mat("accent"), 2.2, 1.6, 1.2, 0, 0, 0.4);
  // ladder on the main tank
  for (const s of [-1, 1]) add(g, box(0.06, 3.4, 0.06), mat("metalDark"), -3.55 + s * 0.17, 1.9, 0.5);
  for (let i = 0; i < 6; i++) add(g, box(0.46, 0.05, 0.05), mat("metalDark"), -3.55, 0.5 + i * 0.55, 0.5);
  // goop leak, barrels and crates
  add(g, box(0.7, 0.06, 1.2), goopMat(), 1.1, 0.05, 0.6);
  goopBlob(g, 1.2, 0.5, 0.55, 61);
  barrel(g, -1.2, 1.0, "accent");
  barrel(g, -1.85, 1.35, "rust");
  barrel(g, 0.5, 2.1, "olive", true, 0.6);
  crate(g, 3.4, 0.2, 1.7, 0.55, 0.4);
  return g;
}

// ---------- 12. Sewer block ----------

export function sewerBlock() {
  const g = new THREE.Group();
  const r = rng(4707);
  add(g, box(4.6, 2.8, 2.4), mat("sandDark"), 0, 1.4, 0);
  add(g, box(4.9, 0.26, 2.7), mat("cream"), 0, 2.86, 0);
  // pipe mouth: rim, dark inside, pipe barrel, grate bars
  add(g, cyl(0.88, 0.88, 1.3, 14), mat("metalDark"), 0, 1.15, 0.62, Math.PI / 2, 0, 0);
  add(g, cyl(0.8, 0.8, 0.1, 14), mat("glass"), 0, 1.15, 1.24, Math.PI / 2, 0, 0);
  add(g, torus(1.0, 0.26, 8, 16), mat("cream"), 0, 1.15, 1.22);
  for (let i = -2; i <= 2; i++) add(g, box(0.12, 1.7, 0.12), mat("metalDark"), i * 0.32, 1.15, 1.36);
  // goop spill out of the pipe
  add(g, box(0.95, 0.07, 1.1), goopMat(), 0, 0.045, 1.9);
  goopBlob(g, 0.1, 2.4, 0.62, 71);
  add(g, ico(0.16, 0), mat("goop"), -0.3, 0.75, 1.75);
  // pipes on top and a valve wheel
  add(g, cyl(0.22, 0.22, 3.4, 8), mat("metalDark"), -0.4, 3.3, 0);
  add(g, cyl(0.16, 0.16, 2.6, 8), mat("metal"), 1.2, 3.25, 0.3, 0, 0, Math.PI / 2);
  add(g, torus(0.3, 0.05, 5, 10), mat("hazard"), -1.75, 3.3, 0, 0, Math.PI / 2, 0);
  add(g, cyl(0.3, 0.3, 0.5, 8), mat("metalDark"), 1.7, 3.25, -0.6);
  // broken top corner, rust streaks and side patches
  add(g, jitterGeometry(ico(0.55, 0), 0.2, 4707), mat("sandDark"), -2.0, 2.55, 0.8);
  for (const x of [-1.5, -0.45, 1.4, 2.0]) add(g, box(0.16, R(r, 0.8, 2.0), 0.06), mat("rustDark"), x, 1.6, 1.22);
  add(g, box(0.6, 0.5, 0.06), mat("rust"), 1.75, 2.05, 1.22);
  // ladder rungs on the left side and a skull pole
  for (let i = 0; i < 4; i++) add(g, box(0.5, 0.07, 0.08), mat("metalDark"), -2.35, 0.6 + i * 0.6, 0.6);
  add(g, cyl(0.06, 0.07, 2.2, 6), mat("woodDark"), 2.9, 1.1, 1.5);
  skull(g, 2.9, 2.35, 1.5, 0.75);
  rubble(g, r, 5, 2.6);
  return g;
}

// ---------- 13. Shed ----------

export function shed() {
  const g = new THREE.Group();
  const r = rng(4808);
  add(g, box(2.9, 0.14, 2.9), mat("sandDark"), 0, 0.07, 0);
  corrugated(g, 2.6, 2.2, 0.16, 0, 1.24, -1.2, "rustDark", "metalDark");
  corrugated(g, 2.6, 2.2, 0.14, -1.3, 1.24, 0, "metal", "metalDark", Math.PI / 2);
  corrugated(g, 2.6, 2.2, 0.14, 1.3, 1.24, 0, "rust", "metalDark", Math.PI / 2);
  // front wall split around the door gap
  corrugated(g, 0.85, 2.2, 0.14, -0.875, 1.24, 1.18, "rust", "metalDark");
  corrugated(g, 0.85, 2.2, 0.14, 0.875, 1.24, 1.18, "rustDark", "metalDark");
  add(g, box(1.1, 0.3, 0.2), mat("metalDark"), 0, 2.19, 1.18);
  add(g, box(0.1, 2.0, 0.16), mat("metalDark"), -0.48, 1.1, 1.18);
  add(g, box(0.1, 2.0, 0.16), mat("metalDark"), 0.48, 1.1, 1.18);
  // door left ajar
  add(g, box(0.8, 1.84, 0.08), mat("wood"), 0.22, 1.06, 1.36, 0, 0.55, 0);
  add(g, ico(0.06, 0), mat("hazard"), 0.5, 1.05, 1.5);
  // slanted ribbed tin roof
  add(g, box(3.2, 0.12, 3.2), mat("rustDark"), 0, 2.44, 0, 0.12, 0, 0.05);
  for (let i = -3; i <= 3; i++) add(g, box(0.13, 0.08, 3.1), mat("metalDark"), i * 0.48, 2.53, 0, 0.12, 0, 0.05);
  windowBox(g, 0.875, 1.62, 1.27, 0.55, 0.5, r, { boarded: true });
  // stove pipe
  add(g, cyl(0.11, 0.11, 1.3, 7), mat("metalDark"), -0.85, 3.0, -0.7);
  add(g, cyl(0.2, 0.14, 0.18, 7), mat("rust"), -0.85, 3.68, -0.7);
  // junk around the shed
  crate(g, 1.85, 0.12, 1.75, 0.55, 0.3);
  barrel(g, -1.95, 1.75, "olive");
  tyre(g, 1.9, 0.18, 0.9, 0.36, 0, 0, 1.25);
  add(g, cyl(0.2, 0.16, 0.34, 8), mat("metal"), -1.8, 0.29, 0.5);
  add(g, cyl(0.03, 0.03, 1.4, 5), mat("woodDark"), -1.8, 0.7, 0.5, 0, 0, 0.16);
  rubble(g, r, 4, 2.2);
  return g;
}

// ---------- 14. Shipping container home ----------

export function containerHome() {
  const g = new THREE.Group();
  const r = rng(4909);
  const L = 6.0, D = 2.5, H = 2.4, base = 0.16;
  add(g, box(L + 0.2, base, D + 0.2), mat("metalDark"), 0, base / 2, 0);
  add(g, box(L + 0.1, 0.14, D + 0.1), mat("metalDark"), 0, base + H + 0.07, 0);
  // container walls: back and both ends; the long front side is cut open
  corrugated(g, L, H, 0.12, 0, base + H / 2, -D / 2 + 0.06, "olive", "metalDark");
  corrugated(g, D, H, 0.12, -L / 2 + 0.06, base + H / 2, 0, "olive", "metalDark", Math.PI / 2);
  corrugated(g, D, H, 0.12, L / 2 - 0.06, base + H / 2, 0, "rust", "metalDark", Math.PI / 2);
  for (const x of [-L / 2 + 0.08, L / 2 - 0.08]) add(g, box(0.16, H, 0.16), mat("metalDark"), x, base + H / 2, D / 2 - 0.08);
  add(g, box(L, 0.16, 0.14), mat("metalDark"), 0, base + H + 0.2, D / 2);
  windowBox(g, L / 2 - 0.01, 1.7, 0.25, 0.85, 0.75, r, { ry: Math.PI / 2, bars: true });
  // interior: bed, rug, table, stool, shelves, lantern
  add(g, box(1.9, 0.4, 0.95), mat("woodDark"), -1.7, base + 0.2, -0.65);
  add(g, box(1.8, 0.16, 0.86), mat("fabric"), -1.7, base + 0.48, -0.65);
  add(g, box(0.42, 0.14, 0.62), mat("cream"), -2.35, base + 0.63, -0.65, 0, 0, 0.08);
  add(g, box(1.3, 0.08, 0.8), mat("sandDark"), 0.4, base + 0.04, 0.25);
  add(g, box(1.1, 0.08, 0.75), mat("wood"), 0.9, base + 0.72, -0.4);
  for (const sx of [0.5, 1.3]) for (const sz of [-0.7, -0.08]) add(g, box(0.08, 0.66, 0.08), mat("woodDark"), sx, base + 0.36, sz);
  add(g, cyl(0.2, 0.2, 0.08, 8), mat("metal"), 1.9, base + 0.42, -0.5);
  add(g, cyl(0.06, 0.06, 0.38, 6), mat("metalDark"), 1.9, base + 0.21, -0.5);
  for (const y of [1.35, 1.85, 2.3]) {
    add(g, box(2.2, 0.06, 0.32), mat("woodDark"), 2.5, y, -1.02);
    for (let i = 0; i < 5; i++) {
      add(g, cyl(0.06, 0.07, R(r, 0.16, 0.3), 6), mat(pick(r, ["rust", "accent", "olive", "goopDark", "cream"])), 1.7 + i * 0.4, y + 0.16, -1.02);
    }
  }
  add(g, cyl(0.02, 0.02, 0.45, 5), mat("metalDark"), -0.2, base + H - 0.25, 0.1);
  add(g, ico(0.16, 0), mat("hazard"), -0.2, base + H - 0.52, 0.1);
  // porch: deck, posts, slanted ribbed roof, railing, steps
  add(g, box(L, 0.12, 1.7), mat("wood"), 0, 0.3, D / 2 + 0.9);
  for (const x of [-L / 2 + 0.12, L / 2 - 0.12]) add(g, box(0.14, 2.5, 0.14), mat("woodDark"), x, 1.55, D / 2 + 1.72);
  add(g, box(L + 0.4, 0.12, 2.0), mat("rustDark"), 0, 2.85, D / 2 + 0.95, 0.14, 0, 0);
  for (let i = -3; i <= 3; i++) add(g, box(0.13, 0.08, 1.95), mat("metalDark"), i * 0.82, 2.93, D / 2 + 0.95, 0.14, 0, 0);
  for (let i = 0; i < 3; i++) add(g, box(0.08, 0.9, 0.08), mat("metal"), -2.4 + i * 1.0, 0.82, D / 2 + 1.68);
  add(g, box(2.2, 0.08, 0.08), mat("metal"), -1.4, 1.28, D / 2 + 1.68);
  add(g, box(1.2, 0.14, 0.45), mat("woodDark"), 0.9, 0.12, D / 2 + 1.95);
  // chimney and clutter
  add(g, cyl(0.14, 0.14, 1.2, 8), mat("metalDark"), 1.9, 3.4, -0.6);
  add(g, cyl(0.22, 0.16, 0.18, 8), mat("rust"), 1.9, 4.05, -0.6);
  crate(g, -3.1, 0.16, 2.0, 0.55, 0.4);
  barrel(g, 3.2, 2.0, "rust");
  tyre(g, 2.6, 0.2, 2.3, 0.34);
  return g;
}

// ---------- 15. Plane crash (whole) ----------

export function planeCrash() {
  const g = new THREE.Group();
  const r = rng(5010);
  sandPatch(g, 0, 0.4, 3.8, 5010, "sandDark", 0.16);
  // front section, nose dug into the sand
  const f1 = new THREE.Group();
  f1.position.set(-0.4, 1.25, 1.7);
  f1.rotation.set(0.34, 0.06, 0.1);
  g.add(f1);
  add(f1, cyl(1.05, 1.2, 3.0, 12), mat("fabric"), 0, 0, 0, Math.PI / 2, 0, 0);
  add(f1, cone(1.05, 1.5, 12), mat("fabric"), 0, 0, 2.25, Math.PI / 2, 0, 0);
  add(f1, cyl(1.22, 1.22, 0.3, 12), mat("accent"), 0, 0, -0.7, Math.PI / 2, 0, 0);
  add(f1, box(0.14, 0.42, 0.62), mat("glass"), 0.98, 0.32, 1.1, 0, 0.22, 0);
  add(f1, box(0.14, 0.42, 0.62), mat("glass"), -0.98, 0.32, 1.1, 0, -0.22, 0);
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) add(f1, box(0.1, 0.34, 0.32), mat("glass"), s * 1.06, 0.3, -0.1 - i * 0.55);
  // wing stub with engine on the front section
  add(f1, box(3.2, 0.16, 1.2), mat("metal"), -2.2, -0.1, -0.6, 0, 0, 0.16);
  add(f1, cyl(0.42, 0.5, 1.3, 10), mat("rustDark"), -3.1, -0.45, -0.5, Math.PI / 2, 0, 0);
  // rear section with tail
  const f2 = new THREE.Group();
  f2.position.set(0.5, 0.95, -2.3);
  f2.rotation.set(-0.06, 0.22, -0.12);
  g.add(f2);
  add(f2, cyl(1.0, 1.12, 3.2, 12), mat("fabric"), 0, 0, 0, Math.PI / 2, 0, 0);
  add(f2, cyl(1.16, 1.16, 0.34, 12), mat("accent"), 0, 0, 0.5, Math.PI / 2, 0, 0);
  add(f2, cone(1.12, 1.3, 12), mat("fabric"), 0, 0, -2.25, -Math.PI / 2, 0, 0);
  add(f2, box(0.14, 1.5, 1.5), mat("rust"), 0, 1.3, -1.55, 0.2, 0, 0);
  add(f2, box(2.6, 0.12, 0.9), mat("rust"), 0, 0.55, -2.15);
  add(f2, box(0.1, 0.5, 0.6), mat("metalDark"), 0.8, 0.66, -2.2);
  add(f2, box(0.1, 0.5, 0.6), mat("metalDark"), -0.8, 0.66, -2.2);
  // jagged break at the front of the rear section
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    add(f2, jitterGeometry(ico(0.32, 0), 0.16, 5010 + i), mat(pick(r, ["metalDark", "rustDark", "fabric"])), Math.cos(a) * 0.9, Math.sin(a) * 0.9, 1.7);
  }
  // detached wing on the sand
  add(g, box(4.4, 0.16, 1.4), mat("metal"), -2.2, 0.5, 0.9, 0.12, 0.4, 0.24);
  add(g, box(0.5, 0.2, 1.2), mat("metalDark"), -3.5, 1.0, 0.2, 0.12, 0.4, 0.24);
  // debris and a ruptured goop tank
  rubble(g, r, 9, 3.4, ["metalDark", "rustDark", "fabric", "accent"]);
  add(g, box(0.7, 0.6, 0.7), mat("fabric"), 1.7, 0.3, 1.4, 0, 0.4, 0.1);
  crate(g, 2.6, 0.05, -0.6, 0.55, 0.5);
  add(g, box(0.8, 0.06, 1.3), goopMat(), -1.2, 0.035, 3.0);
  goopBlob(g, -1.2, 3.0, 0.5, 5011);
  tyre(g, 1.9, 0.2, 3.2, 0.34);
  return g;
}

// ---------- 16. Plane front (cockpit) ----------

export function planeFront() {
  const g = new THREE.Group();
  const r = rng(5111);
  add(g, cyl(0.92, 1.15, 3.4, 12), mat("fabric"), 0, 1.35, -0.3, Math.PI / 2, 0, 0);
  add(g, cone(0.92, 1.4, 12), mat("fabric"), 0, 1.35, 2.1, Math.PI / 2, 0, 0);
  add(g, cyl(1.17, 1.17, 0.3, 12), mat("accent"), 0, 1.35, -1.2, Math.PI / 2, 0, 0);
  // cockpit glazing
  add(g, box(1.1, 0.26, 0.75), mat("glass"), 0, 2.02, 1.15, 0.26, 0, 0);
  add(g, box(0.12, 0.42, 0.6), mat("glass"), 0.88, 1.75, 0.95);
  add(g, box(0.12, 0.42, 0.6), mat("glass"), -0.88, 1.75, 0.95);
  add(g, box(1.0, 0.1, 0.86), mat("metalDark"), 0, 2.2, 1.0, 0.26, 0, 0);
  // cabin windows
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) add(g, box(0.08, 0.3, 0.34), mat("glass"), s * 0.99, 1.6, -0.3 - i * 0.5);
  // broken back end: dark inside, rim and jagged pieces
  add(g, cyl(1.1, 1.1, 0.08, 12), mat("glass"), 0, 1.35, -2.0, Math.PI / 2, 0, 0);
  add(g, torus(1.12, 0.07, 6, 14), mat("rustDark"), 0, 1.35, -2.05);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    add(g, jitterGeometry(ico(0.3, 0), 0.14, 5111 + i), mat(pick(r, ["metalDark", "rustDark", "fabric"])), Math.cos(a) * 1.0, 1.35 + Math.sin(a) * 1.0, -2.18);
  }
  // wing stubs, one engine with bent blade, scrap stand
  add(g, box(2.6, 0.16, 1.2), mat("metal"), -1.75, 1.0, -0.5, 0, 0, 0.14);
  add(g, box(2.6, 0.16, 1.2), mat("metal"), 1.75, 1.0, -0.5, 0, 0, -0.14);
  add(g, cyl(0.4, 0.48, 1.3, 10), mat("rustDark"), 2.3, 0.45, -0.4, Math.PI / 2, 0, 0);
  add(g, box(0.18, 0.5, 2.4), mat("rustDark"), 0, 0.8, -1.2);
  add(g, box(0.5, 0.8, 0.6), mat("metalDark"), 0.95, 0.4, -1.2);
  // trim, goop leak, debris
  add(g, cyl(0.95, 0.95, 0.16, 12), mat("metalDark"), 0, 1.35, 0.9, Math.PI / 2, 0, 0);
  add(g, box(0.8, 0.06, 1.1), goopMat(), -1.6, 0.035, 1.2);
  goopBlob(g, -1.6, 1.2, 0.45, 5112);
  rubble(g, r, 6, 2.8, ["metalDark", "rustDark", "fabric"]);
  return g;
}

// ---------- 17. Plane engine ----------

export function planeEngine() {
  const g = new THREE.Group();
  const r = rng(5212);
  // transport frame
  add(g, box(2.6, 0.16, 1.6), mat("rustDark"), 0, 0.1, 0);
  for (const x of [-1.0, 1.0]) {
    add(g, box(0.14, 1.0, 0.14), mat("metalDark"), x, 0.65, 0.62, 0.22, 0, 0);
    add(g, box(0.14, 1.0, 0.14), mat("metalDark"), x, 0.65, -0.62, -0.22, 0, 0);
  }
  add(g, box(2.3, 0.14, 0.14), mat("metalDark"), 0, 1.12, 0.62);
  add(g, box(2.3, 0.14, 0.14), mat("metalDark"), 0, 1.12, -0.62);
  // nacelle
  add(g, cyl(0.82, 0.95, 2.5, 14), mat("metal"), 0, 1.75, -0.2, Math.PI / 2, 0, 0);
  add(g, cyl(0.97, 0.97, 0.34, 14), mat("hazard"), 0, 1.75, -0.65, Math.PI / 2, 0, 0);
  add(g, torus(0.84, 0.15, 8, 18), mat("rust"), 0, 1.75, 1.05);
  // fan hub and seven blades
  add(g, cyl(0.2, 0.25, 0.55, 8), mat("metalDark"), 0, 1.75, 1.0, Math.PI / 2, 0, 0);
  add(g, ico(0.22, 0), mat("accent"), 0, 1.75, 1.32);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    add(g, box(0.26, 0.6, 0.05), mat("metalDark"), Math.sin(a) * 0.48, 1.75 + Math.cos(a) * 0.48, 1.06, 0.4, 0, -a);
  }
  // dark back opening and twin exhausts
  add(g, cyl(0.78, 0.78, 0.06, 14), mat("glass"), 0, 1.75, -1.46, Math.PI / 2, 0, 0);
  for (const s of [-1, 1]) add(g, cyl(0.1, 0.13, 0.8, 7), mat("rustDark"), s * 0.55, 1.6, -1.65, Math.PI / 2, 0, 0);
  // top pylon and dented panels
  add(g, box(0.24, 0.55, 1.5), mat("metalDark"), 0, 2.65, -0.2);
  add(g, box(0.3, 0.2, 1.0), mat("rust"), 0.62, 2.2, 0.1, 0, 0, 0.5);
  add(g, box(0.2, 0.5, 0.9), mat("rustDark"), -0.86, 1.5, -0.5, 0, 0, 0.2);
  // dangling cable and crate
  add(g, cyl(0.03, 0.03, 1.2, 5), mat("rubber"), 0.9, 0.6, 1.0, 0.3, 0, 0.4);
  crate(g, -1.8, 0.05, 1.0, 0.45, 0.4);
  return g;
}

// ---------- 18. Blimp wreck ----------

export function blimpWreck() {
  const g = new THREE.Group();
  const r = rng(5313);
  sandPatch(g, 0, 0, 3.4, 5313, "sandDark", 0.16);
  // sagging envelope
  const env = add(g, sph(1.6, 10, 6), mat("fabric"), -0.4, 1.15, 0);
  env.scale.set(2.35, 0.72, 1.0);
  env.rotation.z = -0.08;
  // wrapping ribs
  for (const [x, rad] of [[-3.4, 0.68], [-2.3, 1.27], [-1.0, 1.54], [0.3, 1.59], [1.6, 1.45], [2.8, 1.07]]) {
    const ring = add(g, torus(rad, 0.06, 5, 14), mat("rustDark"), -0.4 + x, 1.15 - x * 0.04, 0, 0, Math.PI / 2, 0);
    ring.scale.y = 0.72;
  }
  // torn nose: dark inside, rim, ripped flaps
  add(g, cyl(1.0, 1.0, 0.12, 12), mat("glass"), 2.95, 1.15, 0, 0, 0, Math.PI / 2);
  add(g, torus(1.02, 0.08, 6, 14), mat("rust"), 2.98, 1.15, 0, 0, Math.PI / 2, 0);
  add(g, box(0.7, 0.5, 0.08), mat("fabric"), 3.3, 1.5, 0.45, 0.4, 0.5, 0.5);
  add(g, box(0.6, 0.4, 0.08), mat("fabric"), 3.2, 0.75, -0.5, -0.3, 0.4, 0.7);
  // tail fins
  add(g, box(1.3, 1.9, 0.1), mat("rust"), -3.9, 1.9, 0, 0, 0, 0.35);
  add(g, box(1.2, 0.12, 2.2), mat("rustDark"), -3.9, 1.2, 0);
  // gondola lying on its side next to the envelope
  add(g, box(2.6, 0.16, 1.0), mat("woodDark"), 0.4, 0.36, 1.85);
  add(g, box(2.4, 0.62, 0.9), mat("olive"), 0.4, 0.72, 1.85);
  for (let i = 0; i < 3; i++) add(g, box(0.5, 0.3, 0.7), mat("fabric"), -0.5 + i * 0.9, 1.14, 1.85);
  for (const x of [-0.6, 0.4, 1.4]) add(g, box(0.06, 1.3, 0.06), mat("metalDark"), x, 1.35, 1.35, 0.85, 0, 0);
  // debris
  rubble(g, r, 8, 3.2, ["fabric", "metalDark", "rustDark", "olive"]);
  add(g, cyl(0.2, 0.25, 0.5, 8), mat("metalDark"), -2.2, 0.3, 1.2, 0.4, 0, 0.3);
  crate(g, 2.4, 0.02, 1.9, 0.55, 0.6);
  return g;
}

// ---------- 19. Bomb / missile (big prop) ----------

export function bombBig() {
  const g = new THREE.Group();
  const r = rng(5414);
  // cradle
  add(g, box(3.4, 0.16, 1.4), mat("metalDark"), 0, 0.08, 0);
  for (const x of [-1.0, 1.0]) {
    add(g, box(0.16, 0.8, 0.16), mat("metal"), x, 0.5, 0.55, 0.2, 0, 0);
    add(g, box(0.16, 0.8, 0.16), mat("metal"), x, 0.5, -0.55, -0.2, 0, 0);
  }
  add(g, box(2.4, 0.12, 1.0), mat("rustDark"), 0, 0.95, 0);
  // bomb body, tilted slightly on the cradle
  const body = new THREE.Group();
  body.position.set(0, 1.5, 0);
  body.rotation.z = -0.06;
  g.add(body);
  add(body, cyl(0.46, 0.46, 2.2, 12), mat("olive"), 0, 0, 0, 0, 0, Math.PI / 2);
  add(body, cone(0.46, 1.1, 12), mat("rust"), 1.65, 0, 0, 0, 0, -Math.PI / 2);
  add(body, cyl(0.48, 0.48, 0.28, 12), mat("hazard"), 0.3, 0, 0, 0, 0, Math.PI / 2);
  add(body, cyl(0.48, 0.48, 0.18, 12), mat("hazard"), -0.3, 0, 0, 0, 0, Math.PI / 2);
  // four tail fins
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    add(body, box(0.75, 0.7, 0.07), mat("rustDark"), -1.3, Math.cos(a) * 0.55, Math.sin(a) * 0.55, a, 0, 0);
  }
  add(body, cyl(0.48, 0.48, 0.12, 12), mat("metalDark"), -1.68, 0, 0, 0, 0, Math.PI / 2);
  // warning sign on the cradle
  signBoard(g, 0, 0.65, 0.72, 1.0, 0.5, r, { base: "hazard" });
  // chain, small crate
  add(g, torus(0.5, 0.04, 4, 12), mat("metalDark"), -1.0, 1.5, 0, 0, Math.PI / 2, 0);
  crate(g, 2.0, 0.0, 0.8, 0.5, 0.3);
  return g;
}

// ---------- 20. Market stall block ----------

export function marketBlock() {
  const g = new THREE.Group();
  const r = rng(5515);
  add(g, box(6.6, 0.18, 4.0), mat("sandDark"), 0, 0.09, 0);
  corrugated(g, 6.0, 2.4, 0.16, 0, 1.4, -1.65, "rustDark", "metalDark");
  // posts and ribbed roof
  for (const x of [-3.0, 0, 3.0]) for (const z of [-1.55, 1.55]) add(g, box(0.14, 2.9, 0.14), mat("woodDark"), x, 1.6, z);
  add(g, box(6.8, 0.16, 4.3), mat("rust"), 0, 3.1, 0, 0.06, 0, 0);
  for (let i = -3; i <= 3; i++) add(g, box(0.14, 0.1, 4.2), mat("metalDark"), i * 0.92, 3.22, 0, 0.06, 0, 0);
  // three stall bays: counter, awning, sign, goods, shelves, lamp
  for (let b = -1; b <= 1; b++) {
    const bx = b * 2.0;
    add(g, box(1.7, 0.85, 0.7), mat(pick(r, ["wood", "woodDark", "metal"])), bx, 0.61, 0.9);
    add(g, box(1.85, 0.12, 0.82), mat(pick(r, ["wood", "metal", "rust"])), bx, 1.07, 0.9);
    add(g, box(1.74, 0.5, 0.06), mat(pick(r, ["accent", "olive", "goopDark", "fabric"])), bx, 0.72, 1.27);
    awning(g, bx, 2.5, 1.35, 1.8, r, 0.95, b % 2 ? ["fabric", "accent"] : ["rust", "cream"]);
    signBoard(g, bx, 2.98, 1.8, 1.3, 0.45, r, {});
    for (let i = 0; i < 4; i++) {
      if (chance(r, 0.2)) continue;
      add(g, box(R(r, 0.2, 0.34), R(r, 0.16, 0.3), 0.26), mat(pick(r, ["accent", "olive", "goopDark", "cream", "rust", "hazard"])), bx - 0.55 + i * 0.37, 1.25, 0.9, 0, R(r, -0.4, 0.4), 0);
    }
    for (const y of [1.2, 1.8, 2.3]) {
      add(g, box(1.6, 0.07, 0.3), mat("woodDark"), bx, y, -1.4);
      for (let i = 0; i < 4; i++) add(g, cyl(0.07, 0.08, R(r, 0.2, 0.3), 6), mat(pick(r, ["goopDark", "olive", "accent", "glass"])), bx - 0.55 + i * 0.37, y + 0.17, -1.4);
    }
    add(g, cyl(0.02, 0.02, 0.5, 5), mat("metalDark"), bx, 2.78, 0.4);
    add(g, cone(0.24, 0.2, 8), mat("hazard"), bx, 2.5, 0.4);
  }
  // crates and barrels in front
  crate(g, -2.7, 0.18, 2.2, 0.6, 0.3);
  crate(g, -2.1, 0.18, 2.4, 0.45, 0.8, "woodDark");
  crate(g, 2.5, 0.18, 1.75, 0.5, 0.5);
  barrel(g, 2.75, 2.35, "accent");
  barrel(g, 2.2, 2.5, "rust", true, 0.8);
  return g;
}

// ---------- 21. City wall segment ----------

export function cityWall() {
  const g = new THREE.Group();
  const r = rng(5616);
  const W = 6.8, H = 3.8;
  add(g, box(W + 0.4, 0.3, 1.6), mat("sandDark"), 0, 0.15, 0);
  add(g, box(W, H, 0.7), mat("rustDark"), 0, 0.3 + H / 2, 0);
  corrugated(g, W - 0.4, H - 0.3, 0.1, 0, 0.3 + (H - 0.3) / 2, 0.4, "rust", "metalDark");
  corrugated(g, W - 0.4, H - 0.3, 0.1, 0, 0.3 + (H - 0.3) / 2, -0.4, "metal", "metalDark", Math.PI);
  // buttress posts
  for (const x of [-3.2, -1.07, 1.07, 3.2]) add(g, box(0.36, H + 0.4, 1.05), mat("metalDark"), x, 0.3 + (H + 0.4) / 2, 0);
  // top walkway with railings and spikes
  add(g, box(W + 0.2, 0.16, 1.35), mat("woodDark"), 0, 0.3 + H + 0.08, 0);
  for (let i = 0; i < 6; i++) {
    for (const s of [-1, 1]) add(g, box(0.1, 1.0, 0.1), mat("woodDark"), -3.1 + i * 1.24, 0.3 + H + 0.6, s * 0.58);
  }
  for (const s of [-1, 1]) add(g, box(W, 0.09, 0.09), mat("wood"), 0, 0.3 + H + 1.08, s * 0.58);
  for (let i = 0; i < 7; i++) add(g, cone(0.12, 0.7, 5), mat("rustDark"), -3.0 + i * 1.0, 0.3 + H + 1.55, 0.58);
  // ladder, sign, banner
  for (const s of [-1, 1]) add(g, box(0.07, 3.4, 0.07), mat("metal"), -2.4 + s * 0.22, 2.1, 0.56);
  for (let i = 0; i < 7; i++) add(g, box(0.5, 0.06, 0.06), mat("metal"), -2.4, 0.55 + i * 0.47, 0.56);
  signBoard(g, 1.6, 2.5, 0.54, 1.8, 0.8, r, { skull: true });
  add(g, box(0.9, 1.6, 0.05), mat(pick(r, ["accent", "fabric", "goopDark"])), 0.4, 2.3, 0.52);
  add(g, box(0.6, 0.5, 0.06), mat("rust"), 2.6, 1.2, 0.52);
  // sand drift, scrape and junk at the base
  sandPatch(g, 1.8, 0.95, 1.3, 5616, "sand", 0.12);
  rubble(g, r, 5, 3.2);
  tyre(g, 3.4, 0.2, 0.95, 0.36);
  barrel(g, -3.6, 1.0, "olive");
  return g;
}
