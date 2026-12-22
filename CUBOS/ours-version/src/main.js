import * as THREE from 'three';
import { createCharacter } from '../../shared/characters.js';
import { createEnvironments } from '../../format-copy/src/envs.js';
import { Caption } from '../../format-copy/src/caption.js';

// OUR version of the same format: identical structure (hook -> build ->
// four same-character scenarios -> finale) but with the Little City
// policeman rig — real expressions (bulging eyes, brows, jaw, squash,
// tremble) instead of a static smile. Environments scaled to rig size.

const FPS = 30;
const DURATION = 14;
const clamp01 = (n) => Math.min(1, Math.max(0, n));
const seg = (t, a, b) => { const u = clamp01((t - a) / (b - a)); return u * u * (3 - 2 * u); };
const lerp = (a, b, k) => a + (b - a) * k;

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(720, 1280, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const TEAL = new THREE.Color(0x14b8a6);
scene.background = TEAL.clone();

const camera = new THREE.PerspectiveCamera(42, 720 / 1280, 0.05, 100);
scene.add(camera);

scene.add(new THREE.HemisphereLight(0xbfe3ff, 0x8a7a5a, 0.95));
const sun = new THREE.DirectionalLight(0xfff1d6, 2.6);
sun.position.set(1.2, 2.2, 1.6);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: 0.5, far: 10 });
sun.shadow.bias = -0.0004;
scene.add(sun);
scene.add(sun.target);

const cop = createCharacter(scene, {
  skin: 0xe8b088, shirt: 0x2b3a67, pants: 0x2b3a67, hair: 0x2a1c14, hairStyle: 'cap', capColor: 0x2b3a67,
  shoes: 0x24262a, badge: true, whistle: true,
});

// Astronaut helmet for the space scene (follows the head spot at origin).
const helmet = new THREE.Group();
const dome = new THREE.Mesh(
  new THREE.SphereGeometry(0.175, 20, 14),
  new THREE.MeshStandardMaterial({ color: 0xbfe6ff, roughness: 0.15, transparent: true, opacity: 0.28 })
);
helmet.add(dome);
const collar = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.022, 8, 20), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }));
collar.rotation.x = Math.PI / 2;
collar.position.y = -0.145;
helmet.add(collar);
helmet.position.set(0, 0.475, 0);
helmet.visible = false;
scene.add(helmet);

const envs = createEnvironments(scene);
for (const key of Object.keys(envs)) envs[key].group.scale.setScalar(0.32);

const voidFloor = new THREE.Mesh(new THREE.CircleGeometry(3, 32), new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 1 }));
voidFloor.rotation.x = -Math.PI / 2;
voidFloor.receiveShadow = true;
scene.add(voidFloor);

const caption = new Caption(camera);

const CAPTIONS = [
  [0.0, 1.0, 'SAME FORMAT.', ['FORMAT.']],
  [1.0, 2.0, 'OUR CHARACTER.', ['CHARACTER.']],
  [2.0, 3.0, 'REAL EXPRESSIONS.', ['EXPRESSIONS.']],
  [3.0, 4.2, 'PART 1: THE RIG', ['RIG']],
  [4.2, 5.2, 'ONE RIG.', ['RIG.']],
  [5.2, 6.2, 'EVERY SCENE.', ['SCENE.']],
  [6.2, 7.5, '1 · BEACH', ['BEACH']],
  [7.5, 9.0, '2 · SPACE', ['SPACE']],
  [9.0, 10.5, '3 · KITCHEN', ['KITCHEN']],
  [10.5, 12.0, '4 · RAIN', ['RAIN']],
  [12.0, 14.0, 'OURS. SAME FORMAT.', ['OURS.']],
];

const SCENES = [
  { name: 'beach', t0: 6.2, t1: 7.5 },
  { name: 'space', t0: 7.5, t1: 9.0 },
  { name: 'kitchen', t0: 9.0, t1: 10.5 },
  { name: 'rain', t0: 10.5, t1: 12.0 },
];

function update(t) {
  const active = SCENES.find((s) => t >= s.t0 && t < s.t1) || null;
  scene.background.copy(active ? envs[active.name].bg : TEAL);
  voidFloor.visible = !active;
  for (const key of Object.keys(envs)) envs[key].group.visible = !!active && active.name === key;
  if (active && active.name === 'rain') envs.rain.update(t);

  // Build segment: the rig DROPS in with squash (our character doesn't
  // part-pop like theirs — it's one articulated rig).
  let dropY = 0;
  let squashP = 0;
  if (t >= 3 && t < 6.2) {
    const u = clamp01((t - 3) / 0.7);
    dropY = (1 - u) * 0.22;
    if (t > 3.6 && t < 4.1) squashP = -Math.sin(clamp01((t - 3.6) / 0.5) * Math.PI) * 0.9;
    squashP += seg(t, 3, 3.4) * (1 - seg(t, 3.4, 3.7)) * 0.6;
  }

  let params;
  if (t < 3) {
    params = {
      armWave: seg(t, 0.4, 0.8) * (1 - seg(t, 2.6, 3.0)),
      happy: 0.65, look: [0, 0.42, 1.2],
    };
  } else if (t < 6.2) {
    params = { happy: 0.3, look: [0.2, 0.45, 1.0] };
  } else if (active && active.name === 'beach') {
    params = { armWave: seg(t, 6.4, 6.8) * (1 - seg(t, 7.2, 7.5)), happy: 0.7, look: [0, 0.42, 1.2] };
  } else if (active && active.name === 'space') {
    params = {
      armRaise: 0.7, fear: 0.18, shock: 0.25,
      look: [0.25, 0.8, -0.6],
    };
    helmet.visible = true;
  } else if (active && active.name === 'kitchen') {
    params = {
      confused: 0.8, headTilt: 0.3, point: 1,
      look: [0.6, 0.32, -0.5],
    };
  } else if (active && active.name === 'rain') {
    params = {
      crouch: 0.55, fear: 0.7,
      look: [0, 0.75, -0.5],
    };
  } else {
    params = { armWave: seg(t, 12.2, 12.6), happy: 0.6, look: [0, 0.42, 1.2] };
  }

  const floatY = active && active.name === 'space' ? 0.02 + Math.sin(t * 1.8) * 0.018 : 0;
  cop.set({
    ...params,
    pos: [0, dropY + floatY, 0],
    yaw: 0,
    squash: squashP,
  });
  cop.update(t);
  helmet.visible = !!(active && active.name === 'space');
  if (helmet.visible) helmet.position.y = 0.475 + floatY;

  const cap = CAPTIONS.find((c) => t >= c[0] && t < c[1]);
  caption.set(cap ? cap[2] : '', cap ? cap[3] : [], t);
  caption.update(t);

  const k = seg(t, 0, DURATION);
  camera.position.set(0, lerp(0.34, 0.30, k), lerp(1.28, 1.08, k));
  camera.lookAt(0, 0.26, 0);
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
