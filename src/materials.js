import * as THREE from "three";

export const PALETTE = {
  rust: 0xb4552d,
  rustDark: 0x7a3b22,
  sand: 0xd9b06a,
  sandDark: 0xb98d4f,
  metal: 0x8a8f8c,
  metalDark: 0x4a4f52,
  goop: 0x4fe0a8,
  goopDark: 0x23946c,
  wood: 0x8a6a45,
  woodDark: 0x5c4530,
  fabric: 0xc9b79a,
  accent: 0xe0822f,
  bone: 0xe6dcc0,
  glass: 0x2e3b3a,
  cactus: 0x5c8a4a,
  leaf: 0x6e8f3f,
  olive: 0x7d7a3a,
  rubber: 0x2b2b2b,
  cream: 0xe8dcc0,
  hazard: 0xf2c230,
};

const cache = new Map();

export function mat(name, opts = {}) {
  const key = name + JSON.stringify(opts);
  if (cache.has(key)) return cache.get(key);
  const color = PALETTE[name] ?? 0xff00ff;
  const m = new THREE.MeshStandardMaterial({
    color,
    flatShading: true,
    roughness: 0.88,
    metalness: name.startsWith("metal") || name === "rust" || name === "rustDark" ? 0.25 : 0.04,
    ...opts,
  });
  cache.set(key, m);
  return m;
}

export function goopMat() {
  const key = "goopEmissive";
  if (cache.has(key)) return cache.get(key);
  const m = new THREE.MeshStandardMaterial({
    color: PALETTE.goop,
    emissive: PALETTE.goopDark,
    emissiveIntensity: 0.55,
    flatShading: true,
    roughness: 0.35,
    metalness: 0.0,
  });
  cache.set(key, m);
  return m;
}

// Small deterministic random so every build is identical.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function jitterGeometry(geo, amount, seed) {
  const rand = rng(seed);
  const pos = geo.attributes.position;
  const seen = new Map();
  for (let i = 0; i < pos.count; i++) {
    const key = `${pos.getX(i).toFixed(3)},${pos.getY(i).toFixed(3)},${pos.getZ(i).toFixed(3)}`;
    if (!seen.has(key)) {
      seen.set(key, [
        (rand() - 0.5) * amount,
        (rand() - 0.5) * amount,
        (rand() - 0.5) * amount,
      ]);
    }
    const d = seen.get(key);
    pos.setXYZ(i, pos.getX(i) + d[0], pos.getY(i) + d[1], pos.getZ(i) + d[2]);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}
