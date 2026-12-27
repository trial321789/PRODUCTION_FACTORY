import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// =====================================================
// CUBOS — "SURPRISE" (5 s / 150 frames @ 30 FPS)
//
// Acting beats follow ANIMATION_BRAIN/MOTION_RECIPES/surprise.md
// and ANIMATION_BIBLE.md (overlap order: eyes -> brows -> head ->
// chest -> arms -> step -> mouth -> moving hold -> recovery).
//
// ?mode=base      = flat ungraded baseline
// ?mode=enhanced  = photorealistic-3d-workflow-SKILL.md treatment
// ?frame=N        = deterministic single-frame capture at N / 30 s
// =====================================================

const WIDTH = 540;
const HEIGHT = 960;
const FPS = 30;
const DURATION = 5;

const params = new URLSearchParams(location.search);
const MODE = params.get('mode') === 'base' ? 'base' : 'enhanced';
const ENHANCED = MODE === 'enhanced';
const CAPTURE_FRAME = params.has('frame') ? Number(params.get('frame')) : null;

// ---------- math / easing (deterministic, no wall-clock randomness) ----------

const clamp01 = v => Math.min(1, Math.max(0, v));
const lerp = (a, b, k) => a + (b - a) * k;
const easeOutCubic = k => 1 - Math.pow(1 - k, 3);
const easeInCubic = k => k * k * k;
const easeInOutSine = k => -(Math.cos(Math.PI * k) - 1) / 2;
const easeOutBack = k => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);
};

// rise from a->b, hold until holdEnd, settle back by end
const beat = (t, a, b, holdEnd, end, ease = easeOutCubic, settle = easeInOutSine) => {
    if (t < a || t > end) return 0;
    if (t < b) return ease(clamp01((t - a) / (b - a)));
    if (t <= holdEnd) return 1;
    return 1 - settle(clamp01((t - holdEnd) / (end - holdEnd)));
};

const smoothPulse = (t, a, b, c, d) =>
    beat(t, a, b, c, d, easeInOutSine, easeInOutSine);

// ---------- procedural texture helpers (generated once) ----------

function canvasTexture(w, h, draw, srgb = true) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d'), w, h);
    const tex = new THREE.CanvasTexture(c);
    if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

// deterministic hash-based noise (no Math.random)
const hash = (x, y) => {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
};

function makeRoughnessTexture() {
    return canvasTexture(128, 128, (ctx, w, h) => {
        const img = ctx.createImageData(w, h);
        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                const n1 = hash(Math.floor(x / 8), Math.floor(y / 8));
                const n2 = hash(x, y);
                const v = Math.floor(185 + n1 * 38 + n2 * 20);
                const i = (y * w + x) * 4;
                img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
                img.data[i + 3] = 255;
            }
        }
        ctx.putImageData(img, 0, 0);
    }, false);
}

function makeContactShadowTexture() {
    return canvasTexture(256, 256, (ctx, w, h) => {
        const g = ctx.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2);
        g.addColorStop(0, 'rgba(8, 10, 18, 0.62)');
        g.addColorStop(0.55, 'rgba(8, 10, 18, 0.26)');
        g.addColorStop(1, 'rgba(8, 10, 18, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
    });
}

function makeGlowTexture() {
    return canvasTexture(128, 128, (ctx, w, h) => {
        const g = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
        g.addColorStop(0, 'rgba(255, 244, 210, 0.95)');
        g.addColorStop(0.28, 'rgba(255, 200, 110, 0.42)');
        g.addColorStop(1, 'rgba(255, 170, 70, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
    });
}

function makeBackdrop() {
    return canvasTexture(540, 960, (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        if (ENHANCED) {
            g.addColorStop(0, '#141d33');
            g.addColorStop(0.48, '#1d2a40');
            g.addColorStop(0.78, '#2b313c');
            g.addColorStop(1, '#1b1d25');
        } else {
            g.addColorStop(0, '#2a2f38');
            g.addColorStop(1, '#2a2f38');
        }
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);

        if (ENHANCED) {
            // warm horizon bloom + faint distant silhouettes for depth
            const sun = ctx.createRadialGradient(w * 0.22, h * 0.62, 10, w * 0.22, h * 0.62, w * 0.9);
            sun.addColorStop(0, 'rgba(255, 187, 112, 0.26)');
            sun.addColorStop(1, 'rgba(255, 187, 112, 0)');
            ctx.fillStyle = sun;
            ctx.fillRect(0, 0, w, h);
            ctx.fillStyle = 'rgba(10, 15, 26, 0.42)';
            ctx.beginPath();
            ctx.moveTo(0, h * 0.82);
            ctx.quadraticCurveTo(w * 0.28, h * 0.72, w * 0.52, h * 0.8);
            ctx.quadraticCurveTo(w * 0.78, h * 0.88, w, h * 0.76);
            ctx.lineTo(w, h);
            ctx.lineTo(0, h);
            ctx.fill();
        }
    });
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
            img.data[i + 3] = 28;
        }
    }
    ctx.putImageData(img, 0, 0);
    return c;
}

// ---------- renderer ----------

const webgl = new THREE.WebGLRenderer({
    antialias: ENHANCED,
    alpha: false,
    preserveDrawingBuffer: true,
    powerPreference: 'low-power'
});
webgl.setPixelRatio(1);
webgl.setSize(WIDTH, HEIGHT, false);
webgl.outputColorSpace = THREE.SRGBColorSpace;
if (ENHANCED) {
    webgl.toneMapping = THREE.ACESFilmicToneMapping;
    webgl.toneMappingExposure = 1.06;
}

const outCanvas = document.createElement('canvas');
outCanvas.id = 'output';
outCanvas.width = WIDTH;
outCanvas.height = HEIGHT;
outCanvas.style.cssText = 'display:block;width:540px;height:960px;';
const outCtx = outCanvas.getContext('2d');
document.getElementById('stage').prepend(outCanvas);
document.getElementById('vignette').style.display = 'none';
document.getElementById('grain').style.display = 'none';
if (ENHANCED) {
    document.getElementById('vignette').style.opacity = '1';
    document.getElementById('grain').style.opacity = '0.28';
    document.getElementById('vignette').style.display = 'block';
    document.getElementById('grain').style.display = 'block';
}

const scene = new THREE.Scene();
scene.background = makeBackdrop();
if (ENHANCED) scene.fog = new THREE.FogExp2(0x232c3c, 0.085);

const camera = new THREE.PerspectiveCamera(38, WIDTH / HEIGHT, 0.1, 40);
camera.position.set(0, 1.22, 5.35);
camera.lookAt(0, 0.82, 0);

// ---------- lighting ----------

if (ENHANCED) {
    scene.add(new THREE.HemisphereLight(0x8eaedb, 0x2a211a, 0.62));
    const key = new THREE.DirectionalLight(0xffd2a1, 2.55);
    key.position.set(-3.2, 4.8, 3.4);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x7fb4ff, 1.15);
    rim.position.set(3.4, 2.8, -2.8);
    scene.add(rim);
    const propLight = new THREE.PointLight(0xffc36b, 3.2, 3.6, 2);
    propLight.position.set(0.78, 1.24, 0.35);
    scene.add(propLight);
} else {
    scene.add(new THREE.AmbientLight(0xffffff, 1.15));
    const flat = new THREE.DirectionalLight(0xffffff, 1.0);
    flat.position.set(0, 3, 5);
    scene.add(flat);
}

// ---------- ground + contact shadow ----------

const groundMat = ENHANCED
    ? new THREE.MeshStandardMaterial({ color: 0x303640, roughness: 0.92, metalness: 0.04 })
    : new THREE.MeshStandardMaterial({ color: 0x5a5f68, roughness: 0.9 });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), groundMat);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.002;
scene.add(ground);

const shadowTex = makeContactShadowTexture();
const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.55, 1.05),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: ENHANCED ? 0.92 : 0.55 })
);
contactShadow.rotation.x = -Math.PI / 2;
contactShadow.position.y = 0.003;
scene.add(contactShadow);

// ---------- CUBOS character (separate parts for overlapping action) ----------

const roughMap = ENHANCED ? makeRoughnessTexture() : null;
const grainCanvas = ENHANCED ? makeGrainCanvas() : null;
const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xe08a52,
    roughness: ENHANCED ? 0.82 : 0.9,
    metalness: 0.02,
    roughnessMap: roughMap
});
const limbMat = new THREE.MeshStandardMaterial({
    color: 0xc97442,
    roughness: ENHANCED ? 0.86 : 0.9,
    metalness: 0.02,
    roughnessMap: roughMap
});
const creamMat = new THREE.MeshStandardMaterial({ color: 0xf6e2c4, roughness: 0.85 });
const darkMat = new THREE.MeshStandardMaterial({ color: 0x1b1520, roughness: 0.32 });
const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfdfaf3, roughness: 0.35 });
const browMat = new THREE.MeshStandardMaterial({ color: 0x3a241d, roughness: 0.85 });
const accentMat = new THREE.MeshStandardMaterial({
    color: 0xffcf74,
    emissive: 0xffa638,
    emissiveIntensity: ENHANCED ? 0.55 : 0.1,
    roughness: 0.35
});

const root = new THREE.Group();
scene.add(root);

// hips / lower origin — feet stay planted; hips lead recoil
const bodyPivot = new THREE.Group();
bodyPivot.position.set(0, 0.34, 0);
root.add(bodyPivot);

const torso = new THREE.Mesh(new RoundedBoxGeometry(0.94, 0.94, 0.82, 3, 0.13), bodyMat);
torso.position.set(0, 0.47, 0);
bodyPivot.add(torso);
if (ENHANCED) torso.castShadow = false; // contact blob is cheaper on UHD 730

// subtle lower panel for silhouette + surface interest (kept clear of the mouth)
const belly = new THREE.Mesh(new RoundedBoxGeometry(0.40, 0.13, 0.035, 2, 0.02), creamMat);
belly.position.set(0, 0.18, 0.415);
bodyPivot.add(belly);

// face pivot sits ON the front surface so head snap rotates around the face,
// not around the cube's base (which would sink the eyes into the torso).
const face = new THREE.Group();
face.position.set(0, 0.56, 0.415);
bodyPivot.add(face);

const eyes = [-1, 1].map(side => {
    const g = new THREE.Group();
    g.position.set(side * 0.21, 0.04, 0.012);
    face.add(g);
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.105, 18, 14), whiteMat);
    sclera.scale.set(1, 1, 0.55);
    g.add(sclera);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 10), darkMat);
    pupil.position.set(0, 0, 0.055);
    pupil.scale.set(1, 1, 0.55);
    g.add(pupil);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), whiteMat);
    glint.position.set(-0.018, 0.022, 0.085);
    pupil.add(glint);
    return { group: g, pupil, side };
});

const brows = [-1, 1].map(side => {
    const g = new THREE.Group();
    g.position.set(side * 0.21, 0.22, 0.025);
    face.add(g);
    const bar = new THREE.Mesh(new RoundedBoxGeometry(0.20, 0.045, 0.045, 2, 0.015), browMat);
    bar.rotation.z = side * -0.08;
    g.add(bar);
    return { group: g, side };
});

const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), darkMat);
mouth.position.set(0, -0.22, 0.022);
mouth.scale.set(0.001, 0.001, 0.001);
face.add(mouth);

// arms: upper + forearm so elbows can bend
const arms = [-1, 1].map(side => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.51, 0.66, 0.02);
    bodyPivot.add(pivot);
    const upper = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.30, 0.16, 2, 0.05), limbMat);
    upper.position.y = -0.14;
    pivot.add(upper);
    const elbow = new THREE.Group();
    elbow.position.y = -0.28;
    pivot.add(elbow);
    const fore = new THREE.Mesh(new RoundedBoxGeometry(0.15, 0.26, 0.15, 2, 0.05), limbMat);
    fore.position.y = -0.12;
    elbow.add(fore);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.10, 12, 10), creamMat);
    hand.position.y = -0.27;
    elbow.add(hand);
    return { pivot, elbow, side };
});

// legs + feet (planted contacts)
const legs = [-1, 1].map(side => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.23, 0.30, 0.02);
    root.add(pivot);
    const leg = new THREE.Mesh(new RoundedBoxGeometry(0.19, 0.22, 0.19, 2, 0.05), limbMat);
    leg.position.y = -0.11;
    pivot.add(leg);
    const foot = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.10, 0.30, 2, 0.04), creamMat);
    foot.position.set(0, -0.25, 0.045);
    pivot.add(foot);
    return { pivot, foot, side };
});

// antenna = loose appendage with delayed, damped follow-through
const antenna = new THREE.Group();
antenna.position.set(0, 0.94, 0);
bodyPivot.add(antenna);
const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.24, 8), browMat);
stem.position.y = 0.12;
antenna.add(stem);
const bobble = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), accentMat);
bobble.position.y = 0.25;
antenna.add(bobble);

// ---------- the unexpected thing (motivation for the reaction) ----------

const propGroup = new THREE.Group();
propGroup.position.set(0.78, 1.24, 0.25);
scene.add(propGroup);
const spark = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.15, 0),
    new THREE.MeshStandardMaterial({
        color: 0xffdf92,
        emissive: 0xffa838,
        emissiveIntensity: ENHANCED ? 1.35 : 0.15,
        roughness: 0.25,
        metalness: 0.15
    })
);
propGroup.add(spark);
const glow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeGlowTexture(),
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    opacity: ENHANCED ? 0.85 : 0.35
}));
glow.scale.setScalar(ENHANCED ? 1.25 : 0.85);
propGroup.add(glow);
const propShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.7, 0.5),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: ENHANCED ? 0.5 : 0.25 })
);
propShadow.rotation.x = -Math.PI / 2;
propShadow.position.set(0.78, 0.004, 0.25);
scene.add(propShadow);

// ---------- acting: pure function of time ----------

function poseAt(t) {
    // always-alive idle layer, interrupted for the 2-frame freeze at 1.00 s
    const freeze = smoothPulse(t, 0.98, 1.00, 1.065, 1.11);
    const alive = 1 - freeze;
    const breath = Math.sin(t * (2 * Math.PI / 2.8)) * 0.018 * alive;
    const sway = Math.sin(t * (2 * Math.PI / 3.7)) * 0.024 * alive;
    const gazeDrift = Math.sin(t * 1.3) * 0.03 * alive;

    // non-periodic blinks: 0.45 s, 2.18 s (recovery), 3.72 s
    let blink = 0;
    for (const bt of [0.45, 2.18, 3.72]) {
        const d = t - bt;
        if (d >= 0 && d < 0.14) blink = Math.max(blink, Math.sin(Math.PI * d / 0.14));
    }

    // attention: eyes lead (0.95 s), head follows 3-4 frames later
    const notice = smoothPulse(t, 0.95, 1.05, 3.4, 4.6, easeOutCubic, easeInOutSine);
    const headTurn = smoothPulse(t, 1.06, 1.18, 3.3, 4.7, easeOutCubic, easeInOutSine);

    // surprise chain (30 FPS frame numbers -> seconds)
    const eyesW = beat(t, 1.00, 1.10, 1.67, 2.20, easeOutCubic);            // 0-3 f
    const browL = beat(t, 1.067, 1.167, 1.70, 2.30, easeOutBack);          // 2-5 f
    const browR = beat(t, 1.10, 1.20, 1.70, 2.30, easeOutBack);            // asymmetric +1 f
    const headSnap = beat(t, 1.10, 1.20, 1.55, 2.40, easeOutBack);         // 3-6 f
    const chest = beat(t, 1.133, 1.267, 1.60, 2.50, easeOutCubic);         // 4-8 f
    const armsOut = beat(t, 1.167, 1.333, 1.67, 2.65, easeOutBack);        // 5-10 f
    const step = beat(t, 1.20, 1.40, 2.25, 3.25, easeOutCubic);            // 6-12 f
    const mouthO = beat(t, 1.267, 1.40, 1.67, 2.30, easeOutBack);          // 8-12 f
    const hold = smoothPulse(t, 1.40, 1.45, 1.62, 1.70);                   // 12-20 f moving hold
    const tremble = hold * Math.sin(t * 46) * 0.012;

    // root = weight shift back + small step, hips lead
    root.position.z = -0.22 * step;
    root.position.y = 0.03 * chest * (1 - step) + 0.015 * breath;
    root.rotation.x = -0.07 * step;

    bodyPivot.position.y = 0.34 + breath - 0.025 * chest + tremble;
    bodyPivot.rotation.x = -0.16 * chest + 0.04 * step;
    bodyPivot.rotation.z = sway + 0.02 * chest;
    bodyPivot.scale.set(1 + breath * 0.6, 1 + breath - 0.045 * chest, 1 + breath * 0.6);

    // face / eyes lead the chain
    const eyeScaleY = (1 - blink * 0.92) * (1 + eyesW * 0.42);
    const eyeScaleX = 1 + eyesW * 0.18;
    for (const e of eyes) {
        e.group.scale.set(eyeScaleX, eyeScaleY, 1);
        e.pupil.position.x = 0.032 * notice + gazeDrift;
        e.pupil.position.y = 0.028 * eyesW;
        e.group.rotation.y = 0.22 * notice;
    }
    brows[0].group.position.y = 0.22 + 0.10 * browL + tremble;
    brows[1].group.position.y = 0.22 + 0.075 * browR - tremble;
    brows[0].group.rotation.z = 0.16 * browL;
    brows[1].group.rotation.z = -0.11 * browR;

    mouth.scale.set(0.85 * mouthO, 1.2 * mouthO, 0.55);
    mouth.visible = mouthO > 0.02;

    // head snap back/up, lagging toward the prop
    face.rotation.x = -0.19 * headSnap + 0.03 * eyesW;
    face.rotation.y = 0.14 * headTurn + gazeDrift * 0.4;
    face.position.z = -0.035 * headSnap;

    // arms fly out with bent elbows, asymmetric
    for (const a of arms) {
        const asym = a.side > 0 ? 1.0 : 0.88;
        const offset = a.side > 0 ? 0 : 2; // Offset by ~2 frames for overlap
        const delayedArms = beat(t - offset/FPS, 1.167, 1.333, 1.67, 2.65, easeOutBack);
        a.pivot.rotation.z = a.side * (0.12 + delayedArms * 1.28 * asym) + sway * 0.5;
        a.pivot.rotation.x = -0.35 * delayedArms + tremble * a.side;
        a.elbow.rotation.z = a.side * -0.45 * delayedArms;
    }

    // feet plant; trailing foot lifts slightly during the step back
    for (const l of legs) {
        l.pivot.rotation.x = (l.side < 0 ? 0.24 : 0.10) * step;
        l.foot.position.y = -0.25 + (l.side < 0 ? 0.045 : 0.012) * step;
    }

    // antenna = delayed copy of head snap + damped overshoot
    const delayed = beat(t - 0.06, 1.10, 1.20, 1.55, 2.40, easeOutBack);
    const lag = delayed - headSnap;
    antenna.rotation.x = 0.55 * delayed + 3.1 * lag + Math.sin(t * 3.1) * 0.03 * alive;
    antenna.rotation.z = -sway * 1.4 + tremble * 2.5;

    // contact shadow reacts to weight shift and lift
    contactShadow.position.z = root.position.z;
    contactShadow.scale.set(1 + 0.06 * chest, 1 + 0.05 * step, 1);
    contactShadow.material.opacity = (ENHANCED ? 0.92 : 0.55) * (1 - 0.18 * chest);

    // unexpected prop appears just before the freeze and drifts
    const appear = easeOutBack(clamp01((t - 0.90) / 0.16));
    propGroup.scale.setScalar(Math.max(0.001, appear));
    propGroup.position.y = 1.24 + Math.sin(t * 3.2) * 0.055;
    spark.rotation.y = t * 1.7;
    spark.rotation.z = t * 0.9;
    glow.material.opacity = (ENHANCED ? 0.85 : 0.35) * appear * (0.9 + 0.1 * Math.sin(t * 8));
    propShadow.material.opacity = (ENHANCED ? 0.5 : 0.25) * appear;

    // gentle motivated camera push during the snap (storytelling reason)
    const push = smoothPulse(t, 1.05, 1.45, 2.8, 4.9, easeOutCubic, easeInOutSine);
    camera.position.z = lerp(5.35, 5.05, push);
    camera.position.y = 1.22 - 0.04 * push;
    camera.lookAt(0.05 * notice, 0.82 + 0.03 * headSnap, 0);

    // HUD beat name for contact-sheet inspection
    const beatName =
        t < 0.95 ? '01 IDLE / ALIVE' :
        t < 1.00 ? '02 NOTICE (eyes lead)' :
        t < 1.10 ? '03 FREEZE + EYES' :
        t < 1.27 ? '04 BROWS / HEAD / CHEST' :
        t < 1.40 ? '05 ARMS / STEP / MOUTH' :
        t < 1.70 ? '06 MOVING HOLD' :
        t < 2.40 ? '07 RECOVERY + BLINK' :
                   '08 SETTLE / NEW NEUTRAL';
    return beatName;
}

// ---------- composite render (WebGL + restrained film finish) ----------

function renderAt(t) {
    const beatName = poseAt(t);
    webgl.render(scene, camera);

    outCtx.clearRect(0, 0, WIDTH, HEIGHT);
    outCtx.drawImage(webgl.domElement, 0, 0);

    if (ENHANCED) {
        // restrained vignette + very fine grain (2D canvas, cheap on UHD 730)
        const v = outCtx.createRadialGradient(WIDTH * 0.5, HEIGHT * 0.42, WIDTH * 0.35, WIDTH * 0.5, HEIGHT * 0.48, HEIGHT * 0.72);
        v.addColorStop(0, 'rgba(0,0,0,0)');
        v.addColorStop(1, 'rgba(0,0,0,0.36)');
        outCtx.fillStyle = v;
        outCtx.fillRect(0, 0, WIDTH, HEIGHT);
        outCtx.globalAlpha = 0.12;
        for (let y = 0; y < HEIGHT; y += 180) {
            for (let x = 0; x < WIDTH; x += 180) outCtx.drawImage(grainCanvas, x, y);
        }
        outCtx.globalAlpha = 1;
    }

    document.getElementById('beat').textContent = beatName;
    document.getElementById('mode-label').textContent = `${MODE.toUpperCase()} · ${t.toFixed(2)}s · F${Math.round(t * FPS)}`;
}

// Expose deterministic capture API for ?frame=N frame-by-frame rendering
window.renderFrame = n => { renderAt(n / FPS); return true; };
window.CUBOS_DURATION = DURATION;
window.CUBOS_FPS = FPS;

if (CAPTURE_FRAME !== null) {
    renderAt(Math.min(DURATION - 1 / FPS, Math.max(0, CAPTURE_FRAME / FPS)));
    window.CUBOS_READY = true;
} else {
    let start = performance.now();
    const loop = now => {
        renderAt(((now - start) / 1000) % DURATION);
        requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    window.CUBOS_READY = true;
}
