import * as THREE from "three";
import { mat, goopMat, jitterGeometry, rng } from "./materials.js";
import * as sceneKit from "./scene-kit.js";
import * as sceneKit2 from "./scene-kit-2.js";
import * as sceneKit3 from "./scene-kit-3.js";
import * as sceneKit4 from "./scene-kit-4.js";
import * as buildingsKit from "./buildings-kit.js";

// ---------- helpers ----------

function add(parent, geo, material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (rt, rb, h, s = 8) => new THREE.CylinderGeometry(rt, rb, h, s);
const cone = (r, h, s = 8) => new THREE.ConeGeometry(r, h, s);
const ico = (r, d = 0) => new THREE.IcosahedronGeometry(r, d);

function wheel(parent, x, y, z, r = 0.5, w = 0.34) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  add(g, cyl(r, r, w, 10), mat("rubber"), 0, 0, 0, 0, 0, Math.PI / 2);
  add(g, cyl(r * 0.45, r * 0.45, w + 0.05, 6), mat("metal"), 0, 0, 0, 0, 0, Math.PI / 2);
  parent.add(g);
  return g;
}

// ---------- buildings ----------

function scrapShack() {
  const g = new THREE.Group();
  add(g, box(3.4, 2.2, 3.0), mat("rustDark"), 0, 1.1, 0);
  add(g, box(3.8, 0.14, 3.6), mat("rust"), 0, 2.42, -0.1, 0.14, 0, 0.1);
  // corrugation strips on the roof
  for (let i = -3; i <= 3; i++) {
    add(g, box(0.12, 0.08, 3.5), mat("metalDark"), i * 0.52, 2.52 + (i % 2 ? 0.02 : 0), -0.1, 0.14, 0, 0.1);
  }
  // door and window
  add(g, box(0.9, 1.6, 0.12), mat("metalDark"), -0.75, 0.8, 1.52);
  add(g, box(0.78, 1.42, 0.16), mat("rust"), -0.75, 0.8, 1.55);
  add(g, box(0.75, 0.6, 0.1), mat("glass"), 0.8, 1.35, 1.52);
  add(g, box(0.85, 0.1, 0.16), mat("metal"), 0.8, 1.68, 1.54);
  // chimney pipe
  add(g, cyl(0.14, 0.14, 1.4), mat("metalDark"), 1.2, 2.9, -0.9);
  add(g, cyl(0.22, 0.16, 0.2), mat("rust"), 1.2, 3.62, -0.9);
  // lean-to shed on the left
  add(g, box(1.2, 1.5, 2.0), mat("metal"), -2.2, 0.75, 0.3);
  add(g, box(1.5, 0.12, 2.4), mat("rustDark"), -2.2, 1.56, 0.3, 0, 0, -0.22);
  // antenna
  add(g, cyl(0.035, 0.035, 1.8, 5), mat("metal"), 1.5, 3.0, 1.2, 0.1, 0, -0.18);
  add(g, box(0.7, 0.05, 0.05), mat("metal"), 1.66, 3.6, 1.2, 0.1, 0, -0.18);
  add(g, box(0.5, 0.05, 0.05), mat("metal"), 1.6, 3.32, 1.2, 0.1, 0, -0.18);
  // water barrel
  add(g, cyl(0.34, 0.34, 0.8, 10), mat("accent"), 2.05, 0.4, 1.3);
  add(g, cyl(0.37, 0.37, 0.08, 10), mat("metalDark"), 2.05, 0.62, 1.3);
  return g;
}

function gateTower() {
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    add(g, box(1.5, 4.0, 1.5), mat("rustDark"), s * 2.5, 2.0, 0);
    add(g, box(1.9, 0.25, 1.9), mat("metalDark"), s * 2.5, 4.1, 0);
    add(g, box(1.7, 0.9, 1.7), mat("metal"), s * 2.5, 4.68, 0);
    add(g, cone(1.45, 1.1, 4), mat("rust"), s * 2.5, 5.68, 0, 0, Math.PI / 4, 0);
    // spikes
    for (let i = -1; i <= 1; i++) {
      add(g, cone(0.13, 0.8, 5), mat("metal"), s * 2.5 + i * 0.55, 4.3, 0.95);
      add(g, cone(0.13, 0.8, 5), mat("metal"), s * 2.5, 4.3, 0.95 + i * 0.3);
    }
    // slits
    add(g, box(0.25, 0.9, 0.1), mat("glass"), s * 2.5, 2.6, 0.77);
  }
  // bridge beam
  add(g, box(5.6, 0.7, 1.1), mat("rust"), 0, 3.55, 0);
  add(g, box(3.2, 1.0, 0.25), mat("hazard"), 0, 3.55, 0.68);
  for (let i = -2; i <= 2; i++) {
    add(g, box(0.42, 1.0, 0.29), mat("metalDark"), i * 0.62, 3.55, 0.69, 0, 0, 0.5);
  }
  add(g, box(5.2, 0.14, 1.3), mat("metalDark"), 0, 3.98, 0);
  // skull plate on top
  add(g, ico(0.52, 0), mat("bone"), 0, 4.55, 0.35);
  add(g, box(0.75, 0.42, 0.55), mat("bone"), 0, 4.12, 0.38);
  add(g, ico(0.14, 0), mat("glass"), -0.22, 4.62, 0.75);
  add(g, ico(0.14, 0), mat("glass"), 0.22, 4.62, 0.75);
  // hanging chains
  for (const s of [-1, 1]) {
    add(g, box(0.06, 1.2, 0.06), mat("metalDark"), s * 1.3, 2.6, 0.3);
    add(g, box(0.34, 0.06, 0.06), mat("metalDark"), s * 1.3, 2.0, 0.3);
  }
  // ground rubble
  add(g, jitterGeometry(ico(0.45, 0), 0.18, 4), mat("metalDark"), -2.9, 0.25, 1.0);
  add(g, jitterGeometry(ico(0.35, 0), 0.14, 9), mat("rustDark"), 2.9, 0.2, 0.9);
  return g;
}

function watchTower() {
  const g = new THREE.Group();
  // legs
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    add(g, box(0.22, 4.2, 0.22), mat("woodDark"), sx * 1.0, 2.1, sz * 1.0, sz * 0.06, 0, -sx * 0.05);
  }
  // cross braces
  for (const y of [1.2, 2.6]) {
    add(g, box(2.2, 0.14, 0.14), mat("wood"), 0, y, 1.02, 0, 0, 0.5);
    add(g, box(2.2, 0.14, 0.14), mat("wood"), 0, y, -1.02, 0, 0, -0.5);
    add(g, box(0.14, 0.14, 2.2), mat("wood"), 1.02, y, 0, 0.5, 0, 0);
    add(g, box(0.14, 0.14, 2.2), mat("wood"), -1.02, y, 0, -0.5, 0, 0);
  }
  // platform
  add(g, box(2.8, 0.2, 2.8), mat("wood"), 0, 4.3, 0);
  add(g, box(3.0, 0.1, 0.1), mat("rust"), 0, 4.9, 1.4);
  add(g, box(0.1, 0.1, 3.0), mat("rust"), 1.4, 4.9, 0);
  add(g, box(3.0, 0.1, 0.1), mat("rust"), 0, 4.9, -1.4);
  add(g, box(0.1, 0.1, 3.0), mat("rust"), -1.4, 4.9, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    add(g, box(0.12, 0.7, 0.12), mat("rustDark"), sx * 1.36, 4.7, sz * 1.36);
  }
  // cabin
  add(g, box(1.8, 1.4, 1.8), mat("rustDark"), 0, 5.1, 0);
  add(g, box(0.9, 0.5, 0.1), mat("glass"), 0, 5.3, 0.92);
  add(g, box(0.1, 0.5, 0.9), mat("glass"), 0.92, 5.3, 0);
  add(g, cone(1.7, 1.0, 4), mat("rust"), 0, 6.3, 0, 0, Math.PI / 4, 0);
  // ladder
  for (const sx of [-0.3, 0.3]) {
    add(g, box(0.08, 4.4, 0.08), mat("metalDark"), sx, 2.2, -1.35, 0.08, 0, 0);
  }
  for (let y = 0.5; y < 4.2; y += 0.55) {
    add(g, box(0.62, 0.07, 0.07), mat("metal"), 0, y, -1.35 - y * 0.08);
  }
  // spotlight
  add(g, cyl(0.2, 0.28, 0.4, 8), mat("metal"), 0.95, 5.9, 1.1, Math.PI / 2.4, 0, 0);
  add(g, cyl(0.23, 0.23, 0.05, 8), mat("hazard"), 0.95, 5.82, 1.28, Math.PI / 2.4, 0, 0);
  return g;
}

function gasStation() {
  const g = new THREE.Group();
  // canopy
  add(g, box(6.4, 0.35, 3.6), mat("rust"), 0, 3.5, 0);
  add(g, box(6.6, 0.18, 0.5), mat("hazard"), 0, 3.36, 1.6);
  for (let i = -3; i <= 3; i++) {
    add(g, box(0.3, 0.18, 0.54), mat("metalDark"), i * 0.85, 3.36, 1.6, 0, 0, 0.5);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    add(g, box(0.32, 3.5, 0.32), mat("metal"), sx * 2.5, 1.75, sz * 1.3);
    add(g, box(0.55, 0.3, 0.55), mat("metalDark"), sx * 2.5, 0.15, sz * 1.3);
  }
  // pump
  add(g, box(0.9, 1.9, 0.7), mat("rustDark"), 0.9, 0.95, 0.2);
  add(g, box(0.74, 0.6, 0.08), mat("cream"), 0.9, 1.45, 0.56);
  add(g, box(0.74, 0.5, 0.08), mat("glass"), 0.9, 0.85, 0.56);
  add(g, box(0.12, 1.3, 0.12), mat("metalDark"), 0.3, 1.0, 0.2);
  add(g, box(1.0, 0.08, 0.1), mat("metalDark"), 1.35, 1.75, 0.2);
  // oil drum + tyres
  add(g, cyl(0.4, 0.4, 0.95, 10), mat("accent"), -1.5, 0.48, 0.6);
  add(g, cyl(0.42, 0.42, 0.1, 10), mat("metalDark"), -1.5, 0.75, 0.6);
  add(g, new THREE.TorusGeometry(0.42, 0.19, 8, 12), mat("rubber"), -1.35, 0.21, 1.35, Math.PI / 2, 0, 0);
  add(g, new THREE.TorusGeometry(0.42, 0.19, 8, 12), mat("rubber"), -1.3, 0.6, 1.35, Math.PI / 2, 0.2, 0);
  // back building
  add(g, box(2.2, 2.0, 1.8), mat("rustDark"), 2.2, 1.0, -1.6);
  add(g, box(2.5, 0.14, 2.1), mat("metal"), 2.2, 2.08, -1.55, 0, 0, 0.08);
  add(g, box(0.9, 1.2, 0.1), mat("metalDark"), 2.0, 0.95, -0.68);
  add(g, box(0.8, 0.55, 0.1), mat("glass"), 2.7, 1.35, -0.68);
  // sign pole with fuel drop
  add(g, cyl(0.09, 0.09, 4.6, 6), mat("metalDark"), -2.9, 2.3, -1.3);
  add(g, box(1.4, 1.4, 0.2), mat("hazard"), -2.9, 4.4, -1.3, 0, 0.2, 0);
  add(g, box(1.1, 1.1, 0.24), mat("rustDark"), -2.9, 4.4, -1.3, 0, 0.2, 0);
  add(g, cone(0.34, 0.9, 6), mat("accent"), -2.9, 4.55, -1.16, 0, 0.2, 0);
  return g;
}

function scrapGarage() {
  const g = new THREE.Group();
  // floor
  add(g, box(4.6, 0.16, 4.0), mat("metalDark"), 0, 0.08, 0);
  // back and side walls
  add(g, box(4.4, 2.8, 0.22), mat("rustDark"), 0, 1.45, -1.85);
  add(g, box(0.22, 2.8, 3.8), mat("rust"), -2.1, 1.45, 0);
  add(g, box(0.22, 2.4, 2.2), mat("metal"), 2.1, 1.25, -0.8);
  // roof: corrugated slabs, one tilted
  add(g, box(4.8, 0.16, 2.6), mat("rust"), 0, 3.0, -1.0, 0.12, 0, 0);
  add(g, box(4.8, 0.14, 2.0), mat("metal"), 0, 2.8, 1.0, -0.16, 0, 0);
  for (let i = -4; i <= 4; i++) {
    add(g, box(0.14, 0.07, 2.6), mat("metalDark"), i * 0.55, 3.1 - 0.02 * Math.abs(i), -1.0, 0.12, 0, 0);
  }
  // beams
  for (const sx of [-1, 1]) {
    add(g, box(0.22, 2.9, 0.22), mat("metal"), sx * 2.15, 1.45, 1.45);
  }
  add(g, box(4.7, 0.22, 0.22), mat("metal"), 0, 2.85, 1.45);
  // open sign
  add(g, box(1.4, 0.7, 0.12), mat("hazard"), 0, 3.65, 1.45);
  add(g, box(1.5, 0.8, 0.1), mat("rustDark"), 0, 3.65, 1.42);
  for (let i = -1; i <= 1; i++) {
    add(g, box(0.3, 0.3, 0.14), mat("metalDark"), i * 0.42, 3.65, 1.52, 0, 0, Math.PI / 4);
  }
  // workbench + tool
  add(g, box(1.8, 0.12, 0.7), mat("wood"), -1.15, 1.0, -1.45);
  add(g, box(0.12, 1.0, 0.12), mat("woodDark"), -1.9, 0.5, -1.45);
  add(g, box(0.12, 1.0, 0.12), mat("woodDark"), -0.4, 0.5, -1.45);
  add(g, box(0.3, 0.45, 0.3), mat("accent"), -1.5, 1.3, -1.45);
  add(g, box(0.5, 0.3, 0.34), mat("metal"), -0.8, 1.22, -1.45);
  // tyres inside
  add(g, new THREE.TorusGeometry(0.42, 0.19, 8, 12), mat("rubber"), 1.2, 0.38, -1.1, Math.PI / 2, 0, 0);
  add(g, new THREE.TorusGeometry(0.42, 0.19, 8, 12), mat("rubber"), 1.25, 0.76, -1.1, Math.PI / 2, 0.3, 0);
  return g;
}

// ---------- vehicles ----------

function monsterTruck() {
  const g = new THREE.Group();
  add(g, box(3.4, 0.35, 1.7), mat("metalDark"), 0, 1.45, 0);
  // body
  add(g, box(1.9, 0.75, 1.76), mat("rust"), -0.2, 2.0, 0);
  add(g, box(1.15, 0.75, 1.66), mat("rustDark"), 0.55, 2.72, 0);
  add(g, box(0.08, 0.5, 1.3), mat("glass"), 1.14, 2.72, 0, 0, 0, -0.15);
  add(g, box(1.2, 0.08, 1.72), mat("metalDark"), 0.55, 3.12, 0);
  // hood + spikes
  add(g, box(0.9, 0.2, 1.7), mat("metal"), 1.35, 2.2, 0, 0, 0, -0.08);
  for (let i = -1; i <= 1; i++) {
    add(g, cone(0.1, 0.5, 5), mat("metal"), 2.05, 2.42, i * 0.55);
  }
  // roll bar
  add(g, box(0.14, 0.9, 0.14), mat("metal"), -1.0, 2.8, 0.78);
  add(g, box(0.14, 0.9, 0.14), mat("metal"), -1.0, 2.8, -0.78);
  add(g, box(0.14, 0.14, 1.7), mat("metal"), -1.0, 3.25, 0);
  // exhaust stacks
  for (const z of [-0.62, 0.62]) {
    add(g, cyl(0.11, 0.13, 1.5, 7), mat("metalDark"), -0.95, 2.5, z);
    add(g, cyl(0.16, 0.16, 0.18, 7), mat("rust"), -0.95, 3.3, z);
  }
  // front bumper
  add(g, box(0.22, 0.28, 1.9), mat("metalDark"), 1.82, 1.55, 0);
  // wheels
  wheel(g, -1.25, 0.88, 1.12, 0.88, 0.62);
  wheel(g, -1.25, 0.88, -1.12, 0.88, 0.62);
  wheel(g, 1.3, 0.88, 1.12, 0.88, 0.62);
  wheel(g, 1.3, 0.88, -1.12, 0.88, 0.62);
  // axles
  for (const x of [-1.25, 1.3]) {
    add(g, cyl(0.12, 0.12, 2.1, 6), mat("metalDark"), x, 0.88, 0, Math.PI / 2, 0, 0);
  }
  return g;
}

function wreckedCar() {
  const g = new THREE.Group();
  add(g, box(3.6, 0.55, 1.6), mat("rustDark"), 0, 0.72, 0);
  add(g, box(3.2, 0.28, 1.5), mat("rust"), 0.05, 1.1, 0);
  // cabin, tilted as if crushed
  add(g, box(1.7, 0.62, 1.42), mat("metalDark"), -0.25, 1.52, 0.02, 0, 0.04, 0.06);
  add(g, box(1.5, 0.42, 1.46), mat("glass"), -0.25, 1.55, 0.02, 0, 0.04, 0.06);
  add(g, box(1.76, 0.1, 1.5), mat("rust"), -0.25, 1.86, 0.02, 0, 0.04, 0.06);
  // open hood
  add(g, box(1.0, 0.12, 1.5), mat("metal"), 1.35, 1.36, 0.1, 0, 0, 0.55);
  add(g, box(0.9, 0.25, 1.3), mat("metalDark"), 1.35, 1.12, 0);
  // wheels: one missing, one flat
  wheel(g, -1.2, 0.4, 0.85, 0.4, 0.3);
  wheel(g, 1.2, 0.3, -0.85, 0.4, 0.3).rotation.z = 0;
  wheel(g, -1.2, 0.4, -0.85, 0.4, 0.3);
  // hub where wheel is missing
  add(g, cyl(0.18, 0.18, 0.16, 6), mat("metalDark"), 1.2, 0.32, 0.85, 0, 0, Math.PI / 2);
  // bumpers + exposed engine
  add(g, box(0.16, 0.22, 1.66), mat("metal"), -1.86, 0.66, 0);
  add(g, box(0.34, 0.34, 0.5), mat("accent"), 1.4, 1.24, 0.35);
  add(g, box(0.2, 0.2, 0.4), mat("metalDark"), 1.05, 1.25, -0.3);
  // broken window glass shard
  add(g, cone(0.2, 0.5, 3), mat("glass"), 0.42, 1.72, 0.72, 0.6, 0, 0.3);
  return g;
}

function duneBuggy() {
  const g = new THREE.Group();
  // frame
  add(g, box(2.9, 0.16, 1.3), mat("metalDark"), 0, 0.62, 0);
  add(g, box(2.5, 0.5, 1.24), mat("rust"), 0, 0.92, 0);
  // roll cage
  const bar = (x, y, z, rx, ry, rz, h = 1.1) =>
    add(g, box(0.11, h, 0.11), mat("metal"), x, y, z, rx, ry, rz);
  bar(-0.2, 1.72, 0.58, 0, 0, 0.22);
  bar(-0.2, 1.72, -0.58, 0, 0, 0.22);
  bar(-1.1, 1.5, 0.58, 0, 0, -0.3);
  bar(-1.1, 1.5, -0.58, 0, 0, -0.3);
  add(g, box(0.11, 0.11, 1.24), mat("metal"), -0.2, 2.3, 0);
  add(g, box(1.15, 0.11, 0.11), mat("metal"), -0.65, 2.02, 0.58, 0, 0, 0.12);
  add(g, box(1.15, 0.11, 0.11), mat("metal"), -0.65, 2.02, -0.58, 0, 0, 0.12);
  // seats
  add(g, box(0.5, 0.2, 0.5), mat("woodDark"), -0.45, 1.2, 0.3);
  add(g, box(0.16, 0.6, 0.5), mat("woodDark"), -0.72, 1.5, 0.3, 0, 0, 0.2);
  add(g, box(0.5, 0.2, 0.5), mat("woodDark"), -0.45, 1.2, -0.3);
  add(g, box(0.16, 0.6, 0.5), mat("woodDark"), -0.72, 1.5, -0.3, 0, 0, 0.2);
  // steering wheel
  add(g, new THREE.TorusGeometry(0.22, 0.05, 6, 10), mat("rubber"), 0.15, 1.55, 0.3, 0, Math.PI / 2, 0.5);
  // engine block at back
  add(g, box(0.7, 0.55, 0.9), mat("metal"), -1.2, 1.2, 0);
  add(g, cyl(0.13, 0.13, 0.7, 7), mat("metalDark"), -1.45, 1.3, 0.3, 0.5, 0, 0.3);
  add(g, cyl(0.13, 0.13, 0.7, 7), mat("metalDark"), -1.45, 1.3, -0.3, -0.5, 0, 0.3);
  // front light bar
  add(g, box(0.1, 0.1, 1.0), mat("metal"), 1.1, 1.32, 0);
  for (const z of [-0.34, 0, 0.34]) {
    add(g, cyl(0.1, 0.12, 0.12, 8), mat("hazard"), 1.2, 1.32, z, 0, 0, Math.PI / 2);
  }
  // wheels
  wheel(g, -1.05, 0.5, 0.82, 0.5, 0.36);
  wheel(g, -1.05, 0.5, -0.82, 0.5, 0.36);
  wheel(g, 1.05, 0.46, 0.78, 0.46, 0.3);
  wheel(g, 1.05, 0.46, -0.78, 0.46, 0.3);
  return g;
}

function airboat() {
  const g = new THREE.Group();
  // hull: box + sloped bow
  add(g, box(3.6, 0.42, 1.7), mat("metal"), 0, 0.36, 0);
  add(g, box(3.6, 0.16, 1.3), mat("rustDark"), 0, 0.1, 0);
  add(g, box(0.9, 0.42, 1.7), mat("metal"), 2.2, 0.5, 0, 0, 0, -0.55);
  add(g, box(3.7, 0.1, 1.78), mat("rust"), 0, 0.6, 0);
  // deck
  add(g, box(1.6, 0.08, 1.5), mat("wood"), -0.6, 0.67, 0);
  // seats
  add(g, box(0.55, 0.2, 0.55), mat("woodDark"), 0.2, 0.95, 0.32);
  add(g, box(0.16, 0.55, 0.55), mat("woodDark"), 0.48, 1.2, 0.32, 0, 0, -0.18);
  add(g, box(0.55, 0.2, 0.55), mat("woodDark"), 0.2, 0.95, -0.32);
  add(g, box(0.16, 0.55, 0.55), mat("woodDark"), 0.48, 1.2, -0.32, 0, 0, -0.18);
  // engine + cage fan at back
  add(g, box(0.8, 0.6, 0.7), mat("metalDark"), -1.15, 1.0, 0);
  add(g, box(0.9, 0.14, 0.8), mat("rust"), -1.15, 1.36, 0);
  add(g, cyl(0.55, 0.55, 0.56, 10, 1), mat("metal"), -1.8, 1.35, 0, 0, 0, Math.PI / 2);
  const duct = add(g, new THREE.TorusGeometry(0.56, 0.1, 6, 12), mat("metalDark"), -2.07, 1.35, 0, 0, Math.PI / 2, 0);
  duct.castShadow = true;
  // fan blades
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    add(g, box(0.05, 0.9, 0.16), mat("metalDark"), -1.9, 1.35 + Math.cos(a) * 0.0, 0, a, 0, 0).position.y = 1.35;
    const blade = g.children[g.children.length - 1];
    blade.position.set(-1.9, 1.35 + Math.sin(a) * 0.0, 0);
    blade.rotation.set(a, 0, 0);
  }
  // rudders
  add(g, box(0.1, 0.9, 0.5), mat("rustDark"), -2.25, 1.4, 0.45);
  add(g, box(0.1, 0.9, 0.5), mat("rustDark"), -2.25, 1.4, -0.45);
  // fuel tank + flag pole
  add(g, cyl(0.24, 0.24, 0.7, 8), mat("accent"), -0.8, 0.85, 1.2, 0, 0, Math.PI / 2);
  add(g, cyl(0.04, 0.04, 2.0, 5), mat("metalDark"), -1.5, 1.9, 1.15);
  add(g, box(0.06, 0.5, 0.7), mat("accent"), -1.5, 2.6, 1.5, 0, 0, 0);
  // outboard prop
  add(g, box(0.2, 0.4, 0.2), mat("metalDark"), -1.9, 0.35, 0);
  for (let i = 0; i < 3; i++) {
    add(g, box(0.05, 0.5, 0.1), mat("metal"), -2.05, 0.35, 0, (i / 3) * Math.PI, 0, 0);
  }
  return g;
}

// ---------- props ----------

function barrel() {
  const g = new THREE.Group();
  add(g, cyl(0.42, 0.42, 1.05, 10), mat("accent"), 0, 0.53, 0);
  for (const y of [0.3, 0.78]) {
    add(g, new THREE.TorusGeometry(0.425, 0.045, 5, 12), mat("metalDark"), 0, y, 0, Math.PI / 2, 0, 0);
  }
  add(g, cyl(0.38, 0.38, 0.04, 10), mat("metalDark"), 0, 1.06, 0);
  add(g, cyl(0.1, 0.1, 0.08, 6), mat("metal"), 0.16, 1.09, 0.1);
  // hazard band
  add(g, cyl(0.435, 0.435, 0.22, 10), mat("hazard"), 0, 0.54, 0);
  // second barrel lying down
  const b2 = new THREE.Group();
  b2.position.set(0.95, 0.42, 0.4);
  b2.rotation.set(0, 0.4, Math.PI / 2);
  add(b2, cyl(0.4, 0.4, 1.0, 10), mat("rust"), 0, 0, 0);
  add(b2, new THREE.TorusGeometry(0.405, 0.045, 5, 12), mat("metalDark"), 0, 0.25, 0, Math.PI / 2, 0, 0);
  add(b2, new THREE.TorusGeometry(0.405, 0.045, 5, 12), mat("metalDark"), 0, -0.25, 0, Math.PI / 2, 0, 0);
  g.add(b2);
  // small goop puddle
  add(g, new THREE.CylinderGeometry(0.45, 0.5, 0.04, 9), goopMat(), 1.15, 0.03, 0.5);
  return g;
}

function tireStack() {
  const g = new THREE.Group();
  const tor = new THREE.TorusGeometry(0.46, 0.2, 8, 12);
  const sx = [0, 0.06, -0.08, 0.02];
  const sz = [0, -0.04, 0.07, 0];
  for (let i = 0; i < 4; i++) {
    add(g, tor, mat("rubber"), sx[i], 0.21 + i * 0.39, sz[i], Math.PI / 2, 0, i * 0.5);
  }
  // loose tyres leaning and lying
  add(g, tor, mat("rubber"), 1.05, 0.21, 0.5, Math.PI / 2, 0, 0.3);
  add(g, tor, mat("rubber"), -1.0, 0.52, 0.25, Math.PI / 2, 0, 1.38);
  // hub cap and scrap
  add(g, cyl(0.26, 0.26, 0.06, 8), mat("metal"), 1.05, 0.02, 0.5);
  add(g, box(0.6, 0.1, 0.3), mat("rust"), 1.4, 0.32, -0.5, 0.3, 0.4, 0.2);
  return g;
}

function roadSign() {
  const g = new THREE.Group();
  add(g, box(0.14, 3.0, 0.14), mat("metalDark"), 0, 1.5, 0, 0, 0, 0.06);
  add(g, box(0.3, 0.25, 0.3), mat("rustDark"), 0, 0.12, 0);
  // main diamond sign
  const d = new THREE.Group();
  d.position.set(0.1, 2.55, 0.1);
  d.rotation.set(0, 0, Math.PI / 4);
  add(d, box(0.95, 0.95, 0.09), mat("hazard"), 0, 0, 0);
  add(d, box(0.7, 0.7, 0.12), mat("rustDark"), 0, 0, 0);
  add(d, cone(0.18, 0.36, 5), mat("hazard"), 0, 0.02, 0.06);
  g.add(d);
  // chevron arrow below
  for (let i = 0; i < 2; i++) {
    const a = new THREE.Group();
    a.position.set(0.14, 1.75 - i * 0.36, 0.1);
    a.rotation.set(0, 0, i === 0 ? 0.6 : -0.6);
    add(a, box(0.28, 0.42, 0.08), mat(i === 0 ? "hazard" : "metalDark"), 0, 0, 0);
    g.add(a);
  }
  // smaller route plate
  add(g, box(0.9, 0.32, 0.08), mat("cream"), 0.1, 3.25, 0.06);
  add(g, box(0.62, 0.09, 0.1), mat("metalDark"), 0.1, 3.25, 0.1);
  // bent scrap on the pole
  add(g, box(0.5, 0.06, 0.2), mat("rust"), -0.22, 1.1, 0.05, 0, 0, -0.5);
  return g;
}

function shippingContainer() {
  const g = new THREE.Group();
  const L = 3.8, H = 2.0, D = 1.9;
  add(g, box(L, H, D), mat("goopDark"), 0, H / 2, 0);
  // ribs on both long sides
  for (let i = -4; i <= 4; i++) {
    for (const s of [-1, 1]) {
      add(g, box(0.12, H - 0.24, 0.06), mat("metalDark"), i * 0.4, H / 2, s * (D / 2 + 0.02));
    }
  }
  // end ribs + doors
  add(g, box(L + 0.08, 0.14, D + 0.08), mat("rust"), 0, 0.08, 0);
  add(g, box(L + 0.08, 0.14, D + 0.08), mat("rust"), 0, H - 0.08, 0);
  for (const s of [-1, 1]) {
    for (const z of [-0.42, -0.14, 0.14, 0.42]) {
      add(g, box(0.06, H - 0.2, 0.09), mat("rust"), s * (L / 2 + 0.03), H / 2, z);
    }
    add(g, box(0.1, 0.1, 1.7), mat("metal"), s * (L / 2 + 0.06), 1.2, 0);
  }
  // corner posts
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    add(g, box(0.16, H, 0.16), mat("rustDark"), sx * (L / 2 - 0.04), H / 2, sz * (D / 2 - 0.04));
  }
  // rust patches + hazard label
  add(g, box(1.2, 0.6, 0.05), mat("rust"), -0.8, 0.75, D / 2 + 0.09);
  add(g, box(0.7, 0.45, 0.05), mat("hazard"), 1.1, 1.35, D / 2 + 0.09);
  return g;
}

function barricade() {
  const g = new THREE.Group();
  // concrete feet
  for (const x of [-1.1, 1.1]) {
    add(g, box(0.5, 0.28, 1.1), mat("metalDark"), x, 0.14, 0);
    add(g, box(0.16, 1.0, 0.16), mat("metalDark"), x, 0.7, 0.28, 0.22, 0, 0);
    add(g, box(0.16, 1.0, 0.16), mat("metalDark"), x, 0.7, -0.28, -0.22, 0, 0);
  }
  // striped plank
  add(g, box(3.0, 0.46, 0.12), mat("cream"), 0, 1.1, 0.36, 0.22, 0, 0);
  for (let i = -3; i <= 3; i++) {
    add(g, box(0.26, 0.48, 0.14), mat("accent"), i * 0.42, 1.1, 0.37, 0.22, 0, 0.5);
  }
  // second lower plank
  add(g, box(2.9, 0.22, 0.1), mat("rustDark"), 0, 0.62, 0.2, 0.1, 0, 0);
  // warning triangle
  const tri = new THREE.Group();
  tri.position.set(-1.25, 1.72, 0.44);
  add(tri, cone(0.3, 0.5, 3), mat("hazard"), 0, 0, 0, 0, 0, 0);
  g.add(tri);
  // barbed wire roll on top
  add(g, new THREE.TorusGeometry(0.3, 0.05, 5, 10), mat("metalDark"), 1.15, 1.52, 0.36, 0.22, 0, 0);
  add(g, new THREE.TorusGeometry(0.24, 0.05, 5, 10), mat("metalDark"), 1.15, 1.58, 0.42, 0.22, 0.4, 0);
  return g;
}

function generator() {
  const g = new THREE.Group();
  // skid frame
  add(g, box(2.2, 0.14, 1.2), mat("metalDark"), 0, 0.2, 0);
  add(g, box(0.16, 0.22, 1.4), mat("metalDark"), -1.05, 0.12, 0, 0, 0, 0);
  add(g, box(0.16, 0.22, 1.4), mat("metalDark"), 1.05, 0.12, 0, 0, 0, 0);
  // tank and engine
  add(g, box(1.4, 0.8, 0.95), mat("rust"), -0.25, 0.72, 0);
  add(g, box(1.5, 0.12, 1.0), mat("metal"), -0.25, 1.16, 0);
  add(g, box(0.6, 0.62, 0.85), mat("metalDark"), 0.78, 0.68, 0);
  for (let i = 0; i < 4; i++) {
    add(g, box(0.08, 0.7, 0.95), mat("metal"), 0.56 + i * 0.16, 0.72, 0);
  }
  // exhaust
  add(g, cyl(0.1, 0.1, 0.8, 7), mat("metalDark"), 0.95, 1.25, -0.28);
  add(g, cyl(0.15, 0.11, 0.22, 7), mat("rust"), 0.95, 1.68, -0.28);
  // fuel tank on top
  add(g, cyl(0.3, 0.3, 1.1, 9), mat("accent"), -0.25, 1.45, 0.1, 0, 0, Math.PI / 2);
  add(g, cyl(0.07, 0.07, 0.2, 6), mat("metalDark"), -0.6, 1.75, 0.1);
  // control box + cable
  add(g, box(0.4, 0.5, 0.5), mat("metal"), -1.15, 0.6, -0.2);
  add(g, cyl(0.06, 0.06, 0.12, 6), mat("hazard"), -1.15, 0.9, -0.2);
  add(g, new THREE.TorusGeometry(0.32, 0.07, 5, 10), mat("rubber"), -1.15, 0.35, -0.85, Math.PI / 2, 0, 0);
  // hazard stripe on tank
  add(g, box(0.5, 0.3, 0.04), mat("hazard"), -0.3, 0.7, 0.5);
  return g;
}

function skullPole() {
  const g = new THREE.Group();
  add(g, box(0.2, 3.2, 0.2), mat("woodDark"), 0, 1.6, 0, 0, 0, 0.05);
  add(g, box(1.7, 0.16, 0.16), mat("wood"), 0, 2.6, 0, 0, 0, 0.06);
  // skull
  add(g, ico(0.42, 0), mat("bone"), 0.08, 3.38, 0.08);
  add(g, box(0.6, 0.36, 0.48), mat("bone"), 0.08, 3.06, 0.1);
  add(g, ico(0.12, 0), mat("glass"), -0.08, 3.42, 0.42);
  add(g, ico(0.12, 0), mat("glass"), 0.26, 3.42, 0.42);
  // hanging bones from the crossbar
  for (const s of [-1, 1]) {
    add(g, box(0.05, 0.55, 0.05), mat("metalDark"), s * 0.65, 2.3, 0);
    add(g, cyl(0.06, 0.06, 0.5, 5), mat("bone"), s * 0.65, 1.95, 0, 0, 0, Math.PI / 2 + s * 0.3);
  }
  // torn banner
  add(g, box(0.06, 0.9, 0.8), mat("accent"), -0.92, 2.1, 0.2, 0.05, 0, 0.06);
  add(g, cone(0.4, 0.35, 3), mat("accent"), -0.92, 1.5, 0.2, 0.05, 0, Math.PI);
  // spikes + rope
  add(g, cone(0.08, 0.42, 5), mat("metal"), 0.05, 3.86, 0.02, 0, 0, 0.05);
  add(g, new THREE.TorusGeometry(0.55, 0.05, 5, 10), mat("wood"), 0, 0.55, 0, Math.PI / 2, 0, 0);
  add(g, jitterGeometry(ico(0.3, 0), 0.12, 2), mat("sandDark"), 0.5, 0.18, 0.35);
  return g;
}

// ---------- nature ----------

function deadTree() {
  const g = new THREE.Group();
  const trunk = add(g, cyl(0.2, 0.42, 2.6, 6), mat("woodDark"), 0, 1.3, 0, 0.06, 0, 0.08);
  trunk.castShadow = true;
  // roots
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    add(g, cone(0.2, 0.9, 5), mat("woodDark"), Math.cos(a) * 0.45, 0.25, Math.sin(a) * 0.45, Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1);
  }
  // branches
  const branches = [
    [0.45, 2.25, 0.1, 0.5, 0.2, -0.9, 1.5, 0.13],
    [-0.35, 2.5, -0.15, -0.3, 0.3, 0.8, 1.4, 0.12],
    [0.1, 2.9, 0.3, -0.2, -0.2, 0.2, 1.3, 0.11],
    [-0.5, 1.95, 0.25, 0.4, 0.6, 0.95, 1.1, 0.1],
    [0.4, 1.8, -0.35, -0.4, -0.5, -1.0, 1.0, 0.1],
  ];
  for (const [x, y, z, rx, ry, rz, len, r] of branches) {
    const b = add(g, cyl(r * 0.45, r, len, 5), mat("woodDark"), x, y, z, rx, ry, rz);
    b.position.x += -Math.sin(ry) * Math.sin(rz) * len * 0.3;
    // twig
    const tx = x + Math.cos(ry) * Math.cos(rz) * len * 0.5;
    const ty = y + Math.sin(rx) * len * 0.5;
    const tz = z - Math.sin(ry) * len * 0.5;
    add(g, cyl(0.03, 0.06, len * 0.55, 4), mat("woodDark"), tx, ty, tz, rx + 0.7, ry, rz - 0.5);
  }
  // hanging scrap + crows nest shape
  add(g, box(0.5, 0.06, 0.06), mat("metalDark"), 0.75, 3.1, 0.45, 0.3, 0, 0.6);
  return g;
}

function cactus() {
  const g = new THREE.Group();
  add(g, cyl(0.34, 0.4, 2.6, 7), mat("cactus"), 0, 1.3, 0);
  add(g, ico(0.34, 0), mat("cactus"), 0, 2.6, 0);
  // left arm
  add(g, cyl(0.2, 0.24, 0.8, 6), mat("cactus"), -0.62, 1.25, 0, 0, 0, Math.PI / 2);
  add(g, cyl(0.2, 0.22, 1.2, 6), mat("cactus"), -1.0, 1.85, 0);
  add(g, ico(0.2, 0), mat("cactus"), -1.0, 2.45, 0);
  // right arm, higher
  add(g, cyl(0.2, 0.24, 0.7, 6), mat("cactus"), 0.58, 1.75, 0, 0, 0, -Math.PI / 2);
  add(g, cyl(0.2, 0.22, 0.9, 6), mat("cactus"), 0.92, 2.3, 0);
  add(g, ico(0.2, 0), mat("cactus"), 0.92, 2.75, 0);
  // spines + flower
  for (const [x, y, z, s] of [[0.32, 1.6, 0.1, 1], [-0.3, 0.9, -0.2, -1], [0.2, 2.2, -0.25, 1]]) {
    add(g, cone(0.05, 0.3, 4), mat("cream"), x, y, z, 0, 0, s * (Math.PI / 2));
  }
  add(g, ico(0.14, 0), mat("accent"), 0, 2.9, 0);
  add(g, jitterGeometry(ico(0.32, 0), 0.1, 3), mat("sandDark"), 0.45, 0.14, 0.35);
  return g;
}

function rock() {
  const g = new THREE.Group();
  add(g, jitterGeometry(ico(1.15, 0), 0.5, 11), mat("sandDark"), 0, 0.85, 0);
  add(g, jitterGeometry(ico(0.72, 0), 0.36, 21), mat("metalDark"), 1.15, 0.5, 0.45);
  add(g, jitterGeometry(ico(0.5, 0), 0.28, 31), mat("sand"), -1.05, 0.36, 0.6);
  add(g, jitterGeometry(ico(0.36, 0), 0.2, 41), mat("sandDark"), 0.35, 0.22, 1.15);
  // dry grass tufts
  for (const [x, z] of [[-0.6, 1.0], [1.45, -0.5], [-1.3, -0.45]]) {
    for (let i = 0; i < 3; i++) {
      add(g, cone(0.06, 0.55, 4), mat("olive"), x + (i - 1) * 0.13, 0.27, z, (i - 1) * 0.3, 0, (i - 1) * 0.4);
    }
  }
  return g;
}

function goopBlob() {
  const g = new THREE.Group();
  const main = jitterGeometry(ico(0.95, 1), 0.26, 51);
  add(g, main, goopMat(), 0, 0.72, 0);
  add(g, jitterGeometry(ico(0.55, 0), 0.2, 61), goopMat(), 1.0, 0.42, 0.35);
  add(g, jitterGeometry(ico(0.42, 0), 0.16, 71), goopMat(), -0.95, 0.32, 0.5);
  add(g, jitterGeometry(ico(0.3, 0), 0.12, 81), goopMat(), 0.3, 0.24, -1.0);
  // puddle base
  add(g, new THREE.CylinderGeometry(1.45, 1.6, 0.08, 11), goopMat(), 0, 0.04, 0);
  // bubbles
  for (const [x, y, z, r] of [[0.3, 1.62, 0.15, 0.26], [-0.35, 1.3, 0.55, 0.16], [1.25, 0.82, 0.5, 0.18], [-1.15, 0.66, 0.62, 0.12]]) {
    add(g, ico(r, 1), goopMat(), x, y, z);
  }
  // floating glow bulbs
  for (const [x, y, z, r] of [[0.75, 2.0, -0.2, 0.16], [-0.7, 1.85, -0.5, 0.11], [0.1, 2.35, 0.35, 0.09]]) {
    add(g, ico(r, 1), mat("goop"), x, y, z);
  }
  // dead bones sticking out
  add(g, cyl(0.08, 0.08, 0.9, 5), mat("bone"), -0.6, 0.9, -0.45, 0.4, 0, 0.5);
  add(g, cyl(0.1, 0.1, 0.5, 5), mat("bone"), 0.73, 1.05, -0.55, -0.5, 0, -0.3);
  return g;
}

function mutantPalm() {
  const g = new THREE.Group();
  // curved trunk from 5 tilted segments
  let x = 0, y = 0, z = 0, lean = 0;
  for (let i = 0; i < 5; i++) {
    const h = 0.75;
    lean += 0.08;
    const r0 = 0.26 - i * 0.025;
    add(g, cyl(r0 - 0.025, r0 + 0.02, h, 6), mat("wood"), x + Math.sin(lean) * h * 0.5, y + Math.cos(lean) * h * 0.5, z, 0, 0, -lean);
    x += Math.sin(lean) * h;
    y += Math.cos(lean) * h;
  }
  // crown
  const top = new THREE.Group();
  top.position.set(x, y, z);
  g.add(top);
  add(top, ico(0.28, 0), mat("goopDark"), 0, 0.1, 0);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.2;
    const frond = new THREE.Group();
    frond.rotation.set(0, a, 0);
    add(frond, box(1.5, 0.07, 0.42), mat(i % 2 ? "leaf" : "cactus"), 0.72, 0.2, 0, 0, 0, -0.45);
    add(frond, cone(0.21, 0.6, 4), mat(i % 2 ? "cactus" : "leaf"), 1.45, -0.22, 0, 0, 0, -1.3);
    top.add(frond);
  }
  // goop cocoon
  add(top, ico(0.32, 0), goopMat(), 0.12, -0.28, 0.1);
  add(top, ico(0.2, 0), goopMat(), -0.15, -0.42, 0.2);
  // small root rocks
  add(g, jitterGeometry(ico(0.3, 0), 0.12, 5), mat("sandDark"), 0.35, 0.16, 0.25);
  return g;
}

function bush() {
  const g = new THREE.Group();
  const parts = [
    [0, 0.5, 0, 0.55, "olive"],
    [0.55, 0.36, 0.2, 0.4, "leaf"],
    [-0.5, 0.34, 0.25, 0.38, "cactus"],
    [0.15, 0.32, -0.5, 0.36, "olive"],
    [-0.25, 0.7, -0.15, 0.34, "leaf"],
  ];
  let s = 7;
  for (const [x, y, z, r, m] of parts) {
    add(g, jitterGeometry(ico(r, 0), r * 0.35, s++), mat(m), x, y, z);
  }
  // dry twigs
  add(g, cone(0.06, 0.7, 4), mat("woodDark"), 0.15, 0.8, 0.15, 0.3, 0, 0.2);
  add(g, cone(0.05, 0.6, 4), mat("woodDark"), -0.4, 0.7, -0.2, -0.2, 0, -0.4);
  // berries / seed pods
  add(g, ico(0.12, 0), mat("accent"), 0.6, 0.65, 0.35);
  add(g, ico(0.1, 0), mat("accent"), -0.45, 0.62, 0.5);
  add(g, ico(0.1, 0), mat("accent"), 0.05, 0.9, -0.35);
  return g;
}

function butte() {
  const g = new THREE.Group();
  const r = rng(77);
  // stacked strata, each a low-sided cylinder, shrinking upward
  const tiers = [
    [2.7, 3.0, 0.9, 0.25, "sandDark"],
    [2.35, 2.7, 0.9, 1.1, "rust"],
    [1.95, 2.3, 0.85, 1.95, "sandDark"],
    [1.6, 1.95, 0.8, 2.75, "sand"],
    [1.3, 1.6, 0.7, 3.5, "rust"],
    [0.95, 1.3, 0.55, 4.15, "sandDark"],
    [0.55, 0.9, 0.35, 4.6, "sand"],
  ];
  for (const [rt, rb, h, y, m] of tiers) {
    const geo = new THREE.CylinderGeometry(rt, rb, h, 7, 1);
    jitterGeometry(geo, 0.28, Math.floor(r() * 1000) + 5);
    add(g, geo, mat(m), (r() - 0.5) * 0.3, y, (r() - 0.5) * 0.3, 0, r() * Math.PI, 0);
  }
  // fallen blocks at the base
  add(g, jitterGeometry(ico(0.55, 0), 0.25, 101), mat("rustDark"), 2.5, 0.4, 0.9);
  add(g, jitterGeometry(ico(0.42, 0), 0.2, 102), mat("sandDark"), -2.35, 0.32, 1.3);
  add(g, jitterGeometry(ico(0.36, 0), 0.16, 103), mat("sand"), 0.6, 0.26, 2.45);
  return g;
}

// ---------- registry ----------

export const ASSET_DEFS = [
  { id: "scrapShack", name: "Scrap Shack", category: "Buildings", build: scrapShack },
  { id: "gateTower", name: "Skull Gate", category: "Buildings", build: gateTower },
  { id: "watchTower", name: "Watch Tower", category: "Buildings", build: watchTower },
  { id: "gasStation", name: "Gas Station", category: "Buildings", build: gasStation },
  { id: "scrapGarage", name: "Scrap Garage", category: "Buildings", build: scrapGarage },

  { id: "monsterTruck", name: "Monster Truck", category: "Vehicles", build: monsterTruck },
  { id: "wreckedCar", name: "Wrecked Car", category: "Vehicles", build: wreckedCar },
  { id: "duneBuggy", name: "Dune Buggy", category: "Vehicles", build: duneBuggy },
  { id: "airboat", name: "Airboat", category: "Vehicles", build: airboat },

  { id: "barrel", name: "Barrels", category: "Props", build: barrel },
  { id: "tireStack", name: "Tire Stack", category: "Props", build: tireStack },
  { id: "roadSign", name: "Road Sign", category: "Props", build: roadSign },
  { id: "shippingContainer", name: "Container", category: "Props", build: shippingContainer },
  { id: "barricade", name: "Barricade", category: "Props", build: barricade },
  { id: "generator", name: "Generator", category: "Props", build: generator },
  { id: "skullPole", name: "Skull Pole", category: "Props", build: skullPole },

  { id: "deadTree", name: "Dead Tree", category: "Nature", build: deadTree },
  { id: "cactus", name: "Cactus", category: "Nature", build: cactus },
  { id: "rock", name: "Rocks", category: "Nature", build: rock },
  { id: "goopBlob", name: "Goop Blob", category: "Nature", build: goopBlob },
  { id: "mutantPalm", name: "Mutant Palm", category: "Nature", build: mutantPalm },
  { id: "bush", name: "Bush", category: "Nature", build: bush },
  { id: "butte", name: "Painted Butte", category: "Nature", build: butte },

  // scene fillers: bridges (building pieces)
  { id: "woodBridge", name: "Wood Bridge", category: "Buildings", build: sceneKit.woodBridge },
  { id: "metalBridge", name: "Metal Bridge", category: "Buildings", build: sceneKit.metalBridge },

  // scene fillers: environment
  { id: "dirtRoad", name: "Dirt Road", category: "Nature", build: sceneKit.dirtRoad },
  { id: "brokenHighway", name: "Broken Highway", category: "Nature", build: sceneKit.brokenHighway },
  { id: "scrapPile", name: "Scrap Pile", category: "Nature", build: sceneKit.scrapPile },
  { id: "palmTree", name: "Palm Tree", category: "Nature", build: sceneKit.palmTree },
  { id: "stump", name: "Stump", category: "Nature", build: sceneKit.stump },
  { id: "giantBones", name: "Giant Bones", category: "Nature", build: sceneKit.giantBones },
  { id: "sandMound", name: "Sand Mound", category: "Nature", build: sceneKit.sandMound },
  { id: "reeds", name: "Reeds", category: "Nature", build: sceneKit.reeds },
  { id: "goopPuddle", name: "Goop Puddle", category: "Nature", build: sceneKit.goopPuddle },

  // scene fillers: props
  { id: "marketStall", name: "Market Stall", category: "Props", build: sceneKit.marketStall },
  { id: "pipes", name: "Pipes", category: "Props", build: sceneKit.pipes },
  { id: "utilityPole", name: "Utility Pole", category: "Props", build: sceneKit.utilityPole },
  { id: "pots", name: "Pots", category: "Props", build: sceneKit.pots },
  { id: "ramp", name: "Ramp", category: "Props", build: sceneKit.ramp },
  { id: "billboardSign", name: "Billboard Sign", category: "Props", build: sceneKit.billboardSign },
  { id: "greebles", name: "Scrap Greebles", category: "Props", build: sceneKit.greebles },
  { id: "workLamp", name: "Work Lamp", category: "Props", build: sceneKit.workLamp },
  { id: "scrapCage", name: "Scrap Cage", category: "Props", build: sceneKit.scrapCage },
  { id: "trafficCones", name: "Traffic Cones", category: "Props", build: sceneKit.trafficCones },
  { id: "banners", name: "Banners", category: "Props", build: sceneKit.banners },
  { id: "guardPost", name: "Guard Post", category: "Props", build: sceneKit.guardPost },
  { id: "scrapWindmill", name: "Scrap Windmill", category: "Props", build: sceneKit.scrapWindmill },
  { id: "goopVat", name: "Goop Vat", category: "Props", build: sceneKit.goopVat },
  { id: "targetDummy", name: "Target Dummy", category: "Props", build: sceneKit.targetDummy },
  { id: "stepLadder", name: "Step Ladder", category: "Props", build: sceneKit.stepLadder },

  // scene fillers batch 2: environment
  { id: "flowers", name: "Flowers", category: "Nature", build: sceneKit2.flowers },
  { id: "ferns", name: "Ferns", category: "Nature", build: sceneKit2.ferns },
  { id: "vines", name: "Vines", category: "Nature", build: sceneKit2.vines },
  { id: "groundTile", name: "Ground Tile", category: "Nature", build: sceneKit2.groundTile },
  { id: "wharf", name: "Wharf Piece", category: "Nature", build: sceneKit2.wharf },
  { id: "canyonWall", name: "Canyon Wall", category: "Nature", build: sceneKit2.canyonWall },
  { id: "swampWater", name: "Swamp Water", category: "Nature", build: sceneKit2.swampWater },

  // scene fillers batch 2: props
  { id: "silo", name: "Silo", category: "Props", build: sceneKit3.silo },
  { id: "crane", name: "Scrap Crane", category: "Props", build: sceneKit3.crane },
  { id: "aerial", name: "Aerial Mast", category: "Props", build: sceneKit3.aerial },
  { id: "fireplace", name: "Fireplace", category: "Props", build: sceneKit3.fireplace },
  { id: "fridge", name: "Fridge and Gas Bottles", category: "Props", build: sceneKit3.fridge },
  { id: "furniture", name: "Furniture Set", category: "Props", build: sceneKit3.furniture },
  { id: "bottles", name: "Bottle Crate", category: "Props", build: sceneKit3.bottles },
  { id: "foodProps", name: "Food Props", category: "Props", build: sceneKit3.foodProps },
  { id: "baskets", name: "Shopping Baskets", category: "Props", build: sceneKit3.baskets },
  { id: "umbrella", name: "Patio Umbrella", category: "Props", build: sceneKit3.umbrella },
  { id: "barCounter", name: "Bar Counter", category: "Props", build: sceneKit4.barCounter },
  { id: "decals", name: "Road Markings", category: "Props", build: sceneKit4.decals },
  { id: "arcade", name: "Arcade Machine", category: "Props", build: sceneKit4.arcade },
  { id: "plushies", name: "Plush Toys", category: "Props", build: sceneKit4.plushies },
  { id: "wrappedBody", name: "Wrapped Bundles", category: "Props", build: sceneKit4.wrappedBody },
  { id: "shredder", name: "Shredder Machine", category: "Props", build: sceneKit4.shredder },
  { id: "shipwreck", name: "Shipwreck", category: "Props", build: sceneKit4.shipwreck },
  { id: "skulls", name: "Skull Pile", category: "Props", build: sceneKit4.skulls },
  { id: "octopusThrone", name: "Octopus Throne", category: "Props", build: sceneKit4.octopusThrone },
  { id: "whaleTunnel", name: "Whale Tunnel", category: "Props", build: sceneKit4.whaleTunnel },

  // buildings batch
  { id: "barEntrance", name: "Bar Entrance", category: "Buildings", build: buildingsKit.barEntrance },
  { id: "scrapBuildingA", name: "Scrap Building (Tall)", category: "Buildings", build: buildingsKit.scrapBuildingA },
  { id: "scrapBuildingB", name: "Scrap Building (Low)", category: "Buildings", build: buildingsKit.scrapBuildingB },
  { id: "scrapBuildingC", name: "Scrap Building (Corner)", category: "Buildings", build: buildingsKit.scrapBuildingC },
  { id: "fightPit", name: "Fight Pit", category: "Buildings", build: buildingsKit.fightPit },
  { id: "refinery", name: "Refinery", category: "Buildings", build: buildingsKit.refinery },
  { id: "sewerBlock", name: "Sewer Block", category: "Buildings", build: buildingsKit.sewerBlock },
  { id: "shed", name: "Shed", category: "Buildings", build: buildingsKit.shed },
  { id: "containerHome", name: "Container Home", category: "Buildings", build: buildingsKit.containerHome },
  { id: "planeCrash", name: "Plane Crash", category: "Buildings", build: buildingsKit.planeCrash },
  { id: "planeFront", name: "Plane Cockpit", category: "Buildings", build: buildingsKit.planeFront },
  { id: "planeEngine", name: "Plane Engine", category: "Buildings", build: buildingsKit.planeEngine },
  { id: "blimpWreck", name: "Blimp Wreck", category: "Buildings", build: buildingsKit.blimpWreck },
  { id: "bombBig", name: "Big Bomb", category: "Buildings", build: buildingsKit.bombBig },
  { id: "marketBlock", name: "Market Stall Block", category: "Buildings", build: buildingsKit.marketBlock },
  { id: "cityWall", name: "City Wall Segment", category: "Buildings", build: buildingsKit.cityWall },
];

export function buildAsset(def) {
  const group = def.build();
  group.name = def.name;
  group.userData.def = def;
  // Center each asset on its footprint.
  const bounds = new THREE.Box3().setFromObject(group);
  const center = bounds.getCenter(new THREE.Vector3());
  group.children.forEach((c) => {
    c.position.x -= center.x;
    c.position.z -= center.z;
  });
  return group;
}
