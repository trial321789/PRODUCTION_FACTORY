import * as THREE from 'three';
import createBigHeadPerson from '../../../ASSETS_LIBRARY/characters3d/bighead/index.js';
import { CHARACTER_PRESETS } from '../../../ASSETS_LIBRARY/characters3d/presets.js';

const canvas = document.getElementById('canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x17131f);
scene.add(new THREE.HemisphereLight(0xffead8, 0x44385c, 2.2));
const key = new THREE.DirectionalLight(0xffffff, 2.4);
key.position.set(-3, 5, 6); scene.add(key);

const camera = new THREE.OrthographicCamera(-4.8, 4.8, 3.2, -3.2, 0.1, 100);
camera.position.set(0, 2.1, 10); camera.lookAt(0, 1.1, 0);

const names = ['mom', 'grandma', 'twins', 'tn_paatti', 'tn_amma', 'tn_ponnu', 'tn_teen_girl', 'tn_teacher'];
const labels = ['MOM', 'GRANDMA', 'TWINS', 'TN PAATTI', 'TN AMMA', 'TN PONNU', 'TN TEEN GIRL', 'TN TEACHER'];
const cols = 4;
names.forEach((name, i) => {
  const p = CHARACTER_PRESETS[name];
  const person = createBigHeadPerson(p);
  person.group.position.set((i % cols - 1.5) * 2.25, Math.floor(i / cols) * -2.25 + 1.25, 0);
  scene.add(person.group);
  const label = document.createElement('div');
  label.textContent = labels[i];
  label.style.cssText = `position:fixed;left:${((i%cols)+0.5)*25}%;top:${Math.floor(i/cols)*50+45}%;transform:translate(-50%,-50%);font-size:12px;letter-spacing:1px;color:#d8c8ff;pointer-events:none`;
  document.body.append(label);
});

function resize() {
  renderer.setSize(innerWidth, innerHeight);
  const aspect = innerWidth / innerHeight;
  const h = 6.4, w = h * aspect;
  camera.left = -w / 2; camera.right = w / 2; camera.top = h / 2; camera.bottom = -h / 2; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();
function frame() { renderer.render(scene, camera); requestAnimationFrame(frame); }
frame();
