import * as THREE from 'three';
import createBigHeadPerson from '../../../ASSETS_LIBRARY/characters3d/bighead/index.js';
import { STORY_ENVIRONMENTS, STORY_ACTIONS, STORY_BEATS } from './systems/storyPresets.js';
import { CHARACTER_PRESETS } from '../../../ASSETS_LIBRARY/characters3d/presets.js';

const canvas = document.getElementById('canvas');
const params = new URLSearchParams(location.search);
const FPS = 30, DURATION = 8;
const CAPTURE_FRAME = params.has('frame') ? Number(params.get('frame')) : null;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const camera = new THREE.OrthographicCamera(-3, 3, 4.8, -4.8, .1, 100);
camera.position.set(0, 1.2, 10); camera.lookAt(0, 1.1, 0);
const hemi = new THREE.HemisphereLight(0xffead8, 0x44385c, 2);
const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(-3, 5, 6);
scene.add(hemi, key);
let actor = createBigHeadPerson({ ...CHARACTER_PRESETS.tn_teen_girl, scale: 1.5 });
scene.add(actor.group);
const floor = new THREE.Mesh(new THREE.CircleGeometry(1.15, 48), new THREE.MeshBasicMaterial({color:0x28223a}));
floor.rotation.x = -Math.PI / 2; floor.position.y = .02; scene.add(floor);

let envName = 'nightStairs', action = 'idle';
let autoPlay = params.get('auto') !== '0';
const tools = document.getElementById('tools');
const label = document.getElementById('label');
const caption = document.getElementById('caption');
caption.style.cssText = 'position:fixed;left:50%;bottom:9%;transform:translateX(-50%);color:#fff;font:800 22px system-ui;text-shadow:0 3px 10px #000;max-width:80%;text-align:center';
function buttons(items, selected, onPick) {
  items.forEach(([value, text]) => {
    const b = document.createElement('button'); b.textContent = text; b.dataset.value = value;
    if (value === selected) b.classList.add('active');
    b.onclick = () => { onPick(value); [...tools.querySelectorAll(`[data-group="${items === envItems ? 'env' : 'action'}"]`)].forEach(x => x.classList.toggle('active', x.dataset.value === value)); };
    b.dataset.group = items === envItems ? 'env' : 'action'; tools.append(b);
  });
}
const envItems = Object.entries(STORY_ENVIRONMENTS).map(([k,v]) => [k, v.label]);
buttons(envItems, envName, v => { envName = v; applyEnvironment(); });
buttons(STORY_ACTIONS.map(v => [v, v.toUpperCase()]), action, v => { action = v; });
const characterItems = [['tn_teen_girl','TN GIRL'], ['tn_amma','TN AMMA'], ['mom','MOM'], ['grandma','GRANDMA']];
buttons(characterItems, 'tn_teen_girl', v => {
  scene.remove(actor.group);
  actor = createBigHeadPerson({ ...CHARACTER_PRESETS[v], scale: 1.5 });
  scene.add(actor.group);
});
const autoButton = document.createElement('button');
autoButton.textContent = 'AUTO STORY'; autoButton.className = 'active'; autoButton.onclick = () => {
  autoPlay = !autoPlay; autoButton.classList.toggle('active', autoPlay);
}; tools.append(autoButton);
const safeButton = document.createElement('button');
safeButton.textContent = 'SAFE FRAME'; safeButton.onclick = () => document.getElementById('safe').hidden = !document.getElementById('safe').hidden;
tools.append(safeButton);
const exportButton = document.createElement('button');
exportButton.textContent = 'EXPORT 9:16'; exportButton.onclick = () => {
  const a = document.createElement('a'); a.download = 'story-board-portrait.png'; a.href = renderer.domElement.toDataURL('image/png'); a.click();
};
tools.append(exportButton);
const prop = new THREE.Group();
const lamp = new THREE.Mesh(new THREE.CylinderGeometry(.12,.16,.38,16), new THREE.MeshStandardMaterial({color:0x8a5a2b}));
const glow = new THREE.Mesh(new THREE.SphereGeometry(.14,16,10), new THREE.MeshBasicMaterial({color:0xffd36b}));
lamp.position.set(-.75,.32,0); glow.position.set(-.75,.58,0); prop.add(lamp,glow); scene.add(prop);
function applyEnvironment() {
  const e = STORY_ENVIRONMENTS[envName];
  scene.background = new THREE.Color(e.background);
  key.color = new THREE.Color(e.key);
  hemi.groundColor = new THREE.Color(e.fill);
}
applyEnvironment();
function resize() {
  renderer.setSize(innerWidth, innerHeight);
  const h = 4.8, w = h * innerWidth / innerHeight;
  camera.left = -w/2; camera.right = w/2; camera.top = h/2; camera.bottom = -h/2; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();
function renderAt(t) {
  const storyTime = ((t % DURATION) + DURATION) % DURATION;
  const pulse = Math.sin(t * Math.PI * 2 / 3.2);
  const beat = STORY_BEATS.find((b, i) => storyTime >= b.start && (storyTime < b.end || i === STORY_BEATS.length - 1));
  if (autoPlay) action = beat.action;
  actor.setAction(action === 'notice' ? 'surprised' : action, .85);
  actor.group.position.y = pulse * .018;
  actor.headPivot.rotation.y = Math.sin(t * 2.1) * .035;
  camera.zoom = 1 + (action === 'scared' ? .06 : 0) + (action === 'surprised' ? .025 : 0);
  camera.updateProjectionMatrix();
  label.textContent = `${STORY_ENVIRONMENTS[envName].label} · ${action.toUpperCase()} · 9:16 STORY BOARD`;
  caption.textContent = autoPlay ? beat.caption : 'MANUAL ACTION PREVIEW';
  document.querySelector('#progress i').style.width = `${storyTime / 8 * 100}%`;
  prop.position.x = action === 'reach' ? .18 : 0;
  renderer.render(scene, camera);
}
window.renderFrame = n => { renderAt(n / FPS); return true; };
function frame() { renderAt(performance.now() / 1000); requestAnimationFrame(frame); }
if (CAPTURE_FRAME !== null) renderAt(CAPTURE_FRAME / FPS); else frame();
