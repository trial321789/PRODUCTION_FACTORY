import * as THREE from 'three';
import { createCubeMini } from './mini.js';
import { Caption } from '../../format-copy/src/caption.js';
import { softDotTexture } from '../../shared/sprites.js';

// Cube minis — a 5-second scene in the reference's cube style:
// quiet morning walk -> giant shadow -> head tilts up on its neck ->
// scream + jump back (bin tips) -> trembling panic, policeman reacts.

const FPS = 30;
const DURATION = 5;
const clamp01 = (n) => Math.min(1, Math.max(0, n));
const seg = (t, a, b) => { const u = clamp01((t - a) / (b - a)); return u * u * (3 - 2 * u); };
const bump = (t, a, b, c) => seg(t, a, b) * (1 - seg(t, b, c));
const lerp = (a, b, k) => a + (b - a) * k;
const easeOutCubic = (u) => 1 - Math.pow(1 - u, 3);
const std = (color, roughness = 0.9) => new THREE.MeshStandardMaterial({ color, roughness });

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(720, 1280, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NoToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x7fd4f2);

const camera = new THREE.PerspectiveCamera(42, 720 / 1280, 0.1, 100);
scene.add(camera);

scene.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 1.1));
const sun = new THREE.DirectionalLight(0xffffff, 2.4);
sun.position.set(3, 5, 4);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 });
sun.shadow.bias = -0.0004;
scene.add(sun);
scene.add(sun.target);

// --- Street set ---
const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), std(0x7ec850, 1));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);
const road = new THREE.Mesh(new THREE.BoxGeometry(14, 0.05, 2.0), std(0x50565f, 0.95));
road.position.set(0, 0.025, 1.35);
road.receiveShadow = true;
scene.add(road);
for (let x = -3.3; x <= 3.3; x += 1.1) {
  const dash = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.012, 0.09), std(0xf5f2e8, 0.9));
  dash.position.set(x, 0.056, 1.35);
  scene.add(dash);
}
const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(14, 0.08, 1.2), std(0xd6d0c2, 0.95));
sidewalk.position.set(0, 0.04, -0.1);
sidewalk.receiveShadow = true;
scene.add(sidewalk);

function backdropBuilding(x, z, w, h, d, color, roofColor) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(color, 0.92));
  body.position.y = h / 2;
  body.castShadow = body.receiveShadow = true;
  g.add(body);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 0.09, d + 0.12), std(roofColor, 0.92));
  roof.position.y = h + 0.045;
  g.add(roof);
  const winMat = std(0xbfe6ff, 0.4);
  for (let cx = -1; cx <= 1; cx++) {
    for (let cy = 0; cy < 2; cy++) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.42, 0.03), winMat);
      win.position.set(cx * (w / 3.2), 0.55 + cy * (h * 0.38), d / 2 + 0.02);
      g.add(win);
    }
  }
  g.position.set(x, 0, z);
  scene.add(g);
  return g;
}
backdropBuilding(-2.0, -3.4, 2.4, 1.9, 1.2, 0xb8e6c8, 0x3f8a63);
backdropBuilding(2.2, -3.8, 2.2, 2.5, 1.2, 0xf6c8a8, 0xb0563a);

// Lamp post
{
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 2.3, 8), std(0x3a4048, 0.6));
  pole.position.set(-2.4, 1.15, -0.55);
  pole.castShadow = true;
  scene.add(pole);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 14, 10),
    new THREE.MeshStandardMaterial({ color: 0xfff3c0, emissive: 0xffdf8a, emissiveIntensity: 0.5 })
  );
  bulb.position.set(-2.4, 2.38, -0.55);
  scene.add(bulb);
}

// Tipping bin (pivot at base edge)
const binPivot = new THREE.Group();
binPivot.position.set(-0.95, 0.08, 0.35);
{
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.44, 14), std(0x5a9a8a, 0.7));
  body.position.y = 0.22;
  body.castShadow = true;
  binPivot.add(body);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.05, 14), std(0x3f7a6a, 0.7));
  lid.position.y = 0.46;
  binPivot.add(lid);
}
scene.add(binPivot);

// Giant soft shadow blob
const shadowMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(4.6, 3.0),
  new THREE.MeshBasicMaterial({ map: softDotTexture(), color: 0x000000, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })
);
shadowMesh.rotation.set(-Math.PI / 2, 0, 0.15);
shadowMesh.position.y = 0.12;
window.__shadow = shadowMesh; // debug handle
shadowMesh.renderOrder = 2;
scene.add(shadowMesh);

// --- Characters ---
const resident = createCubeMini(scene, {
  skin: 0xf2c79b, shirt: 0x2ec4b6, pants: 0x35507a, hair: 0x6b4226, hairStyle: 'tuft', shoes: 0xd64545,
});
const policeman = createCubeMini(scene, {
  skin: 0xe8b088, shirt: 0x2b3a67, pants: 0x2b3a67, hair: 0x2a1c14, hairStyle: 'cap', capColor: 0x2b3a67,
  shoes: 0x24262a, badge: true, whistle: true,
});

const caption = new Caption(camera);
const CAPTIONS = [
  [0.0, 1.2, 'A QUIET MORNING.', ['MORNING.']],
  [1.2, 2.2, 'WHAT IS THAT?', ['THAT?']],
  [2.2, 2.9, 'HE SEES IT...', ['IT...']],
  [2.9, 3.7, 'SCREAM!', ['SCREAM!']],
  [3.7, 5.0, 'EVERY MINI PANICS.', ['PANICS.']],
];

function update(t) {
  // Giant shadow sweeps right-to-left across the road/sidewalk
  const shX = lerp(3.4, -3.4, seg(t, 1.2, 3.4));
  const shOp = 0.62 * seg(t, 1.2, 1.8) * (1 - seg(t, 4.2, 5.0));
  shadowMesh.position.x = shX;
  shadowMesh.position.z = 0.3; // straddles sidewalk front edge + road back edge
  shadowMesh.material.opacity = shOp;
  shadowMesh.visible = shOp > 0.01;

  // --- Resident mini ---
  const walkU = easeOutCubic(clamp01(t / 1.4));
  let resX = lerp(-1.7, -0.35, walkU);
  const jumpU = clamp01((t - 2.85) / 0.6);
  const jumping = t > 2.85 && t < 3.45;
  if (jumping) resX = lerp(-0.35, -0.55, seg(t, 2.85, 3.45));
  else if (t >= 3.45) resX = -0.55;
  const jumpY = jumping ? Math.sin(Math.PI * jumpU) * 0.35 : 0;
  resident.update(t, {
    pos: [resX, -0.1],
    baseY: 0.08,
    yaw: lerp(Math.PI / 2, 0.55, seg(t, 1.4, 2.0)),
    walk: seg(t, 0, 0.3) * (1 - seg(t, 1.1, 1.5)) * (jumping ? 0 : 1),
    jumpY,
    headX: -0.5 * seg(t, 1.9, 2.5), // look UP at the shadow (neck pivot)
    headZ: 0.16 * seg(t, 3.4, 3.9),
    fear: 0.75 * seg(t, 2.0, 2.8) + 0.25 * seg(t, 2.8, 3.2),
    scream: seg(t, 2.85, 3.05) * (1 - seg(t, 3.5, 4.1)),
    armRaise: bump(t, 2.8, 3.1, 3.9),
    hunch: 0.35 * seg(t, 3.6, 4.2),
  });

  // Bin tips when the resident lands beside it
  let binAngle = 1.3 * seg(t, 3.4, 3.75);
  if (t > 3.75) binAngle += Math.sin((t - 3.75) * 14) * 0.1 * Math.exp(-(t - 3.75) * 2.5);
  binPivot.rotation.z = binAngle;

  // --- Policeman mini: watches, then turns with a confused neck tilt ---
  policeman.update(t, {
    pos: [0.85, -0.05],
    baseY: 0.08,
    yaw: lerp(-1.15, -1.5, seg(t, 3.2, 3.8)),
    headY: -0.45 * seg(t, 3.2, 3.8),
    headZ: 0.28 * seg(t, 3.7, 4.3),
    fear: 0.55 * seg(t, 3.8, 4.4),
    point: seg(t, 3.4, 3.8) * (1 - seg(t, 4.6, 5.0)),
    look: null,
  });

  const cap = CAPTIONS.find((c) => t >= c[0] && t < c[1]);
  caption.set(cap ? cap[2] : '', cap ? cap[3] : [], t);
  caption.update(t);

  const k = seg(t, 0, DURATION);
  camera.position.set(lerp(0.1, 0.02, k), lerp(1.25, 1.08, k), lerp(4.9, 4.5, k));
  camera.lookAt(0.02, 0.95, 0);
}

function renderAt(t) {
  update(t);
  renderer.render(scene, camera);
}
window.__renderAt = renderAt;

const params = new URLSearchParams(location.search);
const frame = params.get('frame');
if (frame !== null) {
  const n = parseInt(frame, 10);
  renderAt((Number.isFinite(n) ? n : 0) / FPS);
  document.title = 'frame ' + frame;
} else {
  const clock = new THREE.Clock();
  let t = 0;
  renderer.setAnimationLoop(() => {
    t = (t + Math.min(clock.getDelta(), 0.05)) % DURATION;
    renderAt(t);
  });
}
