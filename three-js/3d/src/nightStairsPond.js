import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makeSmoothNoiseTexture as noiseTexture } from './systems/smoothTextures.js';
import { createMoebiusPipeline } from 'moebius-core/src/engine/moebius-pipeline.js';
import { RENDER_PARAMS } from 'moebius-core/src/engine/render-params.js';
import { PORTRAIT } from './systems/portraitConfig.js';

// =====================================================
// THE POND IN THE DREAM â€” 10 s / 300 f @30
// Original mini-story in the reference reel's language:
// big-head characters, detailed night interior, bold scale
// alternation (medium -> face close-up -> low stairs insert
// -> reveal wide -> final close-up), word-by-word captions.
// Deterministic: poseAt(t) pure function of time.
// ?frame=N single-frame capture Â· no param = live loop.
// Enhancements on demand: smooth textures, soft shadows,
// AO-free contact via shadow map, ACES + grain grade.
// NO haze/fog (per theme rule).
// =====================================================

const { width: WIDTH, height: HEIGHT, fps: FPS } = PORTRAIT;
const DURATION = 20;
const params = new URLSearchParams(location.search);
const CAPTURE_FRAME = params.has('frame') ? Number(params.get('frame')) : null;

const clamp01 = v => Math.min(1, Math.max(0, v));
const lerp = (a, b, k) => a + (b - a) * k;
const sstep = k => { k = clamp01(k); return k * k * (3 - 2 * k); };
const ramp = (t, a, b) => sstep((t - a) / (b - a));
const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };

// ---------- renderer ----------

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
scene_env: {
    var envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
}

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1a1420);
scene.environment = envTex;
scene.environmentIntensity = 0.35;

const camera = new THREE.PerspectiveCamera(40, WIDTH / HEIGHT, 0.05, 60);
camera.position.set(0, 1.6, 4.4);
camera.lookAt(0, 1.0, -0.2);

// NPR ink/paper post pipeline (moebius-core): Sobel ink + sun-keyed hatching + paper grain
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

const hemi = new THREE.HemisphereLight(0xffe8c8, 0x504a86, 0.85);
scene.add(hemi);
const keyLight = new THREE.DirectionalLight(0xffd9a8, 1.1);
keyLight.position.set(-2.5, 3.2, 3.0);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
Object.assign(keyLight.shadow.camera, { left: -6, right: 14, top: 6, bottom: -4, near: 0.5, far: 20 });
keyLight.shadow.bias = -0.0005; keyLight.shadow.normalBias = 0.02; keyLight.shadow.radius = 4;
scene.add(keyLight); scene.add(keyLight.target);
keyLight.target.position.set(2, 0.8, 0);
const tvLight = new THREE.PointLight(0x8fb8ff, 1.2, 6, 2);
tvLight.position.set(0, 1.4, 1.9);
scene.add(tvLight);
const frontFill = new THREE.DirectionalLight(0xffe8d0, 0.35);
frontFill.position.set(0, 1.4, 6);
scene.add(frontFill);
scene.add(frontFill.target);
frontFill.target.position.set(0, 1.0, 0);
const stairLightA = new THREE.PointLight(0xffe2b0, 0, 5, 2);
scene.add(stairLightA);
const stairLightB = new THREE.PointLight(0xffe2b0, 0, 5, 2);
scene.add(stairLightB);

// ---------- textures ----------

function makeCanvasTex(w, h, draw, srgb = true) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
}
const wallTex = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#a79a68'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,250,230,0.07)';
    for (let x = 0; x < w; x += 64) ctx.fillRect(x, 0, 22, h);
    for (let row = 0; row < 8; row++) for (let col = 0; col < 8; col++) {
        const big = (row % 2 === 0);
        const fx = col * 32 + (row % 2) * 16 + 8 + (hash(col * 3 + row, 5) - 0.5) * 5;
        const fy = row * 32 + 16 + (hash(row, col * 7 + 1) - 0.5) * 5;
        const pr = big ? 3.6 : 2.3, off = big ? 4.6 : 3.0;
        ctx.fillStyle = big ? 'rgba(112,92,52,0.34)' : 'rgba(112,92,52,0.22)';
        for (let p = 0; p < 4; p++) {
            const a = p * Math.PI / 2 + 0.4;
            ctx.beginPath(); ctx.arc(fx + Math.cos(a) * off, fy + Math.sin(a) * off, pr, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = 'rgba(210,170,90,0.45)';
        ctx.beginPath(); ctx.arc(fx, fy, big ? 2.0 : 1.4, 0, Math.PI * 2); ctx.fill();
    }
});
wallTex.repeat.set(3, 1.5);
const woodTex = makeCanvasTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#7a4a2c'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) {
        const v = 0.5 + 0.5 * Math.sin(y * 0.35 + Math.sin(y * 0.07) * 2.4);
        ctx.fillStyle = `rgba(${40 + v * 60},${22 + v * 30},${8 + v * 16},${0.25 + v * 0.3})`;
        ctx.fillRect(0, y, w, 2);
    }
    ctx.strokeStyle = 'rgba(50,28,14,0.5)'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 7; i++) {
        const y = 24 + i * 34;
        ctx.beginPath(); ctx.moveTo(0, y);
        for (let x = 0; x <= w; x += 32) ctx.lineTo(x, y + Math.sin(x * 0.02 + i * 2.3) * 3);
        ctx.stroke();
    }
});
woodTex.repeat.set(1.6, 1);
const floorTex = noiseTexture({ min: 200, max: 255, scale: 0.05, srgb: true, anisotropy: 8 });
floorTex.repeat.set(4, 3);
const curtainTex = makeCanvasTex(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#c23a28'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#e8853a';
    for (let y = 24; y < h; y += 64) for (let x = (y % 128 === 24 ? 32 : 64); x < w; x += 64) {
        ctx.beginPath(); ctx.ellipse(x, y, 13, 22, 0, 0, Math.PI * 2); ctx.fill();
    }
    for (let x = 0; x < w; x += 3) {
        const sh = 0.13 + 0.24 * (0.5 + 0.5 * Math.sin(x * 0.16));
        ctx.fillStyle = `rgba(60,10,5,${sh})`;
        ctx.fillRect(x, 0, 3, h);
    }
});
const windowTex = makeCanvasTex(256, 320, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#101c3a'); g.addColorStop(1, '#24355e');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#e8eef8';
    ctx.beginPath(); ctx.arc(198, 52, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0d1526';
    [[8, 120, 74, 200], [88, 84, 66, 236], [160, 140, 88, 180]].forEach(([x, y, bw, bh]) => ctx.fillRect(x, y, bw, bh));
    ctx.fillStyle = '#ffd98a';
    for (let i = 0; i < 42; i++) {
        const x = 14 + hash(i, 3) * (w - 28), y = 96 + hash(i, 7) * (h - 120);
        ctx.fillRect(x, y, 7, 10);
    }
});
const pictureTex = makeCanvasTex(256, 160, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#b8d4e8'); g.addColorStop(0.6, '#e8d9b0'); g.addColorStop(1, '#8aa86a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#5a6a4a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 105); ctx.quadraticCurveTo(70, 55, 140, 95); ctx.quadraticCurveTo(200, 120, 256, 80); ctx.stroke();
    ctx.strokeStyle = '#3a4a34'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(20, 160); ctx.quadraticCurveTo(90, 110, 150, 135); ctx.quadraticCurveTo(210, 150, 256, 125); ctx.stroke();
});
function glowTexture(inner, mid) {
    return makeCanvasTex(128, 128, (ctx, w, h) => {
        const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
        g.addColorStop(0, inner); g.addColorStop(0.35, mid); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    });
}
const flameTex = glowTexture('rgba(255,244,210,0.95)', 'rgba(255,170,70,0.40)');
const steamTex = glowTexture('rgba(255,255,255,0.55)', 'rgba(255,255,255,0.18)');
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

// ---------- materials/helpers ----------

const toonGradient = (() => {
    const data = new Uint8Array([140, 200, 255]);
    const tx = new THREE.DataTexture(data, 3, 1, THREE.RedFormat);
    tx.minFilter = THREE.NearestFilter; tx.magFilter = THREE.NearestFilter;
    tx.generateMipmaps = false; tx.needsUpdate = true;
    return tx;
})();
const toonGradientSoft = (() => {
    const data = new Uint8Array([200, 235, 255]);
    const tx = new THREE.DataTexture(data, 3, 1, THREE.RedFormat);
    tx.minFilter = THREE.NearestFilter; tx.magFilter = THREE.NearestFilter;
    tx.generateMipmaps = false; tx.needsUpdate = true;
    return tx;
})();
function std(color, opts = {}) {
    const { roughness, metalness, ...rest } = opts;
    return new THREE.MeshToonMaterial({ color, gradientMap: toonGradient, ...rest });
}
function box(parent, w, h, d, mat, x, y, z) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); parent.add(m); return m;
}
function rbox(parent, w, h, d, r, mat, x, y, z) {
    const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, r), mat);
    m.position.set(x, y, z); parent.add(m); return m;
}
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
function tubeBetween(parent, a, b, r, mat) {
    const dir = new THREE.Vector3().subVectors(b, a); const len = dir.length();
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), mat);
    m.position.copy(a).addScaledVector(dir, 0.5);
    m.quaternion.setFromUnitVectors(V3(0, 1, 0), dir.normalize());
    parent.add(m); return m;
}

const matFloor = std(0x8a5a3a, { map: floorTex });
const matWall = std(0xa89a68, { map: wallTex });
const matWallSide = std(0x7c7050, { map: wallTex });
const matDarkWood = std(0x5a3a26, { roughness: 0.7 });
const matTableWood = std(0xffffff, { map: woodTex });
const matCurtain = new THREE.MeshToonMaterial({ map: curtainTex, gradientMap: toonGradient, side: THREE.DoubleSide });
const matSkin = std(0xf6cf9f, { roughness: 0.65 });
const matHairBrown = std(0x4a2e1e, { roughness: 0.9 });
const matHairBlack = std(0x1c1a20, { roughness: 0.9 });
const matFaceDark = std(0x241a16, { roughness: 0.6 });
const outlineMat = new THREE.MeshBasicMaterial({ color: 0x201612, side: THREE.BackSide });
const OUTLINES = [];
const matWhite = std(0xf4efe4, { roughness: 0.35 });
const matTealDark = std(0x1f3a4a, { roughness: 0.6 });

// ---------- living room set (origin) ----------

const room = new THREE.Group(); scene.add(room);
{
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(9, 7), matFloor);
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 0.6); floor.receiveShadow = true; room.add(floor);
    const rug = new THREE.Mesh(new THREE.CircleGeometry(1.5, 28), std(0x8f4837, { roughness: 1 }));
    rug.rotation.x = -Math.PI / 2; rug.scale.set(1.35, 1, 1); rug.position.set(0, 0.012, 0.7); rug.receiveShadow = true; room.add(rug);
    const blobTexC = makeCanvasTex(128, 128, (ctx2, w2, h2) => {
        const gg = ctx2.createRadialGradient(64, 64, 4, 64, 64, 62);
        gg.addColorStop(0, 'rgba(10,8,10,0.5)'); gg.addColorStop(1, 'rgba(10,8,10,0)');
        ctx2.fillStyle = gg; ctx2.fillRect(0, 0, w2, h2);
    });
    [[0, 0.1, 1.5, 0.9], [-1.18, -0.25, 1.0, 1.3], [1.12, -1.1, 1.0, 1.3]].forEach(([bx, bz, bw, bd]) => {
        const blob = new THREE.Mesh(new THREE.PlaneGeometry(bw, bd), new THREE.MeshBasicMaterial({ map: blobTexC, transparent: true, depthWrite: false, opacity: 0.85 }));
        blob.rotation.x = -Math.PI / 2; blob.position.set(bx, 0.02, bz); room.add(blob);
    });
    box(room, 8.4, 3.4, 0.15, matWall, 0, 1.7, -2.2);
    box(room, 8.4, 0.95, 0.05, std(0x3f6a4a, { roughness: 0.95 }), 0, 0.48, -2.1);
    box(room, 0.15, 3.4, 6.5, matWallSide, -3.4, 1.7, 0.4);
    box(room, 0.15, 3.4, 6.5, matWallSide, 3.4, 1.7, 0.4);
    box(room, 8.4, 0.15, 6.5, std(0xe8dcc4), 0, 3.35, 0.4);
    // window + night view (left of curtain)
    box(room, 1.7, 1.95, 0.08, matDarkWood, -1.7, 2.0, -2.1);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.75), new THREE.MeshBasicMaterial({ map: windowTex }));
    pane.position.set(-1.7, 2.0, -2.05); room.add(pane);
    box(room, 0.06, 1.75, 0.04, matDarkWood, -1.7, 2.0, -2.03);
    box(room, 1.5, 0.06, 0.04, matDarkWood, -1.7, 2.0, -2.03);
    // curtain
    const curtain = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 2.5, 12, 1), matCurtain);
    const cp = curtain.geometry.attributes.position;
    for (let i = 0; i < cp.count; i++) cp.setZ(i, Math.sin(cp.getX(i) * 9) * 0.09);
    curtain.geometry.computeVertexNormals();
    curtain.position.set(-0.95, 1.85, -2.02); room.add(curtain);
    // picture
    box(room, 1.15, 0.78, 0.06, matDarkWood, 1.95, 2.05, -2.12);
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.63), new THREE.MeshBasicMaterial({ map: pictureTex }));
    pic.position.set(1.95, 2.05, -2.08); room.add(pic);
    // hanging lamp
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.7, 6), matFaceDark);
    cord.position.set(0.3, 3.0, 0.4); room.add(cord);
}
const bulbMat = std(0xfff2cf, { emissive: 0xffcf7a, emissiveIntensity: 2.0, roughness: 0.3 });
const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), bulbMat);
bulb.position.set(0.3, 2.62, 0.4); room.add(bulb);
const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.22, 20, 1, true), std(0xe8b45a, { side: THREE.DoubleSide, roughness: 0.7 }));
lampShade.position.set(0.3, 2.72, 0.4); room.add(lampShade);

// table + teapot + bowl
const tableY = 0.74;
box(room, 2.3, 0.08, 0.95, matTableWood, 0, tableY, 0.62);
box(room, 2.3, 0.62, 0.06, std(0x4a6a52, { roughness: 0.9 }), 0, 0.39, 1.06);
[[-1.0, 0.28], [1.0, 0.28], [-1.0, 0.95], [1.0, 0.95]].forEach(([x, z]) => box(room, 0.09, tableY, 0.09, matDarkWood, x, tableY / 2, z));
{
    const pot = new THREE.Group(); pot.position.set(-0.82, tableY + 0.04, 0.78); pot.scale.setScalar(1.35); room.add(pot);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 12), matWhite);
    body.scale.set(1.15, 0.82, 1); body.position.y = 0.10; pot.add(body);
    const potOutline = new THREE.Mesh(body.geometry, outlineMat);
    potOutline.scale.set(1.22, 0.88, 1.06); potOutline.position.y = 0.10; pot.add(potOutline);
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.05, 0.22, 10), matWhite);
    spout.position.set(0.22, 0.14, 0); spout.rotation.z = -0.9; pot.add(spout);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.045, 12), matTealDark);
    lid.position.y = 0.235; pot.add(lid);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.12, 0.13, 18), std(0x2a6aa8, { roughness: 0.4 }));
    bowl.position.set(0.85, tableY + 0.105, 0.72); bowl.scale.setScalar(1.25); room.add(bowl);
    for (let i = 0; i < 5; i++) {
        const f = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), std(i % 2 ? 0xf2994a : 0xe8c84a, { roughness: 0.7 }));
        f.position.set(0.85 + (hash(i, 4) - 0.5) * 0.22, tableY + 0.18, 0.72 + (hash(i, 8) - 0.5) * 0.16);
        room.add(f);
    }
}
const steamSprites = [];
for (let i = 0; i < 3; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0.3, depthWrite: false }));
    sp.position.set(-0.38, tableY + 0.35, 0.62);
    room.add(sp); steamSprites.push(sp);
}
// chair back behind kid
box(room, 0.62, 0.75, 0.07, matDarkWood, 0, 0.72, -0.42);

// ---------- big-head character builder ----------

function bigPerson({ shirt = 0x3a7bd5, pants = 0x333a44, skin = 0xf6cf9f, hair = 0x4a2e1e, scale = 0.85, capColor = null, hairStyle = 'bob' } = {}) {
    const g = new THREE.Group(); scene.add(g);
    const addOutline = (mesh, s = 1.05) => { const o = new THREE.Mesh(mesh.geometry, outlineMat); o.scale.setScalar(s); o.userData.isOutline = true; mesh.add(o); OUTLINES.push(o); return o; };
    const matShirt = std(shirt, { roughness: 0.85 });
    const matPants = std(pants, { roughness: 0.9 });
    const matSkinL = std(skin, { roughness: 0.65 });
    const matHairL = std(hair, { roughness: 0.9 });
    matSkinL.gradientMap = toonGradientSoft; matHairL.gradientMap = toonGradientSoft;
    const legs = [-0.11, 0.11].map(lx => {
        const pivot = new THREE.Group(); pivot.position.set(lx, 0.52, 0); g.add(pivot);
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.05, 0.52, 10), matPants);
        leg.position.y = -0.26; pivot.add(leg); addOutline(leg, 1.12);
        box(pivot, 0.15, 0.07, 0.26, matFaceDark, 0, -0.485, 0.05);
        return { pivot, side: lx < 0 ? -1 : 1 };
    });
    const torsoMesh = rbox(g, 0.54, 0.62, 0.34, 0.1, matShirt, 0, 0.85, 0);
    addOutline(torsoMesh, 1.045);
    const arms = [-1, 1].map(side => {
        const pivot = new THREE.Group(); pivot.position.set(side * 0.31, 1.08, 0); g.add(pivot);
        const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.034, 0.3, 4, 8), matSkinL);
        upper.position.y = -0.19; pivot.add(upper); addOutline(upper, 1.15);
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), matSkinL);
        hand.position.y = -0.42; pivot.add(hand);
        return { pivot, hand, side };
    });
    const headPivot = new THREE.Group(); headPivot.position.y = 1.22; g.add(headPivot);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 18), matSkinL);
    head.position.y = 0.22; head.scale.set(1.18, 0.92, 0.95); headPivot.add(head); addOutline(head, 1.05);
    const hairSides = new THREE.Group(); headPivot.add(hairSides);
    let hairCap = null;
    if (hairStyle === 'bob' && capColor === null) {
        // One unified hair piece: flows from the crown, down both sides past
        // the jaw, and down the back of the neck to the upper back â€” a single
        // continuous mesh with no separate plates stuck on the head.
        const hairGeo = [];
        const hairPart = (geo, pos, rot, scl) => {
            const m = new THREE.Matrix4();
            m.compose(
                pos,
                rot ? new THREE.Quaternion().setFromEuler(rot) : new THREE.Quaternion(),
                scl || new THREE.Vector3(1, 1, 1)
            );
            geo.applyMatrix4(m);
            hairGeo.push(geo);
        };
        // Crown + back-of-head cap flows down toward the neck.
        hairPart(
            new THREE.SphereGeometry(0.375, 24, 16, 0, Math.PI * 2, 0, 1.05),
            new THREE.Vector3(0, 0.22, 0),
            new THREE.Euler(0, 0, 0),
            new THREE.Vector3(1.18, 0.95, 0.98)
        );
        // Sides: temples -> jaw -> shoulders, one continuous taper.
        const sideGeo = new THREE.CylinderGeometry(0.17, 0.085, 0.66, 12, 1);
        [-1, 1].forEach(sd => {
            hairPart(sideGeo.clone(), new THREE.Vector3(sd * 0.33, 0.06, -0.02), new THREE.Euler(0.18, 0, sd * 0.28));
        });
        // Back: head -> down the neck -> upper back.
        hairPart(
            new THREE.CylinderGeometry(0.30, 0.14, 0.70, 12, 1),
            new THREE.Vector3(0, 0.06, -0.24),
            new THREE.Euler(0.42, 0, 0)
        );
        const hair = new THREE.Mesh(mergeGeometries(hairGeo), matHairL);
        headPivot.add(hair);
        addOutline(hair, 1.04);
    } else {
        hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.365, 24, 12, 0, Math.PI * 2, 0, hairStyle === 'bob' ? 1.05 : 1.15), matHairL);
        hairCap.position.y = 0.22; hairCap.scale.set(1.18, 0.95, 0.98); headPivot.add(hairCap); addOutline(hairCap, 1.04);
    }
    hairSides.visible = hairStyle === 'bob' && capColor === null;
    if (capColor !== null) {
        const matCap = std(capColor, { roughness: 0.8 });
        const crown = new THREE.Mesh(new THREE.SphereGeometry(0.365, 20, 10, 0, Math.PI * 2, 0, 1.05), matCap);
        crown.position.y = 0.235; headPivot.add(crown);
        const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.025, 16), matCap);
        brim.position.set(0, 0.42, 0.3); brim.scale.set(1, 1, 1.3); headPivot.add(brim);
        if (hairCap) hairCap.visible = false;
    }
    const eyeArcGeo = new THREE.TorusGeometry(0.045, 0.011, 8, 16, Math.PI);
    const eyeArcs = [-0.13, 0.13].map(ex => {
        const e = new THREE.Mesh(eyeArcGeo, matFaceDark);
        e.position.set(ex, 0.26, 0.305); headPivot.add(e); return e;
    });
    const eyeGeo = new THREE.SphereGeometry(0.032, 10, 8);
    const eyes = [-0.13, 0.13].map(ex => {
        const e = new THREE.Mesh(eyeGeo, matFaceDark);
        e.position.set(ex, 0.26, 0.30); e.scale.set(0.75, 1.25, 0.5); headPivot.add(e); return e;
    });
    const browGeo = new THREE.TorusGeometry(0.058, 0.010, 8, 16, Math.PI * 0.8);
    const browL = new THREE.Mesh(browGeo, matFaceDark); browL.position.set(-0.13, 0.36, 0.285); browL.rotation.z = 0.31; headPivot.add(browL);
    const browR = new THREE.Mesh(browGeo, matFaceDark); browR.position.set(0.13, 0.36, 0.285); browR.rotation.z = 0.31; headPivot.add(browR);
    const mouthO = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), matFaceDark);
    mouthO.position.set(0, 0.10, 0.30); mouthO.scale.set(0.001, 0.001, 0.5); mouthO.visible = false; headPivot.add(mouthO);
    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 8, 20, Math.PI), matFaceDark);
    smile.position.set(0, 0.13, 0.31); smile.rotation.z = Math.PI; headPivot.add(smile);
    g.scale.setScalar(scale);
    return { group: g, headPivot, eyes, eyeArcs, browL, browR, mouthO, smile, arms, legs };
}

const kid = bigPerson({ shirt: 0x3a86d8, pants: 0x2a3a55, hair: 0x4a2e1e, scale: 0.85 });
kid.group.position.set(0, -0.05, 0);
kid.arms.forEach(a => { a.pivot.rotation.x = -0.85; }); // hands resting toward table

const parents = new THREE.Group(); scene.add(parents);
const mom = bigPerson({ shirt: 0xc8546a, pants: 0x4a3a55, hair: 0x2a1a12, scale: 1.02 });
mom.group.position.set(-1.18, 0, -0.25); mom.group.rotation.y = 0.35; parents.add(mom.group);
const dad = bigPerson({ shirt: 0x5a6a7d, pants: 0x33393f, capColor: 0x33506e, scale: 1.06 });
dad.group.position.set(1.12, 0, -1.1); dad.group.rotation.y = -0.35; parents.add(dad.group);
// candles in parents' near hands
function addCandle(person) {
    const arm = person.arms[1];
    const cg = new THREE.Group(); cg.position.set(0, -0.48, 0.04); arm.pivot.add(cg);
    const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.16, 10), std(0xf2e8ce, { roughness: 0.5 }));
    cg.add(wax);
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.95 }));
    flame.scale.set(0.16, 0.24, 1); flame.position.y = 0.16; cg.add(flame);
    return flame;
}
mom.arms[1].pivot.rotation.x = -1.15;
dad.arms[1].pivot.rotation.x = -1.15;
const candleFlames = [addCandle(mom), addCandle(dad)];

// boyfriend: present only in final act (15s+), she explains the dream to him
const boyfriend = bigPerson({ shirt: 0x6a8a4a, pants: 0x3a3348, hair: 0x1c1a20, scale: 1.0, capColor: 0xd8c84a });
boyfriend.group.position.set(0.72, 0, 0.15);
boyfriend.group.rotation.y = -0.55;
boyfriend.group.visible = false;
scene.add(boyfriend.group);
const candleLight = new THREE.PointLight(0xffc36b, 0, 5, 2);
candleLight.position.set(0, 1.5, -0.4); scene.add(candleLight);

// ---------- stairwell set (x â‰ˆ 9.5) ----------

const stairSet = new THREE.Group(); scene.add(stairSet);
const SX = 9.5;
{
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(6, 7), std(0x4a5566, { map: floorTex }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(SX, 0, 0.6); floor.receiveShadow = true; stairSet.add(floor);
    box(stairSet, 6, 3.6, 0.15, std(0x5a6273, { map: wallTex }), SX, 1.8, -2.4);
    box(stairSet, 0.15, 3.6, 7, std(0x4c5462, { map: wallTex }), SX - 2.6, 1.8, 0.4);
    for (let i = 0; i < 6; i++) {
        box(stairSet, 2.3, 0.18 * (i + 1), 0.44, std(0x6a7284, { roughness: 0.9 }), SX - 0.6, 0.09 * (i + 1), -0.4 - i * 0.44);
    }
    tubeBetween(stairSet, V3(SX - 1.65, 0.85, 0.35), V3(SX - 1.65, 2.0, -2.3), 0.035, matDarkWood);
    // boots on mat by the wall (foreground detail)
    const mat2 = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.7), std(0x7a4a3a, { roughness: 1 }));
    mat2.rotation.x = -Math.PI / 2; mat2.position.set(SX + 1.35, 0.015, 0.9); stairSet.add(mat2);
    [-0.14, 0.14].forEach(bx => {
        box(stairSet, 0.16, 0.09, 0.34, matFaceDark, SX + 1.35 + bx, 0.06, 0.9);
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.3, 10), matFaceDark);
        shaft.position.set(SX + 1.35 + bx, 0.22, 0.78); stairSet.add(shaft);
    });
}

function stairAdult(x, z, y, coatColor) {
    const p = bigPerson({ shirt: coatColor, pants: 0x2c3138, hair: 0x1c1a20, scale: 1.08, hairStyle: 'short' });
    stairSet.remove(p.group); scene.add(p.group);
    p.group.position.set(x, y, z);
    // uniform details: belt + buttons
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.09, 0.37), matFaceDark);
    belt.position.y = 0.72; p.group.add(belt);
    for (let i = 0; i < 3; i++) {
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), matFaceDark);
        b.position.set(0, 0.98 - i * 0.16, 0.19); p.group.add(b);
    }
    // flashlight in near hand
    const arm = p.arms[1];
    arm.pivot.rotation.x = -0.95;
    const torch = new THREE.Group(); torch.position.set(0, -0.5, 0.06); arm.pivot.add(torch);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.22, 10), matFaceDark);
    tube.rotation.x = Math.PI / 2; torch.add(tube);
    const faceMat = std(0xfff6d8, { emissive: 0xffdf9a, emissiveIntensity: 3.2, roughness: 0.3 });
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.05, 12), faceMat);
    lens.position.z = 0.115; torch.add(lens);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.9 }));
    glow.scale.setScalar(0.95); glow.position.z = 0.16; torch.add(glow);
    const light = new THREE.PointLight(0xffe2b0, 2.2, 4.5, 2);
    light.position.set(0, 0, 0.3); torch.add(light);
    p.eyeArcs.forEach(e => { e.visible = false; });
    return { person: p, baseY: y, baseZ: z, light };
}
const stairA = stairAdult(SX - 0.35, -0.4 - 3 * 0.44, 0.18 * 4, 0x33455c);
const stairB = stairAdult(SX - 1.05, -0.4 - 5 * 0.44, 0.18 * 6, 0x2c3e52);
stairLightA.copy ? null : null;
stairA.light.intensity = 2.2; stairB.light.intensity = 2.2;

// world group used by bigPerson (already added via scene in builder)
scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
room.traverse(o => { if (o.isMesh) o.castShadow = false; });
stairSet.traverse(o => { if (o.isMesh) o.castShadow = false; });
[kid, mom, dad, boyfriend].forEach(p => p.group.traverse(o => { if (o.isMesh) { o.castShadow = true; } }));

// ink outlines on furniture/props (characters already outlined in builder)
const propTargets = [];
scene.traverse(o => {
    if (o.isMesh && o.geometry && o.geometry.type === 'BoxGeometry' && !o.userData.isOutline) {
        const gp = o.geometry.parameters;
        if (gp && gp.width < 2.6 && gp.height < 2.6 && !o.children.some(c => c.userData.isOutline)) propTargets.push(o);
    }
});
propTargets.forEach(m => {
    const o = new THREE.Mesh(m.geometry, outlineMat);
    o.scale.setScalar(1.05); o.userData.isOutline = true; m.add(o); OUTLINES.push(o);
});
moebius.prepareScene(scene);

// ---------- shots ----------

const SHOTS = [
    { from: 0, to: 3.2, fov: 41, keys: [
        { at: 0, pos: V3(-0.6, 1.66, 4.1), look: V3(-0.5, 1.06, -0.3), fov: 42, ease: 'out' },
        { at: 1.5, pos: V3(-0.22, 1.52, 3.55), look: V3(-0.18, 1.03, -0.2), fov: 40, ease: 'inOut' },
        { at: 3.2, pos: V3(0.08, 1.44, 3.15), look: V3(0, 1.0, -0.1), fov: 39 }
    ]},
    { from: 3.2, to: 4.6, pos: V3(0.12, 1.29, 1.95), look: V3(0, 1.15, 0), fov: 36, push: 0.05, ease: 'out' },
    { from: 4.6, to: 7.2, fov: 40, keys: [
        { at: 0, pos: V3(SX - 0.15, 0.95, 2.3), look: V3(SX - 0.7, 1.05, -1.4), fov: 42, ease: 'out' },
        { at: 0.5, pos: V3(SX - 0.55, 0.78, 1.05), look: V3(SX - 0.7, 0.98, -1.5), fov: 40, ease: 'inOut' },
        { at: 2.6, pos: V3(SX - 0.85, 0.85, 0.75), look: V3(SX - 0.85, 1.02, -1.7), fov: 40 }
    ]},
    { from: 7.2, to: 9.0, fov: 44, keys: [
        { at: 0, pos: V3(-1.3, 2.0, 5.6), look: V3(-0.4, 1.0, -0.4), fov: 44, ease: 'out' },
        { at: 1.8, pos: V3(0.35, 1.85, 5.3), look: V3(0.15, 1.0, -0.3), fov: 43 }
    ]},
    { from: 9.0, to: 15.0, pos: V3(0.1, 1.27, 2.15), look: V3(0, 1.13, 0), fov: 36, push: 0.08, ease: 'inOut' },
    // final act: she turns from the pond to her boyfriend and explains
    { from: 15.0, to: 20.0, fov: 42, keys: [
        { at: 0, pos: V3(-0.35, 1.5, 4.3), look: V3(0.35, 1.05, 0), fov: 43, ease: 'out' },
        { at: 5.0, pos: V3(0.1, 1.42, 3.6), look: V3(0.35, 1.08, 0), fov: 41 }
    ]}
];

const CAPTIONS = [
    [0.25, 1.1, 'SHE SAID'], [1.1, 2.0, 'DON’T LOOK DOWN'], [2.0, 3.2, 'SO I LOOKED'],
    [3.2, 4.6, 'A BLACK FACE'], [4.6, 5.8, 'WITH SHINING EYES'], [5.8, 7.2, 'IT LOOKED LIKE ME'],
    [7.2, 8.4, 'THEN IT MELTED'], [8.4, 9.8, 'INTO WATER'], [9.8, 11.2, 'I WAS LOOKING INTO A POND'],
    [11.2, 13.0, 'I DREAMED ABOUT THAT NIGHT'], [13.0, 15.0, 'THAT’S WHEN I WOKE UP'],
    [15.0, 16.4, 'THAT NIGHT I TOLD HIM'], [16.4, 17.8, 'I SAW MY OWN FACE IN THE WATER'],
    [17.8, 18.9, 'THAT’S THE NIGHT I LOST MY MOM'], [18.9, 20.0, 'I LOST MY PARENTS.']
];

// ---------- pose: pure function of time ----------

function descend(p, stepH, stepD) {
    const total = p * 2;
    const whole = Math.floor(total);
    const f = total - whole;
    return (whole + sstep(f)) ;
}

let currentShotFrom = 0;
let lastCamPos = null;
let lastT = null;

function poseAt(t) {
    // expression weights (on twos: character time held at 12fps, camera smooth)
    const ct = Math.floor(t * 12) / 12;
    const happy = 1 - ramp(ct, 3.05, 3.35);
    const shock = ramp(ct, 3.25, 3.6) * (1 - ramp(ct, 4.35, 4.9));
    const laugh = ramp(ct, 7.3, 7.85) * (1 - ramp(ct, 9.55, 10));
    const neutral = clamp01(1 - Math.max(happy, shock, laugh));

    // kid
    const bob = Math.abs(Math.sin(ct * 5.2)) * 0.018 * happy + Math.abs(Math.sin(ct * 8.5)) * 0.03 * laugh;
    kid.group.position.y = -0.05 + bob;
    kid.headPivot.rotation.x = -0.38 * shock + Math.sin(ct * 2.2) * 0.035 * happy + Math.sin(ct * 9) * 0.03 * laugh;
    kid.headPivot.rotation.z = 0.09 * shock + Math.sin(ct * 1.3) * 0.02;
    kid.headPivot.rotation.y = Math.sin(ct * 0.8) * 0.08 * (1 - shock);
    const ovalAmt = clamp01(neutral + shock);
    kid.eyes.forEach(e => e.scale.set(0.75 * (1 + shock * 0.3), 1.25 * ovalAmt + 0.001, 0.5));
    kid.eyeArcs.forEach(e => { const s = Math.max(0.001, happy + laugh); e.scale.set(s, s, 1); e.visible = s > 0.05; });
    kid.browL.position.y = kid.browL.userData.y0 !== undefined ? kid.browL.userData.y0 : 0.36;
    kid.browL.position.y = 0.36 + 0.05 * shock;
    kid.browR.position.y = 0.36 + 0.034 * shock;
    kid.browL.rotation.z = 0.05 + 0.4 * shock;
    kid.browR.rotation.z = -0.05 - 0.32 * shock;
    kid.mouthO.scale.set(Math.max(0.001, 0.9 * shock), Math.max(0.001, 1.3 * shock), 0.5);
    kid.mouthO.visible = shock > 0.04;
    kid.smile.visible = (happy > 0.25 || laugh > 0.25) && shock < 0.4;
    kid.smile.scale.setScalar(1 + 0.25 * laugh);
    kid.arms.forEach(a => { a.pivot.rotation.x = -0.85 - 0.25 * shock + Math.sin(ct * 5.2 + a.side) * 0.05 * happy; });

    // room lights flicker 3.2â€“4.5
    // final act (15s+): she turns to her boyfriend and explains; he listens, then reacts
    parents.visible = t >= 7.15 && t < 15.0;
    boyfriend.group.visible = t >= 15.0;
    const tell = ramp(ct, 15.0, 15.45) * (1 - ramp(ct, 19.6, 20.0));
    if (tell > 0.01) {
        const sad = ramp(ct, 17.8, 18.4);
        kid.headPivot.rotation.y = 0.38 * tell;
        kid.headPivot.rotation.x = -0.05 * tell + 0.10 * sad;
        kid.headPivot.rotation.z = 0.07 * tell + 0.05 * sad;
        kid.browL.position.y = 0.36 - 0.015 * sad; kid.browR.position.y = 0.36 - 0.015 * sad;
        kid.browL.rotation.z = 0.05 + 0.22 * sad; kid.browR.rotation.z = -0.05 - 0.22 * sad;
        const talking = (t > 15.4 && t < 19.4) ? (0.35 + 0.65 * Math.abs(Math.sin(ct * 7.5))) : 0;
        kid.mouthO.visible = talking > 0.25 && sad < 0.7;
        kid.mouthO.scale.set(Math.max(0.001, 0.45 * talking), Math.max(0.001, 0.8 * talking), 0.5);
        kid.smile.visible = false;
        kid.eyes.forEach(e => e.scale.set(0.75, 1.25 * (1 - 0.25 * sad), 0.5));
        const nod = ramp(ct, 17.9, 18.3) * (1 - ramp(ct, 19.0, 19.6));
        boyfriend.headPivot.rotation.y = -0.30 * tell;
        boyfriend.headPivot.rotation.x = 0.06 * tell + 0.14 * nod;
        boyfriend.headPivot.rotation.z = -0.08 * tell;
        boyfriend.browL.visible = false; boyfriend.browR.visible = false; // cap brim covers brows; nod/tilt carries reaction
        boyfriend.mouthO.visible = false; boyfriend.smile.visible = false;
        boyfriend.eyes.forEach(e => e.scale.set(0.75, 1.0, 0.5));
        boyfriend.group.position.y = Math.sin(ct * 1.9) * 0.008;
    }

    const flickWindow = ramp(t, 3.2, 3.35) * (1 - ramp(t, 4.2, 4.55));
    const flick = hash(Math.floor(t * 18), 9) > 0.38 ? 1 : 0.18;
    const lightLevel = Math.max(0.45, lerp(1, flick, flickWindow));
    hemi.intensity = 1.15 * lightLevel;
    keyLight.intensity = 1.5 * lightLevel;
    bulbMat.emissiveIntensity = 2.0 * lightLevel;
    tvLight.intensity = (1.1 + 0.5 * Math.abs(Math.sin(t * 11.3) * Math.sin(t * 3.1))) * (t < 3.2 || t > 7.2 ? 1 : 0.3);

    // steam cycles
    steamSprites.forEach((sp, i) => {
        const ph = (t * 0.45 + i / 3) % 1;
        sp.position.y = tableY + 0.30 + ph * 0.5;
        sp.position.x = -0.45 + Math.sin((t + i) * 2.1) * 0.03;
        sp.scale.setScalar(0.14 + ph * 0.3);
        sp.material.opacity = (1 - ph) * 0.32;
    });

    // parents enter for the reveal
    parents.visible = t >= 7.15 && t < 15.0;
    [mom, dad].forEach((p, i) => {
        p.headPivot.rotation.x = -0.12 + Math.sin(ct * 1.8 + i * 2) * 0.03;
        p.headPivot.rotation.z = i === 0 ? 0.10 : -0.06;
        p.eyes.forEach(e => e.scale.set(0.001, 0.001, 0.5)); p.eyeArcs.forEach(e => { e.visible = true; e.scale.set(1, 1, 1); });
        p.smile.visible = true;
        p.group.position.y = Math.abs(Math.sin(ct * 2.4 + i * 1.7)) * 0.012;
    });
    const candleFlick = 0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 4.7);
    candleFlames.forEach((f, i) => { f.material.opacity = candleFlick; f.scale.set(0.42 * candleFlick, 0.58 * (1.7 - candleFlick), 1); });
    candleLight.intensity = (t >= 7.15 ? 5.0 * candleFlick : 0);

    // stair adults descend two steps during their shot, then freeze-pose hold
    const sp = ramp(t, 4.6, 7.2);
    const dSteps = descend(sp, 0.18, 0.44);
    [stairA, stairB].forEach((rec, i) => {
        const delay = i * 0.04;
        const dd = descend(ramp(ct, 4.6 + delay, 7.2), 0.18, 0.44);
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
        rec.person.group.visible = t >= 4.55;
        rec.light.intensity = 3.2 * (0.9 + 0.1 * Math.sin(t * 9 + i * 3));
    });

    // hand-drawn boil: outlines jitter per held frame (12fps), seeded deterministic
    const holdF = Math.floor(t * 12);
    OUTLINES.forEach((o, i) => { o.position.x = (hash(holdF, i * 3.7) - 0.5) * 0.007; o.position.y = (hash(i * 1.3, holdF) - 0.5) * 0.007; });

    // camera: keyframed shots (nobiurbhai timing law + vidarc ease-out hook) + impact punch
    const shot = SHOTS.find(s => t >= s.from && t < s.to) || SHOTS[SHOTS.length - 1];
    const shotAge = t - shot.from;
    currentShotFrom = shot.from;
    const easeBy = (name, u) => name === 'out' ? 1 - Math.pow(1 - u, 3) : (name === 'linear' ? u : sstep(u));
    let camPos, camLook, camFov;
    if (shot.keys) {
        let ki = 0;
        while (ki < shot.keys.length - 2 && shotAge > shot.keys[ki + 1].at) ki++;
        const k0 = shot.keys[ki], k1 = shot.keys[ki + 1];
        const ku = clamp01((shotAge - k0.at) / Math.max(0.001, k1.at - k0.at));
        const ke = easeBy(k0.ease || 'inOut', ku);
        camPos = new THREE.Vector3().lerpVectors(k0.pos, k1.pos, ke);
        camLook = new THREE.Vector3().lerpVectors(k0.look, k1.look, ke);
        camFov = lerp(k0.fov, k1.fov, ke);
    } else {
        const lt = clamp01(shotAge / (shot.to - shot.from));
        const prog = easeBy(shot.ease || 'inOut', lt);
        const dolly = 1 - shot.push * prog;
        camLook = shot.look;
        camPos = new THREE.Vector3().copy(shot.look).addScaledVector(new THREE.Vector3().copy(shot.pos).sub(shot.look), dolly);
        camFov = shot.fov;
    }
    camera.position.copy(camPos);
    camera.position.x += Math.sin(t * 0.5) * 0.03;
    camera.position.y += Math.sin(t * 0.7 + 1) * 0.02;
    // impact punch + shake on shock/stairs entries (decaying ~0.35s)
    const punchAmt = (shot.from === 3.2 || shot.from === 4.6) ? Math.exp(-shotAge * 6) : 0;
    if (punchAmt > 0.02) {
        camera.position.x += Math.sin(t * 85) * 0.035 * punchAmt;
        camera.position.y += Math.cos(t * 97) * 0.028 * punchAmt;
        camFov -= 5 * punchAmt;
    }
    camera.lookAt(camLook);
    if (Math.abs(camera.fov - camFov) > 0.01) { camera.fov = camFov; camera.updateProjectionMatrix(); }
}

// ---------- composite + captions ----------

function renderAt(t) {
    poseAt(t);
    let camSpeed = 0;
    if (lastCamPos && lastT !== null) { const dt = t - lastT; if (dt > 0.001 && dt < 0.1) camSpeed = camera.position.distanceTo(lastCamPos) / dt; }
    lastCamPos = camera.position.clone(); lastT = t;
    moebius.setDynamic({ speed: camSpeed, acceleration: 0, time: t });
    moebius.render();
    outCtx.clearRect(0, 0, WIDTH, HEIGHT);
    outCtx.drawImage(renderer.domElement, 0, 0);

    // Dream reveal: black face w/ shining eyes -> morphs into HER face -> melts into pond water.
    if (t >= 3.2 && t < 9.8) {
        const morph = ramp(t, 5.8, 7.2);                    // black -> her face ("it looked like me")
        const melt = clamp01((t - 7.2) / 2.6);              // her face -> water
        const face = 1 - melt * melt;
        const cx = WIDTH * 0.5, cy = HEIGHT * 0.47, r = 92 * (1 - 0.18 * melt);
        const lerpC = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;
        const skin = lerpC([5, 5, 9], [242, 199, 155], morph); // black -> her skin
        outCtx.save();
        outCtx.globalAlpha = 0.95 * face;
        outCtx.fillStyle = skin;
        outCtx.beginPath(); outCtx.arc(cx, cy, r, 0, Math.PI * 2); outCtx.fill();
        // her hair grows over the crown as she becomes herself
        if (morph > 0.05) {
            outCtx.fillStyle = '#4a2e1e'; outCtx.globalAlpha = 0.95 * face * morph;
            outCtx.beginPath(); outCtx.ellipse(cx, cy - r * 0.55, r * 0.98, r * 0.62 * morph, 0, Math.PI, Math.PI * 2); outCtx.fill();
            outCtx.beginPath(); outCtx.ellipse(cx - r * 0.87, cy - r * 0.2, r * 0.16, r * 0.5 * morph, 0, 0, Math.PI * 2); outCtx.fill();
            outCtx.beginPath(); outCtx.ellipse(cx + r * 0.87, cy - r * 0.2, r * 0.16, r * 0.5 * morph, 0, 0, Math.PI * 2); outCtx.fill();
        }
        // shining eyes fade INTO her dark eyes (same positions)
        const shine = 1 - morph;
        outCtx.globalAlpha = 1;
        if (shine > 0.03) {
            outCtx.fillStyle = '#e9f4ff'; outCtx.shadowColor = '#8bd7ff'; outCtx.shadowBlur = 24 * shine;
            outCtx.beginPath(); outCtx.ellipse(cx - 29, cy - 8, 10, 18, 0, 0, Math.PI * 2); outCtx.fill();
            outCtx.beginPath(); outCtx.ellipse(cx + 29, cy - 8, 10, 18, 0, 0, Math.PI * 2); outCtx.fill();
            outCtx.shadowBlur = 0;
        }
        if (morph > 0.25) { // her eyes, brows, small mouth
            const a = face * (morph - 0.25) / 0.75;
            outCtx.globalAlpha = a; outCtx.fillStyle = '#241a16';
            outCtx.beginPath(); outCtx.ellipse(cx - 29, cy - 8, 8, 14, 0, 0, Math.PI * 2); outCtx.fill();
            outCtx.beginPath(); outCtx.ellipse(cx + 29, cy - 8, 8, 14, 0, 0, Math.PI * 2); outCtx.fill();
            outCtx.fillRect(cx - 42, cy - 30, 26, 5); outCtx.fillRect(cx + 16, cy - 30, 26, 5);
            outCtx.beginPath(); outCtx.ellipse(cx, cy + 34, 7, 10, 0, 0, Math.PI * 2); outCtx.fill();
        }
        // melt: face sags into drips before dissolving
        if (melt > 0.03) {
            outCtx.globalAlpha = melt * 0.8; outCtx.fillStyle = skin;
            for (let i = 0; i < 7; i++) {
                const dx = cx - 66 + i * 22, len = melt * (50 + (i % 3) * 22);
                outCtx.beginPath(); outCtx.ellipse(dx, cy + r * 0.7 + len * 0.5, 9, len * 0.5, 0, 0, Math.PI * 2); outCtx.fill();
            }
        }
        outCtx.restore();
        if (t >= 7.2) {
            const water = clamp01((t - 7.2) / 2.6);
            outCtx.save(); outCtx.globalAlpha = water * 0.75; outCtx.strokeStyle = '#75c9e8'; outCtx.lineWidth = 4;
            for (let i = 0; i < 5; i++) {
                const rr = 45 + i * 30 + water * 100;
                outCtx.beginPath(); outCtx.ellipse(cx, cy + 110, rr, rr * 0.24, 0, 0, Math.PI * 2); outCtx.stroke();
            }
            outCtx.restore();
        }
    }

    const v = outCtx.createRadialGradient(WIDTH * 0.5, HEIGHT * 0.42, WIDTH * 0.4, WIDTH * 0.5, HEIGHT * 0.48, HEIGHT * 0.75);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(8,6,18,0.28)');
    outCtx.fillStyle = v; outCtx.fillRect(0, 0, WIDTH, HEIGHT);
    outCtx.globalAlpha = 0.18;
    for (let y = 0; y < HEIGHT; y += 180) for (let x = 0; x < WIDTH; x += 180) outCtx.drawImage(grainCanvas, x, y);
    outCtx.globalAlpha = 1;

    // whip-transition smear + impact flash on shot entries (vidarc: whip hides the cut)
    const shotAgeC = t - currentShotFrom;
    if (currentShotFrom > 0 && shotAgeC < 0.18) {
        const wk = 1 - shotAgeC / 0.18;
        outCtx.globalAlpha = 0.32 * wk;
        outCtx.drawImage(outCanvas, 10 * wk, 0);
        outCtx.drawImage(outCanvas, -7 * wk, 0);
        outCtx.globalAlpha = 1;
    }
    if ((currentShotFrom === 4.6 && shotAgeC < 0.12) || (currentShotFrom === 3.2 && shotAgeC < 0.08)) {
        const fa = (currentShotFrom === 4.6 ? 0.5 : 0.28) * (1 - shotAgeC / 0.12);
        outCtx.fillStyle = `rgba(255,250,240,${fa})`;
        outCtx.fillRect(0, 0, WIDTH, HEIGHT);
    }

    for (const [from, to, text] of CAPTIONS) {
        if (t < from || t > to) continue;
        const age = t - from;
        const a = ramp(t, from, from + 0.1) * (1 - ramp(t, to - 0.12, to));
        if (a <= 0.01) continue;
        const pop = lerp(0.88, 1, sstep(age / 0.12));
        const size = Math.round(58 * pop);
        const y = HEIGHT - 190;
        const g = outCtx.createLinearGradient(0, y - 46, 0, HEIGHT);
        g.addColorStop(0, 'rgba(4,8,14,0)');
        g.addColorStop(1, `rgba(4,8,14,${0.55 * a})`);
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
        outCtx.globalAlpha = a;
        outCtx.drawImage(captionStrip, 0, y - 95, WIDTH, 120);
        outCtx.globalAlpha = 1;
        break;
    }

    const fadeIn = 1 - ramp(t, 0, 0.5);
    const fadeOut = ramp(t, 19.55, 20);
    const fade = Math.max(fadeIn, fadeOut * 0.92);
    if (fade > 0.01) { outCtx.fillStyle = `rgba(2,4,8,${fade})`; outCtx.fillRect(0, 0, WIDTH, HEIGHT); }
}

window.renderFrame = n => { renderAt(Math.min(DURATION - 1 / FPS, Math.max(0, n / FPS))); return true; };
window.NIGHT_DURATION = DURATION; window.NIGHT_FPS = FPS;

try { await document.fonts.load('800 58px Poppins'); } catch (e) {}

if (CAPTURE_FRAME !== null) {
    renderAt(clamp01(CAPTURE_FRAME / (FPS * DURATION)) * DURATION);
    window.NIGHT_READY = true;
} else {
    const t0 = performance.now();
    const loop = now => { renderAt(((now - t0) / 1000) % DURATION); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    window.NIGHT_READY = true;
}



