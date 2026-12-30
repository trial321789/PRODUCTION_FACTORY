import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// TN GIRL + POND — 12s loop, deterministic renderAt(t). GLB character from
// ASSETS_LIBRARY/characters3d/tn-girl (Blender-built, Walk clip inside file).
// Beats: walk to pond -> look down -> black face morphs to hers -> melts to
// water -> she looks up and tells it. ?frame=N capture supported.

const FPS = 30, DURATION = 12;
const params = new URLSearchParams(location.search);
const CAPTURE_FRAME = params.has('frame') ? Number(params.get('frame')) : null;
const clamp01 = v => Math.min(1, Math.max(0, v));
const ramp = (t, a, b) => { const k = clamp01((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;

const canvas = document.getElementById('canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1a1426);
const camera = new THREE.PerspectiveCamera(38, 540 / 960, 0.1, 100);
scene.add(new THREE.HemisphereLight(0xffe8c8, 0x3a4466, 1.6));
const key = new THREE.DirectionalLight(0xffd9a8, 2.2); key.position.set(-2.5, 3.5, 3); scene.add(key);
const rim = new THREE.DirectionalLight(0x8fb8ff, 0.9); rim.position.set(2.5, 2, -2); scene.add(rim);

// night ground + pond
const ground = new THREE.Mesh(new THREE.CircleGeometry(4, 40), new THREE.MeshToonMaterial({ color: 0x2c3444 }));
ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; scene.add(ground);
const pondPos = new THREE.Vector3(1.05, 0, 0.25);
const waterMat = new THREE.MeshStandardMaterial({ color: 0x16324a, roughness: 0.25, metalness: 0.1 });
const pond = new THREE.Mesh(new THREE.CircleGeometry(0.85, 40), waterMat);
pond.rotation.x = -Math.PI / 2; pond.position.copy(pondPos).setY(0.005); scene.add(pond);
const pondEdge = new THREE.Mesh(new THREE.RingGeometry(0.85, 0.98, 40), new THREE.MeshBasicMaterial({ color: 0x4a5a70, side: THREE.DoubleSide }));
pondEdge.rotation.x = -Math.PI / 2; pondEdge.position.copy(pondPos).setY(0.006); scene.add(pondEdge);

// reflection face in the pond: black disc + shining eyes -> her skin face -> melts
const faceGroup = new THREE.Group(); faceGroup.position.copy(pondPos).setY(0.02); scene.add(faceGroup);
const faceMat = new THREE.MeshBasicMaterial({ color: 0x050509, transparent: true });
const faceDisc = new THREE.Mesh(new THREE.CircleGeometry(0.34, 32), faceMat);
faceDisc.rotation.x = -Math.PI / 2; faceGroup.add(faceDisc);
const eyeMat = new THREE.MeshBasicMaterial({ color: 0xdff2ff, transparent: true });
[-0.11, 0.11].forEach(ex => {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), eyeMat);
    e.scale.set(0.7, 0.35, 1.3); e.position.set(ex, 0.012, -0.05); faceGroup.add(e);
});
const ripples = [];
for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.47, 40), new THREE.MeshBasicMaterial({ color: 0x7fd0e8, transparent: true, side: THREE.DoubleSide }));
    r.rotation.x = -Math.PI / 2; r.position.copy(pondPos).setY(0.015); scene.add(r); ripples.push(r);
}

// TN girl GLB (canonical file lives in ASSETS_LIBRARY; copied to public/ for serving)
const gltf = await new GLTFLoader().loadAsync('/tn-girl.glb');
const girl = gltf.scene; scene.add(girl);
const mixer = new THREE.AnimationMixer(girl);
const walk = mixer.clipAction(gltf.animations.find(a => a.name === 'Walk'));
walk.play();
const headBone = girl.getObjectByName('head');
window.__girl = { girl, headBone, clips: gltf.animations.map(a => a.name) };

// boyfriend: CC0 kayquer character (co_driver_cody), idle clip 'parado' inside his GLB
const boyGltf = await new GLTFLoader().loadAsync('/boy-mechanic.glb'); // kayquer CC0 crowd mechanic (navy overalls)
const boy = boyGltf.scene;
{
    const box = new THREE.Box3().setFromObject(boy);
    const size = box.getSize(new THREE.Vector3());
    const s = 1.68 / Math.max(size.y, 0.001);
    boy.scale.setScalar(s);
    boy.position.set(1.02, -box.min.y * s, 0.72);
    boy.rotation.y = -2.2; // profile toward her across the pond
}
scene.add(boy);
const boyMixer = new THREE.AnimationMixer(boy);
const boyIdle = boyMixer.clipAction(boyGltf.animations.find(a => a.name === 'parado') || boyGltf.animations[0]);
boyIdle.play();
window.__boy = { clips: boyGltf.animations.map(a => a.name) };

// captions (2D overlay, same reader as nightStairsPond)
const cCanvas = document.createElement('canvas'); cCanvas.width = 540; cCanvas.height = 960;
const ctx = cCanvas.getContext('2d'); document.body.appendChild(cCanvas);
cCanvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%';
const CAPTIONS = [
    [0.4, 2.2, "SHE SAID: DON'T LOOK DOWN"],
    [2.2, 4.0, 'SO I LOOKED…'],
    [4.6, 6.2, 'A BLACK FACE, SHINING EYES'],
    [6.2, 7.8, 'IT LOOKED LIKE ME'],
    [7.8, 9.4, 'THEN IT MELTED INTO WATER'],
    [9.8, 12.0, 'THAT NIGHT, I LOST MY MOM'],
];
function drawCaption(t) {
    ctx.clearRect(0, 0, 540, 960);
    for (const [a, b, text] of CAPTIONS) {
        if (t < a || t > b) continue;
        const k = ramp(t, a, a + 0.15) * (1 - ramp(t, b - 0.15, b));
        if (k <= 0.01) continue;
        ctx.globalAlpha = k;
        ctx.font = "800 34px system-ui, sans-serif"; ctx.textAlign = 'center';
        const w = Math.min(ctx.measureText(text).width, 500);
        ctx.font = `800 ${34 * Math.min(1, 500 / Math.max(ctx.measureText(text).width, 1))}px system-ui, sans-serif`;
        ctx.fillStyle = 'rgba(4,6,12,0.68)'; ctx.fillRect((540 - w) / 2 - 14, 812, w + 28, 52);
        ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.strokeText(text, 270, 850);
        ctx.fillStyle = '#faf8f2'; ctx.fillText(text, 270, 850);
        ctx.globalAlpha = 1;
        break;
    }
    const fade = Math.max(1 - ramp(t, 0, 0.4), ramp(t, 11.5, 12) * 0.95);
    if (fade > 0.01) { ctx.fillStyle = `rgba(2,4,8,${fade})`; ctx.fillRect(0, 0, 540, 960); }
}

const black = new THREE.Color(0x050509), skinTone = new THREE.Color(0xb07848);
function renderAt(t) {
    // girl: walk in from left (0-4s), stop at pond edge, look down, then up
    const arrive = ramp(t, 0.2, 4.0);
    girl.position.set(lerp(-1.35, 0.18, arrive), 0, 0.1);
    girl.rotation.y = lerp(lerp(Math.PI / 2, 0.5, ramp(t, 4.2, 5.2)), 1.05, ramp(t, 9.4, 10.4)); // walk -> pond -> turns to boyfriend to tell him
    mixer.setTime(0);
    mixer.update(Math.min(t, 3.9)); // walk freezes mid-stride after arrival
    boyMixer.setTime(0);
    boyMixer.update(t * 0.9); // his idle loops deterministically
    if (headBone) {
        const down = ramp(t, 4.3, 5.0) * (1 - ramp(t, 9.2, 10.0));
        headBone.rotation.x = 0.52 * down;      // gaze into pond
        headBone.rotation.z = 0.06 * down;
    }
    // pond face: appears 4.6s, morphs to her skin 6.2-7.8, melts/sinks 7.8-9.4
    const appear = ramp(t, 4.6, 5.2), morph = ramp(t, 6.2, 7.8), melt = ramp(t, 7.8, 9.4);
    faceGroup.visible = appear > 0.01 && melt < 1;
    faceMat.opacity = 0.92 * appear * (1 - melt * 0.85);
    faceMat.color.lerpColors(black, skinTone, morph);
    faceDisc.scale.setScalar(1 - 0.45 * melt);
    eyeMat.opacity = appear * (1 - morph) * (1 - melt);
    faceGroup.position.y = 0.02 - 0.012 * melt;
    ripples.forEach((r, i) => {
        const ph = ((t * 0.55 + i / 3) % 1 + 1) % 1;
        const on = ramp(t, 7.6, 8.2) * (1 - ramp(t, 11.2, 12));
        r.visible = on > 0.02;
        const s = 0.5 + ph * 1.5 * (0.4 + melt);
        r.scale.setScalar(s); r.material.opacity = (1 - ph) * 0.75 * on;
    });
    waterMat.color.setHex(0x16324a).lerp(new THREE.Color(0x1d4a63), melt);
    // camera: gentle push-in toward pond face moment, then release
    const push = ramp(t, 4.4, 6.0) * (1 - ramp(t, 9.4, 11));
    const wide = ramp(t, 9.4, 10.4); // final two-shot: pull back/shift so both fit
    camera.position.set(lerp(lerp(0.1, 0.5, push), 0.35, wide), lerp(1.3, 1.22, push), lerp(lerp(3.5, 3.05, push), 4.3, wide));
    camera.lookAt(lerp(lerp(0.15, 0.65, push), 0.5, wide), lerp(0.95, 0.72, push), 0.2);
    renderer.render(scene, camera);
    drawCaption(t);
}
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
window.renderFrame = n => { renderAt(Math.min(DURATION, Math.max(0, n / FPS)) % DURATION); return true; };
window.TN_READY = true;
if (CAPTURE_FRAME !== null) renderAt((CAPTURE_FRAME / FPS) % DURATION);
else { const t0 = performance.now(); const loop = now => { renderAt(((now - t0) / 1000) % DURATION); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
