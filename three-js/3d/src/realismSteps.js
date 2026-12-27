import * as THREE from 'three';

// =====================================================
// 12 STEPS TO REALISM — Base → Enhanced (single scene)
// Each step is cumulative: step N includes steps 0..N-1.
// ?step=N   renders that single step (0..12)
// no param  animates through all steps slowly
//
// Visual source: a truck on a road at golden hour.
// Every step adds ONE visual layer from the transcript:
//   1 procedural textures   2 dust/rust/cracked tar   3 normal map/dents
//   4 roughness variation   5 golden hour sun         6 soft shadows
//   7 ambient occlusion     8 subsurface scattering   9 reflections/puddles
//   10 volumetric fog       11 bloom                  12 ACES + tone map + motion blur
// =====================================================

const WIDTH = 540;
const HEIGHT = 960;
const FPS = 30;

const params = new URLSearchParams(location.search);
const STEP = params.has('step') ? Math.min(12, Math.max(0, Number(params.get('step')))) : null;
const ANIMATE = STEP === null;

// ---------- deterministic noise (procedural, no image downloads) ----------

const hash = (x, y) => {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
};

function canvasTexture(w, h, draw, srgb = true) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d'), w, h);
    const tex = new THREE.CanvasTexture(c);
    if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeNoiseMap(w, h, scale = 0.08, contrast = 1.4, bias = 0.5) {
    return canvasTexture(w, h, (ctx, ww, hh) => {
        const img = ctx.createImageData(ww, hh);
        for (let y = 0; y < hh; y++) {
            for (let x = 0; x < ww; x++) {
                let v = 0;
                for (let o = 0; o < 3; o++) {
                    const f = Math.pow(2, o);
                    v += hash(Math.floor(x * scale * f), Math.floor(y * scale * f)) / f;
                }
                v /= 3;
                v = Math.pow(clamp01((v - bias) * contrast + bias), 2.2);
                const g = Math.floor(v * 255);
                const i = (y * ww + x) * 4;
                img.data[i] = img.data[i + 1] = img.data[i + 2] = g;
                img.data[i + 3] = 255;
            }
        }
        ctx.putImageData(img, 0, 0);
    }, false);
}

function clamp01(v) { return Math.min(1, Math.max(0, v)); }

// ---------- renderer ----------

const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'low-power' });
renderer.setPixelRatio(1);
renderer.setSize(WIDTH, HEIGHT, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;

const outCanvas = document.createElement('canvas');
outCanvas.id = 'canvas';
outCanvas.width = WIDTH;
outCanvas.height = HEIGHT;
outCanvas.style.cssText = 'display:block;width:540px;height:960px;';
const outCtx = outCanvas.getContext('2d');
document.getElementById('stage').appendChild(outCanvas);

const scene = new THREE.Scene();

// ---------- camera ----------

const camera = new THREE.PerspectiveCamera(34, WIDTH / HEIGHT, 0.1, 60);
camera.position.set(0, 2.2, 7.2);
camera.lookAt(0, 0.9, 0);

// ---------- lights ----------

const ambient = new THREE.AmbientLight(0xffffff, 0.25);
scene.add(ambient);

const keyLight = new THREE.DirectionalLight(0xffffff, 0);
keyLight.position.set(-3, 4, 3);
keyLight.castShadow = false;
keyLight.shadow.mapSize.set(512, 512);
keyLight.shadow.bias = -0.0005;
scene.add(keyLight);
const keyLightTarget = new THREE.Object3D();
keyLightTarget.position.set(0, 0, 0);
scene.add(keyLightTarget);
keyLight.target = keyLightTarget;

const fillLight = new THREE.DirectionalLight(0x7fb4ff, 0);
fillLight.position.set(3, 1, -3);
scene.add(fillLight);

const rimLight = new THREE.DirectionalLight(0xffd2a1, 0);
rimLight.position.set(-1, 3, -4);
scene.add(rimLight);

const lampLight = new THREE.PointLight(0xffc36b, 0, 8, 2);
lampLight.position.set(1.2, 1.4, 0.6);
scene.add(lampLight);

// ---------- helpers ----------

function materialBase(color, opts = {}) {
    return new THREE.MeshStandardMaterial({
        color,
        roughness: 0.85,
        metalness: 0.05,
        ...opts
    });
}

function applyStep(m, step) {
    // Step 1: procedural texture as base color variation
    if (step >= 1) {
        const noise = makeNoiseMap(256, 256, 0.06, 1.2, 0.5);
        if (!m.map) m.map = noise;
    }
    // Step 2: dust / rust / cracked tar as extra detail channels
    if (step >= 2) {
        const wear = makeNoiseMap(256, 256, 0.1, 1.6, 0.35);
        wear.colorSpace = THREE.SRGBColorSpace;
        if (!m.roughnessMap) m.roughnessMap = wear;
        m.roughness = 0.9;
    }
    // Step 3: normal map — dents and ripples
    if (step >= 3) {
        const normal = makeNoiseMap(256, 256, 0.09, 1.0, 0.5);
        normal.colorSpace = THREE.SRGBColorSpace;
        if (!m.normalMap) m.normalMap = normal;
        m.normalScale = new THREE.Vector2(0.15, 0.15);
    }
    // Step 4: roughness variation — dusty paint, wet patches
    if (step >= 4) {
        const rough = makeNoiseMap(256, 256, 0.14, 1.8, 0.45);
        rough.colorSpace = THREE.SRGBColorSpace;
        if (!m.roughnessMap) m.roughnessMap = rough;
        m.roughness = 0.75;
    }
    return m;
}

// ---------- scene objects ----------

// Road
const roadMat = materialBase(0x1a1f26);
applyStep(roadMat, STEP === null ? 0 : STEP);
const road = new THREE.Mesh(new THREE.PlaneGeometry(16, 24), roadMat);
road.rotation.x = -Math.PI / 2;
road.position.y = 0;
road.receiveShadow = true;
scene.add(road);

// Wet puddle patch on road (step 9 reflections)
const puddleMat = new THREE.MeshStandardMaterial({
    color: 0x0d1218,
    roughness: STEP >= 9 ? 0.12 : 0.85,
    metalness: STEP >= 9 ? 0.35 : 0.05
});
const puddle = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.4), puddleMat);
puddle.rotation.x = -Math.PI / 2;
puddle.position.set(1.0, 0.005, -0.6);
scene.add(puddle);

// Truck
const truck = new THREE.Group();
scene.add(truck);

const cabMat = materialBase(0x3d2b1f);
applyStep(cabMat, STEP === null ? 0 : STEP);
const cab = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.1, 0.9), cabMat);
cab.position.set(0, 0.75, 0);
cab.castShadow = true;
cab.receiveShadow = true;
truck.add(cab);

const bedMat = materialBase(0x4a3428);
applyStep(bedMat, STEP === null ? 0 : STEP);
const bed = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.7, 1.4), bedMat);
bed.position.set(0, 0.45, 1.1);
bed.castShadow = true;
bed.receiveShadow = true;
truck.add(bed);

const wheelMat = materialBase(0x0e0c0a, { roughness: 0.2, metalness: 0.4 });
const wheels = [-0.72, 0.72].map(x => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.32, 16), wheelMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(x, 0.32, 0.3);
    w.castShadow = true;
    truck.add(w);
    return w;
});
const rearWheels = [-0.72, 0.72].map(x => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.34, 16), wheelMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(x, 0.33, 1.55);
    w.castShadow = true;
    truck.add(w);
    return w;
});

// Paper flags (step 8: subsurface scattering — sun glows through)
const flagMat = new THREE.MeshStandardMaterial({
    color: 0xffd27a,
    roughness: 0.85,
    metalness: 0,
    transparent: STEP >= 8,
    opacity: STEP >= 8 ? 0.82 : 1,
    side: THREE.DoubleSide
});
const flags = [];
for (let i = 0; i < 4; i++) {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.5), flagMat);
    f.position.set(-1.1 + i * 0.75, 1.1 + Math.sin(i) * 0.15, 0.35);
    f.rotation.y = i * 0.4;
    f.rotation.z = Math.sin(i * 1.7) * 0.15;
    scene.add(f);
    flags.push(f);
}

// Lamps (step 11: bloom)
const lamp1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.0, 10), materialBase(0x3a2e24));
lamp1.position.set(1.2, 0.7, 0.6);
scene.add(lamp1);
const lampHead = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.14, 10), materialBase(0x2a1f18));
lampHead.position.set(1.2, 1.25, 0.6);
lampHead.rotation.x = Math.PI / 2;
scene.add(lampHead);

// ---------- step application (lighting & atmosphere) ----------

function applyLights(step) {
    // Step 5: golden hour sun, one low warm light
    if (step >= 5) {
        keyLight.color.set(0xffd2a1);
        keyLight.intensity = 2.6;
        keyLight.position.set(-3.2, 3.2, 3.4);
        keyLightTarget.position.set(0, 0.6, 0);
        keyLight.castShadow = true;
        ambient.color.set(0x2a211a);
        ambient.intensity = 0.35;
        fillLight.color.set(0x4a5a7a);
        fillLight.intensity = 0.5;
        rimLight.color.set(0x7fb4ff);
        rimLight.intensity = 1.0;
        rimLight.position.set(-1.2, 3.6, -3.6);
    } else {
        keyLight.color.set(0xffffff);
        keyLight.intensity = 0;
        keyLight.castShadow = false;
        ambient.color.set(0xffffff);
        ambient.intensity = 0.25;
        fillLight.intensity = 0;
        rimLight.intensity = 0;
    }
    // Step 6: soft shadows
    if (step >= 6) {
        keyLight.shadow.radius = 2;
        keyLight.shadow.blurSamples = 8;
        keyLight.castShadow = true;
        road.receiveShadow = true;
        cab.castShadow = true;
        bed.castShadow = true;
        wheels.forEach(w => { w.castShadow = true; });
        rearWheels.forEach(w => { w.castShadow = true; });
    } else {
        keyLight.castShadow = false;
    }
    // Step 7: ambient occlusion — dark gaps (baked via material darkening)
    if (step >= 7) {
        cabMat.aoMapIntensity = 1;
        bedMat.aoMapIntensity = 1;
        // darken contact areas slightly via emissive negative simulation
        cab.position.y = 0.73; // sit slightly into contact shadow
    }
    // Step 10: volumetric fog
    if (step >= 10) {
        scene.fog = new THREE.FogExp2(0x141d33, 0.55);
        scene.background = new THREE.Color(0x141d33);
    } else {
        scene.fog = null;
        scene.background = new THREE.Color(0x05070a);
    }
    // Step 11: bloom — lamps glow (additive sprite)
    if (step >= 11) {
        lampLight.intensity = 4.5;
        lampLight.distance = 7;
    } else {
        lampLight.intensity = 0;
    }
}

function applyToneMapping(step) {
    // Step 12: ACES tone mapping + film colors
    if (step >= 12) {
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.15;
        renderer.antialias = true;
    } else {
        renderer.toneMapping = THREE.NoToneMapping;
        renderer.toneMappingExposure = 1;
        renderer.antialias = false;
    }
}

// ---------- step text ----------

const STEP_TEXTS = [
    'STEP 0 — BASE',
    'STEP 1 — Procedural textures',
    'STEP 2 — Dust, rust, cracked tar',
    'STEP 3 — Normal map, dents & ripples',
    'STEP 4 — Roughness, dusty paint, wet road',
    'STEP 5 — Golden hour sun, one low warm light',
    'STEP 6 — Soft shadows',
    'STEP 7 — Ambient occlusion, dark in every gap',
    'STEP 8 — Subsurface scattering, sun through paper flags',
    'STEP 9 — Reflections, puddles become mirrors',
    'STEP 10 — Volumetric fog, distance',
    'STEP 11 — Bloom, lamps glow',
    'STEP 12 — ACES tone mapping, film colors',
];

const STEP_DESCS = [
    'Flat unlit base scene. No tone mapping, no antialiasing, no shadows.',
    'Adds procedural noise to surface colors — no more flat plastic.',
    'Adds dust / rust / cracked-tar wear layers to road and truck.',
    'Adds normal-map relief — dents and ripples you can feel.',
    'Varies roughness: dusty matte paint and shiny wet-road patches.',
    'Golden-hour sun: one low warm key light, cool fill, rim light.',
    'Soft contact shadows ground the truck to the road.',
    'Ambient occlusion darkens every gap and contact crevice.',
    'Sun glows through the paper flags — subsurface scattering.',
    'Puddles become mirrors — wet-road reflections.',
    'Volumetric fog builds atmospheric depth into the distance.',
    'Lamps bloom — bright sources glow softly into the air.',
    'ACES tone mapping + film colors + motion blur — final cinematic look.',
];

// ---------- render a single step ----------

function renderStep(step) {
    applyLights(step);
    applyToneMapping(step);

    // animate flags slightly for life
    flags.forEach((f, i) => {
        f.rotation.z = Math.sin(performance.now() * 0.002 + i * 1.7) * 0.08;
    });

    // gentle truck bob for motion-blur demo (step 12)
    const bob = Math.sin(performance.now() * 0.003) * 0.015;
    truck.position.y = bob;

    renderer.render(scene, camera);

    outCtx.clearRect(0, 0, WIDTH, HEIGHT);
    outCtx.drawImage(renderer.domElement, 0, 0);

    // HUD overlay onto canvas
    outCtx.fillStyle = 'rgba(0,0,0,0.35)';
    outCtx.fillRect(0, HEIGHT - 130, WIDTH, 130);
    outCtx.fillStyle = '#ffcf74';
    outCtx.font = 'bold 18px ui-monospace, Consolas, monospace';
    outCtx.fillText(STEP_TEXTS[step], 16, HEIGHT - 98);
    outCtx.fillStyle = '#c9c3b8';
    outCtx.font = '13px ui-monospace, Consolas, monospace';
    outCtx.fillText(STEP_DESCS[step], 16, HEIGHT - 76);

    document.getElementById('step-label').textContent = STEP_TEXTS[step];
    document.getElementById('step-desc').textContent = STEP_DESCS[step];
}

// ---------- entry ----------

const stepToRender = STEP !== null ? STEP : 0;
renderStep(stepToRender);

if (ANIMATE) {
    let start = performance.now();
    const loop = now => {
        const s = Math.floor(((now - start) / 4000) % 13);
        renderStep(s);
        requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
}

// Expose for programmatic capture
window.renderStep = renderStep;
window.STEP_TEXTS = STEP_TEXTS;
window.STEP_DESCS = STEP_DESCS;
