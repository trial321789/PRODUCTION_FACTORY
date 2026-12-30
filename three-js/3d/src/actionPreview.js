import * as THREE from 'three';
import createBigHeadPerson from '../../../ASSETS_LIBRARY/characters3d/bighead/index.js';
import { PORTRAIT_SAFE_FRAME } from './systems/storyPresets.js';

const canvas = document.getElementById('canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x151221);
scene.add(new THREE.HemisphereLight(0xffead8, 0x44385c, 2));
const key = new THREE.DirectionalLight(0xffffff, 2.5);
key.position.set(-3, 5, 6); scene.add(key);

const camera = new THREE.OrthographicCamera(-2.8, 2.8, 3.8, -3.8, 0.1, 100);
camera.position.set(0, 1.45, 10); camera.lookAt(0, 1.05, 0);
const actor = createBigHeadPerson({
  shirt: 0x3a86d8, pants: 0x2a3a55, hair: 0x4a2e1e, skin: 0xf6cf9f, scale: 1.45, hairStyle: 'long'
});
scene.add(actor.group);

const ground = new THREE.Mesh(
  new THREE.CircleGeometry(1.15, 48),
  new THREE.MeshBasicMaterial({ color: 0x28223a, transparent: true, opacity: 0.8 })
);
ground.rotation.x = -Math.PI / 2; ground.position.y = 0.02; scene.add(ground);

const title = document.createElement('div');
title.style.cssText = 'position:fixed;left:50%;top:6%;transform:translateX(-50%);color:#fff;font:700 18px system-ui;letter-spacing:1px;text-shadow:0 2px 8px #000';
document.body.append(title);
const caption = document.createElement('div');
caption.style.cssText = 'position:fixed;left:50%;bottom:7%;transform:translateX(-50%);color:#d8c8ff;font:600 14px system-ui;letter-spacing:.5px';
document.body.append(caption);

function resize() {
  renderer.setSize(innerWidth, innerHeight);
  const aspect = innerWidth / innerHeight, h = 3.8, w = h * aspect;
  camera.left = -w / 2; camera.right = w / 2; camera.top = h / 2; camera.bottom = -h / 2;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

const beats = [
  [0, 1.1, 'IDLE', 'neutral'],
  [1.1, 1.8, 'NOTICES SOMETHING', 'surprised'],
  [1.8, 2.6, 'REACHES', 'reach'],
  [2.6, 3.5, 'SCARED RECOIL', 'scared'],
  [3.5, 4.4, 'RUNS', 'run'],
  [4.4, 5.0, 'RECOVERS', 'idle'],
];
const duration = 5;
const clock = new THREE.Clock();
function frame() {
  const t = clock.getElapsedTime() % duration;
  const beat = beats.find((b, i) => t >= b[0] && (t < b[1] || i === beats.length - 1));
  const [start, end, label, expression] = beat;
  const k = Math.min(1, Math.max(0, (t - start) / Math.min(0.22, (end - start) * 0.35)));
  actor.setAction(expression === 'neutral' ? 'idle' : expression, 0.72 + 0.28 * k);
  // Always-alive layer: breathing, weight drift, and timed blink.
  const breath = Math.sin(t * Math.PI * 2 / 3.2);
  actor.group.position.y = breath * 0.018;
  actor.group.scale.y = 1.45 * (1 + breath * 0.012);
  const blink = (t % 2.9 > 2.72) || (t > 4.35 && t < 4.48);
  actor.eyes.forEach(eye => { eye.scale.y = blink ? 0.035 : eye.scale.y; });
  if (expression === 'run') {
    const cycle = Math.sin(t * 18);
    actor.arms[0].pivot.rotation.z += cycle * 0.18;
    actor.arms[1].pivot.rotation.z -= cycle * 0.18;
    actor.legs[0].pivot.rotation.z += cycle * 0.16;
    actor.legs[1].pivot.rotation.z -= cycle * 0.16;
  }
  if (expression === 'scared') actor.headPivot.rotation.x = Math.sin(t * 24) * 0.025;
  actor.headPivot.rotation.y = Math.sin(t * 2.1) * 0.035;
  title.textContent = label;
  caption.textContent = 'Portrait action test · 9:16 · 30 FPS';
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
frame();
