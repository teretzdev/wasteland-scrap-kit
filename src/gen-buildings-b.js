import * as THREE from "three";
import { mat, goopMat, jitterGeometry } from "./materials.js";
import { add, box, cyl, cone, ico, sph, torus, pick, R, RI, chance, crate, barrel, rubble, sandPatch, tyre, goopBlob, corrugated, awning, skull, door, windowBox, signBoard, tankOnRoof } from "./gen-helpers.js";

// Buildings, part B: gas station, bar entrance, shop front, market block, refinery, water tower.

const WALLS = ["rustDark", "metalDark", "goopDark", "sandDark", "olive", "rust", "metal", "fabric"];
const ROOFS = ["rust", "metal", "rustDark", "sandDark", "accent", "goopDark", "olive"];
const TRIMS = ["metalDark", "rustDark", "woodDark", "metal"];
const BARRELS = ["accent", "rust", "goopDark", "metal", "olive", "hazard"];

function gasStationFamily(r, v) {
  const g = new THREE.Group();
  const w = R(r, 5.2, 6.2), d = R(r, 3.0, 3.6), ch = R(r, 3.0, 3.6);
  const roofM = mat(pick(r, ROOFS));
  const trim = mat(pick(r, TRIMS));
  const postM = mat(pick(r, ["metal", "rust", "metalDark", "rustDark"]));
  add(g, box(w + 0.6, 0.14, d + 2.6), mat("sandDark"), 0, 0.07, 0.5);
  // canopy slab with fascia
  add(g, box(w, 0.32, d), roofM, 0, ch, 0);
  add(g, box(w + 0.24, 0.2, d + 0.24), trim, 0, ch + 0.24, 0);
  add(g, box(w, 0.22, 0.14), mat("hazard"), 0, ch - 0.16, d / 2 + 0.02);
  for (let i = 0; i < 6; i++) add(g, box(0.32, 0.24, 0.16), mat("metalDark"), -w / 2 + 0.52 + i * ((w - 1.04) / 5), ch - 0.16, d / 2 + 0.05, 0, 0, 0.5);
  for (const lx of [-w * 0.25, 0, w * 0.25]) add(g, box(0.95, 0.06, 0.55), mat("hazard"), lx, ch - 0.2, 0);
  if (chance(r, 0.6)) tankOnRoof(g, R(r, -w * 0.3, w * 0.3), ch + 0.34, -0.2, 0.46, R(r, 0.9, 1.2), pick(r, ["metal", "rust", "olive", "accent"]));
  // four posts
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    add(g, box(0.28, ch - 0.14, 0.28), postM, sx * (w / 2 - 0.55), 0.14 + (ch - 0.14) / 2, sz * (d / 2 - 0.5));
    add(g, box(0.5, 0.26, 0.5), mat("metalDark"), sx * (w / 2 - 0.55), 0.2, sz * (d / 2 - 0.5));
    if (chance(r, 0.6)) add(g, box(0.32, 0.5, 0.32), mat("hazard"), sx * (w / 2 - 0.55), 1.2, sz * (d / 2 - 0.5));
  }
  // pump islands
  const pumps = RI(r, 1, 2);
  for (let i = 0; i < pumps; i++) {
    const px = pumps === 1 ? -0.6 : -1.8 + i * 2.4;
    add(g, box(1.5, 0.16, 1.1), mat("sandDark"), px, 0.16, 0.2);
    add(g, box(0.86, 1.75, 0.62), mat(pick(r, ["rustDark", "metal", "accent", "goopDark", "olive"])), px, 1.12, 0.2);
    add(g, box(0.7, 0.5, 0.08), mat("cream"), px, 1.6, 0.53);
    add(g, box(0.7, 0.36, 0.08), mat("glass"), px, 1.05, 0.53);
    add(g, box(0.9, 0.24, 0.68), mat("hazard"), px, 2.08, 0.2);
    add(g, box(0.1, 1.3, 0.1), mat("metalDark"), px - 0.58, 1.05, 0.2);
    add(g, box(0.9, 0.08, 0.1), mat("metalDark"), px - 0.18, 1.72, 0.2);
    add(g, cyl(0.07, 0.07, 0.9, 6), mat("rubber"), px + 0.55, 0.9, 0.36, 0.2, 0, 0.2);
  }
  // rear kiosk building
  const kw = R(r, 2.4, 3.0), kh = R(r, 1.9, 2.3), kd = R(r, 1.5, 1.8);
  const kz = -d / 2 - kd / 2 + 0.2;
  corrugated(g, kw, kh, kd, w * 0.12, 0.14 + kh / 2, kz, pick(r, WALLS), "metalDark");
  add(g, box(kw + 0.4, 0.14, kd + 0.4), roofM, w * 0.12, 0.14 + kh + 0.1, kz, 0.08, 0, 0.04);
  door(g, w * 0.12 - 0.55, 0.14, kz + kd / 2 + 0.03, 0.8, 1.65, r, pick(r, ["rust", "metal", "wood", "goopDark"]));
  windowBox(g, w * 0.12 + 0.55, 0.14 + kh * 0.6, kz + kd / 2 + 0.04, 0.95, 0.62, r, { bars: chance(r, 0.4) });
  // tall fuel sign on a pole
  const sx = -w * 0.42, sz = d / 2 + 1.0;
  add(g, cyl(0.1, 0.12, 4.2, 7), mat("metalDark"), sx, 2.1, sz);
  add(g, box(1.3, 1.2, 0.2), mat("hazard"), sx, 4.0, sz, 0, 0.15, 0);
  add(g, box(1.04, 0.94, 0.24), mat("rustDark"), sx, 4.0, sz, 0, 0.15, 0);
  const drop = add(g, cone(0.3, 0.72, 6), mat("accent"), sx + 0.06, 4.1, sz + 0.14, 0, 0.15, 0);
  drop.scale.z = 0.6;
  add(g, box(0.7, 0.14, 0.1), mat("metalDark"), sx, 3.2, sz);
  // clutter
  if (chance(r, 0.65)) barrel(g, -w / 2 - 0.15, d / 2 + 0.3, pick(r, BARRELS));
  if (chance(r, 0.55)) barrel(g, -w / 2 - 0.1, d / 2 + 1.1, pick(r, BARRELS), true, 0.7);
  if (chance(r, 0.55)) for (let i = 0; i < 2; i++) tyre(g, w / 2 + 0.3, 0.24 + i * 0.42, d / 2 + 0.9, 0.42, Math.PI / 2, 0, i * 0.6);
  if (chance(r, 0.45)) crate(g, w * 0.3, 0, d / 2 + 1.2, 0.6, 0.3);
  if (chance(r, 0.45)) goopBlob(g, R(r, -1.2, 1.2), d / 2 + 1.3, 0.45, v * 151 + 3);
  if (chance(r, 0.4)) sandPatch(g, R(r, -w * 0.3, w * 0.3), d / 2 + 1.2, 1.0, v * 157 + 1, "sandDark", 0.2);
  return g;
}

function barEntranceFamily(r, v) {
  const g = new THREE.Group();
  const w = R(r, 4.4, 5.2), h = R(r, 3.0, 3.8), d = R(r, 2.4, 3.0);
  const wallN = pick(r, WALLS);
  const trim = mat(pick(r, TRIMS));
  const roofM = mat(pick(r, ROOFS));
  const doorW = 1.35, doorH = 2.25;
  add(g, box(w + 0.3, 0.18, d + 0.5), mat("metalDark"), 0, 0.09, 0.1);
  // set-back body and front facade with an open doorway
  corrugated(g, w - 0.2, h, d - 0.6, 0, 0.18 + h / 2, -0.3, wallN, "metalDark");
  const sideW = (w - doorW) / 2;
  for (const s of [-1, 1]) corrugated(g, sideW, h, 0.26, s * (doorW / 2 + sideW / 2), 0.18 + h / 2, d / 2 - 0.13, pick(r, WALLS), "metalDark");
  corrugated(g, doorW, h - doorH, 0.26, 0, 0.18 + doorH + (h - doorH) / 2, d / 2 - 0.13, wallN, "metalDark");
  // roof
  add(g, box(w + 0.4, 0.14, d + 0.4), roofM, 0.04, 0.18 + h + 0.12, -0.05, 0.08, 0, 0.04);
  for (let i = 0; i < 5; i++) add(g, box(0.1, 0.06, d + 0.36), trim, -w / 2 + ((i + 0.5) * w) / 5, 0.18 + h + 0.21, -0.05, 0.08, 0, 0.04);
  // doorway frame and dark interior with a bar counter and bottles
  const dz = d / 2 + 0.02;
  for (const s of [-1, 1]) add(g, box(0.16, doorH + 0.1, 0.34), trim, s * (doorW / 2 + 0.06), 0.18 + (doorH + 0.1) / 2, dz - 0.06);
  add(g, box(doorW + 0.34, 0.2, 0.34), trim, 0, 0.18 + doorH + 0.1, dz - 0.06);
  add(g, box(doorW, doorH, 0.08), mat("glass"), 0, 0.18 + doorH / 2, d / 2 - 0.5);
  add(g, box(doorW * 0.86, 0.12, 0.5), mat("wood"), 0, 1.24, d / 2 - 0.34);
  for (let i = 0; i < 3; i++) {
    const bx = -0.4 + i * 0.36;
    add(g, cyl(0.055, 0.065, 0.28, 6), mat(pick(r, ["goopDark", "olive", "accent", "goop"])), bx, 1.44, d / 2 - 0.3);
    add(g, cyl(0.025, 0.03, 0.14, 5), mat("goopDark"), bx, 1.64, d / 2 - 0.3);
  }
  add(g, ico(0.14, 0), mat("hazard"), 0.1, 2.22, d / 2 - 0.3);
  // vertical accent light strips beside the door
  for (const s of [-1, 1]) add(g, box(0.1, 1.5, 0.08), mat(pick(r, ["accent", "hazard", "goop"])), s * (doorW / 2 + 0.28), 1.55, dz + 0.04);
  // awning over the door
  awning(g, 0, 0.18 + doorH + 0.42, dz + 0.04, doorW + 0.9, r, 1.0);
  // windows either side, boarded or open
  for (const s of [-1, 1]) windowBox(g, s * (doorW / 2 + sideW / 2), 0.18 + h * 0.58, dz, Math.min(1.0, sideW * 0.68), 0.78, r, { boarded: chance(r, 0.55), bars: chance(r, 0.2) });
  // big sign board above the roof with a skull
  const sy = 0.18 + h + 0.12 + 0.75;
  add(g, box(0.12, 1.1, 0.12), trim, -1.0, 0.18 + h + 0.62, d / 2 - 0.3);
  add(g, box(0.12, 1.1, 0.12), trim, 1.0, 0.18 + h + 0.62, d / 2 - 0.3);
  signBoard(g, 0, sy, d / 2 - 0.28, R(r, 2.8, 3.5), 0.8, r, { skull: true });
  for (let i = -1; i <= 1; i++) add(g, ico(0.11, 0), mat("hazard"), i * 1.0, sy + 0.52, d / 2 - 0.2);
  // hanging lamps in the doorway
  for (const s of [-1, 1]) {
    add(g, box(0.04, 0.34, 0.04), mat("metalDark"), s * 0.5, 0.18 + doorH - 0.2, dz + 0.12);
    add(g, box(0.2, 0.24, 0.2), mat("hazard"), s * 0.5, 0.18 + doorH - 0.48, dz + 0.12);
  }
  // skull pole, barrels and crates outside
  if (chance(r, 0.65)) {
    const s = pick(r, [-1, 1]);
    const px = s * (w / 2 + 0.35);
    add(g, box(0.16, 3.0, 0.16), mat("woodDark"), px, 1.5, d / 2 + 0.3, 0, 0, 0.05);
    add(g, box(1.3, 0.14, 0.14), mat("wood"), px, 2.5, d / 2 + 0.3, 0, 0, 0.06);
    skull(g, px + 0.05, 3.26, d / 2 + 0.35, 1.0);
    add(g, box(0.05, 0.6, 0.05), mat("metalDark"), px - 0.5, 2.2, d / 2 + 0.3);
    add(g, ico(0.14, 0), mat("bone"), px - 0.5, 1.86, d / 2 + 0.3);
  }
  if (chance(r, 0.7)) barrel(g, -w / 2 - 0.3, d / 2 + 0.5, pick(r, BARRELS));
  if (chance(r, 0.6)) barrel(g, -w / 2 - 0.85, d / 2 + 0.9, pick(r, BARRELS), chance(r, 0.4), 0.7);
  if (chance(r, 0.6)) crate(g, w / 2 + 0.2, 0, d / 2 + 0.55, R(r, 0.55, 0.7), r() * 0.5);
  if (chance(r, 0.4)) tyre(g, w / 2 + 0.5, 0.22, d / 2 + 1.1, 0.4, Math.PI / 2, 0, 0);
  if (chance(r, 0.4)) goopBlob(g, R(r, -1.2, 1.2), d / 2 + 1.05, 0.36, v * 163 + 3);
  return g;
}

function shopFrontFamily(r, v) {
  const g = new THREE.Group();
  const w = R(r, 3.8, 4.6), h = R(r, 2.8, 3.4), d = R(r, 2.6, 3.2);
  const wallN = pick(r, WALLS);
  const roofM = mat(pick(r, ROOFS));
  const trim = mat(pick(r, TRIMS));
  const upper = chance(r, 0.55);
  add(g, box(w + 0.4, 0.16, d + 0.4), mat("sandDark"), 0, 0.08, 0);
  corrugated(g, w, h, d, 0, 0.12 + h / 2, 0, wallN, "metalDark");
  const top = 0.12 + h;
  add(g, box(w + 0.34, 0.14, d + 0.34), roofM, 0, top + 0.06, 0, 0.06, 0, 0.03);
  const dz = d / 2 + 0.04;
  // door, display window and awning
  const dx = -w * 0.3;
  door(g, dx, 0.12, dz - 0.01, 0.9, 1.8, r, pick(r, ["rust", "metal", "wood", "goopDark", "accent"]));
  const wx = w * 0.12;
  windowBox(g, wx, 1.5, dz, 1.55, 1.05, r, {});
  add(g, box(1.55, 0.07, 0.16), trim, wx, 1.5, dz + 0.07, 0, 0, 0);
  add(g, box(0.07, 1.05, 0.16), trim, wx, 1.5, dz + 0.07);
  // goods in the window
  for (let i = -1; i <= 1; i++) {
    add(g, cyl(0.1, 0.12, 0.24, 7), mat(pick(r, ["accent", "goopDark", "olive", "rust"])), wx + i * 0.42, 1.12, dz + 0.08);
    add(g, ico(0.11, 0), mat(pick(r, ["accent", "cactus", "hazard", "rust"])), wx + i * 0.42, 1.3, dz + 0.08);
  }
  const aw = w * R(r, 0.78, 0.9);
  awning(g, dx + aw / 2 + 0.05, 2.32, dz + 0.03, aw, r, 1.0, pick(r, [["fabric", "accent"], ["accent", "cream"], ["olive", "fabric"], ["goopDark", "hazard"]]));
  signBoard(g, 0, top - 0.24, dz + 0.04, R(r, 1.9, 2.6), 0.52, r, { skull: chance(r, 0.25) });
  // upper storey
  if (upper) {
    const h2 = R(r, 1.3, 1.7), w2 = w * R(r, 0.72, 0.86), d2 = d * 0.76;
    corrugated(g, w2, h2, d2, 0, top + 0.1 + h2 / 2, -0.12, pick(r, WALLS), "metalDark");
    add(g, box(w2 + 0.3, 0.12, d2 + 0.3), roofM, 0, top + 0.1 + h2 + 0.08, -0.12, 0.07, 0, 0.04);
    windowBox(g, 0, top + 0.1 + h2 * 0.6, -0.12 + d2 / 2 + 0.04, 0.8, 0.56, r, { boarded: chance(r, 0.25) });
    if (chance(r, 0.6)) signBoard(g, 0, top + 0.1 + h2 + 0.55, -0.05, 1.7, 0.42, r, {});
    if (chance(r, 0.5)) tankOnRoof(g, w2 * 0.26, top + 0.1 + h2 + 0.1, -0.3, 0.36, 0.8, pick(r, ["metal", "rust", "olive"]));
  } else {
    // rooftop clutter
    if (chance(r, 0.6)) tankOnRoof(g, R(r, -w * 0.25, w * 0.25), top + 0.12, -0.3, 0.42, R(r, 0.8, 1.1), pick(r, ["metal", "rust", "olive", "accent"]));
    if (chance(r, 0.5)) add(g, box(0.8, 0.44, 0.62), mat("metal"), R(r, -w * 0.26, w * 0.1), top + 0.35, d * 0.15);
  }
  // produce stand and clutter outside
  if (chance(r, 0.7)) {
    const px = R(r, 0.2, w * 0.36);
    crate(g, px, 0, d / 2 + 0.62, 0.66, 0.15);
    crate(g, px + 0.1, 0.66, d / 2 + 0.65, 0.52, -0.2);
    for (let i = 0; i < 4; i++) add(g, ico(0.1, 0), mat(pick(r, ["accent", "cactus", "hazard", "rust"])), px - 0.16 + (i % 2) * 0.3, 1.25, d / 2 + 0.62 + Math.floor(i / 2) * 0.2);
  }
  if (chance(r, 0.55)) barrel(g, -w / 2 - 0.28, d / 2 + 0.55, pick(r, BARRELS));
  if (chance(r, 0.45)) {
    // sandwich board sign
    add(g, box(0.62, 0.8, 0.08), mat("cream"), w / 2 + 0.35, 0.52, d / 2 + 0.7, 0.22, 0.3, 0);
    add(g, box(0.62, 0.8, 0.08), mat("rustDark"), w / 2 + 0.35, 0.52, d / 2 + 0.86, -0.22, 0.3, 0);
  }
  if (chance(r, 0.45)) sandPatch(g, R(r, -w * 0.3, w * 0.3), d / 2 + 0.55, 0.95, v * 167 + 3, "sandDark", 0.2);
  if (chance(r, 0.35)) goopBlob(g, R(r, -0.8, 0.8), d / 2 + 0.95, 0.34, v * 173 + 1);
  return g;
}

function marketBlockFamily(r, v) {
  const g = new THREE.Group();
  const w = R(r, 5.0, 5.8), d = R(r, 2.2, 2.6);
  const cols = pick(r, [["fabric", "accent"], ["accent", "cream"], ["olive", "fabric"], ["goopDark", "hazard"], ["rust", "fabric"], ["accent", "goopDark"]]);
  const wood = mat(pick(r, ["wood", "woodDark"]));
  const trim = mat("woodDark");
  const hz = d * 0.4;
  // posts and beams
  for (const x of [-w / 2 + 0.2, 0, w / 2 - 0.2]) for (const s of [-1, 1]) add(g, box(0.14, 2.5, 0.14), trim, x, 1.25, s * hz);
  for (const s of [-1, 1]) add(g, box(w, 0.14, 0.14), wood, 0, 2.44, s * hz);
  // canopy strips, tilted to the back
  const n = Math.round(w / 0.5);
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + ((i + 0.5) * w) / n;
    add(g, box((w / n) * 0.97, 0.06, d * 1.02), mat(cols[i % 2]), x, 2.64, 0, 0.2, 0, 0);
    add(g, box((w / n) * 0.9, 0.3, 0.05), mat(cols[(i + 1) % 2]), x, 2.2, d * 0.5 + 0.02);
    const tip = add(g, cone((w / n) * 0.45, 0.26, 4), mat(cols[(i + 1) % 2]), x, 2.0, d * 0.5 + 0.02, Math.PI, 0, 0);
    tip.scale.z = 0.05;
  }
  // counters under the canopy
  for (let i = 0; i < 2; i++) {
    const cx = -w * 0.24 + i * w * 0.48;
    add(g, box(w * 0.4, 0.12, 1.0), wood, cx, 1.02, 0.15);
    add(g, box(w * 0.4, 0.82, 0.1), mat(pick(r, ["woodDark", "rustDark", "olive", "goopDark"])), cx, 0.55, 0.68);
    for (const e of [-1, 1]) add(g, box(0.1, 0.98, 0.1), trim, cx + e * w * 0.17, 0.5, 0.5);
    // cloth runner on the counter
    add(g, box(w * 0.36, 0.04, 0.86), mat(cols[0]), cx, 1.1, 0.15);
    // goods: crates and produce
    crate(g, cx - w * 0.11, 1.1, 0.15, 0.56, 0.1);
    crate(g, cx + w * 0.1, 1.1, 0.25, 0.5, -0.15);
    for (let j = 0; j < 4; j++) add(g, ico(0.1, 0), mat(pick(r, ["accent", "cactus", "hazard", "rust", "goop"])), cx - w * 0.11 - 0.15 + (j % 2) * 0.28, 1.74, 0.05 + Math.floor(j / 2) * 0.22);
    // bottles and jars
    for (let j = 0; j < 3; j++) {
      add(g, cyl(0.07, 0.08, 0.28, 6), mat(pick(r, ["goopDark", "olive", "accent"])), cx + w * 0.16 + j * 0.16, 1.28, 0.02);
      add(g, cyl(0.03, 0.035, 0.14, 5), mat("goopDark"), cx + w * 0.16 + j * 0.16, 1.48, 0.02);
    }
  }
  // ground crates, sacks and a barrel on each side
  crate(g, -w / 2 + 0.55, 0, 1.15, 0.66, 0.2);
  crate(g, w / 2 - 0.6, 0, 1.15, 0.6, -0.25);
  crate(g, w / 2 - 0.45, 0.6, 1.2, 0.5, 0.3);
  add(g, box(0.9, 0.4, 0.6), mat("fabric"), -w * 0.1, 0.2, 1.2, 0, 0.2, 0);
  add(g, new THREE.CapsuleGeometry ? box(0.8, 0.34, 0.55) : box(0.8, 0.34, 0.55), mat("sand"), 0.25, 0.17, 1.25, 0, -0.3, 0);
  barrel(g, -w / 2 - 0.25, 0.4, pick(r, BARRELS));
  if (chance(r, 0.6)) barrel(g, w / 2 + 0.25, 0.6, pick(r, BARRELS), chance(r, 0.4), 0.6);
  // hanging goods on strings and a lantern
  for (const x of [-w * 0.36, -w * 0.06, w * 0.3]) {
    add(g, box(0.03, 0.36, 0.03), mat("metalDark"), x, 2.16, 0.95);
    add(g, ico(0.12, 0), mat(pick(r, ["accent", "rust", "cactus", "hazard"])), x, 1.9, 0.95);
  }
  add(g, box(0.2, 0.26, 0.2), mat("hazard"), w / 2 - 0.2, 2.22, 0.9);
  add(g, box(0.26, 0.07, 0.26), mat("metalDark"), w / 2 - 0.2, 2.39, 0.9);
  // side pennant strings
  if (chance(r, 0.6)) {
    for (let i = 0; i < 5; i++) {
      const px = -w / 2 + 0.3 + i * ((w - 0.6) / 4);
      const t = add(g, cone(0.12, 0.22, 3), mat(i % 2 ? "accent" : "fabric"), px, 2.78 - Math.abs(i - 2) * 0.06, hz + 0.02, Math.PI, 0, 0);
      t.scale.z = 0.05;
    }
  }
  if (chance(r, 0.45)) sandPatch(g, R(r, -w * 0.3, w * 0.3), 1.1, 1.0, v * 179 + 3, "sandDark", 0.2);
  return g;
}

function refineryFamily(r, v) {
  const g = new THREE.Group();
  const trim = mat(pick(r, TRIMS));
  const R1 = R(r, 0.72, 0.98), H1 = R(r, 2.8, 3.8);
  const R2 = R(r, 0.58, 0.84), H2 = R(r, 2.2, 3.2);
  const col1 = pick(r, ["metal", "rust", "olive", "sandDark", "cream"]);
  const col2 = pick(r, ["rust", "metal", "goopDark", "accent", "olive"]);
  add(g, box(5.6, 0.16, 3.0), mat("sandDark"), 0, 0.08, 0);
  const tank = (x, rad, h, m) => {
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      add(g, box(0.14, 0.5, 0.14), trim, x + Math.cos(a) * rad * 0.72, 0.33, Math.sin(a) * rad * 0.72);
    }
    add(g, cyl(rad, rad, h, 12), mat(m), x, 0.58 + h / 2, 0);
    const cap = add(g, ico(rad * 0.96, 1), mat(m), x, 0.58 + h, 0);
    cap.scale.y = 0.45;
    for (const yy of [0.28, 0.72]) add(g, torus(rad + 0.03, 0.06, 5, 14), trim, x, 0.58 + h * yy, 0, Math.PI / 2, 0, 0);
    add(g, cyl(rad * 0.3, rad * 0.32, 0.18, 8), mat("metalDark"), x, 0.58 + h + rad * 0.42, 0);
    add(g, box(rad * 0.7, rad * 0.5, 0.07), mat("hazard"), x, 0.58 + h * 0.55, rad + 0.01);
  };
  tank(-1.5, R1, H1, col1);
  tank(0.5, R2, H2, col2);
  // catwalk between the tanks
  add(g, box(1.9, 0.08, 0.72), mat("metal"), -0.5, 1.86, 0.5);
  for (const e of [-0.85, 0, 0.85]) add(g, box(0.07, 0.72, 0.07), trim, -0.5 + e, 2.26, 0.84);
  add(g, box(1.9, 0.06, 0.06), trim, -0.5, 2.62, 0.84);
  // pipe run with valves
  add(g, cyl(0.13, 0.13, 2.2, 8), mat("rust"), -0.5, H2 + 0.72, 0.05, 0, 0, Math.PI / 2);
  add(g, cyl(0.13, 0.13, 0.8, 8), mat("rust"), 0.6, H2 + 0.38, 0.05);
  add(g, cyl(0.13, 0.13, 0.8, 8), mat("rust"), -1.5, H2 + 0.38, 0.05);
  add(g, torus(0.22, 0.05, 5, 10), mat("hazard"), -0.5, H2 + 0.62, 0.24);
  add(g, cyl(0.05, 0.05, 0.26, 5), mat("metal"), -0.5, H2 + 0.62, 0.15);
  add(g, cyl(0.1, 0.1, 1.7, 7), mat("metal"), -1.5, 1.2, -0.9, 0, 0.4, Math.PI / 2);
  add(g, cyl(0.1, 0.1, 1.3, 7), mat("metal"), 0.1, 1.2, -1.0, 0, 0, Math.PI / 2);
  // flare stack
  const Hs = R(r, 4.0, 4.8), fx = 2.05, fz = -0.4;
  add(g, cyl(0.15, 0.24, Hs, 8), mat("metalDark"), fx, 0.16 + Hs / 2, fz);
  for (const y of [1.4, 2.8]) {
    const w2 = 0.5 - y * 0.05;
    add(g, box(w2 * 2, 0.07, 0.07), trim, fx, y, fz);
    add(g, box(0.07, 0.07, w2 * 2), trim, fx, y, fz);
    add(g, box(0.07, 1.5, 0.07), trim, fx - w2, 0.8 + y * 0.34, fz, 0, 0, 0.35);
    add(g, box(0.07, 1.5, 0.07), trim, fx + w2, 0.8 + y * 0.34, fz, 0, 0, -0.35);
  }
  add(g, torus(0.26, 0.06, 5, 10), mat("rust"), fx, 0.16 + Hs, fz, Math.PI / 2, 0, 0);
  add(g, cone(0.3, 0.7, 6), mat("hazard"), fx, 0.16 + Hs + 0.42, fz);
  add(g, cone(0.16, 0.44, 6), mat("accent"), fx, 0.16 + Hs + 0.34, fz);
  // ladder on the first tank, control box, puddle, barrels
  for (const e of [-0.2, 0.2]) add(g, box(0.06, H1 * 0.9, 0.06), trim, -1.5 + e, 0.58 + H1 * 0.45, R1 + 0.12);
  for (let i = 0; i < 5; i++) add(g, box(0.42, 0.05, 0.05), trim, -1.5, 1.0 + i * (H1 * 0.16), R1 + 0.12);
  add(g, box(0.5, 0.8, 0.42), mat(pick(r, ["metal", "accent", "olive"])), 2.15, 0.56, 1.1);
  add(g, box(0.3, 0.22, 0.06), mat("hazard"), 2.15, 0.72, 1.33);
  add(g, new THREE.CylinderGeometry(0.75, 0.85, 0.05, 9), goopMat(), R(r, -1.2, 0.4), 0.16, 1.2);
  if (chance(r, 0.6)) barrel(g, -2.5, 1.05, pick(r, BARRELS));
  if (chance(r, 0.45)) barrel(g, -2.45, 1.6, pick(r, BARRELS), true, 0.5);
  rubble(g, r, 3, 2.4, ["sandDark", "metal", "rust"]);
  return g;
}

function waterTowerFamily(r, v) {
  const g = new THREE.Group();
  const legH = R(r, 1.9, 2.6), rad = R(r, 1.15, 1.45), th = R(r, 1.3, 1.8);
  const legM = mat(pick(r, ["metalDark", "woodDark", "rustDark", "metal"]));
  const tankM = mat(pick(r, ["rust", "metal", "olive", "sandDark", "accent", "goopDark", "cream"]));
  const trim = mat(pick(r, TRIMS));
  const sp = R(r, 0.85, 1.0); // half spread of the legs
  add(g, box(sp * 2 + 1.0, 0.16, sp * 2 + 1.0), mat("metalDark"), 0, 0.08, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    add(g, box(0.18, legH, 0.18), legM, sx * sp, legH / 2, sz * sp, sz * 0.07, 0, -sx * 0.07);
    add(g, box(0.34, 0.2, 0.34), mat("metalDark"), sx * sp, 0.16, sz * sp);
  }
  // cross braces on all four sides
  for (const t of [0.45, 0.8]) {
    const y = legH * t;
    for (const s of [-1, 1]) {
      add(g, box(sp * 2, 0.09, 0.09), legM, 0, y, s * sp);
      add(g, box(0.09, 0.09, sp * 2), legM, s * sp, y, 0);
    }
  }
  for (const s of [-1, 1]) {
    const len = Math.hypot(sp * 2, legH * 0.34);
    const ang = Math.atan2(legH * 0.34, sp * 2);
    add(g, box(len, 0.08, 0.08), legM, 0, legH * 0.3, s * sp, 0, 0, ang);
    add(g, box(len, 0.08, 0.08), legM, 0, legH * 0.52, s * sp, 0, 0, -ang);
    add(g, box(0.08, 0.08, len), legM, s * sp, legH * 0.3, 0, ang, 0, 0);
  }
  // platform and tank
  const py = legH + 0.04;
  add(g, box(sp * 2 + 0.7, 0.16, sp * 2 + 0.7), trim, 0, py, 0);
  const ty = py + 0.08 + th / 2;
  add(g, cyl(rad, rad * 1.03, th, 12), tankM, 0, ty, 0);
  for (const yy of [0.25, 0.72]) add(g, torus(rad + 0.04, 0.07, 5, 16), trim, 0, py + 0.08 + th * yy, 0, Math.PI / 2, 0, 0);
  add(g, cyl(rad * 0.96, rad * 0.96, 0.08, 12), mat("metalDark"), 0, py + 0.08 + th + 0.02, 0);
  add(g, cone(rad * 1.12, R(r, 0.5, 0.8), 12), mat(pick(r, ["rust", "metal", "rustDark", "goopDark"])), 0, py + 0.08 + th + 0.36, 0);
  add(g, ico(0.15, 0), mat("metal"), 0, py + 0.08 + th + 0.84, 0);
  // sign board on the tank front
  signBoard(g, 0, ty, rad + 0.05, R(r, 1.5, 2.0), R(r, 0.5, 0.62), r, { skull: chance(r, 0.3) });
  // downpipe with valve
  add(g, cyl(0.12, 0.12, sp + 0.4, 8), mat("metalDark"), sp + rad * 0.5, py + 0.2, sp * 0.7, 0, 0, Math.PI / 2 - 0.2);
  add(g, cyl(0.12, 0.12, legH, 8), mat("metalDark"), sp + rad * 0.5 + 0.55, legH / 2, sp * 0.7);
  add(g, cyl(0.16, 0.16, 0.3, 8), mat("rust"), sp + rad * 0.5 + 0.55, 0.3, sp * 0.7);
  add(g, torus(0.22, 0.05, 5, 10), mat("hazard"), sp + rad * 0.5 + 0.55, 1.2, sp * 0.7 + 0.14);
  add(g, cyl(0.05, 0.05, 0.24, 5), mat("metal"), sp + rad * 0.5 + 0.55, 1.2, sp * 0.7 + 0.1);
  // ladder up the front-left leg
  for (const e of [-0.2, 0.2]) add(g, box(0.06, legH + 0.4, 0.06), trim, -sp + e, (legH + 0.4) / 2, sp + 0.15);
  for (let i = 0; i < 6; i++) add(g, box(0.42, 0.05, 0.05), trim, -sp, 0.45 + i * ((legH - 0.2) / 6), sp + 0.15);
  // base clutter
  if (chance(r, 0.6)) barrel(g, -sp - 0.45, sp + 0.5, pick(r, BARRELS));
  if (chance(r, 0.5)) crate(g, sp + 0.2, 0, sp + 0.65, 0.6, r() * 0.5);
  if (chance(r, 0.5)) sandPatch(g, R(r, -0.8, 0.8), sp + 0.6, 1.0, v * 181 + 3, "sandDark", 0.2);
  if (chance(r, 0.4)) goopBlob(g, R(r, -0.8, 0.8), sp + 0.9, 0.36, v * 191 + 1);
  return g;
}

export const BUILD_FAMILIES_B = [
  { key: "bld_gas", name: "Gas Station", cat: "Buildings", weight: 10, build: gasStationFamily },
  { key: "bld_bar", name: "Bar Entrance", cat: "Buildings", weight: 12, build: barEntranceFamily },
  { key: "bld_shop", name: "Shop Front", cat: "Buildings", weight: 14, build: shopFrontFamily },
  { key: "bld_market", name: "Market Stall Block", cat: "Buildings", weight: 10, build: marketBlockFamily },
  { key: "bld_refinery", name: "Refinery", cat: "Buildings", weight: 12, build: refineryFamily },
  { key: "bld_watertower", name: "Water Tower", cat: "Buildings", weight: 12, build: waterTowerFamily },
];
