import * as THREE from 'three';
import { createForest } from './forest.js';
import { createFox } from './fox.js';
import { createFirefly } from './firefly.js';
import { setupLights } from './lighting.js';
import { buildTimeline, DURATION, FPS } from './timeline.js';
import { createCameraDirector } from './cameraDirector.js';

const canvas = document.getElementById('c');
const caption = document.getElementById('caption');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(720, 1280, false);
renderer.shadowMap.enabled = false;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050812);
scene.fog = new THREE.FogExp2(0x0a1226, 0.028);

const camera = new THREE.PerspectiveCamera(45, 720 / 1280, 0.1, 200);

const forest = createForest(scene);
const fox = createFox(scene);
const firefly = createFirefly(scene);
const lights = setupLights(scene);
const director = createCameraDirector(camera);

const timeline = buildTimeline({
  fox, firefly, forest, lights, director,
  setCaption(text, alpha) {
    caption.textContent = text;
    caption.style.opacity = String(alpha);
  },
});

function renderAt(t) {
  timeline.update(t);
  forest.update(t);
  firefly.update(t);
  fox.update(t);
  lights.update(t);
  renderer.render(scene, camera);
}

const params = new URLSearchParams(location.search);
const frame = params.get('frame');

if (frame !== null) {
  // Deterministic single-frame mode for capture: index.html?frame=123
  renderAt(parseInt(frame, 10) / FPS);
  document.title = 'frame ' + frame;
} else {
  const clock = new THREE.Clock();
  let t = 0;
  renderer.setAnimationLoop(() => {
    t = (t + clock.getDelta()) % DURATION;
    renderAt(t);
  });
  window.__renderAt = renderAt;
}
