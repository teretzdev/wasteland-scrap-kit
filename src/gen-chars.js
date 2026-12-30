import { mat, goopMat } from "./materials.js";
import { add, box, cyl, cone, ico, pick, R, chance } from "./gen-helpers.js";

// Parametric low-poly people: 12 archetypes, 10 seeded variants each = 120.

const SKINS = ["sand", "cream", "bone", "wood", "rust", "olive"];

function armWeapon(a, kind, r) {
  if (!kind || kind === "none") return;
  const hy = -0.84;
  const steel = mat("metal");
  const dark = mat("metalDark");
  const wood = mat("wood");
  if (kind === "club") {
    add(a, cyl(0.05, 0.06, 0.55, 6), wood, 0, hy - 0.18, 0);
    add(a, ico(0.2, 0), dark, 0, hy - 0.56, 0);
    for (let i = 0; i < 4; i++) add(a, cone(0.06, 0.22, 4), steel, Math.cos(i * 1.57) * 0.18, hy - 0.56, Math.sin(i * 1.57) * 0.18, 0, 0, i === 0 ? -1.57 : i === 2 ? 1.57 : 0).rotation.x = i === 1 ? 1.57 : i === 3 ? -1.57 : 0;
  } else if (kind === "bat") {
    add(a, cyl(0.05, 0.07, 0.5, 6), wood, 0, hy - 0.15, 0);
    add(a, cyl(0.09, 0.14, 0.66, 7), wood, 0, hy - 0.68, 0);
    add(a, cone(0.06, 0.2, 4), steel, 0.13, hy - 0.7, 0, 0, 0, -1.57);
    add(a, cone(0.06, 0.2, 4), steel, -0.13, hy - 0.82, 0, 0, 0, 1.57);
  } else if (kind === "hammer") {
    add(a, cyl(0.05, 0.05, 0.9, 6), wood, 0, hy - 0.3, 0);
    add(a, box(0.56, 0.26, 0.3), dark, 0, hy - 0.8, 0);
    add(a, box(0.58, 0.08, 0.32), mat("hazard"), 0, hy - 0.8, 0);
    add(a, cone(0.07, 0.22, 4), steel, 0.34, hy - 0.8, 0, 0, 0, -1.57);
  } else if (kind === "pipe") {
    add(a, cyl(0.05, 0.05, 0.95, 6), steel, 0, hy - 0.36, 0);
    add(a, cyl(0.08, 0.08, 0.14, 6), dark, 0, hy - 0.86, 0);
  } else if (kind === "wrench") {
    add(a, cyl(0.05, 0.06, 0.8, 6), steel, 0, hy - 0.3, 0);
    add(a, box(0.22, 0.16, 0.1), dark, 0, hy - 0.74, 0);
    add(a, box(0.07, 0.22, 0.1), dark, -0.09, hy - 0.86, 0);
    add(a, box(0.07, 0.22, 0.1), dark, 0.09, hy - 0.86, 0);
  } else if (kind === "cleaver" || kind === "axe") {
    add(a, cyl(0.045, 0.05, 0.55, 6), wood, 0, hy - 0.14, 0);
    if (kind === "axe") {
      add(a, box(0.07, 0.42, 0.38), steel, 0, hy - 0.46, 0.16);
      add(a, box(0.07, 0.12, 0.34), mat("rust"), 0, hy - 0.46, 0.22);
    } else {
      add(a, box(0.06, 0.58, 0.42), steel, 0, hy - 0.55, 0.14);
      add(a, box(0.07, 0.5, 0.05), mat("bone"), 0, hy - 0.55, 0.36);
    }
  } else if (kind === "knife") {
    add(a, cyl(0.04, 0.05, 0.24, 6), wood, 0, hy - 0.06, 0);
    add(a, box(0.05, 0.42, 0.14), steel, 0, hy - 0.36, 0.03);
  } else if (kind === "sword") {
    add(a, cyl(0.045, 0.05, 0.26, 6), wood, 0, hy - 0.06, 0);
    add(a, box(0.36, 0.07, 0.12), mat("hazard"), 0, hy - 0.2, 0);
    add(a, box(0.07, 0.95, 0.17), steel, 0, hy - 0.7, 0);
    add(a, cone(0.1, 0.2, 4), steel, 0, hy - 1.26, 0, Math.PI, 0, 0);
  } else if (kind === "spear") {
    add(a, cyl(0.035, 0.035, 1.6, 5), wood, 0, hy - 0.55, 0);
    add(a, cone(0.09, 0.3, 5), steel, 0, hy - 1.46, 0, Math.PI, 0, 0);
    if (chance(r, 0.5)) {
      add(a, box(0.05, 0.3, 0.22), mat("accent"), 0, hy - 1.3, 0.12);
      add(a, box(0.05, 0.3, 0.22), mat("accent"), 0, hy - 1.3, -0.12);
    }
  } else if (kind === "rifle" || kind === "pistol") {
    if (kind === "pistol") {
      add(a, box(0.09, 0.22, 0.12), mat("metalDark"), 0, hy - 0.06, 0.14);
      add(a, box(0.06, 0.32, 0.08), steel, 0, hy - 0.14, 0.26);
    } else {
      add(a, box(0.1, 0.52, 0.14), wood, 0, hy - 0.08, 0);
      add(a, box(0.11, 0.7, 0.16), mat("metalDark"), 0, hy - 0.62, 0);
      add(a, cyl(0.04, 0.04, 0.56, 6), steel, 0, hy - 1.2, 0);
      add(a, box(0.08, 0.24, 0.12), mat("rust"), 0, hy - 0.56, 0.14);
      if (chance(r, 0.5)) add(a, box(0.09, 0.2, 0.14), steel, 0, hy - 0.46, 0.1);
    }
  }
}

function headGear(g, kind, yH, r, clothM, armorM) {
  if (kind === "helmet") {
    add(g, ico(0.31, 0), armorM, 0, yH + 0.05, 0);
    add(g, box(0.62, 0.09, 0.52), armorM, 0, yH - 0.08, 0);
    if (chance(r, 0.6)) add(g, cone(0.08, 0.3, 5), mat("metal"), 0, yH + 0.4, 0);
    if (chance(r, 0.5)) add(g, box(0.44, 0.07, 0.1), mat("glass"), 0, yH + 0.03, 0.3);
  } else if (kind === "hood") {
    add(g, ico(0.33, 0), clothM, 0, yH + 0.04, -0.04);
    add(g, cone(0.35, 0.46, 6), clothM, 0, yH + 0.32, -0.12, -0.25, 0, 0);
    add(g, box(0.62, 0.46, 0.2), clothM, 0, yH - 0.28, -0.24);
  } else if (kind === "hat") {
    add(g, cyl(0.46, 0.48, 0.05, 8), clothM, 0, yH + 0.18, 0);
    add(g, cyl(0.25, 0.29, 0.26, 8), clothM, 0, yH + 0.32, 0);
    add(g, cyl(0.3, 0.3, 0.07, 8), mat("rustDark"), 0, yH + 0.22, 0);
  } else if (kind === "cap") {
    add(g, ico(0.28, 0), clothM, 0, yH + 0.1, -0.01);
    add(g, box(0.44, 0.07, 0.3), clothM, 0, yH + 0.09, 0.3);
    add(g, box(0.1, 0.08, 0.1), mat("hazard"), 0, yH + 0.3, 0);
  } else if (kind === "bandana") {
    add(g, box(0.56, 0.16, 0.56), clothM, 0, yH + 0.12, 0);
    add(g, box(0.16, 0.26, 0.1), clothM, 0.22, yH + 0.02, -0.28, 0.3, 0, 0);
  } else if (kind === "mohawk") {
    const cm = mat(pick(r, ["accent", "hazard", "goop", "rust"]));
    for (let i = 0; i < 5; i++) add(g, box(0.1, 0.34 - Math.abs(i - 2) * 0.05, 0.14), cm, 0, yH + 0.34, -0.26 + i * 0.13);
    add(g, box(0.34, 0.07, 0.36), mat("glass"), 0, yH + 0.02, 0.06);
  } else if (kind === "goggles") {
    add(g, box(0.5, 0.16, 0.14), mat("metalDark"), 0, yH + 0.06, 0.22);
    add(g, cyl(0.09, 0.09, 0.08, 8), mat("glass"), -0.13, yH + 0.06, 0.3, Math.PI / 2, 0, 0);
    add(g, cyl(0.09, 0.09, 0.08, 8), mat("glass"), 0.13, yH + 0.06, 0.3, Math.PI / 2, 0, 0);
    add(g, box(0.58, 0.06, 0.56), mat("rubber"), 0, yH + 0.08, 0);
  } else if (kind === "welding") {
    add(g, box(0.42, 0.3, 0.12), mat("metalDark"), 0, yH - 0.02, 0.27);
    add(g, box(0.26, 0.14, 0.05), mat("glass"), 0, yH, 0.34);
    add(g, box(0.58, 0.07, 0.56), mat("rustDark"), 0, yH + 0.16, 0);
  } else if (kind === "crown") {
    add(g, cyl(0.24, 0.28, 0.16, 7), mat("hazard"), 0, yH + 0.26, 0);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      add(g, cone(0.06, 0.24, 4), mat("hazard"), Math.cos(a) * 0.23, yH + 0.44, Math.sin(a) * 0.23);
    }
  } else if (kind === "scarf") {
    add(g, box(0.6, 0.18, 0.56), clothM, 0, yH - 0.3, 0);
    add(g, box(0.2, 0.5, 0.08), clothM, 0.26, yH - 0.52, 0.2, 0.15, 0, 0.2);
  } else if (kind === "hair") {
    add(g, box(0.5, 0.2, 0.46), mat("woodDark"), 0, yH + 0.2, -0.03);
    add(g, box(0.16, 0.5, 0.2), mat("woodDark"), 0.22, yH - 0.18, -0.22);
    add(g, box(0.16, 0.5, 0.2), mat("woodDark"), -0.22, yH - 0.18, -0.22);
  }
}

function buildFigure(r, a) {
  const g = new THREE.Group();
  const bodyM = mat(pick(r, a.bodies));
  const pantsM = mat(pick(r, a.pants));
  const skinM = mat(pick(r, SKINS));
  const armorM = mat(pick(r, a.armorPalette ?? ["metalDark", "rust", "metal", "rustDark"]));
  const clothM = mat(pick(r, ["fabric", "accent", "rust", "cream", "olive", "goopDark"]));
  const bootM = mat(pick(r, ["rubber", "woodDark", "metalDark"]));
  const gear = pick(r, a.gear);
  const weapon = pick(r, a.weapon);
  const big = a.big ?? 1;

  const legH = 0.84;
  const torsoH = 0.7;
  const tw = 0.7 * big;
  const td = 0.42 * (1 + (big - 1) * 0.6);

  // legs and boots
  for (const sx of [-1, 1]) {
    add(g, box(0.26 * big, legH, 0.3 * big), pantsM, sx * 0.19 * big, legH / 2, 0);
    add(g, box(0.3 * big, 0.16, 0.4 * big), bootM, sx * 0.19 * big, 0.08, 0.05);
  }
  add(g, box(tw + 0.04, 0.18, td), pantsM, 0, legH + 0.04, 0);
  add(g, box(tw, torsoH, td), bodyM, 0, legH + 0.16 + torsoH / 2, 0);

  const topY = legH + 0.16 + torsoH;
  const yH = topY + 0.28;

  // neck and head
  add(g, cyl(0.1, 0.12, 0.14, 6), skinM, 0, topY + 0.06, 0);
  add(g, ico(0.26, 0), skinM, 0, yH, 0);
  add(g, box(0.12, 0.12, 0.1), skinM, 0, yH - 0.02, 0.24);
  // eyes
  if (chance(r, 0.7)) {
    add(g, box(0.06, 0.05, 0.04), mat("glass"), -0.1, yH + 0.06, 0.23);
    add(g, box(0.06, 0.05, 0.04), mat("glass"), 0.1, yH + 0.06, 0.23);
  }

  // belt and pouches
  add(g, box(tw + 0.06, 0.1, td + 0.05), mat("woodDark"), 0, legH + 0.14, 0);
  if (a.belt || chance(r, 0.5)) {
    add(g, box(0.16, 0.16, 0.1), mat("woodDark"), 0.24, legH + 0.1, td / 2 + 0.04);
    add(g, box(0.12, 0.14, 0.1), mat("metal"), -0.24, legH + 0.1, td / 2 + 0.04);
  }

  // arms
  const shoulderY = topY - 0.12;
  const ranged = weapon === "rifle" || weapon === "pistol";
  const raised = !ranged && (a.raise || chance(r, 0.3));
  const makeArm = (sx) => {
    const arm = new THREE.Group();
    arm.position.set(sx * (0.47 * big), shoulderY, 0);
    if (sx > 0) {
      if (ranged) arm.rotation.set(-1.35, 0, 0.12);
      else if (raised) arm.rotation.set(0, 0, 2.0);
      else arm.rotation.set(0, 0, 0.1);
    } else {
      arm.rotation.set(ranged ? -1.1 : 0, 0, -0.14);
    }
    add(arm, box(0.2 * big, 0.6, 0.24 * big), bodyM, 0, -0.3, 0);
    add(arm, box(0.22 * big, 0.18, 0.24 * big), skinM, 0, -0.66, 0);
    add(arm, ico(0.12, 0), skinM, 0, -0.8, 0);
    if (a.bracer) add(arm, box(0.24, 0.2, 0.28), armorM, 0, -0.52, 0);
    g.add(arm);
    return arm;
  };
  const rightArm = makeArm(1);
  const leftArm = makeArm(-1);
  armWeapon(rightArm, weapon, r);

  // shield on the left arm
  if (a.shield) {
    const s = new THREE.Group();
    s.position.set(-0.66, 1.14, 0.24);
    add(s, box(0.72, 0.9, 0.1), mat(pick(r, ["metalDark", "rustDark", "metal"])), 0, 0, 0);
    add(s, box(0.2, 0.9, 0.14), mat("hazard"), 0.2, 0, 0);
    add(s, box(0.8, 0.16, 0.12), mat("rust"), 0, 0.1, 0);
    add(s, ico(0.16, 0), mat("metal"), 0, 0, 0.08);
    s.rotation.z = 0.08;
    g.add(s);
  }

  // chest armor and pauldron
  if (a.armor || chance(r, 0.3)) {
    add(g, box(tw + 0.06, 0.36, td + 0.06), armorM, 0, topY - 0.24, 0);
    add(g, box(tw * 0.5, 0.08, 0.06), mat("hazard"), 0, topY - 0.24, td / 2 + 0.05);
  }
  if (chance(r, 0.6) || a.armor > 1) {
    const sx = chance(r, 0.5) ? 1 : -1;
    add(g, box(0.34 * big, 0.18, 0.36 * big), armorM, sx * 0.48 * big, shoulderY + 0.14, 0, 0, 0, sx * -0.35);
    if (chance(r, 0.5)) add(g, cone(0.07, 0.24, 4), mat("metal"), sx * 0.52 * big, shoulderY + 0.36, 0);
  }

  // robe or apron
  if (a.robe) {
    add(g, cyl(0.36 * big, 0.56 * big, 0.95, 6), clothM, 0, 0.48, 0);
    add(g, box(tw + 0.08, 0.3, td + 0.08), clothM, 0, legH + 0.02, 0);
  }
  if (a.apron) {
    add(g, box(0.5, 0.62, 0.08), clothM, 0, legH - 0.1, td / 2 + 0.02);
    add(g, box(0.56, 0.07, 0.1), mat("woodDark"), 0, legH + 0.2, td / 2 + 0.04);
  }

  // cape
  if (a.cape || chance(r, a.capeChance ?? 0.12)) {
    const cape = add(g, box(0.86 * big, 1.3, 0.07), clothM, 0, 1.12, -td / 2 - 0.08, 0.14, 0, 0);
    cape.scale.x = 1;
    add(g, box(0.92, 0.12, 0.14), mat("woodDark"), 0, topY + 0.02, -td / 2 - 0.04);
  }

  // backpack
  if (a.pack || chance(r, 0.35)) {
    add(g, box(0.5, 0.62, 0.3), mat(pick(r, ["olive", "wood", "fabric", "rustDark"])), 0, topY - 0.42, -td / 2 - 0.2);
    add(g, cyl(0.12, 0.12, 0.62, 7), mat(pick(r, ["fabric", "accent", "sandDark"])), 0, topY - 0.06, -td / 2 - 0.2, 0, 0, Math.PI / 2);
    add(g, box(0.1, 0.5, 0.06), mat("woodDark"), 0.16, topY - 0.42, -td / 2 - 0.36);
    add(g, box(0.1, 0.5, 0.06), mat("woodDark"), -0.16, topY - 0.42, -td / 2 - 0.36);
  }

  // goop mutation patches
  if (a.goop) {
    for (let i = 0; i < a.goop; i++) {
      const sx = pick(r, [-1, 1]);
      add(g, ico(R(r, 0.13, 0.22), 0), goopMat(), sx * R(r, 0.2, 0.5), R(r, legH + 0.2, topY + 0.1), R(r, 0.1, 0.3) * pick(r, [-1, 1]));
    }
    if (chance(r, 0.6)) add(g, ico(0.11, 0), mat("goop"), R(r, -0.4, 0.4), topY + 0.1, 0.2);
  }

  headGear(g, gear, yH, r, clothM, armorM);

  const sc = R(r, a.size[0], a.size[1]);
  g.scale.setScalar(sc);
  return g;
}

const ARCHETYPES = [
  { name: "Berserker", bodies: ["rust", "rustDark", "olive", "accent"], pants: ["woodDark", "metalDark", "glass"], gear: ["helmet", "bandana", "none"], weapon: ["hammer", "cleaver", "axe", "club"], raise: true, armor: 3, big: 1.12, bracer: true, size: [1.08, 1.2] },
  { name: "Cultist", bodies: ["goopDark", "rustDark", "olive", "glass"], pants: ["glass", "goopDark"], gear: ["hood"], weapon: ["spear", "none", "knife"], robe: true, size: [0.95, 1.08] },
  { name: "Mutant", bodies: ["accent", "olive", "goopDark", "sandDark"], pants: ["woodDark", "glass", "olive"], gear: ["none", "goggles", "scarf"], weapon: ["club", "pipe", "none"], goop: 2, size: [0.95, 1.14], bracer: true },
  { name: "Giant Mutant", bodies: ["olive", "accent", "goopDark", "rust"], pants: ["woodDark", "glass"], gear: ["none", "helmet", "scarf"], weapon: ["club", "hammer", "pipe"], goop: 3, big: 1.32, armor: 1, size: [1.4, 1.66] },
  { name: "Villager", bodies: ["fabric", "cream", "sand", "olive", "rust"], pants: ["woodDark", "sandDark", "olive"], gear: ["hat", "cap", "bandana", "none"], weapon: ["none", "pipe", "club"], pack: true, size: [0.94, 1.06] },
  { name: "Villager Woman", bodies: ["fabric", "cream", "accent", "olive", "sand"], pants: ["woodDark", "sandDark"], gear: ["scarf", "bandana", "hair"], weapon: ["none", "knife", "pipe"], apron: true, size: [0.9, 1.02] },
  { name: "Tech", bodies: ["metalDark", "olive", "accent", "sandDark"], pants: ["metalDark", "woodDark"], gear: ["goggles", "welding", "cap"], weapon: ["wrench", "pipe", "rifle"], armor: 2, pack: true, belt: true, bracer: true, size: [0.98, 1.08] },
  { name: "Scout", bodies: ["olive", "wood", "sandDark", "glass"], pants: ["woodDark", "olive"], gear: ["hood", "cap", "bandana"], weapon: ["rifle", "pistol"], pack: true, capeChance: 0.4, size: [0.96, 1.08] },
  { name: "Punk", bodies: ["accent", "glass", "hazard", "goopDark"], pants: ["glass", "metalDark"], gear: ["mohawk", "cap", "none"], weapon: ["bat", "pipe", "knife"], bracer: true, size: [0.95, 1.06] },
  { name: "Leader", bodies: ["accent", "rustDark", "bone", "goopDark"], pants: ["woodDark", "glass"], gear: ["crown", "hat", "helmet"], weapon: ["sword", "rifle", "none"], armor: 3, cape: true, size: [1.05, 1.18] },
  { name: "Guard", bodies: ["metalDark", "rustDark", "olive", "metal"], pants: ["woodDark", "metalDark"], gear: ["helmet", "cap"], weapon: ["spear", "club", "rifle"], shield: true, armor: 3, bracer: true, size: [1.02, 1.14] },
  { name: "Biker", bodies: ["glass", "rustDark", "woodDark", "accent"], pants: ["glass", "woodDark"], gear: ["helmet", "bandana", "goggles"], weapon: ["pipe", "club", "knife"], bracer: true, size: [1.0, 1.1] },
];

export const CHAR_FAMILIES = ARCHETYPES.map((a, i) => ({
  key: "char_" + i,
  name: a.name,
  cat: "Characters",
  weight: 1,
  build: (v, r) => buildFigure(r, a),
}));
