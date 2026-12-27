import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createMoebiusPipeline } from 'moebius-core/src/engine/moebius-pipeline.js';
import { RENDER_PARAMS } from 'moebius-core/src/engine/render-params.js';
import { toonMaterial, outlineMat, OUTLINES, addPropOutlines, makeRadialTexture, box } from '../../../../../ASSETS_LIBRARY/materials/toon.js';
import { createBigHeadPerson } from '../../../../../ASSETS_LIBRARY/characters3d/bighead/index.js';
import { buildNightRoom } from '../../../../../ASSETS_LIBRARY/environments/night-room/index.js';
import { buildStairwell, createStairActor } from '../../../../../ASSETS_LIBRARY/environments/stairwell/index.js';
import { applyShotsCamera } from '../../../../../ASSETS_LIBRARY/camera/shotPlayer.js';
import { CHARACTER_PRESETS } from '../../../../../ASSETS_LIBRARY/characters3d/presets.js';
import { gaitAt, applyGait } from '../../../../../ASSETS_LIBRARY/characters3d/gait.js';
import { createFacelessSilhouette } from '../../../../../ASSETS_LIBRARY/characters3d/silhouette/index.js';
import { createWallClock } from '../../../../../ASSETS_LIBRARY/props/3d/index.js';
import { makePaperGrainCanvas, drawPaperGrain } from '../../../../../ASSETS_LIBRARY/materials/paperGrain.js';

// =====================================================
// PHASE 0 / HORROR — "MIDNIGHT RULE" (30 s / 900 f @30, 540x960)
// Completely new story (no cake, no candles, no loop-tail replay):
// kid sneaks a midnight snack at 3:12 AM under one rule — never let
// them see you awake. A faceless silhouette stands behind the
// chair before the real parents arrive. 18 shots, hard cuts,
// whip smears, impact punches on shots 5/12/15, one fire caption
// per shot. Reusable builders all come from ASSETS_LIBRARY
// (characters3d, environments, camera, materials); this file
// holds only the story: shot list, captions, pose timeline,
// beams + doorway (silhouette, clock, grain, character presets
// all come from ASSETS_LIBRARY), grade, capture.
// Pipeline: MeshToonMaterial bands + moebius ink/paper post,
// hold-on-twos characters (12fps) / smooth camera, static paper
// grain, contact shadows, vignette. No haze/fog.
// ?frame=N deterministic capture - no param = live loop.
// Audio is mixed at encode time (see README.md cue table).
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
renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const outCanvas = document.getElementById('canvas');
outCanvas.width = WIDTH; outCanvas.height = HEIGHT;
const outCtx = outCanvas.getContext('2d');

const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x140f1c);
scene.environment = envTex;
scene.environmentIntensity = 0.28;

const camera = new THREE.PerspectiveCamera(40, WIDTH / HEIGHT, 0.05, 80);
camera.position.set(0, 1.6, 4.4);
camera.lookAt(0, 1.0, -0.2);

RENDER_PARAMS.exposure = 1.12;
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

const hemi = new THREE.HemisphereLight(0xffe8c8, 0x403a70, 0.9);
scene.add(hemi);
const keyLight = new THREE.DirectionalLight(0xffd9a8, 1.25);
keyLight.position.set(-16, 9, 8);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
Object.assign(keyLight.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 2, far: 60 });
keyLight.shadow.bias = -0.0005; keyLight.shadow.normalBias = 0.03; keyLight.shadow.radius = 4;
scene.add(keyLight); scene.add(keyLight.target);
keyLight.target.position.set(4, 0.8, -0.5);
const roomGlow = new THREE.PointLight(0x8fb8ff, 0.25, 6, 2);
roomGlow.position.set(0, 1.4, 1.9);
scene.add(roomGlow);
const frontFill = new THREE.DirectionalLight(0xffe8d0, 0.3);
frontFill.position.set(0, 1.4, 6);
scene.add(frontFill);
scene.add(frontFill.target);
frontFill.target.position.set(0, 1.0, 0);

// ---------- builds from ASSETS_LIBRARY ----------

const roomParts = buildNightRoom(scene);
const { bulbMat, paneMat, steamSprites, tableY } = roomParts;
// the library picture is an unlit (MeshBasic) daytime print - dim it so it
// does not glow like a window in the horror grade
roomParts.group.traverse(o => {
    if (o.isMesh && o.geometry.type === 'PlaneGeometry' && Math.abs(o.position.x - 1.95) < 0.01 && Math.abs(o.position.y - 2.05) < 0.01) {
        o.material = o.material.clone(); o.material.color.setScalar(0.025);
    }
});
const stair = buildStairwell(scene, { x: 9.5 });
const SX = stair.SX;

const flameTex = makeRadialTexture('rgba(255,244,210,0.95)', 'rgba(255,170,70,0.40)');
const inkTex = makeRadialTexture('rgba(6,5,12,0.92)', 'rgba(10,8,20,0.55)');

const kid = createBigHeadPerson(CHARACTER_PRESETS.kid);
scene.add(kid.group);
kid.group.position.set(0, -0.05, 0);

// ---------- story props: doorway (back wall right), wall clock ----------

const matDarkWood = toonMaterial(0x4a2f1e, { roughness: 0.75 });
const doorway = new THREE.Group(); doorway.position.set(2.95, 0, -1.98); scene.add(doorway);
{
    const dark = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.1), new THREE.MeshBasicMaterial({ color: 0x06050c }));
    dark.position.set(0, 1.05, -0.06); doorway.add(dark);
    box(doorway, 0.1, 2.15, 0.12, matDarkWood, -0.55, 1.07, 0);
    box(doorway, 0.1, 2.15, 0.12, matDarkWood, 0.55, 1.07, 0);
    box(doorway, 1.2, 0.1, 0.12, matDarkWood, 0, 2.15, 0);
}
const roomDoorPivot = new THREE.Group(); roomDoorPivot.position.set(-0.5, 0, 0.03); doorway.add(roomDoorPivot);
box(roomDoorPivot, 0.98, 2.05, 0.06, toonMaterial(0x5a4230, { roughness: 0.8 }), 0.49, 1.02, 0);
{
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), toonMaterial(0xc8a44a, { roughness: 0.35 }));
    knob.position.set(0.86, 1.0, 0.07); roomDoorPivot.add(knob);
}
// hallway orbs (shot 17) + doorway entry glow (shot 6)
const hallwayOrbs = [-0.13, 0.13].map(ox => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
    s.scale.setScalar(0.24); s.position.set(3.05 + ox, 1.52, -1.96); s.visible = false;
    scene.add(s); return s;
});
const doorGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
doorGlow.scale.setScalar(1.5); doorGlow.position.set(2.95, 1.45, -1.9); doorGlow.visible = false; scene.add(doorGlow);

// wall clock reading 3:12 (library prop), second hand ticks each story second
const wallClock = createWallClock({ rimColor: 0x4a2f1e });
const clockGroup = wallClock.group;
clockGroup.position.set(0.95, 2.62, -2.11); scene.add(clockGroup);
const clockSecondPivot = wallClock.secondHand;

// ---------- faceless silhouette behind the chair (library asset) ----------

const sil = createFacelessSilhouette({});
const silhouette = sil.group; silhouette.position.set(0, 0, -0.62); scene.add(silhouette);
const silOrbs = sil.eyeOrbs, silInk = sil.inkSprite;
silhouette.visible = false;
// teapot-reflection miniature (shot 9): tiny silhouette + orbs on the pot front
const reflection = new THREE.Group(); reflection.position.set(-0.7, tableY + 0.18, 1.03); reflection.scale.setScalar(0.7); scene.add(reflection);
let reflOrbs = [];
{
    const rMat = new THREE.MeshBasicMaterial({ color: 0x0a0812 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.2, 4, 10), rMat);
    body.position.y = 0.02; reflection.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), rMat);
    head.position.y = 0.21; head.scale.set(0.85, 1.25, 0.6); reflection.add(head);
    reflOrbs = [-0.032, 0.032].map(ox => {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, transparent: true, depthWrite: false, opacity: 0 }));
        s.scale.setScalar(0.032); s.position.set(ox, 0.22, 0.06); reflection.add(s); return s;
    });
    reflection.visible = false;
}

// ---------- parents with flashlights (real parents, shot 13+) ----------

const mom = createBigHeadPerson(CHARACTER_PRESETS.mom);
scene.add(mom.group);
const dad = createBigHeadPerson(CHARACTER_PRESETS.dad);
scene.add(dad.group);

function addTorch(person) {
    const arm = person.arms[1];
    const tg = new THREE.Group(); tg.position.set(0, -0.48, 0.05); arm.pivot.add(tg);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.22, 10), toonMaterial(0x241a16, { roughness: 0.6 }));
    tube.rotation.x = Math.PI / 2; tg.add(tube);
    const lensMat = toonMaterial(0xfff6d8, { emissive: 0xffdf9a, emissiveIntensity: 3.0, roughness: 0.3 });
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.05, 12), lensMat);
    lens.position.z = 0.115; tg.add(lens);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.9 }));
    glow.scale.setScalar(0.7); glow.position.z = 0.16; tg.add(glow);
    const light = new THREE.PointLight(0xffe2b0, 0, 4.5, 2);
    light.position.set(0, 0, 0.3); tg.add(light);
    return { group: tg, light, glow, lensMat };
}
const momTorch = addTorch(mom);
const dadTorch = addTorch(dad);
mom.arms[1].pivot.rotation.x = -1.25;
dad.arms[1].pivot.rotation.x = -1.25;
mom.group.visible = false; dad.group.visible = false;

// mom's dropped flashlight on the floor (shot 14)
const droppedTorch = new THREE.Group(); scene.add(droppedTorch);
{
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.22, 10), toonMaterial(0x241a16, { roughness: 0.6 }));
    tube.rotation.x = Math.PI / 2; droppedTorch.add(tube);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.05, 12), toonMaterial(0xfff6d8, { emissive: 0xffdf9a, emissiveIntensity: 2.2, roughness: 0.3 }));
    lens.position.z = 0.115; droppedTorch.add(lens);
}
const droppedGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
droppedGlow.scale.setScalar(0.55); droppedGlow.position.z = 0.18; droppedTorch.add(droppedGlow);
const droppedLight = new THREE.PointLight(0xffe2b0, 0, 3.5, 2); droppedTorch.add(droppedLight);
droppedTorch.visible = false;

// ---------- flashlight beam cones (scene-level, aimed per frame) ----------

function makeBeam(len = 2.6, rad = 0.6) {
    const geo = new THREE.ConeGeometry(rad, len, 20, 1, true);
    geo.rotateX(-Math.PI / 2); geo.translate(0, 0, len / 2); // apex at origin, opens toward +Z
    const mat = new THREE.MeshBasicMaterial({ color: 0xffe9bb, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const m = new THREE.Mesh(geo, mat); m.visible = false; m.renderOrder = 5; m.userData.noNormal = true; scene.add(m);
    return m;
}
const momBeam = makeBeam(1.9, 0.55); // stops at the silhouette - overshoot would ink-black dad
const dadBeam = makeBeam(2.1, 0.6);
const doorBeamA = makeBeam(2.6, 0.65);
const doorBeamB = makeBeam(2.6, 0.65);
const shot8Beam = makeBeam(2.8, 0.5);
const _wp = new THREE.Vector3();
function aimBeam(beam, fromObj, target, opacity) {
    fromObj.getWorldPosition(_wp);
    beam.position.copy(_wp);
    beam.lookAt(target);
    beam.material.opacity = opacity;
    beam.visible = opacity > 0.01;
}

// ---------- stair actors (shots 4-6): coats, boots, flashlight orbs ----------

const stairA = createStairActor(scene, { x: SX - 0.35, z: -0.4 - 3 * 0.44, y: 0.18 * 4, coat: 0x33455c });
const stairB = createStairActor(scene, { x: SX - 1.05, z: -0.4 - 5 * 0.44, y: 0.18 * 6, coat: 0x2c3e52 });
const stairBeamA = makeBeam(2.4, 0.55);
const stairBeamB = makeBeam(2.4, 0.55);

// shadows + prop ink outlines, then tag the scene for moebius
scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
roomParts.group.traverse(o => { if (o.isMesh) o.castShadow = false; });
stair.group.traverse(o => { if (o.isMesh) o.castShadow = false; });
[kid, mom, dad].forEach(p => p.group.traverse(o => { if (o.isMesh) { o.castShadow = true; } }));
doorway.traverse(o => { if (o.isMesh) o.castShadow = false; });
silhouette.traverse(o => { if (o.isMesh) o.castShadow = false; }); // after the global pass above
dad.headPivot.traverse(o => { if (o.isMesh) o.castShadow = false; }); // cap brim must not shadow dad's face
[momBeam, dadBeam, doorBeamA, doorBeamB, shot8Beam, stairBeamA, stairBeamB].forEach(b => { b.castShadow = false; b.receiveShadow = false; }); // light cones cast no shadow
reflection.traverse(o => { if (o.isMesh) o.castShadow = false; });
addPropOutlines(scene);
moebius.prepareScene(scene);

// ---------- grain + caption strip ----------

const grainCanvas = makePaperGrainCanvas(180); // static paper grain (library)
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

// ---------- shot list: 18 shots, 0-30s, hard cuts (story table verbatim) ----------

const SHOTS = [
    { from: 0, to: 1.3, preset: 'prop_insert', fov: 42, punch: 0.3, keys: [
        { at: 0, pos: V3(-1.15, 1.18, 1.75), look: V3(-0.82, 0.98, 0.78), fov: 44, ease: 'out' },
        { at: 0.55, pos: V3(-0.45, 1.24, 2.45), look: V3(-0.05, 1.08, 0.3), fov: 40, ease: 'inOut' },
        { at: 1.3, pos: V3(0.1, 1.36, 3.05), look: V3(0, 1.14, 0.1), fov: 40 }
    ]},
    { from: 1.3, to: 2.6, preset: 'face_closeup', fov: 40, keys: [
        { at: 0, pos: V3(0.55, 0.98, 3.4), look: V3(0, 1.22, -0.2), fov: 41, ease: 'out' },
        { at: 1.3, pos: V3(0.12, 1.05, 3.3), look: V3(0.05, 1.26, -0.2), fov: 40 }
    ]},
    { from: 2.6, to: 4.0, preset: 'establish_wide', fov: 38, keys: [
        { at: 0, pos: V3(0.2, 1.65, 3.1), look: V3(-1.55, 1.95, -2.0), fov: 44, ease: 'out' },
        { at: 0.6, pos: V3(-0.95, 1.95, 1.15), look: V3(-1.7, 2.0, -2.05), fov: 32, ease: 'inOut' },
        { at: 1.4, pos: V3(-1.05, 1.92, 1.0), look: V3(-1.7, 2.0, -2.05), fov: 32 }
    ]},
    { from: 4.0, to: 5.2, preset: 'street_push', fov: 46, keys: [
        { at: 0, pos: V3(SX - 2.4, 0.95, 3.2), look: V3(SX - 0.85, 1.15, -1.8), fov: 48, ease: 'out' },
        { at: 1.2, pos: V3(SX - 1.7, 1.25, 2.7), look: V3(SX - 0.8, 1.35, -1.9), fov: 46 }
    ]},
    { from: 5.2, to: 6.6, preset: 'hero_low', fov: 42, punch: { trauma: 0.55, maxOffset: 0.05 }, keys: [
        { at: 0, pos: V3(SX - 0.2, 0.55, 2.15), look: V3(SX - 0.7, 0.95, -1.5), fov: 44, ease: 'out' },
        { at: 0.6, pos: V3(SX - 0.5, 0.5, 1.35), look: V3(SX - 0.75, 0.95, -1.55), fov: 42, ease: 'inOut' },
        { at: 1.4, pos: V3(SX - 0.7, 0.6, 1.1), look: V3(SX - 0.8, 1.05, -1.7), fov: 42 }
    ]},
    { from: 6.6, to: 8.0, preset: 'establish_wide', fov: 42, keys: [
        { at: 0, pos: V3(-0.35, 1.55, 4.1), look: V3(1.5, 1.18, -1.8), fov: 44, ease: 'out' },
        { at: 1.4, pos: V3(0.05, 1.5, 3.8), look: V3(1.85, 1.22, -1.95), fov: 42 }
    ]},
    { from: 8.0, to: 9.4, preset: 'dollyzoom_reveal', fov: 36, punch: 0.8, keys: [
        { at: 0, pos: V3(0.1, 1.32, 1.95), look: V3(0, 1.2, 0), fov: 38, ease: 'out' },
        { at: 1.4, pos: V3(0.1, 1.3, 3.0), look: V3(0, 1.2, 0), fov: 27 }
    ]},
    { from: 9.4, to: 10.8, preset: 'ots_screen', fov: 42, keys: [
        { at: 0, pos: V3(2.75, 1.52, 2.05), look: V3(-0.15, 1.12, 0.05), fov: 44, ease: 'out' },
        { at: 1.4, pos: V3(2.5, 1.5, 1.85), look: V3(-0.2, 1.14, 0.05), fov: 42 }
    ]},
    { from: 10.8, to: 12.2, preset: 'prop_insert', fov: 40, punch: 0.5, keys: [
        { at: 0, pos: V3(0.7, 1.32, 2.45), look: V3(-0.82, 1.0, 0.8), fov: 42, ease: 'out' },
        { at: 1.4, pos: V3(-0.1, 1.22, 2.0), look: V3(-0.82, 1.0, 0.8), fov: 40 }
    ]},
    { from: 12.2, to: 13.8, preset: 'snapzoom_punch', fov: 38, keys: [
        { at: 0, pos: V3(SX - 1.1, 1.25, 2.15), look: V3(SX - 1.7, 1.1, -2.3), fov: 42, ease: 'out' },
        { at: 1.6, pos: V3(SX - 1.45, 1.3, 1.55), look: V3(SX - 1.75, 1.1, -2.3), fov: 34 }
    ]},
    { from: 13.8, to: 15.4, preset: 'whip_react', fov: 42, punch: 0.6, keys: [
        { at: 0, pos: V3(-2.8, 1.65, 2.9), look: V3(0, 1.45, -0.6), fov: 44, ease: 'inOut' },
        { at: 0.7, pos: V3(-0.2, 1.5, 3.2), look: V3(0, 1.45, -0.6), fov: 42, ease: 'inOut' },
        { at: 1.6, pos: V3(0.45, 1.52, 2.85), look: V3(0, 1.5, -0.6), fov: 40 }
    ]},
    { from: 15.4, to: 17.0, preset: 'impact_punch', fov: 38, punch: { strength: 0.5, trauma: 0.9, maxOffset: 0.07, dir: { x: 0.3, y: -0.15, roll: 0.05 } }, keys: [
        { at: 0, pos: V3(0, 1.52, 2.35), look: V3(0, 1.55, -0.6), fov: 40, ease: 'out' },
        { at: 1.6, pos: V3(0, 1.48, 2.05), look: V3(0, 1.55, -0.6), fov: 36 }
    ]},
    { from: 17.0, to: 18.8, preset: 'establish_wide', fov: 48, punch: 0.7, keys: [
        { at: 0, pos: V3(-0.3, 1.58, 5.4), look: V3(0.7, 1.15, -1.1), fov: 51, ease: 'out' },
        { at: 0.9, pos: V3(0, 1.64, 5.8), look: V3(0.05, 1.12, -0.6), fov: 48, ease: 'inOut' },
        { at: 1.8, pos: V3(0, 1.62, 5.65), look: V3(0, 1.12, -0.5), fov: 48 }
    ]},
    { from: 18.8, to: 20.6, preset: 'ots_screen', fov: 44, keys: [
        { at: 0, pos: V3(-1.95, 1.78, 3.05), look: V3(0.25, 1.22, -0.55), fov: 46, ease: 'out' },
        { at: 1.8, pos: V3(-1.7, 1.72, 2.8), look: V3(0.2, 1.24, -0.55), fov: 44 }
    ]},
    { from: 20.6, to: 22.4, preset: 'impact_punch', fov: 40, punch: { strength: 0.6, trauma: 0.8, maxOffset: 0.06, dir: { x: 0.2, y: 0.1, roll: -0.04 } }, keys: [
        { at: 0, pos: V3(1.6, 1.5, 3.6), look: V3(-0.35, 1.3, -0.45), fov: 42, ease: 'out' },
        { at: 1.8, pos: V3(1.85, 1.54, 3.15), look: V3(-0.35, 1.32, -0.45), fov: 38 }
    ]},
    { from: 22.4, to: 24.2, preset: 'face_closeup', pos: V3(0, 1.4, 3.4), look: V3(0, 1.15, -0.4), fov: 40, push: 0.02, ease: 'inOut' },
    { from: 24.2, to: 26.2, preset: 'establish_wide', fov: 40, keys: [
        { at: 0, pos: V3(-0.4, 1.38, 3.7), look: V3(1.9, 1.3, -1.95), fov: 42, ease: 'out' },
        { at: 2.0, pos: V3(0.9, 1.32, 2.3), look: V3(2.6, 1.38, -2.0), fov: 38 }
    ]},
    { from: 26.2, to: 30.0, preset: 'continuous_drift', fov: 38, keys: [
        { at: 0, pos: V3(0.9, 1.32, 2.3), look: V3(2.6, 1.38, -2.0), fov: 38, ease: 'inOut' },
        { at: 3.8, pos: V3(1.35, 1.3, 1.4), look: V3(2.85, 1.42, -2.0), fov: 36 }
    ]}
];

const CAPTIONS = [
    [0.05, 1.25, '3:12 AM'],
    [1.35, 2.55, "ONE RULE: DON'T GET CAUGHT"],
    [2.65, 3.95, 'SO WHY ARE THEY AWAKE?'],
    [4.05, 5.15, 'FOOTSTEPS.'],
    [5.25, 6.55, 'STAY STILL. KEEP SMILING.'],
    [6.65, 7.95, "THEY'RE GETTING CLOSER"],
    [8.05, 9.35, "DON'T TURN AROUND"],
    [9.45, 10.75, 'HOLD YOUR BREATH'],
    [10.85, 12.15, 'WAIT...'],
    [12.25, 13.75, "WHO'S BEHIND YOU?"],
    [13.85, 15.35, "THAT'S NOT MOM"],
    [15.45, 16.95, 'IT HAS NO FACE'],
    [17.05, 18.75, 'MOM?! DAD?!'],
    [18.85, 20.55, 'THEY SEE IT TOO'],
    [20.65, 22.35, 'RUN.'],
    [22.45, 24.15, 'IT WAS NEVER THEM'],
    [24.25, 26.15, 'CHECK YOUR DOOR'],
    [26.25, 29.9, 'WATCH IT AGAIN']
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

function poseAt(t) {
    const ct = Math.floor(t * 12) / 12; // on-twos character time

    // kid expression weights
    const happy = 1 - ramp(ct, 4.4, 5.0);                                    // forced smile + arc eyes, gone after footsteps
    const alert = ramp(ct, 4.0, 4.5) * (1 - ramp(ct, 17.0, 17.6));          // freeze at footsteps
    const dread = ramp(ct, 10.8, 11.4) * (1 - ramp(ct, 20.6, 21.0));        // teapot reflection
    const shock = ramp(ct, 20.6, 20.9) * (1 - ramp(ct, 22.2, 22.4));        // turn + lunge
    const anticip = ramp(ct, 20.15, 20.6) * (1 - ramp(ct, 20.6, 20.85));    // crouch before the turn
    const turnAmt = ramp(ct, 20.6, 21.15);
    const browAmt = clamp01(alert * 0.5 + dread + shock);
    const ovalAmt = clamp01(alert * 0.65 + dread * 0.8 + shock * 0.6);
    const mouthAmt = clamp01(dread * 0.55 + shock + anticip * 0.4);

    // blink (deterministic, occasional double blink)
    const blinkPh = ct % 2.83, blinkPh2 = ct % 5.71;
    const blink = (blinkPh < 0.09 || blinkPh2 < 0.09) ? 0.12 : 1;

    // kid: breathing fast when frozen, held still during dread, tremble at silhouette
    const breatheFreq = 5.2 + alert * 4.5;
    const breatheAmp = 0.014 * happy + 0.008 * alert * (1 - dread) + 0.0025 * dread + 0.006 * Math.abs(Math.sin(ct * 22)) * dread;
    const bob = Math.abs(Math.sin(ct * breatheFreq * 2)) * breatheAmp;
    kid.group.position.y = -0.05 + bob - 0.05 * anticip + 0.04 * shock;
    kid.group.rotation.y = Math.PI * 0.92 * turnAmt;
    const glance = alert * Math.sin(ct * 1.9) * 0.17 * (1 - dread) + dread * 0.3;
    kid.headPivot.rotation.y = glance - 0.55 * turnAmt + Math.sin(ct * 0.8) * 0.05 * happy * (1 - alert);
    kid.headPivot.rotation.x = 0.3 * happy * (1 - alert) - 0.1 * alert + 0.22 * anticip - 0.28 * dread - 0.2 * shock
        + Math.sin(ct * breatheFreq * 2) * 0.02 * (1 - dread);
    kid.headPivot.rotation.z = 0.06 * dread + Math.sin(ct * 1.3) * 0.015;
    kid.eyes.forEach(e => e.scale.set(0.75 * (1 + ovalAmt * 0.35), Math.max(0.001, 1.35 * ovalAmt * blink), 0.5));
    kid.eyeArcs.forEach(e => { const s = Math.max(0.001, happy * blink); e.scale.set(s, s, 1); e.visible = happy > 0.05; });
    kid.browL.position.y = 0.36 + 0.05 * browAmt;
    kid.browR.position.y = 0.36 + 0.036 * browAmt;
    kid.browL.rotation.z = 0.05 + 0.38 * browAmt;
    kid.browR.rotation.z = -0.05 - 0.3 * browAmt;
    kid.mouthO.scale.set(Math.max(0.001, 0.85 * mouthAmt), Math.max(0.001, 1.25 * mouthAmt), 0.5);
    kid.mouthO.visible = mouthAmt > 0.04;
    // the forced smile stays locked on long past comfort, drops at the reflection
    kid.smile.visible = (1 - ramp(ct, 10.8, 11.2)) > 0.3 && shock < 0.4;
    kid.smile.scale.setScalar(1 - 0.12 * alert);
    kid.smile.rotation.z = Math.PI + 0.16 * alert; // smile goes crooked as the freeze holds
    kid.smile.position.x = 0.025 * alert;
    kid.arms.forEach((a, i) => {
        a.pivot.rotation.x = -0.85 - 0.08 * alert - 0.08 * dread + 0.4 * shock + Math.sin(ct * 22 + i * 3) * 0.015 * dread;
    });

    // room light: window flicker (shot 3), bulb flicker (shots 4-5), deepening dark
    const winFlick = (t >= 2.7 && t < 3.9) ? (hash(Math.floor(t * 6), 3) > 0.45 ? 1 : 0.22) : 1;
    paneMat.color.setScalar(winFlick);
    const flickWindow = ramp(t, 3.9, 4.1) * (1 - ramp(t, 5.9, 6.4));
    const flick = hash(Math.floor(t * 18), 7) > 0.35 ? 1 : 0.42;
    let lightLevel = lerp(1, 0.82, ramp(t, 2.6, 4.0));
    lightLevel *= lerp(1, flick, flickWindow * 0.9);
    lightLevel *= lerp(1, 0.72, ramp(t, 10.8, 13.8));
    lightLevel *= lerp(1, 1.18, ramp(t, 17.0, 17.4) * (1 - ramp(t, 26.2, 26.8)));
    lightLevel *= lerp(1, 0.3, ramp(t, 24.2, 24.8));
    lightLevel = clamp01(lightLevel);
    hemi.intensity = 0.95 * lightLevel;
    keyLight.intensity = 1.3 * lightLevel;
    bulbMat.emissiveIntensity = 2.0 * lightLevel;
    roomGlow.intensity = 0.3 * lightLevel;

    // clock second hand ticks on whole story seconds
    clockSecondPivot.rotation.z = -Math.floor(t) * (Math.PI * 2 / 60);

    // steam cycles (smooth, environment layer)
    steamSprites.forEach((sp, i) => {
        const ph = (t * 0.45 + i / 3) % 1;
        sp.position.y = tableY + 0.32 + ph * 0.5;
        sp.position.x = -0.58 + Math.sin((t + i) * 2.1) * 0.03;
        sp.scale.setScalar(0.14 + ph * 0.3);
        sp.material.opacity = (1 - ph) * 0.3;
    });

    // stair actors descend shots 4-5, beams sweep shot 6, gone by the twist
    const stairOn = t >= 4.0 && t < 10.8;
    [stairA, stairB].forEach((rec, i) => {
        const delay = i * 0.05;
        const dd = descend(ramp(ct, 4.0 + delay, 6.6));
        // planted-foot gait (library): stance foot world-fixed, swing settles late
        const gait = gaitAt(dd / 2, { duty: 0.62, stepLength: 0.44, stepHeight: 0.10 });
        rec.person.group.position.y = rec.baseY - dd * 0.18 + gait.hipBob * 0.8;
        rec.person.group.position.z = rec.baseZ + dd * 0.44;
        applyGait(rec.person, gait);
        rec.person.legs[0].pivot.position.z = 0;
        rec.person.legs[1].pivot.position.z = 0;
        rec.person.group.rotation.y = Math.sin(dd * Math.PI * 2) * 0.06;
        rec.person.group.rotation.x = 0.09 + Math.sin(dd * Math.PI * 2) * 0.01;
        rec.person.arms[1].pivot.rotation.x = -0.95 + Math.sin(dd * Math.PI * 2) * 0.12;
        rec.person.group.visible = stairOn;
        // checking, not friendly: no smile, squinting eyes, brows angled down-in
        rec.person.smile.visible = false;
        rec.person.eyes.forEach(e => e.scale.set(0.6, 0.85, 0.5));
        rec.person.browL.rotation.z = -0.32; rec.person.browR.rotation.z = 0.32;
        rec.person.browL.position.y = 0.33; rec.person.browR.position.y = 0.33;
        rec.light.intensity = (stairOn ? 3.2 : 0) * ramp(t, 4.0, 4.35) * (0.9 + 0.1 * Math.sin(t * 9 + i * 3));
    });
    const stairBeamOp = ramp(t, 4.1, 4.5) * (1 - ramp(t, 7.6, 8.2)) * 0.09;
    aimBeam(stairBeamA, stairA.person.arms[1].pivot, V3(0.4, 1.15, 0.3), stairOn ? stairBeamOp : 0);
    aimBeam(stairBeamB, stairB.person.arms[1].pivot, V3(-1.2, 1.9, -2.1), stairOn ? stairBeamOp * 0.85 : 0);

    // doorway glow + sweeping beams (shot 6), hallway orbs (shot 17)
    const doorGlowAmt = ramp(t, 6.5, 7.0) * (1 - ramp(t, 7.9, 8.4));
    doorGlow.material.opacity = doorGlowAmt * 0.55;
    doorGlow.visible = doorGlowAmt > 0.02;
    doorGlow.scale.setScalar(1.3 + 0.5 * Math.abs(Math.sin(t * 1.7)));
    const sweepA = V3(lerp(-1.8, 1.2, 0.5 + 0.5 * Math.sin(t * 1.3)), lerp(1.9, 0.8, 0.5 + 0.5 * Math.cos(t * 1.1)), -2.05);
    const sweepB = V3(lerp(1.4, -1.4, 0.5 + 0.5 * Math.sin(t * 1.05 + 2)), lerp(0.9, 2.0, 0.5 + 0.5 * Math.cos(t * 0.9)), -2.05);
    doorBeamA.position.set(2.95, 1.55, -1.9); doorBeamA.lookAt(sweepA);
    doorBeamA.material.opacity = doorGlowAmt * 0.07; doorBeamA.visible = doorGlowAmt > 0.02;
    doorBeamB.position.set(2.95, 1.35, -1.9); doorBeamB.lookAt(sweepB);
    doorBeamB.material.opacity = doorGlowAmt * 0.055; doorBeamB.visible = doorGlowAmt > 0.02;
    // shot 8: dad's flashlight beam from just off camera-right toward the kid
    const shot8Amt = ramp(t, 9.5, 9.9) * (1 - ramp(t, 10.5, 10.9));
    shot8Beam.position.set(3.05, 1.38, 1.15); shot8Beam.lookAt(V3(0, 1.18, 0.15));
    shot8Beam.material.opacity = shot8Amt * 0.09; shot8Beam.visible = shot8Amt > 0.02;
    hallwayOrbs.forEach((s, i) => {
        const on = ramp(t, 24.3, 24.9) * (1 - ramp(t, 29.2, 29.9));
        s.material.opacity = on * (0.75 + 0.25 * Math.sin(t * 5 + i * 2.4));
        s.scale.setScalar(0.24 + 0.05 * Math.sin(t * 6 + i * 2));
        s.visible = on > 0.02;
    });

    // teapot reflection (shot 9): smile drops as the glow appears on the pot
    const reflOn = ramp(t, 10.9, 11.3) * (1 - ramp(t, 12.0, 12.3));
    reflection.visible = reflOn > 0.02;
    reflOrbs.forEach((s, i) => {
        s.material.opacity = reflOn * (0.8 + 0.2 * Math.sin(t * 8 + i * 2));
        s.visible = reflOn > 0.02;
    });

    // faceless silhouette: direct reveal shot 11, ink bleed shot 12, lunge shot 15
    const silRise = ramp(t, 13.8, 14.35);
    const silOn = silRise * (1 - ramp(t, 22.3, 22.45));
    silhouette.visible = silOn > 0.02;
    const lunge = (t >= 20.6 && t < 20.6 + 2 / 30) ? 1 : 0; // exact 2-frame lunge
    const lungeSettle = ramp(t, 20.6, 20.95) * (1 - ramp(t, 22.3, 22.45));
    silhouette.position.z = -0.62 + lunge * 0.34 + lungeSettle * 0.22;
    silhouette.position.y = -0.25 * (1 - silRise) + lunge * 0.06;
    silhouette.scale.set(1 + lunge * 0.14 + lungeSettle * 0.07, 0.9 + 0.1 * silRise + lunge * 0.08, 1);
    silhouette.rotation.z = Math.sin(ct * 1.4) * 0.015 * silRise;
    silOrbs.forEach((s, i) => {
        s.material.opacity = silRise * 0.95 * (0.85 + 0.15 * Math.sin(t * 7 + i * 2));
        s.visible = silOn > 0.02;
    });
    const inkAmt = ramp(t, 15.4, 15.9) * (1 - ramp(t, 20.4, 20.8)) * (1 - ramp(t, 16.9, 17.2));
    silInk.material.opacity = inkAmt * (0.38 + 0.14 * Math.sin(t * 9));
    silInk.visible = inkAmt > 0.03; // opacity-0 sprites still render in the NPR pass - hide fully
    silInk.scale.set(1.9 + 0.25 * Math.sin(t * 6.3), 2.9 + 0.3 * Math.cos(t * 5.1), 1);

    // real parents burst through the doorway (shot 13), freeze at the silhouette (14)
    const burst = ramp(ct, 17.05, 17.7);
    const pShock = ramp(ct, 18.8, 19.1) * (1 - ramp(ct, 22.3, 22.45));
    const runAmp = 1 - ramp(ct, 18.2, 18.7);
    const runGait = gaitAt(burst * 3.2, { duty: 0.5, stepLength: 0.55, stepHeight: 0.12, bobAmp: 0.04 });
    const parentRuns = [
        { p: mom, torch: momTorch, from: V3(2.8, 0, -1.75), to: V3(-0.95, 0, -0.7), faceYaw: 0.3 },
        { p: dad, torch: dadTorch, from: V3(3.05, 0, -1.9), to: V3(1.05, 0, -1.15), faceYaw: -0.1 }
    ];
    parentRuns.forEach((rec, i) => {
        const p = rec.p;
        p.group.visible = t >= 17.0 && t < 22.45;
        p.group.position.lerpVectors(rec.from, rec.to, burst);
        p.group.position.y = runGait.hipBob * runAmp + Math.sin(ct * 2) * 0.006;
        const moveYaw = Math.atan2(rec.to.x - rec.from.x, rec.to.z - rec.from.z);
        p.group.rotation.y = lerp(moveYaw, rec.faceYaw, ramp(ct, 17.55, 18.15));
        p.legs[0].pivot.rotation.x = runGait.left.rotX * 0.85 * runAmp;
        p.legs[1].pivot.rotation.x = runGait.right.rotX * 0.85 * runAmp;
        p.headPivot.rotation.x = -0.12 - 0.3 * pShock + Math.sin(ct * 1.8 + i * 2) * 0.03;
        p.headPivot.rotation.z = i === 0 ? 0.08 : -0.05;
        // worried on entry (no smiles), shock ovals when they see the thing
        const entryAmt = ramp(ct, 17.15, 17.6);
        p.eyes.forEach(e => e.scale.set(0.75, Math.max(0.001, (0.55 * entryAmt + 0.85 * pShock)), 0.5));
        p.eyeArcs.forEach(e => { e.visible = entryAmt < 0.3 && pShock < 0.4; e.scale.set(1, 1, 1); });
        p.smile.visible = entryAmt < 0.3 && pShock < 0.4;
        const mouthEntry = 0.35 * entryAmt * (1 - pShock);
        p.mouthO.scale.set(Math.max(0.001, (i === 0 ? 0.8 : 1.0) * pShock + mouthEntry), Math.max(0.001, 1.25 * pShock + mouthEntry), 0.5);
        p.mouthO.visible = pShock > 0.05 || mouthEntry > 0.08;
        p.browL.position.y = 0.36 + 0.045 * pShock; p.browR.position.y = 0.36 + 0.03 * pShock;
        rec.torch.light.intensity = (t >= 17.0 && t < 22.45) ? 2.6 : 0;
        rec.torch.glow.material.opacity = (t >= 17.0 && t < 22.45) ? 0.9 : 0;
    });
    // mom's flashlight drops at 18.9: her beam dies, the torch clatters to the floor
    const momDrop = ramp(t, 18.9, 19.2) * (1 - ramp(t, 22.35, 22.45));
    mom.arms[1].pivot.rotation.x = lerp(-1.25, -0.25, ramp(ct, 18.9, 19.2));
    momTorch.light.intensity *= (1 - momDrop * 0.85);
    aimBeam(momBeam, momTorch.group, V3(0, 1.5, -0.55), (t >= 17.4 && t < 22.45) ? ramp(t, 17.4, 17.8) * (1 - momDrop) * 0.09 : 0);
    aimBeam(dadBeam, dadTorch.group, V3(0, 1.5, -0.55), (t >= 17.4 && t < 22.45) ? ramp(t, 17.4, 17.8) * 0.09 : 0);
    droppedTorch.visible = t >= 18.9 && t < 22.45;
    if (droppedTorch.visible) {
        const fall = ramp(t, 18.9, 19.25);
        const bounce = Math.abs(Math.sin(fall * Math.PI * 2)) * (1 - fall) * 0.12;
        droppedTorch.position.set(lerp(-0.55, -0.35, fall), lerp(0.75, 0.07, fall * fall) + bounce, lerp(-0.35, 0.5, fall));
        droppedTorch.rotation.set(lerp(0, 1.35, fall), 0.4, 0);
        droppedGlow.material.opacity = fall * 0.8;
        droppedLight.intensity = fall * 1.6;
    }
    // room door bursts open (17.0), settles ajar, then creaks wider on its own (shot 17)
    roomDoorPivot.rotation.y = 1.15 * ramp(t, 17.0, 17.45) - 0.6 * ramp(t, 17.8, 18.6) + 0.85 * ramp(t, 24.2, 26.0);
    stair.doorPivot.rotation.y = lerp(-0.9, -0.06, ramp(t, 12.6, 13.6));

    // outline boil jitter per held frame
    const holdF = Math.floor(t * 12);
    OUTLINES.forEach((o, i) => { o.position.x = (hash(holdF, i * 3.7) - 0.5) * 0.007; o.position.y = (hash(i * 1.3, holdF) - 0.5) * 0.007; });

    // camera from shot list (story time)
    lastShotInfo = applyShotsCamera(camera, SHOTS, t);
}

// ---------- composite render ----------

function renderAt(t) {
    poseAt(t);
    let camSpeed = 0;
    if (lastCamPos && lastT !== null) { const dt = t - lastT; if (dt > 0.001 && dt < 0.1) camSpeed = camera.position.distanceTo(lastCamPos) / dt; }
    lastCamPos = camera.position.clone(); lastT = t;
    moebius.setDynamic({ speed: camSpeed, acceleration: 0, time: t });
    moebius.render();
    outCtx.drawImage(renderer.domElement, 0, 0);

    const v = outCtx.createRadialGradient(WIDTH * 0.5, HEIGHT * 0.42, WIDTH * 0.4, WIDTH * 0.5, HEIGHT * 0.48, HEIGHT * 0.75);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(8,6,18,0.34)');
    outCtx.fillStyle = v; outCtx.fillRect(0, 0, WIDTH, HEIGHT);
    drawPaperGrain(outCtx, WIDTH, HEIGHT, grainCanvas, 0.18);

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
    const flashAmt = shotFrom === 5.2 ? 0.5 : (shotFrom === 15.4 ? 0.45 : (shotFrom === 20.6 ? 0.38 : ([13.8, 17.0].includes(shotFrom) ? 0.3 : 0)));
    if (flashAmt > 0 && shotAgeC < 0.12) {
        outCtx.fillStyle = `rgba(255,250,240,${flashAmt * (1 - shotAgeC / 0.12)})`;
        outCtx.fillRect(0, 0, WIDTH, HEIGHT);
    }

    // black beats: snap at 22.4, dark reveal 24.2, slow push to black 26.2-29.6
    const fadeIn = 1 - ramp(t, 0, 0.45);
    const blackSnap = ramp(t, 22.35, 22.5) * (1 - ramp(t, 24.15, 24.7));
    const finalPush = ramp(t, 26.2, 29.55) * 0.98;
    const fade = Math.max(fadeIn, blackSnap, finalPush);
    if (fade > 0.01) { outCtx.fillStyle = `rgba(2,3,7,${fade})`; outCtx.fillRect(0, 0, WIDTH, HEIGHT); }

    // captions last, so the black-beat lines stay readable over the fade
    for (const [from, to, text] of CAPTIONS) {
        if (t < from || t > to) continue;
        const a = ramp(t, from, from + 0.08) * (1 - ramp(t, to - 0.12, to));
        if (a > 0.01) drawCaption(text, a, t - from);
        break;
    }
}

window.renderFrame = n => { renderAt(Math.min(DURATION - 1 / FPS, Math.max(0, n / FPS))); return true; };
window.MR_DURATION = DURATION; window.MR_FPS = FPS;
window.MR_SCENE = scene; window.MR_REFLECTION = reflection; // capture/debug introspection

try { await document.fonts.load('800 58px Poppins'); } catch (e) {}

if (CAPTURE_FRAME !== null) {
    renderAt(clamp01(CAPTURE_FRAME / (FPS * DURATION)) * DURATION);
    window.MR_READY = true;
} else {
    const t0 = performance.now();
    const loop = now => { renderAt(((now - t0) / 1000) % DURATION); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    window.MR_READY = true;
}
