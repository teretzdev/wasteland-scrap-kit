import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { ASSET_DEFS, buildAsset } from "./assets.js";
import { mat, jitterGeometry, rng } from "./materials.js";

const canvas = document.getElementById("scene");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
const SKY = 0xd9b48a;
scene.background = new THREE.Color(SKY);
scene.fog = new THREE.Fog(SKY, 140, 480);

const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 700);
camera.position.set(0, 34, 46);

const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 1.5, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.maxPolarAngle = Math.PI * 0.47;
controls.minDistance = 8;
controls.maxDistance = 260;

// ---------- lighting ----------

const hemi = new THREE.HemisphereLight(0xffe6c0, 0x5a3a28, 0.9);
scene.add(hemi);

const sun = new THREE.DirectionalLight(0xffe0b8, 2.9);
sun.position.set(-26, 38, 22);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -44;
sun.shadow.camera.right = 44;
sun.shadow.camera.top = 44;
sun.shadow.camera.bottom = -44;
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 140;
sun.shadow.bias = -0.0005;
sun.shadow.normalBias = 0.04;
scene.add(sun);

const rim = new THREE.DirectionalLight(0x7fd8c0, 0.55);
rim.position.set(30, 16, -28);
scene.add(rim);

// ---------- ground + scenery ----------

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(320, 320),
  new THREE.MeshStandardMaterial({ color: 0xb98d4f, roughness: 1, metalness: 0 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// dark sand patches for texture
const patchMat = new THREE.MeshStandardMaterial({ color: 0xa17a42, roughness: 1 });
const rand = rng(1234);
for (let i = 0; i < 26; i++) {
  const r = 1.5 + rand() * 4;
  const patch = new THREE.Mesh(new THREE.CircleGeometry(r, 7), patchMat);
  patch.rotation.x = -Math.PI / 2;
  patch.position.set((rand() - 0.5) * 110, 0.01, (rand() - 0.5) * 110);
  patch.rotation.z = rand() * Math.PI;
  patch.receiveShadow = true;
  scene.add(patch);
}

// display pad under the asset grid
const pad = new THREE.Mesh(
  new THREE.PlaneGeometry(1, 1),
  new THREE.MeshStandardMaterial({ color: 0x9c7644, roughness: 1 })
);
pad.rotation.x = -Math.PI / 2;
pad.position.y = 0.02;
pad.receiveShadow = true;
scene.add(pad);

// distant buttes and dead trees around the display
const scenery = [
  ["butte", -46, -34, 2.4, 0.4],
  ["butte", 44, -42, 3.1, 1.7],
  ["butte", 8, -54, 2.7, 2.8],
  ["butte", -62, 6, 2.0, 0.9],
  ["butte", 62, 8, 2.2, 2.2],
  ["deadTree", -39, -16, 1.7, 0.3],
  ["deadTree", -42, 14, 1.4, 1.9],
  ["deadTree", 41, -18, 1.8, 2.6],
  ["deadTree", 40, 20, 1.5, 0.9],
  ["cactus", -36, 24, 1.5, 0.5],
  ["cactus", 35, 26, 1.3, 2.1],
  ["rock", -37, 2, 1.6, 0.8],
  ["rock", 37, -2, 1.5, 2.3],
];
const natureBuilders = Object.fromEntries(ASSET_DEFS.map((d) => [d.id, d]));
for (const [id, x, z, s, ry] of scenery) {
  const def = natureBuilders[id];
  if (!def) continue;
  const g = buildAsset(def);
  g.position.set(x, 0, z);
  g.rotation.y = ry;
  g.scale.setScalar(s);
  scene.add(g);
}

// ---------- asset showcase ----------

const labelCanvas = (text) => {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 96;
  const ctx = c.getContext("2d");
  ctx.font = "700 44px Trebuchet MS, Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(30, 18, 12, 0.55)";
  const w = Math.min(480, ctx.measureText(text.toUpperCase()).width + 44);
  ctx.beginPath();
  ctx.roundRect(256 - w / 2, 16, w, 62, 14);
  ctx.fill();
  ctx.fillStyle = "#ffe3b0";
  ctx.fillText(text.toUpperCase(), 256, 49);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

const slots = ASSET_DEFS.map((def) => {
  const group = buildAsset(def);
  const label = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: labelCanvas(def.name), transparent: true, depthWrite: false })
  );
  label.scale.set(4.2, 0.79, 1);
  label.position.y = 0.35;
  group.add(label);
  group.userData.label = label;
  scene.add(group);
  return { def, group, label };
});

let currentFilter = "All";

function layout() {
  const visible = slots.filter((s) => currentFilter === "All" || s.def.category === currentFilter);
  const n = visible.length;
  const aspect = window.innerWidth / window.innerHeight;
  const maxCols = aspect < 0.8 ? 3 : aspect < 1.2 ? 4 : 6;
  const cols = n <= maxCols ? n : maxCols;
  const spacing = 8.4;
  const rows = Math.ceil(n / cols);
  const width = (cols - 1) * spacing;
  const depth = (rows - 1) * spacing;

  slots.forEach((s) => (s.group.visible = false));
  visible.forEach((s, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    s.group.visible = true;
    s.group.position.set(col * spacing - width / 2, 0, row * spacing - depth / 2);
    // face the camera with a slight variation per row
    s.group.rotation.y = 0.32 + row * 0.05;
  });

  // fit the display pad to the current layout
  const padW = Math.max(16, width + 9);
  const padD = Math.max(15, depth + 9);
  pad.geometry.dispose();
  pad.geometry = new THREE.PlaneGeometry(padW, padD);

  // fit the camera so the whole pad is in view at any aspect ratio
  const pitch = 0.62;
  const target = new THREE.Vector3(0, 1.6, 0);
  const halfW = padW / 2 + 1.5;
  const halfD = padD / 2 + 1.5;
  const vFov = THREE.MathUtils.degToRad(camera.fov);
  camera.aspect = aspect;
  camera.updateProjectionMatrix();
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
  const sp = Math.sin(pitch), cp = Math.cos(pitch);
  // distance so the near edge of the pad clears the bottom of the view
  const needV = (target.y * cp + halfD * sp) / Math.tan(vFov / 2) - target.y * sp + halfD * cp;
  const needH = halfW / Math.tan(hFov / 2) + halfD * cp;
  const dist = Math.max(needV, needH) * 1.13;
  controls.maxDistance = Math.max(110, dist * 1.6);
  controls.target.copy(target);
  camera.position.set(0, target.y + sp * dist, cp * dist);
  controls.update();
}

// ---------- tabs ----------

const tabs = document.getElementById("tabs");
const categories = ["All", "Buildings", "Vehicles", "Props", "Nature"];
categories.forEach((name) => {
  const btn = document.createElement("button");
  btn.textContent = name;
  btn.className = name === currentFilter ? "active" : "";
  btn.addEventListener("click", () => {
    currentFilter = name;
    [...tabs.children].forEach((b) => b.classList.toggle("active", b === btn));
    layout();
  });
  tabs.appendChild(btn);
});

layout();

// ---------- loop ----------

function onResize() {
  renderer.setSize(window.innerWidth, window.innerHeight);
  layout();
}
window.addEventListener("resize", onResize);

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();
  for (const s of slots) {
    if (!s.group.visible) continue;
    s.label.position.y = 0.35 + Math.sin(t * 1.4 + s.group.position.x) * 0.04;
  }
  // gentle goop pulse
  for (const s of slots) {
    if (s.def.id === "goopBlob" && s.group.visible) {
      s.group.scale.setScalar(1 + Math.sin(t * 2.2) * 0.025);
    }
  }
  controls.update();
  renderer.render(scene, camera);
}
animate();
