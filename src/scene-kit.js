import * as THREE from "three";
import { mat, goopMat, jitterGeometry, rng } from "./materials.js";

// Helpers for the scene-filler kit (roads, bridges, scrap, market items).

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

function crate(parent, x, y, z, s = 0.7, ry = 0) {
  const c = new THREE.Group();
  c.position.set(x, y + s / 2, z);
  c.rotation.y = ry;
  add(c, box(s, s, s), mat("wood"), 0, 0, 0);
  for (const e of [-1, 1]) {
    add(c, box(s + 0.04, 0.09, s + 0.04), mat("woodDark"), 0, e * (s / 2 - 0.06), 0);
    add(c, box(0.09, s + 0.04, s + 0.04), mat("woodDark"), e * (s / 2 - 0.02), 0, 0);
  }
  parent.add(c);
  return c;
}

// ---------- environment ----------

export function dirtRoad() {
  const g = new THREE.Group();
  // road bed, 8 long and 4.2 wide so pieces tile
  add(g, box(8, 0.12, 4.2), mat("sandDark"), 0, 0.06, 0);
  // wheel ruts
  for (const z of [-1.0, 1.0]) add(g, box(8, 0.02, 0.5), mat("sand"), 0, 0.125, z);
  // gravel along both edges
  for (let i = 0; i < 9; i++) {
    for (const s of [-1, 1]) {
      add(g, jitterGeometry(ico(0.2, 0), 0.1, 200 + i * 2 + (s > 0 ? 1 : 0)), mat("sand"), -3.7 + i * 0.92, 0.12, s * 2.14);
    }
  }
  // faded centre dashes
  for (const x of [-2.8, -1, 1, 2.8]) add(g, box(1.1, 0.02, 0.2), mat("cream"), x, 0.13, 0);
  // plank patches across the ruts
  add(g, box(0.5, 0.08, 2.3), mat("wood"), 0.6, 0.17, 0.9, 0, 0.2, 0);
  add(g, box(0.5, 0.08, 1.7), mat("woodDark"), 1.3, 0.17, -1.1, 0, -0.15, 0);
  // roadside marker post
  add(g, box(0.16, 0.9, 0.16), mat("metalDark"), -3.7, 0.55, 2.05);
  add(g, box(0.3, 0.24, 0.18), mat("hazard"), -3.7, 1.05, 2.05);
  return g;
}

export function brokenHighway() {
  const g = new THREE.Group();
  // raised deck
  add(g, box(7.6, 0.35, 4.4), mat("metal"), 0, 1.25, 0);
  add(g, box(7.7, 0.12, 4.5), mat("sandDark"), 0, 1.46, 0);
  // support walls
  for (const x of [-2.6, 0.8]) {
    add(g, box(0.7, 1.1, 3.6), mat("sandDark"), x, 0.55, 0);
    add(g, box(0.9, 0.16, 4.0), mat("sand"), x, 1.02, 0);
  }
  // broken end: tilted slab and bent rebar
  add(g, box(1.4, 0.24, 4.4), mat("metal"), 4.5, 0.92, 0, 0, 0, -0.44);
  for (let i = -2; i <= 2; i++) {
    add(g, box(0.9, 0.05, 0.05), mat("rustDark"), 3.95, 1.38, i * 0.75, 0, 0, 0.4);
  }
  // guard rails
  for (const s of [-1, 1]) {
    add(g, box(7.4, 0.16, 0.1), mat("rust"), 0, 2.05, s * 2.2);
    for (const x of [-3.4, -1.7, 0, 1.7, 3.4]) add(g, box(0.1, 0.6, 0.1), mat("metalDark"), x, 1.78, s * 2.2);
  }
  // lane dashes
  for (const x of [-2.6, -0.6, 1.4]) add(g, box(1.1, 0.02, 0.2), mat("hazard"), x, 1.53, 0);
  // fallen concrete at the break
  add(g, jitterGeometry(ico(0.55, 0), 0.25, 301), mat("sandDark"), 2.3, 0.4, 2.7);
  add(g, jitterGeometry(ico(0.4, 0), 0.2, 302), mat("metal"), 3.2, 0.3, -2.7);
  return g;
}

export function scrapPile() {
  const g = new THREE.Group();
  const r = rng(404);
  // heap core
  add(g, jitterGeometry(ico(1.5, 0), 0.7, 41), mat("rustDark"), 0, 0.75, 0);
  add(g, jitterGeometry(ico(0.9, 0), 0.4, 42), mat("rust"), -1.0, 0.5, 0.8);
  // bent sheets and beams
  add(g, box(2.2, 0.1, 1.4), mat("metal"), -0.5, 1.35, 0.1, 0.35, 0.4, 0.3);
  add(g, box(1.6, 0.09, 1.1), mat("rust"), 0.9, 1.0, -0.5, -0.4, 0.8, 0.2);
  add(g, box(2.6, 0.12, 0.28), mat("metalDark"), 0.2, 1.55, 0.3, 0.2, -0.5, 0.5);
  // pipes and rods
  add(g, cyl(0.14, 0.14, 2.6, 7), mat("metal"), -0.3, 1.1, -0.6, 1.1, 0.4, 0.3);
  add(g, cyl(0.1, 0.1, 2.0, 6), mat("rustDark"), 0.8, 0.9, 0.6, 0.6, 0.2, 1.2);
  add(g, box(0.07, 1.7, 0.07), mat("metalDark"), 0.1, 1.9, -0.2, 0.3, 0, 0.45);
  add(g, box(0.06, 1.4, 0.06), mat("metalDark"), -0.6, 1.75, 0.5, -0.4, 0, -0.5);
  // tyres and a drum
  add(g, new THREE.TorusGeometry(0.42, 0.19, 7, 11), mat("rubber"), -1.5, 0.35, -0.7, 1.2, 0.4, 0);
  add(g, new THREE.TorusGeometry(0.4, 0.18, 7, 11), mat("rubber"), 1.55, 0.5, 0.9, 0.3, 0.2, 0.5);
  add(g, cyl(0.34, 0.34, 0.8, 9), mat("accent"), 1.7, 0.42, -0.9, 0.5, 0, 1.0);
  // loose small bits
  for (let i = 0; i < 6; i++) {
    add(g, box(0.3 + r() * 0.5, 0.06, 0.2 + r() * 0.3), mat(i % 2 ? "metal" : "rust"), (r() - 0.5) * 3.4, 0.15 + r() * 0.5, (r() - 0.5) * 3.0, r() * 2, r() * 2, r() * 2);
  }
  return g;
}

export function palmTree() {
  const g = new THREE.Group();
  let x = 0, y = 0, lean = 0;
  for (let i = 0; i < 6; i++) {
    const h = 0.7;
    lean += 0.05;
    const r0 = 0.24 - i * 0.022;
    add(g, cyl(r0 - 0.02, r0 + 0.03, h, 6), mat(i % 2 ? "wood" : "woodDark"), x + Math.sin(lean) * h * 0.5, y + Math.cos(lean) * h * 0.5, 0, 0, 0, -lean);
    x += Math.sin(lean) * h;
    y += Math.cos(lean) * h;
  }
  const top = new THREE.Group();
  top.position.set(x, y, 0);
  g.add(top);
  add(top, ico(0.24, 0), mat("olive"), 0, 0.05, 0);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const f = new THREE.Group();
    f.rotation.set(0, a, 0);
    add(f, box(1.6, 0.06, 0.4), mat(i % 2 ? "leaf" : "cactus"), 0.78, 0.16, 0, 0, 0, -0.35);
    add(f, cone(0.19, 0.7, 4), mat(i % 2 ? "cactus" : "leaf"), 1.55, -0.25, 0, 0, 0, -1.25);
    top.add(f);
  }
  // coconuts
  for (const [cx, cz] of [[0.16, 0.1], [-0.14, 0.14], [0.02, -0.18]]) add(top, ico(0.13, 0), mat("woodDark"), cx, -0.16, cz);
  return g;
}

export function stump() {
  const g = new THREE.Group();
  add(g, cyl(0.5, 0.68, 0.8, 7), mat("woodDark"), 0, 0.4, 0);
  add(g, cyl(0.46, 0.5, 0.08, 7), mat("wood"), 0, 0.83, 0, 0, 0.3, 0);
  add(g, new THREE.TorusGeometry(0.2, 0.025, 4, 10), mat("woodDark"), 0, 0.88, 0, Math.PI / 2, 0, 0);
  // roots
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    add(g, cone(0.17, 0.85, 5), mat("woodDark"), Math.cos(a) * 0.72, 0.2, Math.sin(a) * 0.72, Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.15);
  }
  // broken branch stub
  add(g, cyl(0.1, 0.16, 0.8, 5), mat("woodDark"), 0.62, 0.72, 0.15, 0, 0, -1.0);
  // moss clump and chipped wood
  add(g, jitterGeometry(ico(0.3, 0), 0.12, 61), mat("olive"), -0.45, 0.18, 0.55);
  add(g, box(0.28, 0.08, 0.16), mat("wood"), 0.85, 0.08, 0.6, 0, 0.6, 0.1);
  return g;
}

export function giantBones() {
  const g = new THREE.Group();
  // buried spine
  add(g, cyl(0.3, 0.34, 4.4, 7), mat("bone"), 0, 0.35, 0, 0, 0, Math.PI / 2);
  for (let i = 0; i < 5; i++) {
    const x = -1.8 + i * 0.9;
    add(g, ico(0.34, 0), mat("bone"), x, 0.5, 0);
    // ribs on both sides, arcing up and in
    for (const s of [-1, 1]) {
      add(g, cyl(0.07, 0.1, 1.9, 5), mat("bone"), x, 1.1, s * 0.85, s * 0.5, 0, 0.15);
      add(g, cyl(0.06, 0.08, 1.6, 5), mat("bone"), x, 1.85, s * 1.25, s * 1.15, 0, -0.2);
    }
  }
  // skull
  add(g, ico(0.72, 0), mat("bone"), -2.9, 0.6, 0.3);
  add(g, box(1.0, 0.55, 0.9), mat("bone"), -3.35, 0.32, 0.3);
  add(g, ico(0.18, 0), mat("glass"), -2.75, 0.72, 0.88);
  add(g, ico(0.18, 0), mat("glass"), -3.25, 0.72, 0.88);
  // horn
  add(g, cone(0.2, 0.9, 5), mat("bone"), -2.6, 1.2, 0.1, 0, 0, 0.5);
  // sand drift over the bones
  const dune = add(g, new THREE.SphereGeometry(1, 8, 4), mat("sandDark"), 0.2, 0.0, -0.3);
  dune.scale.set(1.5, 0.28, 1.0);
  return g;
}

export function sandMound() {
  const g = new THREE.Group();
  const mound = (x, z, rx, ry, rz, seed, m) => {
    const geo = new THREE.SphereGeometry(1, 8, 4);
    jitterGeometry(geo, 0.22, seed);
    const mesh = add(g, geo, mat(m), x, 0, z);
    mesh.scale.set(rx, ry, rz);
    return mesh;
  };
  mound(0, 0, 2.2, 0.72, 1.6, 71, "sand");
  mound(1.7, 0.5, 1.3, 0.44, 1.1, 72, "sandDark");
  mound(-1.6, -0.4, 1.2, 0.36, 0.95, 73, "sand");
  mound(0.3, 1.3, 1.0, 0.28, 0.7, 74, "sandDark");
  // wind ripples
  for (let i = 0; i < 3; i++) add(g, box(2.6 - i * 0.5, 0.04, 0.14), mat("sandDark"), -0.2 + i * 0.15, 0.18 + i * 0.12, -0.5 + i * 0.5, 0, 0.1 * i, 0.06);
  // grass tufts
  for (const [x, z] of [[-1.4, 0.8], [1.9, -0.6], [0.7, -1.1]]) {
    for (let i = 0; i < 3; i++) add(g, cone(0.06, 0.5, 4), mat("olive"), x + (i - 1) * 0.12, 0.22, z, (i - 1) * 0.3, 0, (i - 1) * 0.4);
  }
  // half-buried tyre
  add(g, new THREE.TorusGeometry(0.4, 0.18, 7, 11), mat("rubber"), -0.9, 0.2, 1.0, Math.PI / 2, 0, 0.5);
  return g;
}

export function reeds() {
  const g = new THREE.Group();
  const r = rng(606);
  for (let i = 0; i < 16; i++) {
    const a = r() * Math.PI * 2;
    const d = r() * 0.9;
    const h = 0.9 + r() * 1.0;
    const x = Math.cos(a) * d;
    const z = Math.sin(a) * d;
    add(g, cyl(0.025, 0.04, h, 4), mat(i % 3 ? "olive" : "cactus"), x, h / 2, z, (r() - 0.5) * 0.25, 0, (r() - 0.5) * 0.25);
    if (i % 2 === 0) add(g, cyl(0.07, 0.07, 0.34, 6), mat("woodDark"), x, h - 0.05, z);
  }
  // broad blades
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.4;
    add(g, cone(0.08, 0.9, 4), mat("leaf"), Math.cos(a) * 0.5, 0.35, Math.sin(a) * 0.5, Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6);
  }
  // muddy base
  add(g, new THREE.CylinderGeometry(1.05, 1.15, 0.08, 9), mat("sandDark"), 0, 0.04, 0);
  return g;
}

export function goopPuddle() {
  const g = new THREE.Group();
  add(g, new THREE.CylinderGeometry(1.1, 1.25, 0.06, 10), goopMat(), 0, 0.03, 0);
  add(g, jitterGeometry(ico(0.34, 0), 0.14, 501), goopMat(), 0.3, 0.14, 0.15);
  add(g, jitterGeometry(ico(0.24, 0), 0.1, 502), goopMat(), -0.45, 0.11, -0.3);
  add(g, jitterGeometry(ico(0.18, 0), 0.08, 503), goopMat(), 0.1, 0.1, -0.55);
  // bubbles
  for (const [x, y, z, rad] of [[0.15, 0.36, 0.05, 0.2], [-0.6, 0.2, 0.35, 0.12], [0.55, 0.18, -0.55, 0.1]]) add(g, ico(rad, 1), goopMat(), x, y, z);
  // floating glow bulbs
  for (const [x, y, z] of [[0.7, 0.8, 0.2], [-0.35, 0.62, -0.1]]) add(g, ico(0.07, 1), mat("goop"), x, y, z);
  // half-sunk tyre
  add(g, new THREE.TorusGeometry(0.4, 0.18, 7, 11), mat("rubber"), -0.85, 0.1, -0.55, Math.PI / 2, 0, 0.5);
  return g;
}

// ---------- props ----------

export function marketStall() {
  const g = new THREE.Group();
  // posts and beams
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(g, box(0.14, 2.5, 0.14), mat("woodDark"), sx * 1.7, 1.25, sz * 1.1);
  for (const sz of [-1, 1]) add(g, box(3.7, 0.14, 0.14), mat("wood"), 0, 2.44, sz * 1.1);
  // striped cloth canopy
  for (let i = -3; i <= 3; i++) add(g, box(0.57, 0.06, 3.0), mat(i % 2 ? "fabric" : "accent"), i * 0.57, 2.66, 0, 0.22, 0, 0);
  // front valance with scalloped tips
  for (let i = -3; i <= 3; i++) {
    add(g, box(0.5, 0.34, 0.05), mat(i % 2 ? "accent" : "fabric"), i * 0.57, 2.24, 1.52);
    const tip = add(g, cone(0.25, 0.26, 4), mat(i % 2 ? "accent" : "fabric"), i * 0.57, 2.04, 1.52, Math.PI, 0, 0);
    tip.scale.z = 0.05;
  }
  // counter
  add(g, box(3.3, 0.12, 1.2), mat("wood"), 0, 1.0, 0.4);
  add(g, box(3.3, 0.86, 0.1), mat("woodDark"), 0, 0.53, 0.98);
  for (const sx of [-1.5, 0, 1.5]) add(g, box(0.12, 1.0, 0.12), mat("woodDark"), sx, 0.5, 0.96);
  // goods: crates on the counter and on the ground
  crate(g, -1.1, 1.06, 0.35, 0.66, 0.08);
  crate(g, 0.25, 1.06, 0.5, 0.6, -0.12);
  crate(g, 1.3, 0, 1.45, 0.62, 0.3);
  const produce = (x, y, z, m) => {
    for (const [dx, dz] of [[-0.14, -0.1], [0.12, -0.08], [0, 0.12], [-0.05, 0.02]]) add(g, ico(0.1, 0), mat(m), x + dx, y, z + dz);
  };
  produce(-1.1, 1.78, 0.35, "accent");
  produce(0.25, 1.72, 0.5, "cactus");
  produce(1.3, 0.68, 1.45, "rust");
  // bottles on the counter
  for (const [bx, bz] of [[0.85, 0.2], [1.0, 0.35], [0.92, 0.05]]) {
    add(g, cyl(0.07, 0.08, 0.3, 6), mat("goopDark"), bx, 1.22, bz);
    add(g, cyl(0.03, 0.04, 0.16, 5), mat("goopDark"), bx, 1.44, bz);
  }
  // hanging goods on strings
  for (const x of [-1.45, -1.15, 1.45]) {
    add(g, box(0.03, 0.34, 0.03), mat("metalDark"), x, 2.22, 0.9);
    add(g, ico(0.12, 0), mat("accent"), x, 1.98, 0.9);
  }
  // hanging sign board
  add(g, box(1.4, 0.44, 0.08), mat("cream"), -0.4, 2.08, 1.42);
  add(g, box(1.5, 0.08, 0.1), mat("rustDark"), -0.4, 2.32, 1.42);
  add(g, box(0.9, 0.1, 0.1), mat("rustDark"), -0.4, 2.08, 1.47);
  add(g, box(0.5, 0.08, 0.1), mat("rustDark"), -0.55, 1.92, 1.47);
  // lantern in the front corner
  add(g, box(0.18, 0.24, 0.18), mat("hazard"), 1.62, 2.2, 1.0);
  add(g, box(0.24, 0.07, 0.24), mat("metalDark"), 1.62, 2.35, 1.0);
  return g;
}

export function pipes() {
  const g = new THREE.Group();
  const pipe = (x, y, z, len, rad, m, rx, ry, rz) => {
    const p = new THREE.Group();
    p.position.set(x, y, z);
    p.rotation.set(rx, ry, rz);
    add(p, cyl(rad, rad, len, 10), mat(m), 0, 0, 0);
    add(p, cyl(rad * 0.8, rad * 0.8, len + 0.05, 10), mat("glass"), 0, 0, 0);
    for (const e of [-1, 1]) add(p, new THREE.TorusGeometry(rad * 0.88, rad * 0.12, 5, 10), mat("metalDark"), 0, e * len * 0.5, 0, Math.PI / 2, 0, 0);
    g.add(p);
    return p;
  };
  // big concrete pipes stacked in a pyramid, axis along z
  pipe(-0.62, 0.55, 0, 2.6, 0.55, "sandDark", Math.PI / 2, 0, 0);
  pipe(0.62, 0.55, 0.15, 2.6, 0.55, "metal", Math.PI / 2, 0, 0);
  pipe(0, 1.52, -0.05, 2.6, 0.55, "rust", Math.PI / 2, 0.06, 0);
  // smaller pipes lying on the ground and leaning
  pipe(-1.65, 0.24, 0.5, 2.2, 0.24, "metal", Math.PI / 2, 0.35, 0);
  pipe(1.55, 0.5, -0.4, 2.4, 0.26, "rust", 1.2, 0.3, 0.2);
  // hazard plate on the top pipe
  add(g, box(0.5, 0.34, 0.05), mat("hazard"), 0, 1.55, 1.28);
  // puddle and gravel
  add(g, new THREE.CylinderGeometry(0.5, 0.55, 0.04, 8), goopMat(), 1.1, 0.03, 1.2);
  add(g, jitterGeometry(ico(0.26, 0), 0.1, 281), mat("sandDark"), -1.5, 0.12, -1.1);
  return g;
}

export function utilityPole() {
  const g = new THREE.Group();
  add(g, cyl(0.13, 0.19, 4.6, 7), mat("woodDark"), 0, 2.3, 0, 0, 0, 0.03);
  add(g, box(1.9, 0.16, 0.16), mat("wood"), 0.08, 3.9, 0, 0, 0, 0.03);
  add(g, box(1.4, 0.14, 0.14), mat("wood"), 0.06, 3.45, 0, 0, 0, 0.03);
  for (const x of [-0.75, -0.25, 0.3, 0.85]) add(g, cyl(0.07, 0.09, 0.22, 6), mat("cream"), x, 4.08, 0);
  // transformer can and bracket
  add(g, cyl(0.28, 0.28, 0.7, 8), mat("metal"), 0.34, 2.8, 0.28);
  add(g, box(0.36, 0.36, 0.3), mat("metalDark"), 0.34, 3.3, 0.24);
  add(g, box(0.1, 0.1, 0.3), mat("metalDark"), 0.34, 3.0, 0.08);
  // snapped wire hanging down
  add(g, box(0.05, 1.3, 0.05), mat("rubber"), -0.45, 3.1, 0.12, 0.2, 0, 0.3);
  // poster nailed to the pole
  add(g, box(0.44, 0.6, 0.04), mat("cream"), 0.02, 1.65, 0.18, 0, 0, 0.05);
  add(g, box(0.3, 0.08, 0.05), mat("rustDark"), 0.02, 1.78, 0.19, 0, 0, 0.05);
  add(g, box(0.24, 0.06, 0.05), mat("rustDark"), 0.02, 1.64, 0.19, 0, 0, 0.05);
  add(g, box(0.12, 0.12, 0.05), mat("accent"), 0.02, 1.46, 0.19, 0, 0, 0.05);
  // stones at the base
  add(g, jitterGeometry(ico(0.34, 0), 0.14, 222), mat("sandDark"), 0.3, 0.14, 0.28);
  return g;
}

export function pots() {
  const g = new THREE.Group();
  const pot = (x, z, s, ry, tipped = false, m = "rust") => {
    const p = new THREE.Group();
    p.position.set(x, tipped ? 0.3 * s : 0, z);
    p.rotation.set(tipped ? Math.PI / 2.2 : 0, ry, 0);
    add(p, cyl(0.34 * s, 0.22 * s, 0.62 * s, 8), mat(m), 0, 0.31 * s, 0);
    add(p, cyl(0.4 * s, 0.34 * s, 0.16 * s, 8), mat(m === "rust" ? "rustDark" : "sandDark"), 0, 0.64 * s, 0);
    add(p, cyl(0.3 * s, 0.3 * s, 0.04 * s, 8), mat("glass"), 0, 0.6 * s, 0);
    g.add(p);
    return p;
  };
  pot(0, 0, 1.15, 0);
  pot(0.95, 0.35, 0.85, 0.4, false, "sandDark");
  pot(-0.85, 0.4, 0.95, 1.0, true);
  pot(0.4, -0.9, 0.7, 0.2, true, "sandDark");
  // broken shards and a crate
  add(g, box(0.34, 0.06, 0.26), mat("rust"), 0.6, 0.05, 0.9, 0.1, 0.5, 0.1);
  add(g, box(0.24, 0.05, 0.2), mat("rustDark"), -0.2, 0.04, 1.05, 0, 1.1, 0.06);
  crate(g, -0.6, 0, -0.85, 0.6, 0.25);
  // lid leaning on the crate
  add(g, box(0.5, 0.05, 0.5), mat("wood"), -0.95, 0.42, -0.5, 0.4, 0.3, 1.1);
  return g;
}

export function ramp() {
  const g = new THREE.Group();
  const th = 0.32;
  const s = Math.sin(th), c = Math.cos(th);
  // sloped deck
  add(g, box(3.8, 0.14, 2.4), mat("rustDark"), 0, 0.65, 0, 0, 0, th);
  // wood planks laid across the deck
  for (let i = -4; i <= 4; i++) {
    const lx = i * 0.42;
    add(g, box(0.34, 0.06, 2.44), mat("wood"), lx * c - 0.1 * s, 0.65 + lx * s + 0.1 * c, 0, 0, 0, th);
  }
  // side rails
  for (const z of [-1.2, 1.2]) add(g, box(3.9, 0.14, 0.1), mat("metal"), 0, 0.68, z, 0, 0, th);
  // high end frame
  for (const z of [-1.1, 1.1]) add(g, box(0.14, 1.3, 0.14), mat("metalDark"), 1.78, 0.65, z);
  add(g, box(0.14, 0.2, 2.4), mat("metalDark"), 1.78, 1.3, 0);
  // hazard stripe on the high end
  add(g, box(0.06, 0.22, 2.4), mat("hazard"), 1.86, 1.22, 0);
  // brace under the deck
  add(g, box(0.16, 0.16, 1.2), mat("metal"), 0.9, 0.55, 0, 0.5, 0, 0.5);
  add(g, box(0.16, 0.16, 1.2), mat("metal"), 0.9, 0.55, 0, -0.5, 0, 0.5);
  // tyre by the foot
  add(g, new THREE.TorusGeometry(0.36, 0.17, 7, 11), mat("rubber"), -1.55, 0.34, 1.45, 1.2, 0.3, 0);
  add(g, jitterGeometry(ico(0.3, 0), 0.12, 291), mat("sandDark"), -1.9, 0.14, -1.2);
  return g;
}

export function billboardSign() {
  const g = new THREE.Group();
  // scaffold legs
  for (const sx of [-1, 1]) {
    add(g, box(0.16, 3.4, 0.16), mat("metalDark"), sx * 1.5, 1.7, 0.4, 0.12, 0, 0);
    add(g, box(0.16, 3.4, 0.16), mat("metalDark"), sx * 1.5, 1.7, -0.5, -0.16, 0, 0);
    add(g, box(0.12, 0.12, 1.2), mat("metal"), sx * 1.5, 1.1, -0.05);
  }
  add(g, box(3.2, 0.14, 0.14), mat("metal"), 0, 2.5, -0.3, -0.1, 0, 0.06);
  // board, tilted a little
  const p = new THREE.Group();
  p.position.set(0, 3.1, -0.08);
  p.rotation.set(0.1, 0, 0.05);
  g.add(p);
  add(p, box(4.0, 2.2, 0.14), mat("rustDark"), 0, 0, 0);
  add(p, box(3.7, 1.9, 0.1), mat("cream"), 0, 0, 0.06);
  // skull mark on the left
  add(p, ico(0.36, 0), mat("bone"), -1.1, 0.28, 0.14);
  add(p, box(0.5, 0.3, 0.1), mat("bone"), -1.1, -0.08, 0.14);
  add(p, ico(0.09, 0), mat("glass"), -1.24, 0.3, 0.44);
  add(p, ico(0.09, 0), mat("glass"), -0.96, 0.3, 0.44);
  add(p, cone(0.1, 0.36, 5), mat("bone"), -0.72, 0.62, 0.12, 0, 0, -0.5);
  // text bars on the right
  add(p, box(1.7, 0.3, 0.08), mat("rustDark"), 0.72, 0.55, 0.12);
  add(p, box(1.3, 0.2, 0.08), mat("rustDark"), 0.52, 0.1, 0.12);
  add(p, box(1.6, 0.16, 0.08), mat("accent"), 0.67, -0.35, 0.12);
  add(p, box(0.9, 0.14, 0.08), mat("metalDark"), 0.32, -0.7, 0.12);
  // torn corner patch
  add(p, box(0.7, 0.6, 0.09), mat("rust"), 1.62, 0.78, 0.08, 0, 0, 0.2);
  // lamp arm above the board
  add(g, box(0.08, 0.08, 0.7), mat("metalDark"), 0, 4.32, 0.15);
  add(g, box(0.34, 0.16, 0.24), mat("hazard"), 0, 4.22, 0.45);
  // ladder hook and hanging cloth on the left leg
  add(g, box(0.05, 0.9, 0.7), mat("accent"), -1.66, 2.4, 0.05);
  // stones at the feet
  add(g, jitterGeometry(ico(0.38, 0), 0.16, 251), mat("sandDark"), -1.5, 0.15, 0.6);
  add(g, jitterGeometry(ico(0.3, 0), 0.12, 252), mat("sand"), 1.5, 0.12, 0.55);
  return g;
}

export function greebles() {
  const g = new THREE.Group();
  const r = rng(717);
  const mats = ["metal", "rust", "metalDark", "rustDark", "accent"];
  for (let i = 0; i < 10; i++) {
    const x = (r() - 0.5) * 3.2;
    const z = (r() - 0.5) * 2.4;
    const kind = i % 5;
    const m = mat(mats[i % 5]);
    if (kind === 0) add(g, box(0.5 + r() * 0.5, 0.05, 0.3 + r() * 0.3), m, x, 0.04, z, 0.05, r() * 3, 0.05);
    else if (kind === 1) add(g, new THREE.TorusGeometry(0.16 + r() * 0.12, 0.06, 5, 8), m, x, 0.09, z, Math.PI / 2, r(), 0);
    else if (kind === 2) add(g, cyl(0.1, 0.1, 0.3 + r() * 0.3, 7), m, x, 0.12, z, Math.PI / 2, r() * 3, 0);
    else if (kind === 3) add(g, box(0.7, 0.07, 0.07), m, x, 0.08, z, 0, r() * 3, 0);
    else add(g, ico(0.12 + r() * 0.08, 0), m, x, 0.1, z);
  }
  // crate, heap and tyre in the middle
  crate(g, -0.3, 0, -0.2, 0.6, 0.3);
  add(g, jitterGeometry(ico(0.55, 0), 0.24, 231), mat("rust"), 1.0, 0.3, 0.6);
  add(g, new THREE.TorusGeometry(0.34, 0.16, 7, 11), mat("rubber"), 0.9, 0.16, -0.7, Math.PI / 2, 0, 0.4);
  add(g, cyl(0.2, 0.2, 0.5, 8), mat("accent"), 1.4, 0.25, -0.2, 0, 0.6, 0);
  return g;
}

export function workLamp() {
  const g = new THREE.Group();
  // tripod legs
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.3;
    add(g, box(0.08, 2.3, 0.08), mat("metalDark"), Math.cos(a) * 0.45, 1.0, Math.sin(a) * 0.45, Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25);
  }
  // mast
  add(g, cyl(0.06, 0.07, 1.1, 6), mat("metal"), 0, 2.05, 0);
  // light bar with two lamp heads
  add(g, box(1.3, 0.1, 0.1), mat("metalDark"), 0, 2.62, 0);
  for (const x of [-0.55, 0.55]) {
    add(g, box(0.5, 0.36, 0.22), mat("hazard"), x, 2.78, 0.08, -0.3, 0, 0);
    add(g, box(0.42, 0.28, 0.06), mat("cream"), x, 2.77, 0.2, -0.3, 0, 0);
    add(g, box(0.54, 0.08, 0.3), mat("metalDark"), x, 2.96, 0.05, -0.3, 0, 0);
  }
  // battery box and coiled cable
  add(g, box(0.6, 0.45, 0.45), mat("accent"), -0.78, 0.24, 0.32);
  add(g, box(0.7, 0.08, 0.5), mat("metalDark"), -0.78, 0.5, 0.32);
  add(g, new THREE.TorusGeometry(0.25, 0.05, 5, 9), mat("rubber"), -0.38, 0.08, 0.18, Math.PI / 2, 0, 0);
  add(g, cyl(0.04, 0.04, 0.5, 5), mat("rubber"), -0.62, 0.3, 0.62, 0, 0, 0.5);
  return g;
}

export function scrapCage() {
  const g = new THREE.Group();
  add(g, box(2.2, 0.12, 2.0), mat("metalDark"), 0, 0.06, 0);
  add(g, box(2.2, 0.1, 2.0), mat("metalDark"), 0, 2.35, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(g, box(0.12, 2.35, 0.12), mat("metal"), sx * 1.02, 1.2, sz * 0.92);
  // bars on all four sides
  for (let i = -3; i <= 3; i++) {
    for (const s of [-1, 1]) {
      add(g, cyl(0.035, 0.035, 2.2, 5), mat("metal"), i * 0.29, 1.2, s * 0.92);
      add(g, cyl(0.035, 0.035, 2.2, 5), mat("metal"), s * 1.02, 1.2, i * 0.29);
    }
  }
  // door frame on the front and a hazard padlock
  add(g, box(0.9, 0.1, 0.08), mat("metalDark"), -0.32, 2.02, 0.97);
  add(g, box(0.9, 0.1, 0.08), mat("metalDark"), -0.32, 0.38, 0.97);
  add(g, box(0.1, 2.2, 0.08), mat("metalDark"), -0.77, 1.2, 0.97);
  add(g, box(0.1, 2.2, 0.08), mat("metalDark"), 0.13, 1.2, 0.97);
  add(g, box(0.2, 0.26, 0.14), mat("hazard"), 0.06, 1.2, 1.02);
  add(g, new THREE.TorusGeometry(0.1, 0.03, 4, 8), mat("metal"), 0.06, 1.36, 1.02);
  // part roof sheet
  add(g, box(2.3, 0.08, 1.1), mat("rust"), 0, 2.43, -0.5);
  // prisoner: barrel and skull inside
  add(g, cyl(0.3, 0.3, 0.7, 8), mat("accent"), 0.45, 0.47, -0.2);
  add(g, ico(0.24, 0), mat("bone"), 0.45, 0.99, -0.2);
  return g;
}

export function trafficCones() {
  const g = new THREE.Group();
  const coneAt = (x, z, tipped = false, ry = 0, lean = 0) => {
    const c = new THREE.Group();
    if (tipped) {
      c.position.set(x, 0.26, z);
      c.rotation.set(0, ry, Math.PI / 2);
    } else {
      c.position.set(x, 0, z);
      c.rotation.set(0, ry, lean);
    }
    add(c, box(0.56, 0.08, 0.56), mat("rubber"), 0, 0.04, 0);
    add(c, cone(0.24, 0.85, 8), mat("accent"), 0, 0.5, 0);
    add(c, cyl(0.17, 0.2, 0.16, 8), mat("cream"), 0, 0.52, 0);
    g.add(c);
    return c;
  };
  coneAt(0, 0);
  coneAt(1.1, -0.3, false, 0.5);
  coneAt(-1.15, 0.25, true, 0.5);
  coneAt(0.1, 1.0, false, 1.2, 0.08);
  // oil stain
  add(g, new THREE.CylinderGeometry(0.35, 0.4, 0.02, 8), mat("glass"), 0.55, 0.02, 0.4);
  return g;
}

export function banners() {
  const g = new THREE.Group();
  // poles
  add(g, cyl(0.06, 0.08, 3.6, 6), mat("metalDark"), -1.3, 1.8, 0, 0, 0, 0.04);
  add(g, cone(0.1, 0.3, 5), mat("metal"), -1.28, 3.72, 0);
  add(g, cyl(0.06, 0.08, 3.0, 6), mat("metalDark"), 1.3, 1.5, 0, 0, 0, 0.04);
  add(g, cone(0.1, 0.3, 5), mat("metal"), 1.32, 3.12, 0);
  // crossbar and main cloth
  add(g, box(2.7, 0.08, 0.08), mat("wood"), 0, 3.32, 0);
  add(g, box(1.9, 1.7, 0.06), mat("accent"), 0, 2.42, 0.03);
  add(g, box(1.9, 0.16, 0.09), mat("fabric"), 0, 3.24, 0.04);
  // ragged bottom tip
  const tip = add(g, cone(0.98, 0.55, 4), mat("accent"), 0, 1.3, 0.03, Math.PI, 0, 0);
  tip.scale.z = 0.06;
  // emblem: skull and crossed bars
  add(g, ico(0.3, 0), mat("cream"), 0, 2.58, 0.08);
  add(g, box(0.42, 0.26, 0.08), mat("cream"), 0, 2.26, 0.08);
  add(g, box(1.1, 0.1, 0.1), mat("rustDark"), 0, 1.92, 0.08, 0, 0, 0.6);
  add(g, box(1.1, 0.1, 0.1), mat("rustDark"), 0, 1.92, 0.08, 0, 0, -0.6);
  // small pennant on the right pole
  add(g, box(0.06, 0.5, 0.9), mat("accent"), 1.44, 2.6, 0.48);
  add(g, box(0.06, 0.14, 0.9), mat("fabric"), 1.44, 2.86, 0.48);
  // rope and stones at the base
  add(g, new THREE.TorusGeometry(0.5, 0.04, 5, 10), mat("wood"), -1.3, 0.5, 0, Math.PI / 2, 0, 0);
  add(g, jitterGeometry(ico(0.32, 0), 0.14, 271), mat("sandDark"), 1.45, 0.14, 0.25);
  return g;
}

export function guardPost() {
  const g = new THREE.Group();
  // floor, back wall and side walls
  add(g, box(2.4, 0.14, 2.4), mat("metalDark"), 0, 0.07, 0);
  add(g, box(2.3, 2.3, 0.16), mat("rustDark"), 0, 1.2, -1.1);
  for (let i = -2; i <= 2; i++) add(g, box(0.12, 2.2, 0.06), mat("metalDark"), i * 0.46, 1.2, -1.0);
  add(g, box(0.16, 2.3, 1.3), mat("rust"), -1.1, 1.2, -0.5);
  add(g, box(0.16, 2.3, 1.3), mat("rust"), 1.1, 1.2, -0.5);
  // slit window
  add(g, box(1.5, 0.36, 0.06), mat("glass"), 0, 1.7, -1.0);
  // tilted roof sheet
  add(g, box(2.7, 0.14, 2.0), mat("rust"), 0, 2.48, -0.2, 0.1, 0, 0.04);
  // sandbag wall in front
  for (let i = 0; i < 3; i++) {
    add(g, box(0.72, 0.3, 0.44), mat("fabric"), -0.78 + i * 0.72, 0.3, 0.95, 0, 0.1 * i, 0);
    add(g, box(0.72, 0.3, 0.44), mat("sandDark"), -0.46 + i * 0.72, 0.6, 0.95, 0, -0.08, 0);
  }
  // lamp, aerial and scrap shield on the side
  add(g, cone(0.2, 0.28, 7), mat("hazard"), 1.15, 2.72, 0.85);
  add(g, cyl(0.05, 0.05, 1.0, 5), mat("metalDark"), -1.0, 3.0, -0.8);
  add(g, ico(0.4, 0), mat("hazard"), -1.22, 1.35, -0.25);
  add(g, ico(0.2, 0), mat("glass"), -1.3, 1.42, -0.15);
  // flag on a stick
  add(g, cyl(0.03, 0.03, 1.1, 5), mat("woodDark"), 1.1, 3.1, -1.0);
  add(g, box(0.05, 0.45, 0.7), mat("accent"), 1.1, 3.45, -1.35);
  return g;
}

export function scrapWindmill() {
  const g = new THREE.Group();
  const H = 4.2;
  // four lattice legs
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    add(g, box(0.1, H, 0.1), mat("metalDark"), sx * 0.7, H / 2 - 0.1, sz * 0.7, sz * 0.09, 0, -sx * 0.09);
  }
  // cross braces
  for (const y of [1.1, 2.3, 3.4]) {
    const w = 1.35 - y * 0.16;
    add(g, box(w, 0.07, 0.07), mat("metal"), 0, y, w / 2 - 0.02);
    add(g, box(w, 0.07, 0.07), mat("metal"), 0, y, -w / 2 + 0.02);
    add(g, box(0.07, 0.07, w), mat("metal"), w / 2 - 0.02, y, 0);
    add(g, box(0.07, 0.07, w), mat("metal"), -w / 2 + 0.02, y, 0);
  }
  // hub and rotor
  const hub = new THREE.Group();
  hub.position.set(0, H, 0.5);
  g.add(hub);
  add(hub, cyl(0.18, 0.22, 0.5, 7), mat("metalDark"), 0, 0, 0, Math.PI / 2, 0, 0);
  for (let i = 0; i < 8; i++) {
    const blade = new THREE.Group();
    blade.rotation.z = (i / 8) * Math.PI * 2;
    add(blade, box(0.16, 1.5, 0.05), mat(i % 2 ? "rust" : "metal"), 0, 0.95, 0.15, 0.25, 0, 0);
    hub.add(blade);
  }
  // tail boom and vane
  add(g, box(0.08, 0.08, 1.3), mat("metalDark"), 0, H, -0.25);
  add(g, box(0.06, 0.9, 0.7), mat("accent"), 0, H, -1.1);
  // pump and water trough at the base
  add(g, cyl(0.14, 0.16, 1.1, 7), mat("rust"), -1.1, 0.55, 0);
  add(g, box(1.6, 0.5, 0.8), mat("woodDark"), 0.9, 0.25, 0.9);
  add(g, box(1.4, 0.06, 0.6), mat("glass"), 0.9, 0.47, 0.9);
  return g;
}

export function goopVat() {
  const g = new THREE.Group();
  // stand legs
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    add(g, box(0.18, 0.52, 0.18), mat("metalDark"), Math.cos(a) * 0.72, 0.26, Math.sin(a) * 0.72);
  }
  // vat body
  add(g, cyl(1.05, 0.95, 1.9, 12), mat("metal"), 0, 1.45, 0);
  add(g, cyl(1.12, 1.12, 0.16, 12), mat("rust"), 0, 2.38, 0);
  add(g, new THREE.CylinderGeometry(0.92, 0.92, 0.1, 12), goopMat(), 0, 2.36, 0);
  for (const y of [1.0, 1.9]) add(g, new THREE.TorusGeometry(1.02, 0.06, 5, 14), mat("metalDark"), 0, y, 0, Math.PI / 2, 0, 0);
  // overflow spill down the side and a base puddle
  const spill = add(g, ico(0.36, 0), goopMat(), 0.78, 1.72, 0.72);
  spill.scale.set(0.7, 1.5, 0.6);
  add(g, jitterGeometry(ico(0.42, 0), 0.16, 511), goopMat(), 1.0, 0.12, 1.05);
  add(g, new THREE.CylinderGeometry(1.15, 1.25, 0.05, 10), goopMat(), 0.5, 0.03, 0.6);
  // bubbles and glow bulbs over the goop
  for (const [x, y, z, rad] of [[0.2, 2.5, 0.25, 0.28], [-0.4, 2.42, -0.2, 0.18], [0.5, 2.38, -0.45, 0.14]]) add(g, ico(rad, 1), goopMat(), x, y, z);
  for (const [x, y, z] of [[0.65, 3.0, 0.2], [-0.25, 2.85, -0.35], [0.1, 3.25, -0.1]]) add(g, ico(0.08, 1), mat("goop"), x, y, z);
  // outlet pipe with valve wheel on the left
  add(g, cyl(0.14, 0.14, 1.0, 7), mat("metalDark"), -1.5, 1.05, 0, 0, 0, Math.PI / 2);
  add(g, cyl(0.14, 0.14, 0.9, 7), mat("metalDark"), -1.95, 0.62, 0, 0, 0, 0);
  add(g, new THREE.TorusGeometry(0.24, 0.05, 5, 10), mat("hazard"), -1.5, 1.3, 0.12, 0, 0, 0);
  add(g, cyl(0.05, 0.05, 0.3, 5), mat("metal"), -1.5, 1.22, 0.08);
  // hazard label and a small ladder rail on the front
  add(g, box(0.7, 0.46, 0.06), mat("hazard"), 0.1, 1.45, 1.02);
  add(g, box(0.5, 0.1, 0.08), mat("metalDark"), 0.1, 1.45, 1.05);
  return g;
}

export function targetDummy() {
  const g = new THREE.Group();
  // cross base and post
  add(g, box(1.3, 0.16, 0.2), mat("woodDark"), 0, 0.08, 0);
  add(g, box(0.2, 0.16, 1.3), mat("woodDark"), 0, 0.08, 0);
  add(g, box(0.2, 2.6, 0.2), mat("woodDark"), 0, 1.35, 0);
  // crossbar arms
  add(g, box(1.9, 0.16, 0.16), mat("wood"), 0, 2.15, 0, 0, 0, 0.06);
  add(g, cyl(0.24, 0.24, 0.09, 8), mat("wood"), -0.95, 2.12, 0, Math.PI / 2, 0, 0);
  // barrel torso with a paint band
  add(g, cyl(0.42, 0.46, 0.95, 9), mat("rust"), 0, 1.75, 0);
  add(g, cyl(0.47, 0.47, 0.2, 9), mat("hazard"), 0, 1.75, 0);
  // sack head with eye holes
  add(g, ico(0.34, 0), mat("fabric"), 0, 2.65, 0);
  add(g, box(0.1, 0.12, 0.06), mat("glass"), -0.12, 2.68, 0.3);
  add(g, box(0.1, 0.12, 0.06), mat("glass"), 0.12, 2.68, 0.3);
  // bullet holes and a dented plate on the chest
  add(g, ico(0.05, 0), mat("glass"), 0.15, 1.9, 0.43);
  add(g, ico(0.05, 0), mat("glass"), -0.1, 1.6, 0.45);
  add(g, ico(0.05, 0), mat("glass"), 0.2, 1.5, 0.43);
  add(g, box(0.4, 0.3, 0.06), mat("metal"), -0.9, 1.75, 0);
  // straw at the base
  add(g, box(0.3, 0.06, 0.2), mat("hazard"), 0.5, 0.04, 0.6, 0, 0.6, 0);
  add(g, jitterGeometry(ico(0.26, 0), 0.1, 281), mat("sandDark"), -0.5, 0.12, 0.4);
  return g;
}

export function stepLadder() {
  const g = new THREE.Group();
  // front and back rails leaning together
  for (const z of [-0.34, 0.34]) {
    add(g, box(0.09, 2.7, 0.09), mat("wood"), -0.2, 1.3, z, 0, 0, -0.26);
    add(g, box(0.09, 2.6, 0.09), mat("woodDark"), 0.5, 1.3, z, 0, 0, 0.17);
  }
  // front rungs
  for (let i = 0; i < 6; i++) {
    const y = 0.32 + i * 0.4;
    const x = -0.52 + (y / 2.5) * 0.65;
    add(g, box(0.09, 0.08, 0.76), mat("woodDark"), x, y, 0);
  }
  // back braces
  for (const y of [0.8, 1.7]) {
    const x = 0.72 - (y / 2.6) * 0.45;
    add(g, box(0.08, 0.07, 0.76), mat("wood"), x, y, 0);
  }
  // top cap and hinge
  add(g, box(0.4, 0.1, 0.8), mat("woodDark"), 0.16, 2.62, 0);
  add(g, cyl(0.06, 0.06, 0.84, 6), mat("metal"), 0.16, 2.62, 0, Math.PI / 2, 0, 0);
  // paint bucket and brush on the top step
  add(g, cyl(0.17, 0.14, 0.3, 8), mat("metal"), 0.1, 2.82, 0.2);
  add(g, cyl(0.15, 0.15, 0.04, 8), mat("hazard"), 0.1, 2.96, 0.2);
  add(g, box(0.06, 0.04, 0.36), mat("woodDark"), 0.1, 2.99, 0.05, 0, 0.3, 0);
  // kicked cone at the foot
  add(g, box(0.4, 0.06, 0.4), mat("rubber"), -0.85, 0.36, 0.55, 0.3, 0.4, 1.1);
  add(g, cone(0.19, 0.62, 8), mat("accent"), -1.05, 0.38, 0.55, 0.3, 0.4, 1.1);
  return g;
}

// ---------- bridges (building pieces) ----------

export function woodBridge() {
  const g = new THREE.Group();
  const deckY = 1.5;
  // deck planks
  for (let i = 0; i < 10; i++) {
    add(g, box(0.56, 0.12, 2.9), mat(i % 2 ? "wood" : "woodDark"), -2.52 + i * 0.56, deckY - 0.06 + (i % 3 === 0 ? 0.02 : 0), 0, 0, 0, i % 2 ? 0.015 : -0.015);
  }
  // stringers under the deck
  for (const z of [-0.95, 0.95]) add(g, box(6.2, 0.24, 0.26), mat("woodDark"), 0, deckY - 0.24, z);
  // trestle bents
  for (const x of [-1.9, 0, 1.9]) {
    for (const z of [-1.05, 1.05]) add(g, box(0.24, deckY - 0.25, 0.24), mat("woodDark"), x, (deckY - 0.25) / 2, z);
    add(g, box(0.2, 0.2, 2.4), mat("wood"), x, 0.55, 0);
    add(g, box(0.16, 0.16, 2.3), mat("wood"), x, 1.15, 0, 0.25, 0, 0);
  }
  // railings
  for (const s of [-1, 1]) {
    const z = s * 1.32;
    for (const x of [-2.7, -0.9, 0.9, 2.7]) add(g, box(0.14, 1.0, 0.14), mat("woodDark"), x, deckY + 0.45, z, 0, 0, 0.03 * s);
    add(g, box(6.0, 0.12, 0.1), mat("rust"), 0, deckY + 0.93, z);
    add(g, box(5.8, 0.06, 0.06), mat("wood"), 0, deckY + 0.5, z + s * 0.04);
  }
  // cloth banner and warning marker on the near rail
  add(g, box(0.06, 0.62, 0.8), mat("accent"), -1.75, deckY + 0.55, 1.32);
  add(g, cone(0.3, 0.32, 6), mat("hazard"), -0.9, deckY + 0.72, 1.44);
  // plank ramps at both ends
  for (const s of [-1, 1]) add(g, box(1.8, 0.12, 2.7), mat("wood"), s * 3.68, 0.7, 0, 0, 0, -s * 1.0);
  // sand, rocks and a goop puddle under the bridge
  add(g, jitterGeometry(ico(0.45, 0), 0.2, 261), mat("sandDark"), 1.2, 0.2, 1.5);
  add(g, new THREE.CylinderGeometry(0.7, 0.8, 0.05, 8), goopMat(), -1.1, 0.03, 1.4);
  add(g, jitterGeometry(ico(0.3, 0), 0.12, 262), mat("sand"), -2.9, 0.16, -1.5);
  return g;
}

export function metalBridge() {
  const g = new THREE.Group();
  const deckY = 1.5;
  // deck plates with grip ribs and hazard edges
  add(g, box(7, 0.2, 3.2), mat("metalDark"), 0, deckY, 0);
  for (let i = -6; i <= 6; i++) add(g, box(0.14, 0.08, 3.24), mat("metal"), i * 0.52, deckY + 0.13, 0);
  for (const s of [-1, 1]) add(g, box(7, 0.06, 0.3), mat("hazard"), 0, deckY + 0.14, s * 1.4);
  // rust patches
  add(g, box(1.6, 0.04, 1.1), mat("rust"), -2.2, deckY + 0.12, 0.5, 0, 0.3, 0);
  add(g, box(1.2, 0.04, 0.9), mat("rust"), 1.6, deckY + 0.12, -0.5, 0, -0.2, 0);
  // side trusses
  for (const s of [-1, 1]) {
    const z = s * 1.75;
    add(g, box(7.2, 0.2, 0.2), mat("rust"), 0, 2.75, z);
    add(g, box(7.2, 0.2, 0.2), mat("rust"), 0, 1.65, z);
    for (let i = 0; i <= 4; i++) {
      const x = -3.4 + i * 1.7;
      add(g, box(0.18, 1.2, 0.18), mat("rust"), x, 2.2, z);
      if (i < 4) add(g, box(2.05, 0.14, 0.14), mat("metal"), x + 0.85, 2.2, z, 0, 0, i % 2 ? -0.57 : 0.57);
    }
  }
  // cross beams under the deck and support pillars
  for (const x of [-2.6, -0.9, 0.9, 2.6]) add(g, box(0.24, 0.24, 3.4), mat("metalDark"), x, deckY - 0.22, 0);
  for (const x of [-2.9, 2.9]) for (const z of [-1.2, 1.2]) add(g, box(0.3, deckY - 0.15, 0.3), mat("metalDark"), x, (deckY - 0.15) / 2, z);
  // metal ramps at both ends
  for (const s of [-1, 1]) add(g, box(1.7, 0.14, 3.2), mat("metal"), s * 3.95, 0.72, 0, 0, 0, -s * 1.02);
  // crushed drum and rubble below
  add(g, cyl(0.32, 0.32, 0.8, 9), mat("accent"), 1.4, 0.4, 2.0, 0, 0.4, Math.PI / 2);
  add(g, jitterGeometry(ico(0.4, 0), 0.18, 263), mat("sandDark"), -1.4, 0.18, 2.1);
  return g;
}
