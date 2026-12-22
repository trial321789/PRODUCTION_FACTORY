import * as THREE from 'three';
import { createBlockyPoliceman } from './blocky.js';
import { createEnvironments } from './envs.js';
import { Caption, makePill } from './caption.js';

// Faithful copy of the reference video's format:
// hook checklist -> PART 1 build-the-character (teal void, labelled parts)
// -> same JS character in BEACH / SPACE / KITCHEN / RAIN (prop swaps)
// -> finale. Original blocky policeman built for this demo.

const FPS = 30;
const DURATION = 14;
const clamp01 = (n) => Math.min(1, Math.max(0, n));
const seg = (t, a, b) => { const u = clamp01((t - a) / (b - a)); return u * u * (3 - 2 * u); };
const lerp = (a, b, k) => a + (b - a) * k;
const easeOutBack = (u) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(720, 1280, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NoToneMapping; // flat saturated tutorial look
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const TEAL = new THREE.Color(0x14b8a6);
scene.background = TEAL.clone();

const camera = new THREE.PerspectiveCamera(42, 720 / 1280, 0.1, 100);
scene.add(camera);

const hemi = new THREE.HemisphereLight(0xffffff, 0x8899aa, 1.15);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2.4);
sun.position.set(3, 5, 4);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 });
sun.shadow.bias = -0.0004;
scene.add(sun);
scene.add(sun.target);

const cop = createBlockyPoliceman(scene);
const envs = createEnvironments(scene);
const caption = new Caption(camera);

// Hook checklist pills (left side, pop in staggered).
const pills = [
  { sprite: makePill('✗ BLENDER', { bg: '#e23b3b', fg: '#ffffff', fontPx: 56 }), y: 1.78 },
  { sprite: makePill('✗ ANIMATION SOFTWARE', { bg: '#e23b3b', fg: '#ffffff', w: 768, fontPx: 40 }), y: 1.38 },
  { sprite: makePill('✓ JUST SENTENCES + CODE', { bg: '#7fe07f', fg: '#123512', w: 768, fontPx: 40 }), y: 0.98 },
];
for (const p of pills) {
  p.sprite.position.set(-0.42, p.y, 0.9);
  p.sprite.scale.multiplyScalar(0.52);
  p.baseScale = p.sprite.scale.clone();
  p.sprite.material.depthTest = false; // UI overlay pill: always on top
  p.sprite.renderOrder = 50;
  p.sprite.visible = false;
  scene.add(p.sprite);
}
// Teal void floor for hook/build/finale segments.
const voidFloor = new THREE.Mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 1 }));
voidFloor.rotation.x = -Math.PI / 2;
voidFloor.receiveShadow = true;
scene.add(voidFloor);

const CAPTIONS = [
  [0.0, 1.0, 'NO BLENDER.', ['BLENDER.']],
  [1.0, 2.0, 'NO ANIMATION SOFTWARE.', ['ANIMATION']],
  [2.0, 3.0, 'JUST SENTENCES + CODE', ['CODE']],
  [3.0, 3.8, 'PART 1: LEGS', ['LEGS']],
  [3.8, 4.6, 'THEN THE BODY', ['BODY']],
  [4.6, 5.4, 'THEN THE HEAD', ['HEAD']],
  [5.4, 6.2, 'SAME CHARACTER.', ['CHARACTER.']],
  [6.2, 7.5, '1 · BEACH', ['BEACH']],
  [7.5, 9.0, '2 · SPACE', ['SPACE']],
  [9.0, 10.5, '3 · KITCHEN', ['KITCHEN']],
  [10.5, 12.0, '4 · RAIN', ['RAIN']],
  [12.0, 14.0, 'SAME FILE. EVERY SCENE.', ['EVERY']],
];

const BUILD = [
  { part: cop.parts.legs, t0: 3.0, t1: 3.7, baseY: 0 },
  { part: cop.parts.body, t0: 3.8, t1: 4.5, baseY: 0 },
  { part: cop.parts.head, t0: 4.6, t1: 5.3, baseY: 1.32 },
  { part: cop.parts.cap, t0: 5.4, t1: 6.0, baseY: 1.32 },
];

const SCENES = [
  { name: 'beach', t0: 6.2, t1: 7.5, pose: (t) => ({ wave: seg(t, 6.4, 6.8) * (1 - seg(t, 7.2, 7.5)) }) },
  { name: 'space', t0: 7.5, t1: 9.0, pose: (t) => ({ armsOut: 1, helmet: true, floatY: 0.06 + Math.sin(t * 1.8) * 0.04 }) },
  { name: 'kitchen', t0: 9.0, t1: 10.5, pose: () => ({ hunch: 0.12, tilt: 0.22, lookYaw: -0.3 }) },
  { name: 'rain', t0: 10.5, t1: 12.0, pose: () => ({ hunch: 0.55, tilt: -0.15 }) },
];

function update(t) {
  const hook = t < 3;
  const build = t >= 3 && t < 6.2;
  const active = SCENES.find((s) => t >= s.t0 && t < s.t1) || null;

  // Background + environment visibility
  scene.background.copy(active ? envs[active.name].bg : TEAL);
  voidFloor.visible = !active;
  for (const key of Object.keys(envs)) {
    envs[key].group.visible = !!active && active.name === key;
  }
  if (active && envs[active.name].update && active.name === 'rain') envs.rain.update(t);

  // Checklist pills (hook only, staggered pop)
  pills.forEach((p, i) => {
    const u = seg(t, 0.3 + i * 0.45, 0.6 + i * 0.45);
    p.sprite.visible = hook && u > 0;
    if (p.sprite.visible) {
      const s2 = Math.max(0.001, easeOutBack(u));
      p.sprite.scale.set(p.baseScale.x * s2, p.baseScale.y * s2, 1);
    }
  });

  // Build-sequence part pops
  if (build) {
    for (const b of BUILD) {
      const u = clamp01((t - b.t0) / (b.t1 - b.t0));
      const s2 = u <= 0 ? 0.001 : Math.max(0.001, easeOutBack(u));
      b.part.scale.set(s2, s2, s2);
      b.part.position.y = b.baseY + (1 - u) * 0.7;
      b.part.visible = u > 0;
    }
  } else {
    for (const b of BUILD) {
      b.part.scale.set(1, 1, 1);
      b.part.position.y = b.baseY;
      b.part.visible = true;
    }
  }

  // Pose
  let pose = {};
  if (hook) pose = { wave: seg(t, 0.4, 0.8) * (1 - seg(t, 2.6, 3.0)), tilt: 0.12 };
  else if (active) pose = active.pose(t);
  else if (t >= 12) pose = { wave: seg(t, 12.2, 12.6), tilt: 0.15 };
  cop.update(t, pose);

  // Captions
  const cap = CAPTIONS.find((c) => t >= c[0] && t < c[1]);
  caption.set(cap ? cap[2] : '', cap ? cap[3] : [], t);
  caption.update(t);

  // Camera: slow push-in over the whole piece
  const k = seg(t, 0, DURATION);
  camera.position.set(0, lerp(1.05, 0.98, k), lerp(3.6, 3.05, k));
  camera.lookAt(0, 0.98, 0);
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
