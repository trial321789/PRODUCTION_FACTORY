import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createMoebiusPipeline } from 'moebius-core/src/engine/moebius-pipeline.js';
import { RENDER_PARAMS } from 'moebius-core/src/engine/render-params.js';
import { toonMaterial, outlineMat, OUTLINES, addPropOutlines, makeRadialTexture } from '../../../../../ASSETS_LIBRARY/materials/toon.js';
import { createBigHeadPerson } from '../../../../../ASSETS_LIBRARY/characters3d/bighead/index.js';
import { buildNightRoom } from '../../../../../ASSETS_LIBRARY/environments/night-room/index.js';
import { buildStairwell, createStairActor } from '../../../../../ASSETS_LIBRARY/environments/stairwell/index.js';
import { applyShotsCamera } from '../../../../../ASSETS_LIBRARY/camera/shotPlayer.js';

// =====================================================
// PHASE 0 / BDAY — "DON'T LOOK BACK" (30 s / 900 f @30, 540x960)
// First build, moved to three-js/3d/phase0/bday. All reusable builders come
// from ASSETS_LIBRARY (characters3d, environments, camera,
// materials, procedural textures); this file holds only the
// story: shot list, captions, pose timeline, grade, capture.
// Pipeline: MeshToonMaterial bands + moebius ink/paper post,
// hold-on-twos characters (12fps) / smooth camera, hard cuts +
// whip smears + impact punches, Poppins captions, CC0 sound
// is mixed at encode time (see renders/). No haze/fog.
// ?frame=N deterministic capture · no param = live loop.
// Tail 24.8-30s replays et 0-5.2s (loop hook) by time mapping.
// =====================================================

const WIDTH = 540, HEIGHT = 960, FPS = 30, DURATION = 30;
const params = new URLSearchParams(location.search);
const CAPTURE_FRAME = params.has('frame') ? Number(params.get('frame')) : null;

const clamp01 = v => Math.min(1, Math.max(0, v));
const lerp = (a, b, k) => a + (b - a) * k;
const sstep = k => { k = clamp01(k); return k * k * (3 - 2 * k); };
const ramp = (t, a, b) => sstep((t - a) / (b - a));
const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- renderer + moebius NPR pipeline ----------

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true, powerPreference: 'low-power' });
renderer.setPixelRatio(1);
renderer.setSize(WIDTH, HEIGHT, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const outCanvas = document.getElementById('canvas');
outCanvas.width = WIDTH; outCanvas.height = HEIGHT;
const outCtx = outCanvas.getContext('2d');

const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1a1420);
scene.environment = envTex;
scene.environmentIntensity = 0.35;

const camera = new THREE.PerspectiveCamera(40, WIDTH / HEIGHT, 0.05, 80);
camera.position.set(0, 1.6, 4.4);
camera.lookAt(0, 1.0, -0.2);

RENDER_PARAMS.exposure = 1.2;
RENDER_PARAMS.shadowType = 1;
RENDER_PARAMS.hatchSun1 = 0.0;
RENDER_PARAMS.hatchSun2 = 0.005;
RENDER_PARAMS.hatchSun3 = 0.015;
RENDER_PARAMS.outlineThickness = 0.6;
RENDER_PARAMS.wiggleAmplitude = 0.08;
RENDER_PARAMS.paperStrength = 0.05;
const moebius = createMoebiusPipeline(renderer, { scene, camera, lab: false, msaa: 2, halfResolutionNormal: false });
moebius.resize(WIDTH, HEIGHT, 1);
moebius.applyParams();
moebius.normalMaterial.uniforms.lightPosition.value.set(-0.5, 0.63, 0.6).normalize();

// ---------- lights ----------

const hemi = new THREE.HemisphereLight(0xffe8c8, 0x504a86, 1.15);
scene.add(hemi);
const keyLight = new THREE.DirectionalLight(0xffd9a8, 1.5);
keyLight.position.set(-16, 9, 8);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
Object.assign(keyLight.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 2, far: 60 });
keyLight.shadow.bias = -0.0005; keyLight.shadow.normalBias = 0.03; keyLight.shadow.radius = 4;
scene.add(keyLight); scene.add(keyLight.target);
keyLight.target.position.set(4, 0.8, -0.5);
const tvLight = new THREE.PointLight(0x8fb8ff, 1.2, 6, 2);
tvLight.position.set(0, 1.4, 1.9);
scene.add(tvLight);
const frontFill = new THREE.DirectionalLight(0xffe8d0, 0.35);
frontFill.position.set(0, 1.4, 6);
scene.add(frontFill);
scene.add(frontFill.target);
frontFill.target.position.set(0, 1.0, 0);
const candleLight = new THREE.PointLight(0xffc36b, 0, 5, 2);
candleLight.position.set(0, 1.5, -0.4); scene.add(candleLight);

// ---------- builds from ASSETS_LIBRARY ----------

const roomParts = buildNightRoom(scene);
const { bulbMat, paneMat, steamSprites, tableY } = roomParts;
const stair = buildStairwell(scene, { x: 9.5 });
const SX = stair.SX;

const flameTex = makeRadialTexture('rgba(255,244,210,0.95)', 'rgba(255,170,70,0.40)');

const kid = createBigHeadPerson({ shirt: 0x3a86d8, pants: 0x2a3a55, hair: 0x4a2e1e, scale: 0.85 });
scene.add(kid.group);
kid.group.position.set(0, -0.05, 0);

const parents = new THREE.Group(); scene.add(parents);
const mom = createBigHeadPerson({ shirt: 0xc8546a, pants: 0x4a3a55, hair: 0x2a1a12, scale: 1.02 });
mom.group.position.set(-1.18, 0, -0.25); mom.group.rotation.y = 0.35; parents.add(mom.group);
const dad = createBigHeadPerson({ shirt: 0x5a6a7d, pants: 0x33393f, capColor: 0x33506e, scale: 1.06 });
dad.group.position.set(1.12, 0, -1.1); dad.group.rotation.y = -0.35; parents.add(dad.group);

function addCandle(person) {
    const arm = person.arms[1];
    const cg = new THREE.Group(); cg.position.set(0, -0.48, 0.04); arm.pivot.add(cg);
    const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.16, 10), toonMaterial(0xf2e8ce, { roughness: 0.5 }));
    cg.add(wax);
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.95 }));
    flame.scale.set(0.16, 0.24, 1); flame.position.y = 0.16; cg.add(flame);
    return flame;
}
mom.arms[1].pivot.rotation.x = -1.15;
dad.arms[1].pivot.rotation.x = -1.15;
const candleFlames = [addCandle(mom), addCandle(dad)];

const stairA = createStairActor(scene, { x: SX - 0.35, z: -0.4 - 3 * 0.44, y: 0.18 * 4, coat: 0x33455c });
const stairB = createStairActor(scene, { x: SX - 1.05, z: -0.4 - 5 * 0.44, y: 0.18 * 6, coat: 0x2c3e52 });

// birthday cake on the table (story prop, ignites in shot 10)
const cake = new THREE.Group(); cake.position.set(0.35, tableY + 0.04, 0.55); scene.add(cake);
{
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.03, 20), toonMaterial(0xf4efe4, { roughness: 0.35 }));
    plate.position.y = 0.015; cake.add(plate);
    const layer1 = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.16, 20), toonMaterial(0xe88aa8, { roughness: 0.6 }));
    layer1.position.y = 0.11; cake.add(layer1);
    const layer2 = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.14, 20), toonMaterial(0xf6e3c8, { roughness: 0.6 }));
    layer2.position.y = 0.26; cake.add(layer2);
}
const cakeFlames = [];
[-0.09, 0, 0.09].forEach((cx, i) => {
    const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.11, 8), toonMaterial([0xd64a3a, 0xf2c94c, 0x2a9db8][i], { roughness: 0.5 }));
    wax.position.set(cx, 0.38, 0); cake.add(wax);
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
    flame.scale.set(0.07, 0.11, 1); flame.position.set(cx, 0.47, 0); flame.visible = false;
    cake.add(flame); cakeFlames.push(flame);
});
const cakeGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
cakeGlow.scale.setScalar(0.9); cakeGlow.position.set(0.35, tableY + 0.55, 0.55); scene.add(cakeGlow);

// flashlight reflections in the kid's pupils (micro-cut 14a)
const eyeOrbs = [-0.13, 0.13].map(ex => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
    s.scale.setScalar(0.045); s.position.set(ex, 0.26, 0.335); s.visible = false;
    kid.headPivot.add(s); return s;
});
// two glowing orbs behind the kid (14c/14e)
const behindOrbs = [-0.62, 0.62].map(bx => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
    s.scale.setScalar(0.75); s.position.set(bx, 1.3, -0.9); s.visible = false;
    scene.add(s); return s;
});

// shadows + prop ink outlines, then tag the scene for moebius
scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
roomParts.group.traverse(o => { if (o.isMesh) o.castShadow = false; });
stair.group.traverse(o => { if (o.isMesh) o.castShadow = false; });
[kid, mom, dad].forEach(p => p.group.traverse(o => { if (o.isMesh) { o.castShadow = true; } }));
addPropOutlines(scene);
moebius.prepareScene(scene);

// ---------- grain + caption strip ----------

function grainCanvasMake() {
    const c = document.createElement('canvas'); c.width = c.height = 180;
    const ctx = c.getContext('2d'); const img = ctx.createImageData(180, 180);
    for (let i = 0; i < img.data.length; i += 4) {
        const p = i / 4, v = Math.floor(hash(p % 180, Math.floor(p / 180)) * 255);
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 64;
    }
    ctx.putImageData(img, 0, 0); return c;
}
const grainCanvas = grainCanvasMake();
const captionStrip = document.createElement('canvas'); captionStrip.width = 1080; captionStrip.height = 240;
const captionStripCtx = captionStrip.getContext('2d');

function drawCaption(text, alpha, age) {
    const pop = lerp(0.88, 1, sstep(age / 0.12));
    const size = Math.round(58 * pop);
    const y = HEIGHT - 190;
    const g = outCtx.createLinearGradient(0, y - 46, 0, HEIGHT);
    g.addColorStop(0, 'rgba(4,8,14,0)');
    g.addColorStop(1, `rgba(4,8,14,${0.55 * alpha})`);
    outCtx.fillStyle = g; outCtx.fillRect(0, y - 46, WIDTH, HEIGHT - (y - 46));
    const sctx = captionStripCtx;
    sctx.clearRect(0, 0, 1080, 240);
    let stripSize = size * 2;
    sctx.font = `800 ${stripSize}px Poppins, 'Arial Rounded MT Bold', Arial, sans-serif`;
    const tw = sctx.measureText(text).width;
    if (tw > 980) { stripSize = Math.floor(stripSize * 980 / tw); sctx.font = `800 ${stripSize}px Poppins, 'Arial Rounded MT Bold', Arial, sans-serif`; }
    sctx.textAlign = 'center';
    sctx.lineWidth = 22; sctx.strokeStyle = 'rgba(10,10,14,0.92)';
    sctx.strokeText(text, 540, 190);
    sctx.fillStyle = '#faf8f2';
    sctx.fillText(text, 540, 190);
    outCtx.globalAlpha = alpha;
    outCtx.drawImage(captionStrip, 0, y - 95, WIDTH, 120);
    outCtx.globalAlpha = 1;
}

// ---------- shot list (et timeline 0-23.8, loop tail maps to 0-5.2) ----------

const SHOTS = [
    { from: 0, to: 1.4, fov: 40, punch: 0.3, keys: [
        { at: 0, pos: V3(-1.15, 1.3, 2.7), look: V3(-0.62, 0.98, 0.72), fov: 42, ease: 'out' },
        { at: 0.7, pos: V3(-0.85, 1.18, 2.05), look: V3(-0.45, 1.0, 0.55), fov: 38, ease: 'inOut' },
        { at: 1.4, pos: V3(-0.2, 1.4, 2.7), look: V3(0.12, 1.15, 0.1), fov: 40 }
    ]},
    { from: 1.4, to: 2.8, fov: 40, punch: 0.7, keys: [
        { at: 0, pos: V3(0.45, 1.05, 3.4), look: V3(0, 1.25, -0.2), fov: 41, ease: 'out' },
        { at: 1.4, pos: V3(0.1, 1.12, 3.3), look: V3(0.05, 1.28, -0.2), fov: 40 }
    ]},
    { from: 2.8, to: 4.1, fov: 36, keys: [
        { at: 0, pos: V3(0.2, 1.6, 3.2), look: V3(-1.2, 1.9, -2.0), fov: 44, ease: 'out' },
        { at: 0.45, pos: V3(-1.05, 1.95, 0.9), look: V3(-1.7, 2.0, -2.05), fov: 30, ease: 'inOut' },
        { at: 1.3, pos: V3(-1.15, 1.92, 0.75), look: V3(-1.7, 2.0, -2.05), fov: 30 }
    ]},
    { from: 4.1, to: 5.3, fov: 44, keys: [
        { at: 0, pos: V3(SX - 1.7, 0.7, 2.6), look: V3(SX - 0.8, 0.85, -1.6), fov: 46, ease: 'inOut' },
        { at: 1.2, pos: V3(SX - 0.7, 1.25, 1.9), look: V3(SX - 0.7, 1.5, -1.9), fov: 44 }
    ]},
    { from: 5.3, to: 6.7, fov: 40, punch: 1, keys: [
        { at: 0, pos: V3(SX - 0.25, 0.95, 2.35), look: V3(SX - 0.65, 1.08, -1.5), fov: 42, ease: 'out' },
        { at: 0.5, pos: V3(SX - 0.55, 0.78, 1.05), look: V3(SX - 0.7, 0.98, -1.5), fov: 40, ease: 'inOut' },
        { at: 1.4, pos: V3(SX - 0.85, 0.85, 0.75), look: V3(SX - 0.85, 1.02, -1.7), fov: 40 }
    ]},
    { from: 6.7, to: 8.0, fov: 42, keys: [
        { at: 0, pos: V3(0, 1.55, 3.6), look: V3(0, 1.1, -0.8), fov: 43, ease: 'out' },
        { at: 1.3, pos: V3(0.05, 1.5, 3.2), look: V3(0, 1.12, -0.8), fov: 42 }
    ]},
    { from: 8.0, to: 9.3, fov: 36, punch: 0.8, keys: [
        { at: 0, pos: V3(0.1, 1.32, 2.0), look: V3(0, 1.18, 0), fov: 36, ease: 'out' },
        { at: 1.3, pos: V3(0.1, 1.3, 2.95), look: V3(0, 1.18, 0), fov: 27 }
    ]},
    { from: 9.3, to: 10.8, fov: 38, keys: [
        { at: 0, pos: V3(1.6, 1.78, 0.25), look: V3(0, 1.12, 0.3), fov: 38, ease: 'out' },
        { at: 1.5, pos: V3(1.45, 1.72, 0.05), look: V3(0, 1.12, 0.3), fov: 38 }
    ]},
    { from: 10.8, to: 12.2, fov: 42, punch: 0.5, keys: [
        { at: 0, pos: V3(-1.7, 1.7, 4.3), look: V3(-0.6, 1.15, -0.3), fov: 44, ease: 'out' },
        { at: 1.4, pos: V3(-0.5, 1.6, 4.1), look: V3(-0.3, 1.12, -0.3), fov: 42 }
    ]},
    { from: 12.2, to: 13.8, fov: 36, keys: [
        { at: 0, pos: V3(0.75, 1.3, 2.1), look: V3(0.35, 0.92, 0.55), fov: 37, ease: 'out' },
        { at: 1.6, pos: V3(0.55, 1.22, 1.75), look: V3(0.35, 0.92, 0.55), fov: 36 }
    ]},
    { from: 13.8, to: 15.3, fov: 42, keys: [
        { at: 0, pos: V3(-3.4, 1.9, 3.2), look: V3(0, 1.15, -0.3), fov: 43, ease: 'inOut' },
        { at: 0.75, pos: V3(0, 1.7, 4.6), look: V3(0, 1.15, -0.3), fov: 42, ease: 'inOut' },
        { at: 1.5, pos: V3(3.2, 1.9, 2.6), look: V3(0, 1.15, -0.3), fov: 43 }
    ]},
    { from: 15.3, to: 17.0, fov: 38, punch: 0.9, keys: [
        { at: 0, pos: V3(0, 1.5, 3.1), look: V3(0, 1.12, -0.3), fov: 39, ease: 'out' },
        { at: 1.7, pos: V3(0, 1.42, 2.7), look: V3(0, 1.12, -0.3), fov: 38 }
    ]},
    { from: 17.0, to: 18.6, fov: 42, keys: [
        { at: 0, pos: V3(0, 1.45, 2.6), look: V3(0, 1.1, -0.2), fov: 38, ease: 'out' },
        { at: 0.6, pos: V3(0, 1.9, 5.2), look: V3(0, 1.05, -0.3), fov: 45, ease: 'inOut' },
        { at: 1.6, pos: V3(0, 1.9, 5.4), look: V3(0, 1.05, -0.3), fov: 45 }
    ]},
    { from: 18.6, to: 19.4, pos: V3(0.05, 1.28, 1.55), look: V3(0, 1.2, 0), fov: 32, push: 0.04, ease: 'out' },
    { from: 19.4, to: 20.2, fov: 46, keys: [
        { at: 0, pos: V3(SX - 0.5, 1.3, 2.2), look: V3(SX - 0.8, 1.2, -1.2), fov: 46, ease: 'out' },
        { at: 0.8, pos: V3(SX - 1.5, 1.25, 1.3), look: V3(SX - 2.05, 1.15, -2.2), fov: 44 }
    ]},
    { from: 20.2, to: 21.0, pos: V3(0, 1.12, 2.6), look: V3(0, 1.15, -0.5), fov: 40, push: 0.05, ease: 'out' },
    { from: 21.0, to: 21.8, fov: 34, punch: 1, keys: [
        { at: 0, pos: V3(0.35, 1.28, 1.85), look: V3(0, 1.2, 0), fov: 36, ease: 'out' },
        { at: 0.8, pos: V3(0.25, 1.25, 1.6), look: V3(0, 1.2, 0), fov: 33 }
    ]},
    { from: 21.8, to: 23.81, pos: V3(0, 1.3, 2.8), look: V3(0, 1.18, -0.3), fov: 38, push: 0.12, ease: 'inOut' }
];

const CAPTIONS = [
    [0.2, 1.35, 'WATCHING'], [1.5, 2.7, 'ALL ALONE?'], [2.9, 4.0, "WHO'S UPSTAIRS"],
    [4.2, 5.0, 'FOOTSTEPS'], [6.8, 7.9, "DON'T TURN"], [8.1, 9.2, 'KEEP SMILING'],
    [10.9, 12.1, 'MOM?'], [12.3, 13.7, 'BIRTHDAY'], [15.4, 16.9, 'MAKE A WISH'],
    [18.7, 19.3, 'NOT MOM'], [19.5, 20.1, 'WHO WAS IT'], [20.3, 20.9, 'BEHIND YOU'],
    [21.9, 23.7, "DON'T LOOK BACK"]
];

// ---------- pose: pure function of story time ----------

function descend(p) {
    const total = p * 2;
    const whole = Math.floor(total);
    return whole + sstep(total - whole);
}

let lastCamPos = null;
let lastT = null;
let lastShotInfo = { shot: SHOTS[0], age: 0, punch: 0 };

function poseAt(tReal) {
    const t = tReal >= 24.8 ? tReal - 24.8 : tReal; // et: loop tail replays 0-5.2
    const ct = Math.floor(t * 12) / 12; // on-twos character time
    const happy = 1 - ramp(ct, 1.35, 1.7);
    const alert = ramp(ct, 1.45, 1.9) * (1 - ramp(ct, 6.7, 7.4));
    const shock = ramp(ct, 6.8, 7.2) * (1 - ramp(ct, 9.2, 9.8));
    const party = ramp(ct, 10.8, 11.4) * (1 - ramp(ct, 17.2, 17.9));
    const shock2 = ramp(ct, 18.6, 18.9) * (1 - ramp(ct, 21.8, 22.4));
    const leanAmt = ramp(ct, 15.3, 16.0) * (1 - ramp(ct, 17.0, 17.5));
    const blowAmt = ramp(ct, 17.0, 17.25) * (1 - ramp(ct, 17.9, 18.5));
    const browAmt = clamp01(alert * 0.6 + shock + shock2);
    const arcAmt = clamp01(happy + party);
    const ovalAmt = clamp01(alert + shock + shock2);
    const mouthAmt = clamp01(shock + shock2 + blowAmt * 0.55);

    // kid
    const bob = Math.abs(Math.sin(ct * 5.2)) * 0.018 * happy + Math.abs(Math.sin(ct * 8.5)) * 0.03 * party;
    kid.group.position.y = -0.05 + bob;
    let kidYaw = 0;
    if (t >= 6.7 && t < 8.0) kidYaw = Math.PI;
    else if (t >= 20.2 && t < 21.0) kidYaw = Math.PI;
    else if (t >= 21.0) kidYaw = Math.PI - 0.9 * sstep((t - 21.0) / 0.8);
    kid.group.rotation.y = kidYaw;
    kid.headPivot.rotation.x = -0.38 * shock - 0.3 * shock2 - 0.18 * alert + 0.22 * leanAmt + 0.45 * blowAmt
        + Math.sin(ct * 2.2) * 0.035 * happy + Math.sin(ct * 9) * 0.03 * party;
    kid.headPivot.rotation.z = 0.09 * shock + Math.sin(ct * 1.3) * 0.02;
    kid.headPivot.rotation.y = 0.26 * alert * (1 - shock) + Math.sin(ct * 0.8) * 0.08 * (1 - shock - shock2);
    kid.eyes.forEach(e => e.scale.set(0.75 * (1 + (shock + shock2) * 0.3), 1.25 * ovalAmt + 0.001, 0.5));
    kid.eyeArcs.forEach(e => { const s = Math.max(0.001, arcAmt); e.scale.set(s, s, 1); e.visible = s > 0.05; });
    kid.browL.position.y = 0.36 + 0.05 * browAmt;
    kid.browR.position.y = 0.36 + 0.034 * browAmt;
    kid.browL.rotation.z = 0.05 + 0.4 * browAmt;
    kid.browR.rotation.z = -0.05 - 0.32 * browAmt;
    kid.mouthO.scale.set(Math.max(0.001, 0.9 * mouthAmt), Math.max(0.001, 1.3 * mouthAmt), 0.5);
    kid.mouthO.visible = mouthAmt > 0.04;
    kid.smile.visible = (happy > 0.25 || party > 0.25) && shock < 0.4 && shock2 < 0.4;
    kid.smile.scale.setScalar(1 + 0.25 * party);
    kid.arms.forEach(a => { a.pivot.rotation.x = -0.85 - 0.25 * shock + Math.sin(ct * 5.2 + a.side) * 0.05 * happy; });
    eyeOrbs.forEach(s => {
        s.material.opacity = ramp(t, 18.6, 19.0) * (1 - ramp(t, 21.8, 22.4)) * 0.9;
        s.visible = t >= 18.55 && t < 21.9;
    });

    // window flicker (shot 3) + theme dimming (blow-out dip, micro dark)
    const winFlick = (t >= 2.9 && t < 4.0) ? (hash(Math.floor(t * 10), 4) > 0.35 ? 1 : 0.3) : 1;
    paneMat.color.setScalar(winFlick);
    const dimAmt = clamp01(
        ramp(t, 17.5, 17.65) * (1 - ramp(t, 18.55, 18.75))
        + ramp(t, 18.6, 18.85) * (1 - ramp(t, 23.9, 24.3)));
    const lightLevel = lerp(1, 0.15, dimAmt);
    hemi.intensity = 1.15 * lightLevel;
    keyLight.intensity = 1.5 * lightLevel;
    bulbMat.emissiveIntensity = 2.0 * lightLevel;
    tvLight.intensity = (1.1 + 0.5 * Math.abs(Math.sin(t * 11.3) * Math.sin(t * 3.1))) * (t < 1.4 ? 1 : 0.25) * lerp(1, 0.3, dimAmt);

    // steam cycles (smooth, environment layer)
    steamSprites.forEach((sp, i) => {
        const ph = (t * 0.45 + i / 3) % 1;
        sp.position.y = tableY + 0.30 + ph * 0.5;
        sp.position.x = -0.45 + Math.sin((t + i) * 2.1) * 0.03;
        sp.scale.setScalar(0.14 + ph * 0.3);
        sp.material.opacity = (1 - ph) * 0.32;
    });

    // parents: doorway POV, OTS dad raise, mom steps to cake, lean-in
    parents.visible = t >= 6.7;
    [mom, dad].forEach((p, i) => {
        p.headPivot.rotation.x = -0.12 + Math.sin(ct * 1.8 + i * 2) * 0.03 + 0.18 * leanAmt;
        p.headPivot.rotation.z = i === 0 ? 0.10 : -0.06;
        p.eyes.forEach(e => e.scale.set(0.001, 0.001, 0.5)); p.eyeArcs.forEach(e => { e.visible = true; e.scale.set(1, 1, 1); });
        p.smile.visible = true;
        p.group.position.y = Math.abs(Math.sin(ct * 2.4 + i * 1.7)) * 0.012;
    });
    mom.group.position.x = lerp(-1.18, -0.85, ramp(t, 12.2, 13.0));
    mom.arms[1].pivot.rotation.x = lerp(-1.15, -0.7, ramp(t, 12.2, 12.9));
    mom.arms[1].pivot.rotation.y = -0.9 * ramp(t, 12.2, 12.9);
    dad.arms[1].pivot.rotation.x = lerp(-1.15, -1.55, ramp(t, 9.5, 10.5));
    const candleFlick = 0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 4.7);
    candleFlames.forEach((f, i) => { f.material.opacity = candleFlick; f.scale.set(0.42 * candleFlick, 0.58 * (1.7 - candleFlick), 1); });
    candleLight.intensity = (t >= 6.7 ? 5.0 * candleFlick * (1 - dimAmt * 0.7) : 0);
    candleLight.position.x = (t >= 6.7 && t < 8.0) ? Math.sin(t * 2.2) * 0.9 : 0;

    // birthday cake candles ignite 1-2-3, blow out at 17.0
    const blowOut = 1 - ramp(t, 17.0, 17.5);
    cakeFlames.forEach((f, i) => {
        const igniteT = [12.6, 13.1, 13.6][i];
        const on = ramp(t, igniteT, igniteT + 0.15) * blowOut;
        f.material.opacity = on * 0.95;
        const sc = 0.11 + 0.07 * on;
        f.scale.set(sc, sc * 1.5, 1);
        f.visible = on > 0.02;
    });
    cakeGlow.material.opacity = ramp(t, 13.6, 14.2) * blowOut * 0.5;
    cake.visible = t >= 10.8;

    // stair adults descend (shots 4-5), legs swing on hip pivots, lean + hip yaw
    [stairA, stairB].forEach((rec, i) => {
        const delay = i * 0.04;
        const dd = descend(ramp(ct, 4.1 + delay, 6.7));
        const swingPhase = dd * Math.PI;
        rec.person.group.position.y = rec.baseY - dd * 0.18 + Math.abs(Math.sin(swingPhase)) * 0.03;
        rec.person.group.position.z = rec.baseZ + dd * 0.44;
        rec.person.legs[0].pivot.rotation.x = Math.sin(swingPhase) * 0.62;
        rec.person.legs[1].pivot.rotation.x = Math.sin(swingPhase + Math.PI) * 0.62;
        rec.person.legs[0].pivot.position.z = Math.sin(swingPhase) * 0.07;
        rec.person.legs[1].pivot.position.z = -Math.sin(swingPhase) * 0.07;
        rec.person.group.rotation.y = Math.sin(swingPhase) * 0.10;
        rec.person.group.rotation.x = 0.09 + Math.sin(swingPhase * 2) * 0.015;
        rec.person.arms[1].pivot.rotation.x = -0.95 + Math.sin(swingPhase) * 0.18;
        rec.person.group.visible = t >= 4.05;
        rec.light.intensity = 3.2 * (0.9 + 0.1 * Math.sin(t * 9 + i * 3));
    });

    // empty doorway door closes (14b)
    stair.doorPivot.rotation.y = lerp(-0.9, -0.06, ramp(t, 19.4, 20.2));

    // glowing orbs behind the kid (14c/14e)
    behindOrbs.forEach((s, i) => {
        const on = ramp(t, 20.2, 20.5) * (1 - ramp(t, 23.0, 23.8));
        s.material.opacity = on * 0.9;
        s.scale.setScalar(0.75 + 0.12 * Math.sin(t * 7 + i * 2));
        s.visible = on > 0.02;
    });

    // outline boil jitter per held frame
    const holdF = Math.floor(t * 12);
    OUTLINES.forEach((o, i) => { o.position.x = (hash(holdF, i * 3.7) - 0.5) * 0.007; o.position.y = (hash(i * 1.3, holdF) - 0.5) * 0.007; });

    // camera from shot list (story time)
    lastShotInfo = applyShotsCamera(camera, SHOTS, t);
}

// ---------- composite render ----------

function renderAt(t) {
    const et = t >= 24.8 ? t - 24.8 : t;
    poseAt(t);
    let camSpeed = 0;
    if (lastCamPos && lastT !== null) { const dt = t - lastT; if (dt > 0.001 && dt < 0.1) camSpeed = camera.position.distanceTo(lastCamPos) / dt; }
    lastCamPos = camera.position.clone(); lastT = t;
    moebius.setDynamic({ speed: camSpeed, acceleration: 0, time: t });
    moebius.render();
    outCtx.drawImage(renderer.domElement, 0, 0);

    const v = outCtx.createRadialGradient(WIDTH * 0.5, HEIGHT * 0.42, WIDTH * 0.4, WIDTH * 0.5, HEIGHT * 0.48, HEIGHT * 0.75);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(8,6,18,0.28)');
    outCtx.fillStyle = v; outCtx.fillRect(0, 0, WIDTH, HEIGHT);
    outCtx.globalAlpha = 0.18;
    for (let y = 0; y < HEIGHT; y += 180) for (let x = 0; x < WIDTH; x += 180) outCtx.drawImage(grainCanvas, x, y);
    outCtx.globalAlpha = 1;

    // whip-transition smear + impact flash on shot entries
    const shotAgeC = lastShotInfo.age;
    const shotFrom = lastShotInfo.shot ? lastShotInfo.shot.from : 0;
    if (shotFrom > 0 && shotAgeC < 0.18) {
        const wk = 1 - shotAgeC / 0.18;
        outCtx.globalAlpha = 0.32 * wk;
        outCtx.drawImage(outCanvas, 10 * wk, 0);
        outCtx.drawImage(outCanvas, -7 * wk, 0);
        outCtx.globalAlpha = 1;
    }
    const flashAmt = shotFrom === 5.3 ? 0.5 : ([1.4, 12.2, 21.0].includes(shotFrom) ? 0.3 : 0);
    if (flashAmt > 0 && shotAgeC < 0.12) {
        outCtx.fillStyle = `rgba(255,250,240,${flashAmt * (1 - shotAgeC / 0.12)})`;
        outCtx.fillRect(0, 0, WIDTH, HEIGHT);
    }

    // captions on story time; WATCH AGAIN overlay on real time (loop tail)
    for (const [from, to, text] of CAPTIONS) {
        if (et < from || et > to) continue;
        const a = ramp(et, from, from + 0.1) * (1 - ramp(et, to - 0.12, to));
        if (a > 0.01) drawCaption(text, a, et - from);
        break;
    }
    if (t >= 28.5) {
        const a = ramp(t, 28.5, 28.7) * (1 - ramp(t, 29.7, 29.98));
        if (a > 0.01) drawCaption('WATCH AGAIN', a, t - 28.5);
    }

    const fadeIn = 1 - ramp(et, 0, 0.5);
    const pushBlack = ramp(et, 21.8, 23.8) * 0.96;
    const blackHold = (t >= 23.8 && t < 24.9) ? 1 : 0;
    const fade = Math.max(fadeIn, pushBlack, blackHold);
    if (fade > 0.01) { outCtx.fillStyle = `rgba(2,4,8,${fade})`; outCtx.fillRect(0, 0, WIDTH, HEIGHT); }
}

window.renderFrame = n => { renderAt(Math.min(DURATION - 1 / FPS, Math.max(0, n / FPS))); return true; };
window.DLB_DURATION = DURATION; window.DLB_FPS = FPS;

try { await document.fonts.load('800 58px Poppins'); } catch (e) {}

if (CAPTURE_FRAME !== null) {
    renderAt(clamp01(CAPTURE_FRAME / (FPS * DURATION)) * DURATION);
    window.DLB_READY = true;
} else {
    const t0 = performance.now();
    const loop = now => { renderAt(((now - t0) / 1000) % DURATION); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    window.DLB_READY = true;
}
