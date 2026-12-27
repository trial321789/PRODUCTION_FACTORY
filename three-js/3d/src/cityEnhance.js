import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makeSmoothNoiseTexture as smoothNoiseTexture } from './systems/smoothTextures.js';

// =====================================================
// 3D MAP (Downloads/3d map.png) — BASE → 12 ENHANCEMENT STEPS
//
// No .glb/.blend exists in Downloads (verified 27-12-2026):
// the base is this reference image rebuilt procedurally in
// Three.js with the same composition (crossroads diorama,
// buildings, park + swing, tiny people, cars, lamps, clouds).
//
// ?step=N  renders cumulative step N (0..12); no param = animate.
// Steps (transcript): 1 procedural textures · 2 dust/rust/cracked
// tar · 3 dents/ripples · 4 roughness variation · 5 golden-hour
// sun · 6 soft shadows · 7 ambient occlusion · 8 subsurface
// scattering · 9 reflections/puddles · 10 volumetric haze ·
// 11 bloom · 12 ACES tone mapping + film grade.
// =====================================================

const WIDTH = 540;
const HEIGHT = 960;

const params = new URLSearchParams(location.search);
const STEP = params.has('step') ? Math.min(12, Math.max(0, Number(params.get('step')))) : null;
const ANIMATE = STEP === null;

const clamp01 = v => Math.min(1, Math.max(0, v));
const lerp = (a, b, k) => a + (b - a) * k;

// ---------- deterministic procedural textures (bright-range noise) ----------

const hash = (x, y) => {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
};

// (pixelated cell-noise fractal removed — smooth noise via systems/smoothTextures.js)
function canvasTexture(w, h, draw, srgb = false) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d'), w, h);
    const tex = new THREE.CanvasTexture(c);
    if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

// Smooth tileable value-noise (systems/smoothTextures.js) — no pixel blocks.
function noiseTexture(opts) {
    return smoothNoiseTexture({ size: 512, octaves: 4, seed: 7, anisotropy: 8, ...opts });
}

const texColourBase = noiseTexture({ min: 215, max: 255, scale: 0.03, srgb: true });
const texWearBase = noiseTexture({ min: 170, max: 255, scale: 0.08 });
const texRoughBase = noiseTexture({ min: 130, max: 255, scale: 0.03 });
const texBumpBase = noiseTexture({ min: 115, max: 195, scale: 0.06 });

function scaledClone(base, rx, ry) {
    const t = base.clone();
    t.repeat.set(rx, ry);
    t.needsUpdate = true;
    return t;
}

function radialShadowTexture() {
    return canvasTexture(256, 256, (ctx, w, h) => {
        const g = ctx.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2);
        g.addColorStop(0, 'rgba(10, 14, 20, 0.85)');
        g.addColorStop(0.55, 'rgba(10, 14, 20, 0.38)');
        g.addColorStop(1, 'rgba(10, 14, 20, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
    }, true);
}

function glowTexture() {
    return canvasTexture(128, 128, (ctx, w, h) => {
        const g = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
        g.addColorStop(0, 'rgba(255, 244, 210, 0.95)');
        g.addColorStop(0.3, 'rgba(255, 205, 120, 0.40)');
        g.addColorStop(1, 'rgba(255, 170, 70, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
    }, true);
}

function skyGradientTexture() {
    return canvasTexture(32, 512, (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#6fa8dc');
        g.addColorStop(0.45, '#a8cdea');
        g.addColorStop(0.75, '#f5d9ae');
        g.addColorStop(1, '#ffd9a3');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
    }, true);
}

function makeGrainCanvas() {
    const c = document.createElement('canvas');
    c.width = 180;
    c.height = 180;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(180, 180);
    for (let y = 0; y < 180; y++) {
        for (let x = 0; x < 180; x++) {
            const v = Math.floor(hash(x, y) * 255);
            const i = (y * 180 + x) * 4;
            img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
            img.data[i + 3] = 30;
        }
    }
    ctx.putImageData(img, 0, 0);
    return c;
}

// ---------- renderer (single canvas, capture-safe) ----------

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: true,
    powerPreference: 'low-power'
});
renderer.setPixelRatio(1);
renderer.setSize(WIDTH, HEIGHT, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const outCanvas = document.getElementById('canvas');
outCanvas.width = WIDTH;
outCanvas.height = HEIGHT;
const outCtx = outCanvas.getContext('2d');
const grainCanvas = makeGrainCanvas();

const pmrem = new THREE.PMREMGenerator(renderer);
const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9fd4f2);

const camera = new THREE.PerspectiveCamera(44, WIDTH / HEIGHT, 0.1, 200);
camera.position.set(0, 24, 32);
camera.lookAt(0, 1.0, -0.5);

// ---------- lights ----------

const hemi = new THREE.HemisphereLight(0xbfe3ff, 0x8a7a5f, 1.05);
scene.add(hemi);
const keyLight = new THREE.DirectionalLight(0xffffff, 0.55);
keyLight.position.set(-14, 9, 7);
keyLight.castShadow = false;
keyLight.shadow.mapSize.set(1024, 1024);
keyLight.shadow.camera.left = -20;
keyLight.shadow.camera.right = 20;
keyLight.shadow.camera.top = 20;
keyLight.shadow.camera.bottom = -20;
keyLight.shadow.camera.near = 2;
keyLight.shadow.camera.far = 60;
keyLight.shadow.bias = -0.0005;
keyLight.shadow.normalBias = 0.03;
keyLight.shadow.radius = 4;
scene.add(keyLight);
scene.add(keyLight.target);
const fillLight = new THREE.DirectionalLight(0x7fa8d8, 0);
fillLight.position.set(10, 6, -8);
scene.add(fillLight);
const lampLight = new THREE.PointLight(0xffc36b, 0, 10, 2);
lampLight.position.set(2, 1.8, 0.6);
scene.add(lampLight);

// ---------- materials ----------

const allStdMats = [];
function std(color, opts = {}) {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 1, metalness: 0, ...opts });
    m.userData.baseRoughness = opts.roughness !== undefined ? opts.roughness : 1;
    allStdMats.push(m);
    return m;
}

const matSoil = std(0x9a6a48);
const matGrass = std(0x58b84a);
const matRoad = std(0x3c4148);
const matSidewalk = std(0xd8d3c8);
const matPlaza = std(0xe3ddcf);
const matDash = std(0xf4f1e6, { roughness: 0.9 });
const matShopWall = std(0xf2e3c2);
const matAptWall = std(0xe8ddc9);
const matMintWall = std(0x9fd4c0);
const matTowerWall = std(0xe6d3ae);
const matHouseWall = std(0xf0dfc0);
const matRoofOrange = std(0xf2994a);
const matRoofRed = std(0xc8543e);
const matRoofGrey = std(0x8a8f98, { roughness: 0.85 });
const matRoofWhite = std(0xf2f0e8, { roughness: 0.85 });
const matWindow = std(0x33506e, { roughness: 0.35, metalness: 0.1 });
const matSign = std(0xffcf4d, { roughness: 0.6, emissive: 0xffb62e, emissiveIntensity: 0.04 });
const matDoor = std(0x6b4232);
const matTrunk = std(0x8a5a38);
const matLeafA = std(0x3fae4a);
const matLeafB = std(0x67c24f);
const matPine = std(0x2e7d46);
const matCloud = std(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.5 });
const matCarRed = std(0xd63c34, { roughness: 0.45 });
const matCarBlue = std(0xbfe0ea, { roughness: 0.45 });
const matTyre = std(0x17181c, { roughness: 0.9 });
const matHub = std(0xcfd4da, { roughness: 0.35, metalness: 0.7 });
const matHeadlight = std(0xfff3c4, { roughness: 0.3, emissive: 0xffdf8a, emissiveIntensity: 0.12 });
const matTaillight = std(0xb03028, { roughness: 0.4, emissive: 0x7d1610, emissiveIntensity: 0.15 });
const matMetalTeal = std(0x1f8a94, { roughness: 0.5, metalness: 0.45 });
const matSeatYellow = std(0xf2c94c);
const matSand = std(0xecd9a8, { roughness: 1 });
const matSandboxFrame = std(0xb8542f);
const matLampPost = std(0x22262c, { roughness: 0.55, metalness: 0.5 });
const matBulb = std(0xfff2cf, { roughness: 0.35, emissive: 0xffcf7a, emissiveIntensity: 0 });
const matBenchWood = std(0xa0663a);
const matBenchLeg = std(0x3a3f46, { metalness: 0.5, roughness: 0.5 });
const matPuddle = std(0x2a3d52, { roughness: 0.85, metalness: 0.05 });

// coloured paper-flag materials (step 8 emissive glow-through)
const flagColours = [0xd64a3a, 0xf2c94c, 0x2a9db8, 0xe87aa1, 0x67c24f, 0xf2994a];
const flagMats = flagColours.map(c => std(c, { side: THREE.DoubleSide, roughness: 0.85 }));

// ---------- helpers ----------

function box(parent, w, h, d, mat, x, y, z, ry = 0) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.rotation.y = ry;
    parent.add(m);
    return m;
}
function rbox(parent, w, h, d, r, mat, x, y, z, ry = 0) {
    const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, r), mat);
    m.position.set(x, y, z);
    m.rotation.y = ry;
    parent.add(m);
    return m;
}
function tubeBetween(parent, a, b, r, mat) {
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), mat);
    m.position.copy(a).addScaledVector(dir, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    parent.add(m);
    return m;
}
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- platform & ground ----------

const world = new THREE.Group();
scene.add(world);

const platform = box(world, 22, 0.6, 30, matSoil, 0, -0.05, 0);
platform.receiveShadow = true;

function groundPlane(w, d, mat, x, z, y = 0.26) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    m.receiveShadow = true;
    world.add(m);
    return m;
}

groundPlane(22, 30, matGrass, 0, 0); // base lawn everywhere
// roads: horizontal full width; vertical in two segments (no overlap)
groundPlane(22, 4, matRoad, 0, 3.5, 0.285);
groundPlane(4, 16.5, matRoad, 7.5, -6.75, 0.286);
groundPlane(4, 9.5, matRoad, 7.5, 10.25, 0.286);
// sidewalks
groundPlane(22, 1.1, matSidewalk, 0, 0.95, 0.292);
groundPlane(22, 1.1, matSidewalk, 0, 6.05, 0.292);
groundPlane(1.1, 16.5, matSidewalk, 4.95, -6.75, 0.293);
groundPlane(1.1, 9.5, matSidewalk, 4.95, 10.25, 0.293);
groundPlane(1.1, 16.5, matSidewalk, 10.05, -6.75, 0.293);
// shop plaza + park swing sand patch
groundPlane(7.5, 2.2, matPlaza, -3.2, -0.4, 0.291);
groundPlane(3.4, 2.2, matSand, -6, 10.4, 0.288);

// road dashes
for (let x = -10.2; x <= 10.2; x += 1.7) {
    if (x > 4.6 && x < 10.4) continue; // intersection gap
    box(world, 0.85, 0.02, 0.16, matDash, x, 0.30, 3.5);
}
for (let z = -14.2; z <= 14.2; z += 1.7) {
    if (z > 0.6 && z < 6.4) continue;
    box(world, 0.16, 0.02, 0.85, matDash, 7.5, 0.30, z);
}
// crosswalk stripes (west side of intersection)
for (let i = 0; i < 5; i++) {
    box(world, 0.5, 0.02, 0.62, matDash, 4.55, 0.30, 1.95 + i * 0.78);
}

// puddles (visible from step 9)
const puddles = new THREE.Group();
puddles.visible = false;
world.add(puddles);
[[2.2, 2.6, 1.3], [8.2, 4.3, 1.0], [-4.5, 4.4, 0.9]].forEach(([x, z, s]) => {
    const p = new THREE.Mesh(new THREE.CircleGeometry(0.55 * s, 20), matPuddle);
    p.rotation.x = -Math.PI / 2;
    p.scale.set(1.5, 1, 1);
    p.position.set(x, 0.30, z);
    puddles.add(p);
});

// ---------- buildings ----------

function windowGrid(parent, cols, rows, w, h, y0, zFace, mat = matWindow) {
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const x = -w / 2 + (c + 0.5) * (w / cols);
            const y = y0 + r * ((h) / rows) + (h / rows) * 0.5;
            box(parent, w / cols * 0.52, h / rows * 0.55, 0.06, mat, x, y, zFace);
        }
    }
}

function building({ x, z, w, h, d, wall, roof, roofMat, cols = 3, rows = 3, ry = 0 }) {
    const g = new THREE.Group();
    g.position.set(x, 0.26, z);
    g.rotation.y = ry;
    world.add(g);
    box(g, w, h, d, wall, 0, h / 2, 0);
    box(g, w + 0.35, 0.32, d + 0.35, roofMat, 0, h + 0.16, 0);
    windowGrid(g, cols, rows, w * 0.86, h * 0.78, h * 0.12, d / 2 + 0.03);
    box(g, w * 0.22, h * 0.34, 0.07, matDoor, -w * 0.28, h * 0.17, d / 2 + 0.03);
    return g;
}

// shop with orange roof, yellow sign, awning (centre-left)
const shop = new THREE.Group();
shop.position.set(-3.5, 0.26, -1.4);
world.add(shop);
box(shop, 5.2, 2.1, 3.0, matShopWall, 0, 1.05, 0);
box(shop, 5.7, 0.4, 3.5, matRoofOrange, 0, 2.3, 0);
box(shop, 3.6, 0.55, 0.09, matSign, 0, 1.82, 1.55);
box(shop, 1.0, 0.85, 0.07, matWindow, -1.7, 0.95, 1.53);
box(shop, 1.0, 0.85, 0.07, matWindow, 1.7, 0.95, 1.53);
box(shop, 0.8, 1.15, 0.08, matDoor, 0, 0.58, 1.54);
const awning = box(shop, 4.8, 0.07, 1.0, matRoofRed, 0, 1.42, 1.85);
awning.rotation.x = 0.38;

// tall beige apartment behind shop
const apt = building({ x: -4.5, z: -7.8, w: 4.0, h: 5.5, d: 3.2, wall: matAptWall, roofMat: matRoofGrey, cols: 4, rows: 5 });
box(apt, 0.7, 0.5, 0.7, matRoofGrey, -1.1, 5.95, -0.6);
box(apt, 0.55, 0.42, 0.55, matWindow, 0.6, 5.9, 0.4);
for (let i = 0; i < 4; i++) box(apt, 3.4, 0.12, 0.5, matRoofWhite, 0, 1.3 + i * 1.05, 1.85);

// mint building
const mint = building({ x: 1.2, z: -6.4, w: 3.2, h: 4.2, d: 3.0, wall: matMintWall, roofMat: matRoofWhite, cols: 3, rows: 4 });
box(mint, 1.1, 0.6, 1.1, matMintWall, 0.5, 4.65, -0.5);

// far-right tower with orange rooftop frame
const tower = new THREE.Group();
tower.position.set(9.7, 0.26, -8.6);
world.add(tower);
box(tower, 2.6, 6.8, 2.6, matTowerWall, 0, 3.4, 0);
windowGrid(tower, 2, 7, 2.0, 5.6, 0.8, 1.33);
[[-1.15, -1.15], [1.15, -1.15], [-1.15, 1.15], [1.15, 1.15]].forEach(([x, z]) => {
    box(tower, 0.16, 0.8, 0.16, matRoofOrange, x, 7.2, z);
});
box(tower, 2.7, 0.16, 2.7, matRoofOrange, 0, 7.65, 0);

// small houses, left edge (partly cropped like the reference)
function house(x, z, w, h, d, wall, roofMat, ry) {
    const g = new THREE.Group();
    g.position.set(x, 0.26, z);
    g.rotation.y = ry;
    world.add(g);
    box(g, w, h, d, wall, 0, h / 2, 0);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, h * 0.55, 4), roofMat);
    roof.position.y = h + h * 0.27;
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1, 1, d / Math.max(w, d));
    g.add(roof);
    box(g, w * 0.4, h * 0.45, 0.06, matWindow, w * 0.15, h * 0.45, d / 2 + 0.03);
    return g;
}
house(-8.6, -5.5, 2.4, 1.7, 2.2, matHouseWall, matRoofRed, 0.12);
house(-9.6, -1.2, 2.0, 1.5, 2.0, matShopWall, matRoofGrey, -0.08);
house(3.6, -11.5, 2.2, 1.6, 2.0, matHouseWall, matRoofOrange, 0.2);

// ---------- trees ----------

function tree(x, z, s = 1, pine = false) {
    const g = new THREE.Group();
    g.position.set(x, 0.26, z);
    world.add(g);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * s, 0.09 * s, 0.75 * s, 8), matTrunk);
    trunk.position.y = 0.37 * s;
    g.add(trunk);
    if (pine) {
        for (let i = 0; i < 3; i++) {
            const cone = new THREE.Mesh(new THREE.ConeGeometry((0.62 - i * 0.15) * s, 0.85 * s, 10), matPine);
            cone.position.y = (0.95 + i * 0.55) * s;
            g.add(cone);
        }
    } else {
        const blobs = [[0, 1.15, 0, 0.58], [-0.34, 1.42, 0.1, 0.42], [0.36, 1.38, -0.08, 0.45], [0.05, 1.62, 0.18, 0.4]];
        blobs.forEach(([bx, by, bz, br], i) => {
            const b = new THREE.Mesh(new THREE.SphereGeometry(br * s, 14, 10), i % 2 ? matLeafB : matLeafA);
            b.position.set(bx * s, by * s, bz * s);
            g.add(b);
        });
    }
    return g;
}
[[-8.2, 0.9, 1.1], [-1.2, 0.8, 1.0], [3.1, 0.9, 1.15], [-10.2, 8.2, 1.2], [-2.2, 9.0, 1.0], [-4.2, 13.2, 1.1],
 [3.8, -3.2, 1.05], [10.4, -3.4, 1.2], [-7.4, -3.4, 0.95], [0.2, -10.8, 1.1], [5.6, -9.5, 1.0], [-10.4, 13.8, 1.05]
].forEach(([x, z, s]) => tree(x, z, s));
tree(-9.4, 4.2, 1.25, true);
tree(4.4, -12.5, 1.15, true);

// ---------- park: swing set + sandbox + balls ----------

const swing = new THREE.Group();
swing.position.set(-6, 0.28, 10.4);
swing.rotation.y = 0.18;
world.add(swing);
[-0.95, 0.95].forEach(x => {
    tubeBetween(swing, V3(x, 0, -0.5), V3(x, 1.12, 0), 0.04, matMetalTeal);
    tubeBetween(swing, V3(x, 0, 0.5), V3(x, 1.12, 0), 0.04, matMetalTeal);
});
tubeBetween(swing, V3(-1.1, 1.14, 0), V3(1.1, 1.14, 0), 0.045, matMetalTeal);
swing.userData.seats = [];
[-0.48, 0.48].forEach((cx, i) => {
    const seatMat = i === 0 ? matSeatYellow : matRoofRed;
    const tilt = i === 0 ? 0.22 : -0.14;
    const seatY = 0.48;
    tubeBetween(swing, V3(cx - 0.17, 1.12, 0), V3(cx - 0.17, seatY, tilt * 0.9), 0.012, matBenchLeg);
    tubeBetween(swing, V3(cx + 0.17, 1.12, 0), V3(cx + 0.17, seatY, tilt * 0.9), 0.012, matBenchLeg);
    const seat = box(swing, 0.44, 0.05, 0.2, seatMat, cx, seatY, tilt);
    swing.userData.seats.push(seat);
});

// sandbox
const sandbox = new THREE.Group();
sandbox.position.set(-8.6, 0.28, 12.9);
world.add(sandbox);
box(sandbox, 1.9, 0.16, 1.4, matSand, 0, 0.08, 0);
box(sandbox, 2.05, 0.2, 0.16, matSandboxFrame, 0, 0.1, -0.72);
box(sandbox, 2.05, 0.2, 0.16, matSandboxFrame, 0, 0.1, 0.72);
box(sandbox, 0.16, 0.2, 1.6, matSandboxFrame, -0.98, 0.1, 0);
box(sandbox, 0.16, 0.2, 1.6, matSandboxFrame, 0.98, 0.1, 0);

// scattered play balls
[[-3.4, 11.8, 0xf2994a], [-4.6, 12.9, 0xd64a3a], [-8.1, 9.2, 0x2a9db8], [-5.4, 14.2, 0xf2c94c], [-9.8, 11.5, 0xe87aa1]].forEach(([x, z, c]) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), std(c, { roughness: 0.6 }));
    b.position.set(x, 0.35, z);
    world.add(b);
});

// ---------- people (tiny stylised figures) ----------

function person(x, z, { top = 0xd64a3a, bottom = 0x33506e, skin = 0xf2c49b, cap = null, ry = 0, s = 1.18 } = {}) {
    const g = new THREE.Group();
    g.position.set(x, 0.30, z);
    g.rotation.y = ry;
    g.scale.setScalar(s);
    world.add(g);
    const matTop = std(top, { roughness: 0.95 });
    const matBottom = std(bottom, { roughness: 0.95 });
    const matSkin = std(skin, { roughness: 0.7 });
    [-0.055, 0.055].forEach(lx => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.24, 8), matBottom);
        leg.position.set(lx, 0.12, 0);
        g.add(leg);
    });
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.16, 4, 10), matTop);
    torso.position.y = 0.38;
    g.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 10), matSkin);
    head.position.y = 0.62;
    g.add(head);
    if (cap !== null) {
        const matCap = std(cap, { roughness: 0.8 });
        const crown = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), matCap);
        crown.position.y = 0.64;
        g.add(crown);
        const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.025, 12), matCap);
        brim.position.set(0, 0.66, 0.1);
        brim.scale.set(1, 1, 1.4);
        g.add(brim);
    }
    return g;
}
person(0.6, 1.0, { top: 0x22335e, bottom: 0x22335e, cap: 0x22335e, ry: 0.5 });          // dark-cap figure centre
person(-7.2, 6.1, { top: 0xf2c94c, bottom: 0xe87aa1, ry: -0.7 });                        // yellow top, left sidewalk
person(4.7, 3.4, { top: 0x2a9db8, bottom: 0x8a5a38, ry: 1.4 });                          // crossing the road
person(-5.1, 11.3, { top: 0xd64a3a, bottom: 0xf2c94c, s: 0.82, ry: 2.6 });               // child by swing
person(3.3, 0.9, { top: 0x67c24f, bottom: 0x33506e, cap: 0xd64a3a, s: 0.85, ry: -0.4 }); // kid near bench
person(-1.8, 6.2, { top: 0xf2e3c2, bottom: 0x6b4232, ry: 3.0 });                        // park path

// ---------- cars ----------

function car(x, z, matPaint, ry = 0) {
    const g = new THREE.Group();
    g.position.set(x, 0.30, z);
    g.rotation.y = ry;
    world.add(g);
    rbox(g, 1.9, 0.52, 0.95, 0.13, matPaint, 0, 0.42, 0);
    rbox(g, 1.02, 0.46, 0.86, 0.11, matWindow, -0.08, 0.82, 0);
    box(g, 1.06, 0.09, 0.9, matPaint, -0.08, 1.07, 0);
    [[-0.62, -0.5], [0.62, -0.5], [-0.62, 0.5], [0.62, 0.5]].forEach(([wx, wz]) => {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.13, 14), matTyre);
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(wx, 0.21, wz);
        g.add(wheel);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.15, 12), matHub);
        hub.rotation.x = Math.PI / 2;
        hub.position.set(wx, 0.21, wz);
        g.add(hub);
    });
    box(g, 0.06, 0.14, 0.22, matHeadlight, 0.97, 0.48, -0.28);
    box(g, 0.06, 0.14, 0.22, matHeadlight, 0.97, 0.48, 0.28);
    box(g, 0.06, 0.12, 0.2, matTaillight, -0.97, 0.5, -0.28);
    box(g, 0.06, 0.12, 0.2, matTaillight, -0.97, 0.5, 0.28);
    return g;
}
car(2.6, 4.35, matCarRed, Math.PI);        // red car right-of-centre
car(-9.3, 2.2, matCarBlue, 0);             // pale car, left edge
car(7.6, -4.6, matCarRed, Math.PI / 2);    // small car on vertical road

// ---------- lamps & benches ----------

const glowSprites = [];
const glowTex = glowTexture();
function lamp(x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0.30, z);
    world.add(g);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 1.15, 8), matLampPost);
    pole.position.y = 0.57;
    g.add(pole);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), matBulb);
    bulb.position.y = 1.22;
    g.add(bulb);
    const capTop = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.12, 10), matLampPost);
    capTop.position.y = 1.36;
    g.add(capTop);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.8
    }));
    glow.scale.setScalar(1.15);
    glow.position.y = 1.22;
    glow.visible = false;
    g.add(glow);
    glowSprites.push(glow);
    return g;
}
lamp(-6.2, 0.7);
lamp(2.0, 0.7);
lamp(4.8, -3.2);
lamp(10.3, 6.9);
lamp(-3.4, 6.8);

function bench(x, z, ry) {
    const g = new THREE.Group();
    g.position.set(x, 0.30, z);
    g.rotation.y = ry;
    world.add(g);
    box(g, 1.25, 0.07, 0.38, matBenchWood, 0, 0.34, 0);
    const back = box(g, 1.25, 0.34, 0.06, matBenchWood, 0, 0.62, -0.2);
    back.rotation.x = -0.22;
    [-0.5, 0.5].forEach(lx => box(g, 0.08, 0.34, 0.3, matBenchLeg, lx, 0.17, 0));
    return g;
}
bench(3.4, 1.15, Math.PI);
bench(-1.9, 6.5, 0);

// ---------- paper-flag bunting across the shop front (step 8) ----------

const bunting = new THREE.Group();
world.add(bunting);
const bA = V3(-5.9, 2.85, 0.35);
const bB = V3(-1.1, 2.85, 0.35);
const bMid = V3(-3.5, 2.45, 0.4);
tubeBetween(bunting, bA, bMid, 0.018, matBenchLeg);
tubeBetween(bunting, bMid, bB, 0.018, matBenchLeg);
tubeBetween(bunting, bA, V3(bA.x, 0.26, bA.z), 0.03, matLampPost);
tubeBetween(bunting, bB, V3(bB.x, 0.26, bB.z), 0.03, matLampPost);

const flagShape = new THREE.Shape();
flagShape.moveTo(-0.15, 0);
flagShape.lineTo(0.15, 0);
flagShape.lineTo(0, -0.34);
flagShape.closePath();
const flagGeo = new THREE.ShapeGeometry(flagShape);
const buntingFlags = [];
for (let i = 0; i < 8; i++) {
    const k = (i + 0.5) / 8;
    // quadratic bezier sag A -> mid -> B
    const p0 = bA.clone().lerp(bMid, k);
    const p1 = bMid.clone().lerp(bB, k);
    const pos = p0.lerp(p1, k);
    const f = new THREE.Mesh(flagGeo, flagMats[i % flagMats.length]);
    f.position.copy(pos);
    f.userData.phase = i * 1.37;
    bunting.add(f);
    buntingFlags.push(f);
}

// ---------- clouds (flat white puffs, top corners) ----------

function cloud(x, y, z, s) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    world.add(g);
    [[0, 0, 0, 1.5], [-1.3, -0.15, 0.2, 1.0], [1.3, -0.1, -0.2, 1.05], [0.4, 0.35, 0.3, 1.1]].forEach(([cx, cy, cz, cr]) => {
        const b = new THREE.Mesh(new THREE.SphereGeometry(cr * s, 16, 12), matCloud);
        b.position.set(cx * s, cy * s, cz * s);
        b.scale.y = 0.62;
        g.add(b);
    });
    return g;
}
const clouds = [cloud(-8.5, 8.6, -12.5, 1.1), cloud(8.8, 9.4, -13, 1.25)];

// ---------- contact-shadow blobs (step 7 AO grounding) ----------

const aoGroup = new THREE.Group();
aoGroup.visible = false;
world.add(aoGroup);
const blobTex = radialShadowTexture();
function aoBlob(x, z, w, d, opacity = 0.5) {
    const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, d),
        new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.315, z);
    aoGroup.add(m);
    return m;
}
aoBlob(-3.5, -1.4, 6.4, 4.2, 0.42);
aoBlob(-4.5, -7.8, 5.2, 4.4, 0.45);
aoBlob(1.2, -6.4, 4.2, 4.0, 0.45);
aoBlob(9.7, -8.6, 3.6, 3.6, 0.45);
aoBlob(2.6, 4.35, 2.6, 1.5, 0.55);
aoBlob(-9.3, 2.2, 2.6, 1.5, 0.5);
aoBlob(7.6, -4.6, 1.5, 2.6, 0.5);
[[-8.2, 0.9], [3.1, 0.9], [-10.2, 8.2], [-2.2, 9.0], [3.8, -3.2], [10.4, -3.4]].forEach(([x, z]) => aoBlob(x, z, 1.7, 1.7, 0.4));
aoBlob(-6, 10.4, 2.6, 1.6, 0.3);

// shadows: everything casts/receives except clouds, glow, flags, blobs, puddles
scene.traverse(o => {
    if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; }
});
platform.castShadow = false;
clouds.forEach(c => c.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } }));
buntingFlags.forEach(f => { f.castShadow = false; });
puddles.traverse(o => { if (o.isMesh) { o.castShadow = false; } });
aoGroup.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });

// ---------- textured-material registry (steps 1-4) ----------

const texturedMats = [
    { m: matRoad, rx: 6, ry: 8 },
    { m: matGrass, rx: 5, ry: 7 },
    { m: matSidewalk, rx: 6, ry: 2 },
    { m: matPlaza, rx: 3, ry: 1 },
    { m: matShopWall, rx: 2, ry: 1 },
    { m: matAptWall, rx: 2, ry: 2 },
    { m: matMintWall, rx: 2, ry: 2 },
    { m: matTowerWall, rx: 2, ry: 3 },
    { m: matHouseWall, rx: 1.5, ry: 1.5 },
    { m: matRoofOrange, rx: 2, ry: 2 },
    { m: matRoofRed, rx: 2, ry: 2 },
    { m: matRoofGrey, rx: 2, ry: 2 },
    { m: matRoofWhite, rx: 2, ry: 2 },
    { m: matCarRed, rx: 1, ry: 1 },
    { m: matCarBlue, rx: 1, ry: 1 },
    { m: matTrunk, rx: 1, ry: 1 },
    { m: matSand, rx: 2, ry: 2 },
    { m: matSoil, rx: 5, ry: 7 }
];
texturedMats.forEach(e => {
    e.col = scaledClone(texColourBase, e.rx, e.ry);
    e.wear = scaledClone(texWearBase, e.rx, e.ry);
    e.rough = scaledClone(texRoughBase, e.rx, e.ry);
    e.bump = scaledClone(texBumpBase, e.rx, e.ry);
});

const skyTex = skyGradientTexture();
let lastMatStep = -1;

function applyMaterialStep(step) {
    if (step === lastMatStep) return;
    lastMatStep = step;

    for (const e of texturedMats) {
        e.m.map = step >= 1 ? e.col : null;
        e.m.roughnessMap = step >= 4 ? e.rough : (step >= 2 ? e.wear : null);
        e.m.bumpMap = step >= 3 ? e.bump : null;
        e.m.bumpScale = 0.12;
        e.m.roughness = e.m.userData.baseRoughness;
    }
    // step 8: subsurface glow-through (leaves + paper flags)
    const sss = step >= 8;
    matLeafA.emissive.setHex(sss ? 0x2e4d14 : 0x000000);
    matLeafB.emissive.setHex(sss ? 0x3a5c16 : 0x000000);
    matLeafA.emissiveIntensity = sss ? 0.5 : 0;
    matLeafB.emissiveIntensity = sss ? 0.5 : 0;
    flagMats.forEach((fm, i) => {
        fm.emissive.setHex(flagColours[i]);
        fm.emissiveIntensity = sss ? 0.55 : 0.02;
    });
    // step 9: environment reflections + puddles
    scene.environment = step >= 9 ? envTexture : null;
    scene.environmentIntensity = 0.4;
    matPuddle.roughness = step >= 9 ? 0.08 : 0.85;
    matPuddle.metalness = step >= 9 ? 0.2 : 0.05;
    matWindow.envMapIntensity = step >= 9 ? 1.4 : 1;
    matCarRed.envMapIntensity = step >= 9 ? 1.3 : 1;
    matCarBlue.envMapIntensity = step >= 9 ? 1.3 : 1;
    puddles.visible = step >= 9;
    // step 7: AO contact blobs
    aoGroup.visible = step >= 7;
    // step 11: bloom props
    matBulb.emissiveIntensity = step >= 11 ? 2.4 : 0;
    matHeadlight.emissiveIntensity = step >= 11 ? 1.7 : 0.12;
    matSign.emissiveIntensity = step >= 11 ? 0.4 : 0.04;
    glowSprites.forEach(g => { g.visible = step >= 11; });

    allStdMats.forEach(m => { m.needsUpdate = true; });
}

function applyLights(step) {
    if (step >= 5) {
        // golden-hour: one low warm sun + cool sky fill
        hemi.color.set(0xffe0b8);
        hemi.groundColor.set(0x5a6a86);
        hemi.intensity = 0.55;
        keyLight.color.set(0xffb066);
        keyLight.intensity = 2.7;
        keyLight.position.set(-16, 8, 9);
        fillLight.intensity = 0.5;
        scene.background = skyTex;
    } else {
        hemi.color.set(0xbfe3ff);
        hemi.groundColor.set(0x8a7a5f);
        hemi.intensity = 1.05;
        keyLight.color.set(0xffffff);
        keyLight.intensity = 0.55;
        keyLight.position.set(-14, 9, 7);
        fillLight.intensity = 0;
        scene.background = new THREE.Color(0x9fd4f2);
    }
    keyLight.castShadow = step >= 6;
    if (step >= 10) {
        scene.fog = new THREE.FogExp2(0xe9cda6, 0.015);
    } else {
        scene.fog = null;
    }
    lampLight.intensity = step >= 11 ? 5 : 0;
}

function applyToneMapping(step) {
    if (step >= 12) {
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.12;
    } else {
        renderer.toneMapping = THREE.NoToneMapping;
        renderer.toneMappingExposure = 1.0;
    }
}

// ---------- step copy ----------

const STEP_TEXTS = [
    'STEP 0 — BASE',
    'STEP 1 — Procedural textures',
    'STEP 2 — Dust, rust, cracked asphalt',
    'STEP 3 — Bump relief, dents & ripples',
    'STEP 4 — Roughness: dusty paint, wet patches',
    'STEP 5 — Golden-hour sun, one low warm light',
    'STEP 6 — Soft shadows',
    'STEP 7 — Ambient occlusion, dark contact gaps',
    'STEP 8 — Subsurface scattering (leaves & flags glow)',
    'STEP 9 — Reflections: puddles mirror the sky',
    'STEP 10 — Warm haze, distance melts away',
    'STEP 11 — Bloom: lamps & headlights glow',
    'STEP 12 — ACES tone mapping + film grade'
];
const STEP_DESCS = [
    'Flat-colour base diorama, matching the reference image. No maps, no sun, no shadows.',
    'Procedural noise variation on road, grass, walls and roofs — surfaces stop looking flat.',
    'Wear roughness: cracked asphalt, dusty roads, scuffed paint and metal.',
    'Bump relief adds dents and ripples you can feel in the light.',
    'Strong roughness variation: matte dusty paint beside glossy wet patches.',
    'Golden hour: one low warm sun from the left, cool blue fill, warm sky gradient.',
    'Soft cast shadows ground buildings, trees, cars and people to the streets.',
    'Ambient occlusion blobs darken every contact gap under buildings and wheels.',
    'Sunlight glows through tree canopies and the paper-flag bunting.',
    'Environment reflections: puddles become mirrors, car paint and windows shine.',
    'Warm volumetric-style haze softens the far side of the diorama.',
    'Lamps, headlights and the shop sign bloom softly into the golden air.',
    'ACES filmic tone mapping, gentle vignette and fine grain — the finished grade.'
];

// ---------- render ----------

function renderStep(step) {
    applyMaterialStep(step);
    applyLights(step);
    applyToneMapping(step);

    // deterministic per-step sway (capture-stable)
    buntingFlags.forEach((f, i) => {
        f.rotation.z = Math.sin(step * 1.3 + f.userData.phase) * 0.07;
        f.rotation.y = Math.cos(step * 0.9 + i) * 0.15;
    });

    renderer.render(scene, camera);
    outCtx.clearRect(0, 0, WIDTH, HEIGHT);
    outCtx.drawImage(renderer.domElement, 0, 0);

    if (step >= 12) {
        const v = outCtx.createRadialGradient(WIDTH * 0.5, HEIGHT * 0.4, WIDTH * 0.4, WIDTH * 0.5, HEIGHT * 0.48, HEIGHT * 0.75);
        v.addColorStop(0, 'rgba(0,0,0,0)');
        v.addColorStop(1, 'rgba(10,8,20,0.22)');
        outCtx.fillStyle = v;
        outCtx.fillRect(0, 0, WIDTH, HEIGHT);
        outCtx.globalAlpha = 0.10;
        for (let y = 0; y < HEIGHT; y += 180) {
            for (let x = 0; x < WIDTH; x += 180) outCtx.drawImage(grainCanvas, x, y);
        }
        outCtx.globalAlpha = 1;
    }

    const labelEl = document.getElementById('step-label');
    const descEl = document.getElementById('step-desc');
    if (labelEl) labelEl.textContent = STEP_TEXTS[step];
    if (descEl) descEl.textContent = STEP_DESCS[step];
}

renderStep(STEP !== null ? STEP : 0);

if (ANIMATE) {
    const t0 = performance.now();
    const loop = now => {
        const s = Math.floor(((now - t0) / 3500) % 13);
        renderStep(s);
        requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
}

window.renderStep = renderStep;
window.STEP_TEXTS = STEP_TEXTS;
window.STEP_DESCS = STEP_DESCS;
