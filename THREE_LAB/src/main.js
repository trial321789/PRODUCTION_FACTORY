import * as THREE from 'three';
import { createForest } from './forest.js';
import { createFox } from './fox.js';
import { createFirefly } from './firefly.js';
import { setupLights } from './lighting.js';
import { buildTimeline, DURATION, FPS } from './timeline.js';
import { createCameraDirector } from './cameraDirector.js';

const canvas = document.getElementById('c');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); // deterministic 720x1280 drawing buffer for capture
renderer.setSize(720, 1280, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a1226); // matches fog so the horizon vanishes
scene.fog = new THREE.FogExp2(0x0a1226, 0.028);

const camera = new THREE.PerspectiveCamera(45, 720 / 1280, 0.1, 200);
scene.add(camera); // required for camera-attached children (caption sprite)

const forest = createForest(scene);
const fox = createFox(scene);
const firefly = createFirefly(scene);
const lights = setupLights(scene);
const director = createCameraDirector(camera);

// Caption is drawn INTO the canvas as a camera-attached sprite, so it
// survives canvas-only frame capture (?frame=N + toDataURL) instead of
// living in a DOM overlay that captures would silently drop / overflow.
const capCanvas = document.createElement('canvas');
capCanvas.width = 1024;
capCanvas.height = 256;
const capTex = new THREE.CanvasTexture(capCanvas);
capTex.colorSpace = THREE.SRGBColorSpace;
const capMat = new THREE.SpriteMaterial({
  map: capTex, transparent: true, opacity: 0, depthWrite: false, depthTest: false, fog: false,
});
const captionSprite = new THREE.Sprite(capMat);
captionSprite.position.set(0, -0.6, -2); // camera forward is -Z
captionSprite.scale.set(0.72, 0.18, 1);
captionSprite.renderOrder = 999;
captionSprite.visible = false;
camera.add(captionSprite);

let capText = '';
function drawCaption(text) {
  const ctx = capCanvas.getContext('2d');
  ctx.clearRect(0, 0, capCanvas.width, capCanvas.height);
  if (text) {
    ctx.font = 'italic 54px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.9)';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#f6ecd8';
    const words = text.split(' ');
    const lines = [];
    let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > 940 && line) { lines.push(line); line = w; }
      else line = test;
    }
    if (line) lines.push(line);
    const startY = 128 - ((lines.length - 1) * 34);
    lines.forEach((l, i) => ctx.fillText(l, 512, startY + i * 68));
  }
  capTex.needsUpdate = true;
}

const timeline = buildTimeline({
  fox, firefly, forest, lights, director,
  setCaption(text, alpha) {
    if (text !== capText) { capText = text; drawCaption(text); }
    capMat.opacity = alpha;
    captionSprite.visible = alpha > 0.02 && text.length > 0;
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

// Always exposed so capture harnesses can scrub deterministically.
window.__renderAt = renderAt;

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
