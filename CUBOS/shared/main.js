import * as THREE from 'three';
import { createCity } from './city.js';
import { createCharacter } from './characters.js';
import { createCat, createMouse } from './cat.js';
import { buildTimeline, DURATION, FPS } from './timeline.js';

const canvas = document.getElementById('c');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); // deterministic 720x1280 drawing buffer for capture
renderer.setSize(720, 1280, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9fd4ff);
scene.fog = new THREE.FogExp2(0xbfe0f5, 0.008);

const camera = new THREE.PerspectiveCamera(42, 720 / 1280, 0.05, 100);
scene.add(camera);

// Bright morning toy-diorama lighting: one shadow-casting sun.
const hemi = new THREE.HemisphereLight(0xbfe3ff, 0x9a8a6a, 0.95);
scene.add(hemi);
const ambient = new THREE.AmbientLight(0xffffff, 0.3);
scene.add(ambient);
const sun = new THREE.DirectionalLight(0xfff1d6, 2.6);
sun.position.set(4.5, 7, 3.5);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
const sc = sun.shadow.camera;
sc.left = -7; sc.right = 7; sc.top = 7; sc.bottom = -7; sc.near = 1; sc.far = 25;
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.015;
scene.add(sun);
scene.add(sun.target);

const city = createCity(scene);
await city.ready; // GLB kit loaded before the first deterministic frame

const resident = createCharacter(scene, {
  skin: 0xf2c79b, shirt: 0x2ec4b6, pants: 0x35507a, hair: 0x6b4226, hairStyle: 'tuft', shoes: 0xd64545,
});
const policeman = createCharacter(scene, {
  skin: 0xe8b088, shirt: 0x2b3a67, pants: 0x2b3a67, hair: 0x2a1c14, hairStyle: 'cap', capColor: 0x2b3a67,
  shoes: 0x24262a, badge: true, whistle: true,
});
const shopkeeper = createCharacter(scene, {
  skin: 0xd99e6a, shirt: 0xff8c42, pants: 0x7a5a3a, hair: 0x3a2418, hairStyle: 'bun',
  shoes: 0x6b4226, apron: true, glasses: true,
});
const cyclist = createCharacter(scene, {
  skin: 0xf2c79b, shirt: 0xe23b3b, pants: 0x24262a, hair: 0x2a1c14, hairStyle: 'cap', capColor: 0xffd23f, shoes: 0xffffff,
});
const ped1 = createCharacter(scene, {
  skin: 0xe8b088, shirt: 0xff6b9d, pants: 0x6b5a8a, hair: 0x3a2418, hairStyle: 'bun', shoes: 0xffffff, glasses: true,
});
const ped2 = createCharacter(scene, {
  skin: 0xc98a5a, shirt: 0x7ec850, pants: 0x8a5a3a, hair: 0x241610, hairStyle: 'tuft', shoes: 0x35507a,
});
const ped3 = createCharacter(scene, {
  skin: 0xf2c79b, shirt: 0xb47ee0, pants: 0x35507a, hair: 0xd8a03f, hairStyle: 'tuft', shoes: 0xe23b3b,
});
const ped4 = createCharacter(scene, {
  skin: 0xe8b088, shirt: 0x9fb4d8, pants: 0x6b6b6b, hair: 0xd8d8d8, hairStyle: 'cap', capColor: 0xd8d8d8, shoes: 0x6b4226,
});
const kid = createCharacter(scene, {
  skin: 0xf2c79b, shirt: 0xffd23f, pants: 0xff6b5e, hair: 0x6b4226, hairStyle: 'cap', capColor: 0xe23b3b, shoes: 0xffffff, scale: 0.72,
});

const cat = createCat(scene);
const mouse = createMouse(scene);

const timeline = buildTimeline({ resident, policeman, shopkeeper, cyclist, ped1, ped2, ped3, ped4, kid, city, camera, cat, mouse });

function renderAt(t) {
  timeline.update(t);
  renderer.render(scene, camera);
}

// Always exposed so capture harnesses can scrub deterministically.
window.__renderAt = renderAt;
window.__dbg = { resident, policeman, shopkeeper, cyclist, ped1, ped2, ped3, ped4, kid, cat, mouse, scene, camera, city };

const params = new URLSearchParams(location.search);
const frame = params.get('frame');

if (frame !== null) {
  // Deterministic single-frame mode for capture: index.html?frame=123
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
