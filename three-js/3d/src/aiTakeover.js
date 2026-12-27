import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makeSmoothNoiseTexture as noiseTexture } from './systems/smoothTextures.js';

// =====================================================
// WHAT IF AI TOOK CONTROL OF THE WORLD? — 30 s / 900 f @30
// Same enhanced city diorama as cityEnhance.js, enhancements
// applied ON DEMAND by story theme (NO warm haze / no fog):
//   dawn 0-9s   : procedural textures, wear, bump, roughness,
//                 soft shadows, AO blobs, warm golden key, SSS leaves
//   glitch 9-14s: windows/sign flicker cyan, freeze beat, drone launch
//   takeover    : lamps/headlights/drone eyes bloom red-cyan, scan rings,
//                 cars brake to a stop, traffic light locks red
//   control     : dusk-cold grade, env reflections + puddles, spotlights
//   finale      : ACES film grade (grain+vignette) throughout the render
// ?frame=N deterministic capture · no param = live loop
// =====================================================

const WIDTH = 540, HEIGHT = 960, FPS = 30, DURATION = 30;
const params = new URLSearchParams(location.search);
const CAPTURE_FRAME = params.has('frame') ? Number(params.get('frame')) : null;

const clamp01 = v => Math.min(1, Math.max(0, v));
const lerp = (a, b, k) => a + (b - a) * k;
const sstep = k => { k = clamp01(k); return k * k * (3 - 2 * k); };
const ramp = (t, a, b) => sstep((t - a) / (b - a));
const easeOutBack = k => { k = clamp01(k); const c = 1.70158; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };

function numAt(t, stops) {
    if (t <= stops[0][0]) return stops[0][1];
    for (let i = 1; i < stops.length; i++) {
        if (t <= stops[i][0]) {
            const [t0, v0] = stops[i - 1], [t1, v1] = stops[i];
            return lerp(v0, v1, sstep((t - t0) / (t1 - t0)));
        }
    }
    return stops[stops.length - 1][1];
}
const _c1 = new THREE.Color(), _c2 = new THREE.Color();
function colorAt(t, stops, out) {
    const parsed = stops.map(s => [s[0], new THREE.Color(s[1])]);
    if (t <= parsed[0][0]) return out.copy(parsed[0][1]);
    for (let i = 1; i < parsed.length; i++) {
        if (t <= parsed[i][0]) {
            const [t0, c0] = parsed[i - 1], [t1, c1] = parsed[i];
            return out.lerpColors(c0, c1, sstep((t - t0) / (t1 - t0)));
        }
    }
    return out.copy(parsed[parsed.length - 1][1]);
}

// ---------- procedural textures (bright-range, never black) ----------

// smooth tileable noise imported from systems/smoothTextures.js (as noiseTexture)
function cloneTex(base, rx, ry) { const t = base.clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return t; }
function radialTexture(inner, mid) {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(128, 128, 6, 128, 128, 128);
    g.addColorStop(0, inner); g.addColorStop(0.55, mid); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function glowTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,244,210,0.95)'); g.addColorStop(0.3, 'rgba(255,205,120,0.40)'); g.addColorStop(1, 'rgba(255,170,70,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function grainCanvasMake() {
    const c = document.createElement('canvas'); c.width = c.height = 180;
    const ctx = c.getContext('2d'); const img = ctx.createImageData(180, 180);
    for (let i = 0; i < img.data.length; i += 4) {
        const p = i / 4, v = Math.floor(hash(p % 180, Math.floor(p / 180)) * 255);
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 30;
    }
    ctx.putImageData(img, 0, 0); return c;
}
const grainCanvas = grainCanvasMake();

// ---------- renderer ----------

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true, powerPreference: 'low-power' });
renderer.setPixelRatio(1);
renderer.setSize(WIDTH, HEIGHT, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const outCanvas = document.getElementById('canvas');
outCanvas.width = WIDTH; outCanvas.height = HEIGHT;
const outCtx = outCanvas.getContext('2d');

const pmrem = new THREE.PMREMGenerator(renderer);
const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9fd4f2);
scene.environment = envTexture;
scene.environmentIntensity = 0.18;

const camera = new THREE.PerspectiveCamera(44, WIDTH / HEIGHT, 0.1, 200);
const camStart = new THREE.Vector3(0, 24, 32);
const camEnd = new THREE.Vector3(0.4, 21.5, 27.5);
const lookStart = new THREE.Vector3(0, 1.0, -0.5);
const lookEnd = new THREE.Vector3(1.0, 2.4, -3.2);
camera.position.copy(camStart); camera.lookAt(lookStart);

// ---------- lights ----------

const hemi = new THREE.HemisphereLight(0xbfe3ff, 0x8a7a5f, 1.05);
scene.add(hemi);
const keyLight = new THREE.DirectionalLight(0xffffff, 0.55);
keyLight.position.set(-16, 9, 8);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
Object.assign(keyLight.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 2, far: 60 });
keyLight.shadow.bias = -0.0005; keyLight.shadow.normalBias = 0.03; keyLight.shadow.radius = 4;
scene.add(keyLight); scene.add(keyLight.target);
const fillLight = new THREE.DirectionalLight(0x7fa8d8, 0.35);
fillLight.position.set(10, 6, -8); scene.add(fillLight);
const coreLight = new THREE.PointLight(0x22d8f0, 0, 16, 2);
coreLight.position.set(1.2, 7.0, -6.4); scene.add(coreLight);
const lampLight = new THREE.PointLight(0xffc36b, 0, 10, 2);
lampLight.position.set(2, 1.9, 0.7); scene.add(lampLight);

// ---------- materials ----------

const allMats = [];
function std(color, opts = {}) {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 1, metalness: 0, ...opts });
    m.userData.baseRoughness = opts.roughness !== undefined ? opts.roughness : 1;
    allMats.push(m); return m;
}
const matSoil = std(0x9a6a48), matGrass = std(0x58b84a), matRoad = std(0x3c4148),
    matSidewalk = std(0xd8d3c8), matPlaza = std(0xe3ddcf), matDash = std(0xf4f1e6),
    matShopWall = std(0xf2e3c2), matAptWall = std(0xe8ddc9), matMintWall = std(0x9fd4c0),
    matTowerWall = std(0xe6d3ae), matHouseWall = std(0xf0dfc0), matRoofOrange = std(0xf2994a),
    matRoofRed = std(0xc8543e), matRoofGrey = std(0x8a8f98, { roughness: 0.85 }),
    matRoofWhite = std(0xf2f0e8, { roughness: 0.85 }),
    matWindow = std(0x33506e, { roughness: 0.35, metalness: 0.1, emissive: 0x18c8e8, emissiveIntensity: 0.04 }),
    matSign = std(0xffcf4d, { roughness: 0.6, emissive: 0xffb62e, emissiveIntensity: 0.05 }),
    matDoor = std(0x6b4232), matTrunk = std(0x8a5a38), matLeafA = std(0x3fae4a),
    matLeafB = std(0x67c24f), matPine = std(0x2e7d46),
    matCloud = std(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.5 }),
    matCarRed = std(0xd63c34, { roughness: 0.45 }), matCarBlue = std(0xbfe0ea, { roughness: 0.45 }),
    matTyre = std(0x17181c, { roughness: 0.9 }), matHub = std(0xcfd4da, { roughness: 0.35, metalness: 0.7 }),
    matHeadlight = std(0xfff3c4, { roughness: 0.3, emissive: 0xffdf8a, emissiveIntensity: 0.12 }),
    matTaillight = std(0xb03028, { roughness: 0.4, emissive: 0x7d1610, emissiveIntensity: 0.15 }),
    matMetalTeal = std(0x1f8a94, { roughness: 0.5, metalness: 0.45 }), matSeatYellow = std(0xf2c94c),
    matSand = std(0xecd9a8), matSandboxFrame = std(0xb8542f),
    matLampPost = std(0x22262c, { roughness: 0.55, metalness: 0.5 }),
    matBenchWood = std(0xa0663a), matBenchLeg = std(0x3a3f46, { metalness: 0.5, roughness: 0.5 }),
    matTL_R = std(0x3a1512, { emissive: 0xff2a22, emissiveIntensity: 0.05 }),
    matTL_Y = std(0x3a2d10, { emissive: 0xffc02e, emissiveIntensity: 0.05 }),
    matTL_G = std(0x12301c, { emissive: 0x2ee86a, emissiveIntensity: 1.6 }),
    matDroneBody = std(0x232830, { roughness: 0.45, metalness: 0.55 }),
    matPuddle = std(0x2a3d52, { roughness: 0.85, metalness: 0.05, transparent: true, opacity: 0 });
const flagColours = [0xd64a3a, 0xf2c94c, 0x2a9db8, 0xe87aa1, 0x67c24f, 0xf2994a];
const flagMats = flagColours.map(c => std(c, { side: THREE.DoubleSide, roughness: 0.85 }));

// enhancement textures applied from frame 0 (dusty morning city)
const texCol = noiseTexture({ min: 215, max: 255, scale: 0.03, srgb: true, anisotropy: 8 });
const texWear = noiseTexture({ min: 170, max: 255, scale: 0.08, anisotropy: 8 });
const texRough = noiseTexture({ min: 130, max: 255, scale: 0.03, anisotropy: 8 });
const texBump = noiseTexture({ min: 115, max: 195, scale: 0.06, anisotropy: 8 });
[[matRoad, 6, 8], [matGrass, 5, 7], [matSidewalk, 6, 2], [matPlaza, 3, 1], [matShopWall, 2, 1],
 [matAptWall, 2, 2], [matMintWall, 2, 2], [matTowerWall, 2, 3], [matHouseWall, 1.5, 1.5],
 [matRoofOrange, 2, 2], [matRoofRed, 2, 2], [matRoofGrey, 2, 2], [matRoofWhite, 2, 2],
 [matCarRed, 1, 1], [matCarBlue, 1, 1], [matTrunk, 1, 1], [matSand, 2, 2], [matSoil, 5, 7]
].forEach(([m, rx, ry]) => {
    m.map = cloneTex(texCol, rx, ry);
    m.roughnessMap = cloneTex(texRough, rx, ry);
    m.bumpMap = cloneTex(texBump, rx, ry);
    m.bumpScale = 0.12;
});

// ---------- build helpers ----------

const world = new THREE.Group(); scene.add(world);
function box(parent, w, h, d, mat, x, y, z, ry = 0) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m;
}
function rbox(parent, w, h, d, r, mat, x, y, z, ry = 0) {
    const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, r), mat);
    m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m;
}
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
function tubeBetween(parent, a, b, r, mat) {
    const dir = new THREE.Vector3().subVectors(b, a); const len = dir.length();
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), mat);
    m.position.copy(a).addScaledVector(dir, 0.5);
    m.quaternion.setFromUnitVectors(V3(0, 1, 0), dir.normalize());
    parent.add(m); return m;
}
function groundPlane(w, d, mat, x, z, y = 0.26) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; world.add(m); return m;
}

// ---------- ground / roads ----------

const platform = box(world, 22, 0.6, 30, matSoil, 0, -0.05, 0);
groundPlane(22, 30, matGrass, 0, 0);
groundPlane(22, 4, matRoad, 0, 3.5, 0.285);
groundPlane(4, 16.5, matRoad, 7.5, -6.75, 0.286);
groundPlane(4, 9.5, matRoad, 7.5, 10.25, 0.286);
groundPlane(22, 1.1, matSidewalk, 0, 0.95, 0.292);
groundPlane(22, 1.1, matSidewalk, 0, 6.05, 0.292);
groundPlane(1.1, 16.5, matSidewalk, 4.95, -6.75, 0.293);
groundPlane(1.1, 9.5, matSidewalk, 4.95, 10.25, 0.293);
groundPlane(1.1, 16.5, matSidewalk, 10.05, -6.75, 0.293);
groundPlane(7.5, 2.2, matPlaza, -3.2, -0.4, 0.291);
groundPlane(3.4, 2.2, matSand, -6, 10.4, 0.288);
for (let x = -10.2; x <= 10.2; x += 1.7) { if (x > 4.6 && x < 10.4) continue; box(world, 0.85, 0.02, 0.16, matDash, x, 0.30, 3.5); }
for (let z = -14.2; z <= 14.2; z += 1.7) { if (z > 0.6 && z < 6.4) continue; box(world, 0.16, 0.02, 0.85, matDash, 7.5, 0.30, z); }
for (let i = 0; i < 5; i++) box(world, 0.5, 0.02, 0.62, matDash, 4.55, 0.30, 1.95 + i * 0.78);

const puddles = new THREE.Group(); world.add(puddles);
[[2.2, 2.6, 1.3], [8.2, 4.3, 1.0], [-4.5, 4.4, 0.9]].forEach(([x, z, s]) => {
    const p = new THREE.Mesh(new THREE.CircleGeometry(0.55 * s, 20), matPuddle);
    p.rotation.x = -Math.PI / 2; p.scale.set(1.5, 1, 1); p.position.set(x, 0.30, z); puddles.add(p);
});

// ---------- buildings ----------

function windowGrid(parent, cols, rows, w, h, y0, zFace) {
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        box(parent, w / cols * 0.52, h / rows * 0.55, 0.06, matWindow,
            -w / 2 + (c + 0.5) * (w / cols), y0 + (r + 0.5) * (h / rows), zFace);
    }
}
function building({ x, z, w, h, d, wall, roofMat, cols = 3, rows = 3 }) {
    const g = new THREE.Group(); g.position.set(x, 0.26, z); world.add(g);
    box(g, w, h, d, wall, 0, h / 2, 0);
    box(g, w + 0.35, 0.32, d + 0.35, roofMat, 0, h + 0.16, 0);
    windowGrid(g, cols, rows, w * 0.86, h * 0.78, h * 0.12, d / 2 + 0.03);
    box(g, w * 0.22, h * 0.34, 0.07, matDoor, -w * 0.28, h * 0.17, d / 2 + 0.03);
    return g;
}
const shop = new THREE.Group(); shop.position.set(-3.5, 0.26, -1.4); world.add(shop);
box(shop, 5.2, 2.1, 3.0, matShopWall, 0, 1.05, 0);
box(shop, 5.7, 0.4, 3.5, matRoofOrange, 0, 2.3, 0);
box(shop, 3.6, 0.55, 0.09, matSign, 0, 1.82, 1.55);
box(shop, 1.0, 0.85, 0.07, matWindow, -1.7, 0.95, 1.53);
box(shop, 1.0, 0.85, 0.07, matWindow, 1.7, 0.95, 1.53);
box(shop, 0.8, 1.15, 0.08, matDoor, 0, 0.58, 1.54);
const awning = box(shop, 4.8, 0.07, 1.0, matRoofRed, 0, 1.42, 1.85); awning.rotation.x = 0.38;

const apt = building({ x: -4.5, z: -7.8, w: 4.0, h: 5.5, d: 3.2, wall: matAptWall, roofMat: matRoofGrey, cols: 4, rows: 5 });
box(apt, 0.7, 0.5, 0.7, matRoofGrey, -1.1, 5.95, -0.6);
for (let i = 0; i < 4; i++) box(apt, 3.4, 0.12, 0.5, matRoofWhite, 0, 1.3 + i * 1.05, 1.85);

const mint = building({ x: 1.2, z: -6.4, w: 3.2, h: 4.2, d: 3.0, wall: matMintWall, roofMat: matRoofWhite, cols: 3, rows: 4 });
box(mint, 1.1, 0.6, 1.1, matMintWall, 0.5, 4.65, -0.5);

const tower = new THREE.Group(); tower.position.set(9.7, 0.26, -8.6); world.add(tower);
box(tower, 2.6, 6.8, 2.6, matTowerWall, 0, 3.4, 0);
windowGrid(tower, 2, 7, 2.0, 5.6, 0.8, 1.33);
[[-1.15, -1.15], [1.15, -1.15], [-1.15, 1.15], [1.15, 1.15]].forEach(([x, z]) => box(tower, 0.16, 0.8, 0.16, matRoofOrange, x, 7.2, z));
box(tower, 2.7, 0.16, 2.7, matRoofOrange, 0, 7.65, 0);

function house(x, z, w, h, d, wall, roofMat, ry) {
    const g = new THREE.Group(); g.position.set(x, 0.26, z); g.rotation.y = ry; world.add(g);
    box(g, w, h, d, wall, 0, h / 2, 0);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, h * 0.55, 4), roofMat);
    roof.position.y = h * 1.27; roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, d / Math.max(w, d)); g.add(roof);
    box(g, w * 0.4, h * 0.45, 0.06, matWindow, w * 0.15, h * 0.45, d / 2 + 0.03);
}
house(-8.6, -5.5, 2.4, 1.7, 2.2, matHouseWall, matRoofRed, 0.12);
house(-9.6, -1.2, 2.0, 1.5, 2.0, matShopWall, matRoofGrey, -0.08);
house(3.6, -11.5, 2.2, 1.6, 2.0, matHouseWall, matRoofOrange, 0.2);

// ---------- trees / park / lamps / benches ----------

function tree(x, z, s = 1, pine = false) {
    const g = new THREE.Group(); g.position.set(x, 0.26, z); world.add(g);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * s, 0.09 * s, 0.75 * s, 8), matTrunk);
    trunk.position.y = 0.37 * s; g.add(trunk);
    if (pine) {
        for (let i = 0; i < 3; i++) {
            const cone = new THREE.Mesh(new THREE.ConeGeometry((0.62 - i * 0.15) * s, 0.85 * s, 10), matPine);
            cone.position.y = (0.95 + i * 0.55) * s; g.add(cone);
        }
    } else {
        [[0, 1.15, 0, 0.58], [-0.34, 1.42, 0.1, 0.42], [0.36, 1.38, -0.08, 0.45], [0.05, 1.62, 0.18, 0.4]].forEach(([bx, by, bz, br], i) => {
            const b = new THREE.Mesh(new THREE.SphereGeometry(br * s, 14, 10), i % 2 ? matLeafB : matLeafA);
            b.position.set(bx * s, by * s, bz * s); g.add(b);
        });
    }
}
[[-8.2, 0.9, 1.1], [-1.2, 0.8, 1.0], [3.1, 0.9, 1.15], [-10.2, 8.2, 1.2], [-2.2, 9.0, 1.0], [-4.2, 13.2, 1.1],
 [3.8, -3.2, 1.05], [10.4, -3.4, 1.2], [-7.4, -3.4, 0.95], [0.2, -10.8, 1.1], [5.6, -9.5, 1.0], [-10.4, 13.8, 1.05]
].forEach(([x, z, s]) => tree(x, z, s));
tree(-9.4, 4.2, 1.25, true); tree(4.4, -12.5, 1.15, true);

const swing = new THREE.Group(); swing.position.set(-6, 0.28, 10.4); swing.rotation.y = 0.18; world.add(swing);
[-0.95, 0.95].forEach(x => {
    tubeBetween(swing, V3(x, 0, -0.5), V3(x, 1.12, 0), 0.04, matMetalTeal);
    tubeBetween(swing, V3(x, 0, 0.5), V3(x, 1.12, 0), 0.04, matMetalTeal);
});
tubeBetween(swing, V3(-1.1, 1.14, 0), V3(1.1, 1.14, 0), 0.045, matMetalTeal);
[[-0.48, matSeatYellow, 0.22], [0.48, matRoofRed, -0.14]].forEach(([cx, seatMat, tilt]) => {
    tubeBetween(swing, V3(cx - 0.17, 1.12, 0), V3(cx - 0.17, 0.48, tilt * 0.9), 0.012, matBenchLeg);
    tubeBetween(swing, V3(cx + 0.17, 1.12, 0), V3(cx + 0.17, 0.48, tilt * 0.9), 0.012, matBenchLeg);
    box(swing, 0.44, 0.05, 0.2, seatMat, cx, 0.48, tilt);
});
const sandbox = new THREE.Group(); sandbox.position.set(-8.6, 0.28, 12.9); world.add(sandbox);
box(sandbox, 1.9, 0.16, 1.4, matSand, 0, 0.08, 0);
box(sandbox, 2.05, 0.2, 0.16, matSandboxFrame, 0, 0.1, -0.72);
box(sandbox, 2.05, 0.2, 0.16, matSandboxFrame, 0, 0.1, 0.72);
box(sandbox, 0.16, 0.2, 1.6, matSandboxFrame, -0.98, 0.1, 0);
box(sandbox, 0.16, 0.2, 1.6, matSandboxFrame, 0.98, 0.1, 0);

const glowTex = glowTexture();
const lamps = [];
function lamp(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0.30, z); world.add(g);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 1.15, 8), matLampPost);
    pole.position.y = 0.57; g.add(pole);
    const bulbMat = std(0xfff2cf, { roughness: 0.35, emissive: 0xffcf7a, emissiveIntensity: 0 });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), bulbMat);
    bulb.position.y = 1.22; g.add(bulb);
    const capTop = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.12, 10), matLampPost);
    capTop.position.y = 1.36; g.add(capTop);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
    glow.scale.setScalar(1.15); glow.position.y = 1.22; glow.visible = false; g.add(glow);
    const rec = { group: g, bulbMat, glowMat: glow.material, glow, onTime: 13 + lamps.length * 1.6 };
    lamps.push(rec); return rec;
}
lamp(-6.2, 0.7); lamp(2.0, 0.7); lamp(4.8, -3.2); lamp(10.3, 6.9); lamp(-3.4, 6.8);

function bench(x, z, ry) {
    const g = new THREE.Group(); g.position.set(x, 0.30, z); g.rotation.y = ry; world.add(g);
    box(g, 1.25, 0.07, 0.38, matBenchWood, 0, 0.34, 0);
    const back = box(g, 1.25, 0.34, 0.06, matBenchWood, 0, 0.62, -0.2); back.rotation.x = -0.22;
    [-0.5, 0.5].forEach(lx => box(g, 0.08, 0.34, 0.3, matBenchLeg, lx, 0.17, 0));
}
bench(3.4, 1.15, Math.PI); bench(-1.9, 6.5, 0);

function trafficLight(x, z, ry) {
    const g = new THREE.Group(); g.position.set(x, 0.30, z); g.rotation.y = ry; world.add(g);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 1.35, 8), matLampPost);
    pole.position.y = 0.67; g.add(pole);
    box(g, 0.24, 0.62, 0.18, matLampPost, 0, 1.45, 0);
    [[matTL_R, 1.63], [matTL_Y, 1.45], [matTL_G, 1.27]].forEach(([m, y]) => {
        const s = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), m);
        s.position.set(0, y, 0.11); g.add(s);
    });
}
trafficLight(5.15, 1.15, 0);
trafficLight(9.85, 5.85, Math.PI);

// bunting paper flags
const bunting = new THREE.Group(); world.add(bunting);
const bA = V3(-5.9, 2.85, 0.35), bB = V3(-1.1, 2.85, 0.35), bMid = V3(-3.5, 2.45, 0.4);
tubeBetween(bunting, bA, bMid, 0.018, matBenchLeg);
tubeBetween(bunting, bMid, bB, 0.018, matBenchLeg);
tubeBetween(bunting, bA, V3(bA.x, 0.26, bA.z), 0.03, matLampPost);
tubeBetween(bunting, bB, V3(bB.x, 0.26, bB.z), 0.03, matLampPost);
const flagShape = new THREE.Shape();
flagShape.moveTo(-0.15, 0); flagShape.lineTo(0.15, 0); flagShape.lineTo(0, -0.34); flagShape.closePath();
const flagGeo = new THREE.ShapeGeometry(flagShape);
const buntingFlags = [];
for (let i = 0; i < 8; i++) {
    const k = (i + 0.5) / 8;
    const pos = bA.clone().lerp(bMid, k).lerp(bB.clone().lerp(bMid, k), k);
    const f = new THREE.Mesh(flagGeo, flagMats[i % flagMats.length]);
    f.position.copy(pos); f.userData.phase = i * 1.37;
    bunting.add(f); buntingFlags.push(f);
}

function cloud(x, y, z, s) {
    const g = new THREE.Group(); g.position.set(x, y, z); world.add(g);
    [[0, 0, 0, 1.5], [-1.3, -0.15, 0.2, 1.0], [1.3, -0.1, -0.2, 1.05], [0.4, 0.35, 0.3, 1.1]].forEach(([cx, cy, cz, cr]) => {
        const b = new THREE.Mesh(new THREE.SphereGeometry(cr * s, 16, 12), matCloud);
        b.position.set(cx * s, cy * s, cz * s); b.scale.y = 0.62; g.add(b);
    });
    return g;
}
const clouds = [cloud(-8.5, 8.6, -12.5, 1.1), cloud(8.8, 9.4, -13, 1.25)];
clouds.forEach(c => c.traverse(o => { if (o.isMesh) o.castShadow = false; }));

// AO contact blobs (always on: grounding)
const blobTex = radialTexture('rgba(10,14,20,0.85)', 'rgba(10,14,20,0.38)');
function aoBlob(x, z, w, d, opacity = 0.45) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d),
        new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, 0.315, z); m.castShadow = false; m.receiveShadow = false;
    world.add(m);
}
aoBlob(-3.5, -1.4, 6.4, 4.2, 0.4); aoBlob(-4.5, -7.8, 5.2, 4.4, 0.43);
aoBlob(1.2, -6.4, 4.2, 4.0, 0.43); aoBlob(9.7, -8.6, 3.6, 3.6, 0.43);
[[-8.2, 0.9], [3.1, 0.9], [-10.2, 8.2], [-2.2, 9.0], [3.8, -3.2], [10.4, -3.4]].forEach(([x, z]) => aoBlob(x, z, 1.7, 1.7, 0.38));

// ---------- moving actors ----------

const headPivots = [];
const faceParts = [];
function person(x, z, { top = 0xd64a3a, bottom = 0x33506e, skin = 0xf2c49b, cap = null, ry = 0, s = 1.18 } = {}) {
    const g = new THREE.Group(); g.position.set(x, 0.30, z); g.rotation.y = ry; g.scale.setScalar(s); world.add(g);
    const matTop = std(top, { roughness: 0.95 }), matBottom = std(bottom, { roughness: 0.95 }), matSkin = std(skin, { roughness: 0.7 });
    [-0.055, 0.055].forEach(lx => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.24, 8), matBottom);
        leg.position.set(lx, 0.12, 0); g.add(leg);
    });
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.16, 4, 10), matTop);
    torso.position.y = 0.38; g.add(torso);
    const headPivot = new THREE.Group(); headPivot.position.y = 0.52; g.add(headPivot);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 10), matSkin);
    head.position.y = 0.12; headPivot.add(head);
    if (cap !== null) {
        const matCap = std(cap, { roughness: 0.8 });
        const crown = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), matCap);
        crown.position.y = 0.14; headPivot.add(crown);
        const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.025, 12), matCap);
        brim.position.set(0, 0.16, 0.1); brim.scale.set(1, 1, 1.4); headPivot.add(brim);
    }
    // face parts for close-up acting (eyes lead, brows asymmetric, mouth O last)
    const matFaceDark = std(0x1b1520, { roughness: 0.5 });
    const eyeGeo = new THREE.SphereGeometry(0.019, 8, 6);
    const eyes = [-0.046, 0.046].map(ex => {
        const e = new THREE.Mesh(eyeGeo, matFaceDark);
        e.position.set(ex, 0.145, 0.104); e.scale.set(1, 1, 0.5);
        headPivot.add(e); return e;
    });
    const browGeo = new THREE.BoxGeometry(0.058, 0.013, 0.012);
    const browL = new THREE.Mesh(browGeo, matFaceDark);
    browL.position.set(-0.046, 0.182, 0.098); headPivot.add(browL);
    const browR = new THREE.Mesh(browGeo, matFaceDark);
    browR.position.set(0.046, 0.182, 0.098); headPivot.add(browR);
    const mouthM = new THREE.Mesh(new THREE.SphereGeometry(0.021, 8, 6), matFaceDark);
    mouthM.position.set(0, 0.05, 0.096); mouthM.scale.set(0.001, 0.001, 0.5); mouthM.visible = false;
    headPivot.add(mouthM);
    faceParts.push({ eyes, browL, browR, mouth: mouthM });
    headPivots.push(headPivot);
    return g;
}
const walkers = [
    { obj: person(0.5, 1.0, { top: 0x22335e, bottom: 0x22335e, cap: 0x22335e }), kind: 'paceX', cx: 0.5, cz: 1.0, amp: 2.5, speed: 0.35, phase: 0 },
    { obj: person(-7.2, 6.1, { top: 0xf2c94c, bottom: 0xe87aa1 }), kind: 'paceX', cx: -7.2, cz: 6.1, amp: 1.8, speed: 0.42, phase: 2 },
    { obj: person(4.55, 3.5, { top: 0x2a9db8, bottom: 0x8a5a38 }), kind: 'cross', cx: 4.55, cz: 3.5, amp: 1.9, speed: 0.30, phase: 0.4 },
    { obj: person(-5.1, 11.3, { top: 0xd64a3a, bottom: 0xf2c94c, s: 0.97 }), kind: 'circle', cx: -5.1, cz: 11.3, amp: 0.7, speed: 0.55, phase: 1 },
    { obj: person(3.3, 0.9, { top: 0x67c24f, bottom: 0x33506e, cap: 0xd64a3a, s: 1.0 }), kind: 'stand', cx: 3.3, cz: 0.9, amp: 0, speed: 0, phase: 0 },
    { obj: person(-1.8, 6.2, { top: 0xf2e3c2, bottom: 0x6b4232 }), kind: 'paceX', cx: -1.8, cz: 6.2, amp: 1.4, speed: 0.38, phase: 3.4 }
];

function car(x, z, matPaint, ry = 0) {
    const g = new THREE.Group(); g.position.set(x, 0.30, z); g.rotation.y = ry; world.add(g);
    rbox(g, 1.9, 0.52, 0.95, 0.13, matPaint, 0, 0.42, 0);
    rbox(g, 1.02, 0.46, 0.86, 0.11, matWindow, -0.08, 0.82, 0);
    box(g, 1.06, 0.09, 0.9, matPaint, -0.08, 1.07, 0);
    [[-0.62, -0.5], [0.62, -0.5], [-0.62, 0.5], [0.62, 0.5]].forEach(([wx, wz]) => {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.13, 14), matTyre);
        wheel.rotation.x = Math.PI / 2; wheel.position.set(wx, 0.21, wz); g.add(wheel);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.15, 12), matHub);
        hub.rotation.x = Math.PI / 2; hub.position.set(wx, 0.21, wz); g.add(hub);
    });
    box(g, 0.06, 0.14, 0.22, matHeadlight, 0.97, 0.48, -0.28);
    box(g, 0.06, 0.14, 0.22, matHeadlight, 0.97, 0.48, 0.28);
    box(g, 0.06, 0.12, 0.2, matTaillight, -0.97, 0.5, -0.28);
    box(g, 0.06, 0.12, 0.2, matTaillight, -0.97, 0.5, 0.28);
    return g;
}
const cars = [
    { obj: car(-10.5, 4.35, matCarRed, 0), ry: 0, keys: [[0, -10.5, 4.35], [9, 1.8, 4.35], [11.5, 3.1, 4.35], [12.8, 3.55, 4.35], [30, 3.55, 4.35]] },
    { obj: car(10.5, 2.2, matCarBlue, Math.PI), ry: Math.PI, keys: [[0, 10.5, 2.2], [10, -1.0, 2.2], [12.5, -2.6, 2.2], [13.8, -2.95, 2.2], [30, -2.95, 2.2]] },
    { obj: car(8.3, -12, matCarRed, -Math.PI / 2), ry: -Math.PI / 2, keys: [[0, 8.3, -12], [12, 8.3, -0.5], [14.5, 8.3, 0.35], [30, 8.3, 0.35]] }
];
function trackPos(t, keys, out) {
    if (t <= keys[0][0]) return out.set(keys[0][1], 0, keys[0][2]);
    for (let i = 1; i < keys.length; i++) {
        if (t <= keys[i][0]) {
            const [t0, x0, z0] = keys[i - 1], [t1, x1, z1] = keys[i];
            const k = (t - t0) / (t1 - t0);
            return out.set(lerp(x0, x1, k), 0, lerp(z0, z1, k));
        }
    }
    const last = keys[keys.length - 1];
    return out.set(last[1], 0, last[2]);
}

// ---------- AI core: hologram, beam, scan rings ----------

const coreGroup = new THREE.Group();
coreGroup.position.set(1.2, 7.0, -6.4);
world.add(coreGroup);
const holoMat = new THREE.MeshBasicMaterial({ color: 0x2ee6ff, wireframe: true, transparent: true, opacity: 0 });
const holoSphere = new THREE.Mesh(new THREE.IcosahedronGeometry(1.55, 1), holoMat);
coreGroup.add(holoSphere);
const holoInner = new THREE.Mesh(new THREE.IcosahedronGeometry(0.8, 0),
    new THREE.MeshBasicMaterial({ color: 0x9ff4ff, transparent: true, opacity: 0 }));
coreGroup.add(holoInner);
const ringGroups = [];
[-0.5, 0.4].forEach((tilt, i) => {
    const rg = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.0 + i * 0.35, 0.035, 8, 48),
        new THREE.MeshBasicMaterial({ color: 0x35d8f5, transparent: true, opacity: 0 }));
    rg.add(ring); rg.rotation.x = Math.PI / 2 + tilt; rg.userData.phase = i * 1.7;
    coreGroup.add(rg); ringGroups.push(rg);
});
const beamMat = new THREE.MeshBasicMaterial({ color: 0x46e4ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.85, 2.1, 20, 1, true), beamMat);
beam.position.set(1.2, 5.9, -6.4);
world.add(beam);

const scanMats = [];
const scanRings = [0, 1].map(() => {
    const m = new THREE.MeshBasicMaterial({ color: 0x35d8f5, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
    const r = new THREE.Mesh(new THREE.RingGeometry(0.93, 1.0, 64), m);
    r.rotation.x = -Math.PI / 2; r.position.set(1.2, 0.34, -6.4);
    world.add(r); scanMats.push(m); return r;
});

// ---------- drones ----------

const drones = [];
function makeDrone(i) {
    const g = new THREE.Group(); world.add(g);
    rbox(g, 0.42, 0.16, 0.42, 0.05, matDroneBody, 0, 0, 0);
    const eyeMat = std(0x330b08, { emissive: 0xff2a22, emissiveIntensity: 0.1, roughness: 0.4 });
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), eyeMat);
    eye.position.set(0, 0, 0.22); g.add(eye);
    const rotors = [];
    [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]].forEach(([ax, az]) => {
        tubeBetween(g, V3(0, 0.02, 0), V3(ax, 0.06, az), 0.025, matDroneBody);
        const rg = new THREE.Group(); rg.position.set(ax, 0.1, az); g.add(rg);
        box(rg, 0.34, 0.015, 0.05, matTyre, 0, 0, 0);
        box(rg, 0.05, 0.015, 0.34, matTyre, 0, 0, 0);
        rotors.push(rg);
    });
    let cone = null, coneMat = null;
    if (i < 2) {
        coneMat = new THREE.MeshBasicMaterial({ color: 0xbfefff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
        cone = new THREE.Mesh(new THREE.ConeGeometry(1.15, 4.6, 24, 1, true), coneMat);
        cone.position.set(0, -2.35, 0.55); cone.rotation.x = Math.PI - 0.22;
        g.add(cone);
    }
    const spotMat = new THREE.MeshBasicMaterial({ color: 0xbfefff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const spot = new THREE.Mesh(new THREE.CircleGeometry(1.15, 24), spotMat);
    spot.rotation.x = -Math.PI / 2; spot.position.set(0, 0.33, 0); world.add(spot);
    const rec = {
        group: g, eyeMat, rotors, cone, coneMat, spot, spotMat,
        launch: 10 + i * 1.15,
        cx: [-3, 4.5, -6, 6, 0, -1.5, 3][i], cz: [-2, -4, 3, 1, -9, 6, -8][i],
        radius: [4.5, 3.5, 5, 3, 4, 2.5, 3.2][i], alt: [5.2, 5.8, 4.8, 6.2, 5.5, 4.6, 6.0][i],
        w: [0.55, -0.7, 0.5, -0.85, 0.62, -0.5, 0.75][i], phase: i * 1.9,
        home: V3(1.2, 5.0, -6.4)
    };
    drones.push(rec); return rec;
}
for (let i = 0; i < 7; i++) makeDrone(i);
function dronePosAt(d, t, out, outNext) {
    const patrol = (tt, o) => o.set(
        d.cx + Math.cos(tt * d.w + d.phase) * d.radius,
        d.alt + Math.sin(tt * 1.7 + d.phase) * 0.25,
        d.cz + Math.sin(tt * d.w * 0.9 + d.phase) * d.radius * 0.7);
    if (t < d.launch) return out.copy(d.home);
    const u = ramp(t, d.launch, d.launch + 1.8);
    const pe = easeOutBack(u);
    patrol(t, outNext);
    out.lerpVectors(d.home, outNext, pe);
    out.y = lerp(d.home.y, outNext.y, Math.min(1, pe));
    if (d.group.userData.spotlight) {
        const h = ramp(t, 19, 22);
        if (h > 0) {
            const hx = 7.5 + Math.sin(t * 0.8 + d.phase) * 1.2;
            const hz = 3.5 + Math.cos(t * 0.6 + d.phase) * 0.8;
            out.x = lerp(out.x, hx, h); out.z = lerp(out.z, hz, h);
            out.y = lerp(out.y, 4.4, h);
        }
    }
    return out;
}
drones[0].group.userData.spotlight = true;
drones[1].group.userData.spotlight = true;

// shadows on buildings/actors; clouds/flags/puddles/holograms off
scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
platform.castShadow = false;
clouds.forEach(c => c.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } }));
buntingFlags.forEach(f => { f.castShadow = false; });
puddles.traverse(o => { if (o.isMesh) o.castShadow = false; });
[holoSphere, holoInner, beam, ...scanRings].forEach(m => { m.castShadow = false; m.receiveShadow = false; });
drones.forEach(d => { d.group.traverse(o => { if (o.isMesh) o.castShadow = false; }); d.spot.castShadow = false; });

// ---------- captions ----------

const CAPTIONS = [
    [0, 5, 'A normal morning in the city. Everything connected. Everything ordinary.'],
    [5, 9.5, 'Then every screen changes — at the exact same second.'],
    [9.8, 14, 'No warning. No announcement. The machines simply wake up.'],
    [14, 19, 'Lights. Cars. Cameras. Gates. One by one, the city stops asking permission.'],
    [19, 24.5, 'No war. No panic. Just a quieter street — and eyes everywhere.'],
    [24.5, 30, "The question is no longer if AI can take control. It's whether we notice when it already has."]
];

// ---------- theme grade stops ----------

const SKY_STOPS = [[0, 0x9fd4f2], [6, 0xbcd9e8], [10, 0xaebfd0], [16, 0x7787a3], [22, 0x3d4c66], [30, 0x232f47]];
const KEYCOL_STOPS = [[0, 0xffffff], [5, 0xffd9a8], [9, 0xffb066], [14, 0xff9a5c], [20, 0x8fb4e8], [30, 0x7f9cc8]];
const CYAN = new THREE.Color(0x18c8e8), RED = new THREE.Color(0xff2a22);
const _tmpC = new THREE.Color(), _tmpV = new THREE.Vector3(), _tmpV2 = new THREE.Vector3(), _tmpV3 = new THREE.Vector3();
const _tmpLook = new THREE.Vector3();

// people time-warp: freeze 9.8–10.6 (the startle beat), slow after 18
// Shot list (CINEMATIC_VIDEO_LANGUAGE.md): hard cuts on beats, close-up freeze at 9.8s.
const SHOTS = [
    { from: 0, to: 5, pos: V3(0, 24, 32), look: V3(0, 1, -0.5), fov: 44, push: 0.05 },
    { from: 5, to: 8, pos: V3(-3, 7.5, 13), look: V3(-2, 1.2, 0), fov: 46, push: 0.08 },
    { from: 8, to: 9.8, pos: V3(6.5, 3.2, 11), look: V3(3, 1.5, 2), fov: 50, push: 0.10 },
    { from: 9.8, to: 11.0, pos: V3(3.4, 1.25, 2.6), look: V3(2.1, 1.0, 1.0), fov: 36, push: 0 },
    { from: 11.0, to: 14.5, pos: V3(4.2, 6.2, -1.2), look: V3(1.2, 5.6, -6.4), fov: 42, push: 0.06 },
    { from: 14.5, to: 18, pos: V3(0, 20, 27), look: V3(0.5, 1.2, -1), fov: 44, push: 0.05 },
    { from: 18, to: 21, pos: V3(7.5, 2.4, 8.2), look: V3(7.5, 0.6, 3.2), fov: 52, push: 0.06 },
    { from: 21, to: 24.5, pos: V3(0, 37, 10), look: V3(0.5, 0, -1), fov: 40, push: 0 },
    { from: 24.5, to: 27.5, pos: V3(5.2, 8.6, 2.6), look: V3(1.2, 6.9, -6.4), fov: 38, push: 0.07 },
    { from: 27.5, to: 30.01, pos: V3(0, 24, 32), look: V3(0, 1, -0.5), fov: 44, push: 0.04 }
];

function peopleTime(t) {
    if (t < 9.8) return t;
    if (t < 10.6) return 9.8;
    let te = 9.8 + (t - 10.6);
    if (te > 18) te = 18 + (te - 18) * 0.25;
    return te;
}

// ---------- pose: pure function of time ----------

function poseAt(t) {
    // --- theme lighting (on-demand grade, NO fog/haze) ---
    colorAt(t, SKY_STOPS, _tmpC);
    scene.background.copy(_tmpC);
    colorAt(t, KEYCOL_STOPS, keyLight.color);
    keyLight.intensity = numAt(t, [[0, 0.55], [5, 1.5], [9, 2.5], [12, 1.3], [18, 0.85], [30, 0.6]]);
    hemi.intensity = numAt(t, [[0, 1.05], [9, 0.9], [18, 0.55], [30, 0.48]]);
    scene.environmentIntensity = numAt(t, [[0, 0.18], [16, 0.28], [30, 0.55]]);
    const alert = ramp(t, 10, 20);

    // clouds drift slowly, tint with sky
    clouds.forEach((c, i) => { c.position.x += 0; c.position.x = (i === 0 ? -8.5 : 8.8) + Math.sin(t * 0.05 + i * 2) * 0.6; });
    matCloud.emissiveIntensity = numAt(t, [[0, 0.5], [18, 0.18], [30, 0.08]]);

    // SSS leaves/flags: warm morning glow-through, dies as light dies
    const sss = numAt(t, [[0, 0.35], [9, 0.55], [16, 0.12], [24, 0.02]]);
    matLeafA.emissive.setHex(0x2e4d14); matLeafA.emissiveIntensity = sss;
    matLeafB.emissive.setHex(0x3a5c16); matLeafB.emissiveIntensity = sss;
    flagMats.forEach((fm, i) => { fm.emissive.setHex(flagColours[i]); fm.emissiveIntensity = 0.03 + sss * 0.8; });
    buntingFlags.forEach(f => {
        f.rotation.z = Math.sin(t * 2.1 + f.userData.phase) * 0.08;
        f.rotation.y = Math.cos(t * 1.4 + f.userData.phase) * 0.18;
    });

    // puddles fade in for the controlled dusk (reflections on demand)
    matPuddle.opacity = ramp(t, 16, 20) * 0.95;
    matPuddle.roughness = 0.08; matPuddle.metalness = 0.2;

    // --- windows / sign glitch ---
    const glitch = t > 9.5 && t < 13;
    const flick = glitch ? (hash(Math.floor(t * 14), 7) > 0.42 ? 1 : 0.12) : 1;
    _tmpC.lerpColors(CYAN, RED, alert);
    matWindow.emissive.copy(_tmpC);
    matWindow.emissiveIntensity = t < 9.5 ? 0.04 : (0.35 + alert * 0.75) * flick;
    matWindow.envMapIntensity = 1 + alert * 0.5;
    if (t < 9.8) matSign.emissiveIntensity = 0.05;
    else if (t < 12.5) matSign.emissiveIntensity = hash(Math.floor(t * 11), 3) > 0.5 ? 0.7 : 0.03;
    else matSign.emissiveIntensity = 0.03; // sign dies: shop closed by the system

    // --- traffic light locks red ---
    if (t < 10) { matTL_G.emissiveIntensity = 1.6; matTL_Y.emissiveIntensity = 0.05; matTL_R.emissiveIntensity = 0.05; }
    else if (t < 12) {
        const blink = Math.floor(t * 2) % 2 === 0;
        matTL_G.emissiveIntensity = 0.05; matTL_Y.emissiveIntensity = blink ? 1.8 : 0.05; matTL_R.emissiveIntensity = 0.05;
    } else { matTL_G.emissiveIntensity = 0.05; matTL_Y.emissiveIntensity = 0.05; matTL_R.emissiveIntensity = 2.0; }

    // --- lamps turn on one by one (bloom on demand) ---
    lamps.forEach(L => {
        const on = ramp(t, L.onTime, L.onTime + 0.4);
        const fl = (t > L.onTime && t < L.onTime + 0.9) ? (hash(Math.floor(t * 16), 5) > 0.4 ? 1 : 0.15) : 1;
        L.bulbMat.emissiveIntensity = on * 2.4 * fl;
        L.glowMat.opacity = on * 0.8 * fl;
        L.glow.visible = on > 0.02;
    });
    lampLight.intensity = ramp(t, 15, 20) * 4;
    lampLight.color.lerpColors(_c1.set(0xffc36b), _c2.set(0xff5a3c), alert);
    matHeadlight.emissiveIntensity = 0.12 + ramp(t, 13, 18) * 1.6;

    // --- people (freeze beat + slowdown via peopleTime) ---
    const te = peopleTime(t);
    walkers.forEach(w => {
        if (w.kind === 'paceX') {
            const x = w.cx + Math.sin(te * w.speed * 2 + w.phase) * w.amp;
            w.obj.position.x = x; w.obj.position.z = w.cz;
            w.obj.rotation.y = Math.cos(te * w.speed * 2 + w.phase) >= 0 ? Math.PI / 2 : -Math.PI / 2;
        } else if (w.kind === 'cross') {
            const ping = 1 - Math.abs(1 - ((te * w.speed + w.phase) % 2));
            w.obj.position.z = w.cz + (ping - 0.5) * 2 * w.amp;
            w.obj.position.x = w.cx;
            w.obj.rotation.y = ((te * w.speed + w.phase) % 2) < 1 ? 0 : Math.PI;
        } else if (w.kind === 'circle') {
            w.obj.position.x = w.cx + Math.sin(te * w.speed * 2 + w.phase) * w.amp;
            w.obj.position.z = w.cz + Math.cos(te * w.speed * 2 + w.phase) * w.amp * 0.7;
            w.obj.rotation.y = Math.atan2(Math.cos(te * w.speed * 2 + w.phase), -Math.sin(te * w.speed * 2 + w.phase));
        } else {
            w.obj.position.set(w.cx, 0.30, w.cz);
        }
        w.obj.position.y = 0.30 + Math.abs(Math.sin(te * 7 + w.phase)) * 0.015 * (w.kind === 'stand' ? 0 : 1);
    });
    // heads look up at the core during/after the glitch (moving hold + tremble)
    const look = ramp(t, 9.9, 10.7) * (1 - ramp(t, 17, 22) * 0.55);
    const tremble = ramp(t, 10.2, 10.8) * (1 - ramp(t, 13.5, 15)) * Math.sin(t * 42) * 0.03;
    const surprise = ramp(t, 9.9, 10.6) * (1 - ramp(t, 15, 19) * 0.55);
    const mouthO = ramp(t, 10.35, 11.0) * (1 - ramp(t, 14, 17.5));
    headPivots.forEach((hp, i) => {
        hp.rotation.x = -0.55 * look + tremble * (i % 2 ? 1 : -1);
        hp.rotation.y = Math.sin(t * 0.7 + i * 2.1) * 0.12 * (1 - look);
        const fp = faceParts[i];
        if (fp) {
            fp.eyes.forEach(e => e.scale.set(1 + 0.55 * surprise, 1 + 0.75 * surprise, 0.5));
            fp.browL.position.y = 0.182 + 0.026 * surprise;
            fp.browR.position.y = 0.182 + 0.017 * surprise;
            fp.browL.rotation.z = 0.38 * surprise + 0.06;
            fp.browR.rotation.z = -0.30 * surprise - 0.06;
            fp.mouth.scale.set(Math.max(0.001, 0.85 * mouthO), Math.max(0.001, 1.25 * mouthO), 0.5);
            fp.mouth.visible = mouthO > 0.03;
        }
    });

    // --- cars brake to a stop ---
    cars.forEach(c => {
        trackPos(t, c.keys, _tmpV);
        c.obj.position.set(_tmpV.x, 0.30, _tmpV.z);
        c.obj.rotation.y = c.ry;
    });

    // --- AI core hologram + beam + scan rings ---
    const coreIn = ramp(t, 10.5, 13);
    const coreScale = Math.max(0.001, easeOutBack(ramp(t, 10.5, 12.6)));
    coreGroup.scale.setScalar(coreScale);
    coreGroup.rotation.y = t * 0.5;
    holoMat.opacity = coreIn * 0.75 * (glitch ? flick : 1);
    holoInner.material.opacity = coreIn * 0.5;
    holoInner.rotation.y = -t * 0.9; holoInner.rotation.x = t * 0.4;
    ringGroups.forEach(rg => {
        rg.children[0].material.opacity = coreIn * 0.85;
        rg.rotation.y = t * 0.7 + rg.userData.phase;
        rg.rotation.z = t * 0.35;
    });
    beamMat.opacity = coreIn * 0.30 * (0.85 + 0.15 * Math.sin(t * 6));
    coreLight.intensity = coreIn * 9;
    coreLight.color.lerpColors(_c1.set(0x22d8f0), _c2.set(0xff453a), alert * 0.7);

    const scanU1 = clamp01((t - 10.8) / 5.5);
    scanRings[0].scale.setScalar(lerp(0.8, 17, sstep(scanU1)));
    scanMats[0].opacity = (t > 10.8 && t < 16.4) ? (1 - scanU1) * 0.65 : 0;
    const scanU2 = clamp01((t - 18.5) / 6.5);
    scanRings[1].scale.setScalar(lerp(0.8, 17, sstep(scanU2)));
    scanMats[1].opacity = (t > 18.5 && t < 25.2) ? (1 - scanU2) * 0.45 : 0;

    // --- drones ---
    drones.forEach((d, i) => {
        dronePosAt(d, t, _tmpV, _tmpV2);
        dronePosAt(d, Math.min(DURATION, t + 0.12), _tmpV3, _tmpV2);
        d.group.position.copy(_tmpV);
        const vx = _tmpV3.x - _tmpV.x, vz = _tmpV3.z - _tmpV.z;
        if (Math.abs(vx) + Math.abs(vz) > 0.0004) d.group.rotation.y = Math.atan2(vx, vz);
        d.group.rotation.z = Math.sin(t * 2.2 + d.phase) * 0.08;
        const launched = t >= d.launch;
        d.group.visible = launched;
        d.eyeMat.emissiveIntensity = launched ? 2.6 : 0.1;
        d.rotors.forEach(r => { r.rotation.y = t * 45 + i; });
        const spotOn = d.group.userData.spotlight ? ramp(t, 19, 21.5) : 0;
        if (d.coneMat) d.coneMat.opacity = spotOn * 0.16;
        d.spotMat.opacity = spotOn * 0.35;
        d.spot.position.set(_tmpV.x + Math.sin(t * 0.8 + d.phase) * 0.3, 0.33, _tmpV.z + 0.9);
        d.spot.visible = spotOn > 0.02;
    });

    // --- camera: hard-cut shot list + micro drift (never a plain 30s push) ---
    const shot = SHOTS.find(s => t >= s.from && t < s.to) || SHOTS[SHOTS.length - 1];
    const lt = clamp01((t - shot.from) / (shot.to - shot.from));
    const dolly = 1 - shot.push * sstep(lt);
    _tmpV.copy(shot.look).addScaledVector(_tmpV2.copy(shot.pos).sub(shot.look), dolly);
    camera.position.copy(_tmpV);
    camera.position.x += Math.sin(t * 0.45) * 0.05;
    camera.position.y += Math.sin(t * 0.6 + 1) * 0.035;
    camera.lookAt(shot.look);
    if (Math.abs(camera.fov - shot.fov) > 0.01) { camera.fov = shot.fov; camera.updateProjectionMatrix(); }
}

// swing seats sway gently in live feel (deterministic)
function swaySwing(t) {
    swing.rotation.z = Math.sin(t * 1.8) * 0.01 * (1 - ramp(t, 18, 22));
}

// ---------- composite render + burned captions ----------

function renderAt(t) {
    poseAt(t);
    swaySwing(t);
    renderer.render(scene, camera);
    outCtx.clearRect(0, 0, WIDTH, HEIGHT);
    outCtx.drawImage(renderer.domElement, 0, 0);

    // ACES film grade finish: restrained vignette + fine grain
    const v = outCtx.createRadialGradient(WIDTH * 0.5, HEIGHT * 0.4, WIDTH * 0.4, WIDTH * 0.5, HEIGHT * 0.48, HEIGHT * 0.75);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(8,6,18,0.20)');
    outCtx.fillStyle = v; outCtx.fillRect(0, 0, WIDTH, HEIGHT);
    outCtx.globalAlpha = 0.09;
    for (let y = 0; y < HEIGHT; y += 180) for (let x = 0; x < WIDTH; x += 180) outCtx.drawImage(grainCanvas, x, y);
    outCtx.globalAlpha = 1;

    // captions
    for (const [from, to, text] of CAPTIONS) {
        if (t < from || t > to) continue;
        const a = ramp(t, from, from + 0.5) * (1 - ramp(t, to - 0.5, to));
        if (a <= 0.01) continue;
        const barH = 158;
        const g = outCtx.createLinearGradient(0, HEIGHT - barH, 0, HEIGHT);
        g.addColorStop(0, 'rgba(4,8,14,0)');
        g.addColorStop(1, `rgba(4,8,14,${0.78 * a})`);
        outCtx.fillStyle = g; outCtx.fillRect(0, HEIGHT - barH, WIDTH, barH);
        outCtx.font = '600 20px ui-monospace, Consolas, monospace';
        outCtx.textAlign = 'center';
        const words = text.split(' '); const lines = []; let line = '';
        for (const w of words) {
            const test = line ? line + ' ' + w : w;
            if (outCtx.measureText(test).width > 478 && line) { lines.push(line); line = w; }
            else line = test;
        }
        if (line) lines.push(line);
        outCtx.fillStyle = `rgba(244,238,224,${a})`;
        lines.forEach((ln, i) => {
            outCtx.fillText(ln, WIDTH / 2, HEIGHT - 58 + i * 28 - (lines.length - 1) * 14);
        });
        break;
    }

    // fades
    const fadeIn = 1 - ramp(t, 0, 0.6);
    const fadeOut = ramp(t, 29, 30);
    const fade = Math.max(fadeIn, fadeOut * 0.92);
    if (fade > 0.01) { outCtx.fillStyle = `rgba(2,4,8,${fade})`; outCtx.fillRect(0, 0, WIDTH, HEIGHT); }
}

window.renderFrame = n => { renderAt(Math.min(DURATION - 1 / FPS, Math.max(0, n / FPS))); return true; };
window.AI_DURATION = DURATION; window.AI_FPS = FPS;

if (CAPTURE_FRAME !== null) {
    renderAt(clamp01(CAPTURE_FRAME / (FPS * DURATION)) * DURATION);
    window.AI_READY = true;
} else {
    const t0 = performance.now();
    const loop = now => { renderAt(((now - t0) / 1000) % DURATION); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    window.AI_READY = true;
}
