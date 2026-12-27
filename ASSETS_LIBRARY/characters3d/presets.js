// =====================================================
// characters3d/presets.js — character archetype presets (data)
// Production Factory asset library. Colour/hair/cap/scale
// configs for the bighead builder, saved as data so films stop
// re-typing character looks per scene. kid/mom/dad match the
// phase0 horror cast exactly; worker echoes Godot worker_01.
// createCharacter(name, overrides) merges preset + overrides.
// Special builders: createTwins (identical pair), createGhostChild
// (translucent), createMaskedIntruder (blank mask + single orb).
// Animals/creatures live in creatures.js (not bighead configs).
// Stickman Archer GLB presets (archer_*) load via
// stickman-archer/index.js loadStickmanArcher() — async GLB,
// not createCharacter (which is synchronous bighead only).
// =====================================================
import * as THREE from 'three';
import { createBigHeadPerson } from './bighead/index.js';
import { applyPose } from './expressions.js';
import { createBook } from '../props/3d/index.js';
import { toonMaterial, makeRadialTexture, box } from '../materials/toon.js';

export const CHARACTER_PRESETS = {
    // --- core cast (phase0 horror exact) ---
    kid:      { shirt: 0x3a86d8, pants: 0x2a3a55, hair: 0x4a2e1e, scale: 0.85 },
    mom:      { shirt: 0xc8546a, pants: 0x4a3a55, hair: 0x2a1a12, scale: 1.02, hairStyle: 'braid' },
    dad:      { shirt: 0x5a6a7d, pants: 0x33393f, hair: 0x4a2e1e, capColor: 0x33506e, scale: 1.06 },
    // --- family / horror / thriller variants ---
    grandma:  { shirt: 0x9a7ab8, pants: 0x5a4a6e, hair: 0xd8d4cc, scale: 0.92, hairStyle: 'braid' },
    grandpa:  { shirt: 0x7a8a9a, pants: 0x4a4238, hair: 0xcac4b8, scale: 1.0, hairStyle: 'short' },
    toddler:  { shirt: 0xf2a65a, pants: 0x7ab8d8, hair: 0x6e4a2a, scale: 0.55 },
    teenager: { shirt: 0x3a3f4a, pants: 0x22242c, hair: 0x1a1410, scale: 1.18, hairStyle: 'short' },
    twins:    { shirt: 0xd86aa8, pants: 0xf2e8f0, hair: 0x8a4a2a, scale: 0.9, hairStyle: 'long' },
    masked_intruder: { shirt: 0x17171c, pants: 0x101014, hair: 0x0c0c0e, scale: 1.12, hairStyle: 'short' },
    ghost_child:     { shirt: 0xdfe8ee, pants: 0xc8d4da, hair: 0x3a3f44, scale: 0.72 },
    // --- action / authority variants ---
    bully:    { shirt: 0x8a2f2f, pants: 0x26262e, hair: 0x14100e, scale: 0.95, hairStyle: 'short' },
    boss:     { shirt: 0xe8e4da, pants: 0x2e2a33, hair: 0x3a3a3a, scale: 1.0, hairStyle: 'short' },
    worker:   { shirt: 0x3d6fbf, pants: 0x8a5a3a, hair: 0x2a1a12, capColor: 0xc23a2f, scale: 1.0 },
    scientist:{ shirt: 0xf2f0e8, pants: 0x4a5566, hair: 0x8a8a8a, scale: 1.0, hairStyle: 'short' },
    teacher:  { shirt: 0x5a7a5a, pants: 0x3a3348, hair: 0x1c1410, scale: 1.0 },
    doctor:   { shirt: 0xf6f8fa, pants: 0x33506e, hair: 0x241812, scale: 1.02, hairStyle: 'short' },
    mechanic: { shirt: 0xc7742c, pants: 0x33393f, hair: 0x2a1a12, capColor: 0x2a2a33, scale: 1.03 },
    hero:     { shirt: 0xd64a3a, pants: 0x2a3a6e, hair: 0xf2c94c, scale: 1.05, hairStyle: 'short' },
    ninja:    { shirt: 0x1e1e26, pants: 0x1e1e26, hair: 0x141418, scale: 1.02, hairStyle: 'short' },
    samurai:  { shirt: 0x33506e, pants: 0x2a2f45, hair: 0x14100e, scale: 1.04, hairStyle: 'short' },
    boxer:    { shirt: 0xd83a3a, pants: 0xf2f0ea, hair: 0x3a2214, scale: 1.04, hairStyle: 'short' },
    thug:     { shirt: 0x2e2e33, pants: 0x3a3a42, hair: 0x0e0c0a, capColor: 0x1c1c22, scale: 1.03 },
    cop:      { shirt: 0x2a4a8a, pants: 0x1e2a4a, hair: 0x241812, capColor: 0x1e3a6e, scale: 1.04, hairStyle: 'short' },
    soldier:  { shirt: 0x5a6440, pants: 0x4a5238, hair: 0x2a2018, capColor: 0x454f36, scale: 1.03, hairStyle: 'short' },
    assassin: { shirt: 0x121216, pants: 0x17171c, hair: 0x0a0a0c, scale: 1.06, hairStyle: 'short' },
    stranger: { shirt: 0x23222b, pants: 0x17171d, hair: 0x0d0d10, scale: 1.08, hairStyle: 'short' },
    neighbor: { shirt: 0x7a9a8a, pants: 0x6a5a44, hair: 0x5a4632, scale: 0.98 },
    crowd_unit: { shirt: 0x8a8478, pants: 0x4a4640, hair: 0x4a3826, scale: 1.0, hairStyle: 'short' },
    // --- Tamil Nadu village archetypes (tn_*) — attire colours; accessories via createTnCharacter ---
    tn_thatha:   { shirt: 0xe6dfd0, pants: 0xf2ecd8, hair: 0xd8d4cc, skin: 0xa66a42, scale: 0.94 },
    tn_paatti:   { shirt: 0x8a4a6e, pants: 0x6e3a5a, hair: 0xd8d4cc, skin: 0xa66a42, scale: 0.9, hairStyle: 'braid' },
    tn_ayya:     { shirt: 0xf0ead8, pants: 0xf4efe0, hair: 0x1c1410, skin: 0x9a6238, scale: 1.04 },
    tn_amma:     { shirt: 0xb83a5a, pants: 0x8a2a48, hair: 0x140f0c, skin: 0xb07848, scale: 0.98, hairStyle: 'braid' },
    tn_payan:    { shirt: 0x7ab8d8, pants: 0x33506e, hair: 0x140f0c, skin: 0xb07848, scale: 0.72, hairStyle: 'short' },
    tn_ponnu:    { shirt: 0xf2994a, pants: 0xc23a5a, hair: 0x140f0c, skin: 0xb07848, scale: 0.7, hairStyle: 'long' },
    tn_teen_boy: { shirt: 0x3a86d8, pants: 0x2a3a55, hair: 0x140f0c, skin: 0xa66a42, scale: 1.14, hairStyle: 'short' },
    tn_teen_girl:{ shirt: 0x5a9a8a, pants: 0xe8dcc8, hair: 0x140f0c, skin: 0xb07848, scale: 1.08, hairStyle: 'long' },
    tn_farmer:   { shirt: 0xe8e0cc, pants: 0x5a7a5a, hair: 0x140f0c, skin: 0x8a5636, scale: 1.02, hairStyle: 'short' },
    tn_vyapari:  { shirt: 0xf0ead8, pants: 0xf4efe0, hair: 0x1c1410, skin: 0xa66a42, scale: 1.0, hairStyle: 'short' },
    tn_pujari:   { shirt: 0xa66a42, pants: 0xf4efe0, hair: 0x1c1410, skin: 0xa66a42, scale: 1.02, hairStyle: 'short' },
    tn_teacher:  { shirt: 0x8a5a8a, pants: 0x5a3a6e, hair: 0x140f0c, skin: 0xa66a42, scale: 1.0, hairStyle: 'braid' },
    tn_snake_charmer: { shirt: 0xc7742c, pants: 0x3a6a8a, hair: 0x140f0c, skin: 0x8a5636, scale: 1.0, hairStyle: 'short' },
    tn_bus_conductor: { shirt: 0x24365e, pants: 0x3a3f35, hair: 0x140f0c, skin: 0x9a6238, capColor: 0x1e2c4e, scale: 1.02, hairStyle: 'short' },
    tn_auto_driver:   { shirt: 0xe8e2d2, pants: 0x33506e, hair: 0x140f0c, skin: 0x8a5636, scale: 1.0, hairStyle: 'short' },
    tn_police_local:  { shirt: 0xb8a06a, pants: 0x8a7a52, hair: 0x140f0c, skin: 0x9a6238, capColor: 0xa8905e, scale: 1.04, hairStyle: 'short' },
    tn_kid_street:    { shirt: 0xd8c85a, pants: 0x6e4a3a, hair: 0x0e0c0a, skin: 0x8a5636, scale: 0.7, hairStyle: 'short' }
};
// Batch-spec aliases (same archetype, longer names from the prose list)
CHARACTER_PRESETS.tn_naattukootam_farmer = CHARACTER_PRESETS.tn_farmer;
CHARACTER_PRESETS.tn_kalai_teacher = CHARACTER_PRESETS.tn_teacher;

// Stickman Archer GLB variants (MIT, Abolfazl Soltan) — paths relative
// to characters3d/. Loaded asynchronously by stickman-archer/index.js.
export const ARCHER_VARIANTS = {
    archer: 'stickman-archer/models/StickmanArcher.glb',
    archer_blue: 'stickman-archer/models/variants/StickmanArcher_Blue.glb',
    archer_gold: 'stickman-archer/models/variants/StickmanArcher_Gold.glb',
    archer_green: 'stickman-archer/models/variants/StickmanArcher_Green.glb',
    archer_red: 'stickman-archer/models/variants/StickmanArcher_Red.glb',
    archer_violet: 'stickman-archer/models/variants/StickmanArcher_Violet.glb'
};
export function isArcherPreset(name) { return Object.prototype.hasOwnProperty.call(ARCHER_VARIANTS, name); }

export function listCharacterPresets() {
    return Object.keys(CHARACTER_PRESETS);
}

let _flameTex = null, _inkTex = null;
const flameTex = () => (_flameTex ??= makeRadialTexture('rgba(255,244,210,0.95)', 'rgba(255,170,70,0.40)'));
const inkTex = () => (_inkTex ??= makeRadialTexture('rgba(6,5,12,0.92)', 'rgba(10,8,20,0.55)'));

// Identical twin pair (mirror/duplicate horror). Second twin is a
// touch smaller; both stand in a wrapper group at x ±0.45.
export function createTwins(overrides = {}) {
    const base = { ...CHARACTER_PRESETS.twins, ...overrides };
    const a = createBigHeadPerson({ ...base });
    const b = createBigHeadPerson({ ...base, scale: (base.scale ?? 0.9) * 0.98 });
    a.group.position.x = -0.45; b.group.position.x = 0.45;
    const group = new THREE.Group(); group.add(a.group, b.group);
    return { group, twins: [a, b], a, b };
}

// Translucent ghost child: ghost preset + all materials faded.
export function createGhostChild(overrides = {}) {
    const person = createBigHeadPerson({ ...CHARACTER_PRESETS.ghost_child, ...overrides });
    person.group.traverse(o => {
        if (o.isMesh && o.material) {
            const mats = Array.isArray(o.material) ? o.material : [o.material];
            mats.forEach(mt => { mt.transparent = true; mt.opacity = Math.min(1, (mt.opacity ?? 1) * 0.55); mt.depthWrite = false; });
        }
    });
    const ink = new THREE.Sprite(new THREE.SpriteMaterial({ map: inkTex(), transparent: true, depthWrite: false, opacity: 0.35 }));
    ink.scale.set(1.1, 1.6, 1); ink.position.y = 0.85; person.group.add(ink);
    person.isGhost = true; person.inkSprite = ink;
    return person;
}

// Dark figure with a blank white mask and a single glowing orb eye.
export function createMaskedIntruder(overrides = {}) {
    const person = createBigHeadPerson({ ...CHARACTER_PRESETS.masked_intruder, ...overrides });
    const mask = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 14), toonMaterial(0xf2eee6, { roughness: 0.45 }));
    mask.position.set(0, 0.2, 0.24); mask.scale.set(0.95, 1.15, 0.45);
    person.headPivot.add(mask);
    const orb = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.95 }));
    orb.scale.setScalar(0.07); orb.position.set(0.06, 0.24, 0.36); person.headPivot.add(orb);
    person.mask = mask; person.eyeOrb = orb;
    return person;
}

// ---- Tamil Nadu attire/accessory helpers (stylized, rig-local coords) ----
function _moustache(p, color = 0x1c1410) {
    // two swept wings meeting at the centre (handlebar suggestion, stylized)
    const mat = toonMaterial(color, { roughness: 0.95 });
    [-1, 1].forEach(sd => {
        const wing = box(p.headPivot, 0.075, 0.022, 0.018, mat, sd * 0.045, 0.135, 0.315);
        wing.rotation.set(0.25, sd * 0.35, sd * -0.38);
    });
}
function _glasses(p) {
    const mat = toonMaterial(0x2a2c33, { roughness: 0.4 });
    [-1, 1].forEach(sd => {
        const lens = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.007, 8, 18), mat);
        lens.position.set(sd * 0.13, 0.26, 0.325); p.headPivot.add(lens);
        box(p.headPivot, 0.008, 0.008, 0.16, mat, sd * 0.19, 0.285, 0.24);
    });
    box(p.headPivot, 0.06, 0.008, 0.008, mat, 0, 0.275, 0.325);
}
function _pottu(p, color = 0xc22430) {
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.008, 12), toonMaterial(color, { roughness: 0.5 }));
    d.rotation.x = Math.PI / 2; d.position.set(0, 0.365, 0.305); p.headPivot.add(d); return d;
}
function _jasmine(p) {
    const mat = toonMaterial(0xf8f4e8, { roughness: 0.8 });
    for (let i = 0; i < 9; i++) {
        const a = Math.PI * (i / 8);
        const s = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 6), mat);
        s.position.set(Math.cos(a) * 0.31, 0.22 + Math.sin(a) * 0.3, -0.1 - Math.sin(a) * 0.16);
        p.headPivot.add(s);
    }
}
function _bun(p, color = 0xd8d4cc) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), toonMaterial(color, { roughness: 0.95 }));
    b.position.set(0, 0.44, -0.24); p.headPivot.add(b); return b;
}
function _plait(p, side, ribbonColor = 0xc23a5a, len = 0.28) {
    const plait = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.011, len, 8), toonMaterial(0x140f0c, { roughness: 0.95 }));
    plait.position.set(side * 0.31, 0.12 - len / 2 + 0.18, -0.04); plait.rotation.z = side * 0.14; p.headPivot.add(plait);
    box(p.headPivot, 0.035, 0.05, 0.012, toonMaterial(ribbonColor, { roughness: 0.8 }), side * 0.33, 0.12 - len + 0.16, -0.04);
    return plait;
}
function _towel(p, color, side = 1) {
    const t = box(p.group, 0.09, 0.36, 0.018, toonMaterial(color, { roughness: 0.95 }), side * 0.17, 0.94, 0.185);
    t.rotation.x = 0.1; return t;
}
function _headTowel(p, color) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.045, 10, 22), toonMaterial(color, { roughness: 0.95 }));
    t.rotation.x = Math.PI / 2 - 0.18; t.position.set(0, 0.4, -0.02); t.scale.set(1, 1, 0.82); p.headPivot.add(t); return t;
}
function _thread(p) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.011, 8, 24), toonMaterial(0xf0ead8, { roughness: 0.9 }));
    t.position.set(0, 0.92, 0.03); t.rotation.set(0.5, 0, 0.65); t.scale.set(1, 1.2, 0.55); p.group.add(t); return t;
}
function _vibhuti(p) {
    [0.345, 0.375, 0.405].forEach(y => {
        const s = box(p.headPivot, 0.14, 0.016, 0.01, toonMaterial(0xf2f2f2, { roughness: 0.9 }), 0, y, 0.305);
        s.rotation.x = 0.3;
    });
}
function _noseRing(p) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.004, 6, 14), toonMaterial(0xc8a44a, { roughness: 0.35 }));
    r.position.set(0.055, 0.145, 0.315); p.headPivot.add(r); return r;
}
function _cane(p) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.017, 0.92, 8), toonMaterial(0x6e4a2c, { roughness: 0.85 }));
    c.position.set(0.4, 0.46, 0.2); c.rotation.z = 0.1; c.rotation.x = 0.08; p.group.add(c); return c;
}
function _bag(p, color) {
    const b = box(p.group, 0.22, 0.3, 0.1, toonMaterial(color, { roughness: 0.9 }), 0, 0.88, -0.23);
    box(p.group, 0.22, 0.09, 0.02, toonMaterial(color, { roughness: 0.9 }), 0, 1.0, -0.17);
    return b;
}
function _snakeBasket(p) {
    const g = new THREE.Group(); g.position.set(0.5, 0, 0.32); p.group.add(g);
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.2, 14), toonMaterial(0xb89a68, { roughness: 0.95 }));
    basket.position.y = 0.1; g.add(basket);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.018, 8, 20), toonMaterial(0x9a7a50, { roughness: 0.95 }));
    rim.rotation.x = Math.PI / 2; rim.position.y = 0.2; g.add(rim);
    const pts = [new THREE.Vector3(0, 0.18, 0), new THREE.Vector3(0.05, 0.3, 0.02), new THREE.Vector3(-0.03, 0.42, 0.03), new THREE.Vector3(0, 0.52, 0.06)];
    const snake = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.022, 8), toonMaterial(0x7a8a4a, { roughness: 0.7 }));
    g.add(snake);
    const hood = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.14, 12), toonMaterial(0x8a9a55, { roughness: 0.7 }));
    hood.position.set(0, 0.5, 0.0); hood.scale.set(1, 1, 0.4); g.add(hood);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), toonMaterial(0x7a8a4a, { roughness: 0.7 }));
    head.position.set(0, 0.55, 0.07); g.add(head);
    return g;
}

// ---- TN garment geometry (drape rules: veshti pleat, saree pallu+pleats) ----
function _bareFeet(p) {
    const skin = toonMaterial(0x9a6238, { roughness: 0.8 });
    p.legs.forEach(leg => leg.pivot.traverse(o => {
        if (o.isMesh && o.geometry?.type === 'BoxGeometry') o.material = skin;
    }));
}
function _veshti(p, { color = 0xf4efe0, tucked = false } = {}) {
    const h = tucked ? 0.42 : 0.72, yC = tucked ? 0.62 : 0.44;
    const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.205, tucked ? 0.185 : 0.165, h, 18, 1, true),
        toonMaterial(color, { roughness: 0.9, side: THREE.DoubleSide }));
    wrap.position.y = yC; p.group.add(wrap);
    const hem = new THREE.Mesh(new THREE.TorusGeometry(tucked ? 0.185 : 0.165, 0.011, 8, 22), toonMaterial(0xc8a44a, { roughness: 0.6 }));
    hem.rotation.x = Math.PI / 2; hem.position.y = yC - h / 2 + 0.015; p.group.add(hem);
    const waist = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.018, 8, 22), toonMaterial(color, { roughness: 0.9 }));
    waist.rotation.x = Math.PI / 2; waist.position.y = yC + h / 2 - 0.01; p.group.add(waist);
    // front pleat (kattu): vertical strip + shadow line beside it
    const pleat = box(p.group, 0.05, h * 0.92, 0.014, toonMaterial(color, { roughness: 0.9 }), 0, yC, 0.19);
    pleat.rotation.x = 0.05;
    box(p.group, 0.011, h * 0.88, 0.016, toonMaterial(0x8a7a5c, { roughness: 0.95 }), 0.034, yC, 0.192);
    if (tucked) {
        const knot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), toonMaterial(color, { roughness: 0.9 }));
        knot.position.set(0, yC + h / 2 - 0.03, 0.2); knot.scale.set(1.2, 0.8, 0.7); p.group.add(knot);
    }
    return wrap;
}
function _saree(p, { lower = 0x8a2a48, pallu = 0xd4a017, pleat = 0x6e1f38 } = {}) {
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.25, 0.78, 18, 1, true),
        toonMaterial(lower, { roughness: 0.9, side: THREE.DoubleSide }));
    skirt.position.y = 0.45; p.group.add(skirt);
    const hem = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.013, 8, 22), toonMaterial(0xc8a44a, { roughness: 0.6 }));
    hem.rotation.x = Math.PI / 2; hem.position.y = 0.07; p.group.add(hem);
    // pleat fan lines on the front half
    for (let i = -2; i <= 2; i++) {
        const a = i * 0.32;
        const strip = box(p.group, 0.013, 0.68, 0.01, toonMaterial(pleat, { roughness: 0.95 }), Math.sin(a) * 0.228, 0.45, Math.cos(a) * 0.228);
        strip.rotation.y = a;
    }
    // pallu: diagonal drape from right shoulder to left waist
    const band = box(p.group, 0.1, 0.64, 0.016, toonMaterial(pallu, { roughness: 0.85 }), 0.015, 0.92, 0.195);
    band.rotation.z = 0.62; band.rotation.x = 0.08;
    return skirt;
}
function _pavadai(p, color = 0xc23a5a) {
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.26, 0.42, 18, 1, true),
        toonMaterial(color, { roughness: 0.9, side: THREE.DoubleSide }));
    skirt.position.y = 0.4; p.group.add(skirt);
    const hem = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.012, 8, 22), toonMaterial(0xf2c94c, { roughness: 0.6 }));
    hem.rotation.x = Math.PI / 2; hem.position.y = 0.2; p.group.add(hem);
    return skirt;
}
function _kurti(p, color = 0x5a9a8a) {
    const tunic = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.55, 18, 1, true),
        toonMaterial(color, { roughness: 0.9, side: THREE.DoubleSide }));
    tunic.position.y = 0.68; p.group.add(tunic);
    return tunic;
}
function _turban(p, color = 0xe07830) {
    const mat = toonMaterial(color, { roughness: 0.9 });
    [[0.3, 0.4], [0.27, 0.48], [0.22, 0.55]].forEach(([r, y], i) => {
        const band = new THREE.Mesh(new THREE.TorusGeometry(r, 0.045, 10, 22), mat);
        band.position.set(0, y, -0.02); band.rotation.x = Math.PI / 2 - 0.16 + i * 0.07; band.scale.set(1, 1, 0.85);
        p.headPivot.add(band);
    });
    const jewel = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), toonMaterial(0xc8a44a, { roughness: 0.3 }));
    jewel.position.set(0, 0.48, 0.3); p.headPivot.add(jewel);
}
function _topknot(p) {
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), toonMaterial(0x140f0c, { roughness: 0.95 }));
    k.position.set(0, 0.54, -0.06); k.scale.set(1, 0.85, 1); p.headPivot.add(k); return k;
}
function _noseStud(p) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), toonMaterial(0xc8a44a, { roughness: 0.3 }));
    s.position.set(0.045, 0.15, 0.325); p.headPivot.add(s); return s;
}
function _ticketPouch(p) {
    const pouch = box(p.group, 0.1, 0.13, 0.035, toonMaterial(0x9a7a4a, { roughness: 0.9 }), 0.24, 0.66, 0.1);
    pouch.rotation.z = 0.1;
    box(p.group, 0.1, 0.03, 0.04, toonMaterial(0x7a5f38, { roughness: 0.9 }), 0.24, 0.74, 0.1);
    return pouch;
}

// Tamil Nadu archetype with attire/accessories attached (stylized).
// Hunched elders also get the 'hunched' pose applied.
export function createTnCharacter(name, overrides = {}) {
    const person = createCharacter(name, overrides);
    const acc = [];
    const add = (label, fn) => { fn(); acc.push(label); };
    switch (name) {
        case 'tn_thatha':
            add('veshti_pleat', () => _veshti(person, { color: 0xf4efe0 }));
            add('bare_feet', () => _bareFeet(person));
            add('moustache_grey', () => _moustache(person, 0xd8d4cc));
            add('towel_shoulder', () => _towel(person, 0xf2ecd8, 1));
            add('cane', () => _cane(person)); break;
        case 'tn_paatti':
            add('saree_pallu_pleats', () => _saree(person, { lower: 0x6e3a5a, pallu: 0xd4a017, pleat: 0x52294a }));
            add('jasmine_bun', () => _jasmine(person));
            add('pottu', () => _pottu(person));
            add('nose_ring', () => _noseRing(person));
            add('cane', () => _cane(person)); break;
        case 'tn_ayya':
            add('veshti_pleat', () => _veshti(person, { color: 0xf4efe0 }));
            add('bare_feet', () => _bareFeet(person));
            add('moustache', () => _moustache(person));
            add('sacred_thread', () => _thread(person)); break;
        case 'tn_amma':
            add('saree_pallu_pleats', () => _saree(person, { lower: 0x8a2a48, pallu: 0xd4a017, pleat: 0x6e1f38 }));
            add('jasmine_hair', () => _jasmine(person));
            add('pottu', () => _pottu(person));
            add('nose_stud', () => _noseStud(person)); break;
        case 'tn_payan':
            add('school_bag', () => _bag(person, 0xc23a5a)); break;
        case 'tn_ponnu':
            add('pavadai_skirt', () => _pavadai(person, 0xc23a5a));
            add('plaits_ribbons', () => { _plait(person, -1, 0xc23a5a); _plait(person, 1, 0xc23a5a); });
            add('pottu', () => _pottu(person)); break;
        case 'tn_teen_boy':
            add('backpack', () => _bag(person, 0x33506e)); break;
        case 'tn_teen_girl':
            add('kurti_tunic', () => _kurti(person, 0x5a9a8a));
            add('long_plait', () => _plait(person, 1, 0x3a86d8, 0.42));
            add('pottu', () => _pottu(person)); break;
        case 'tn_farmer': case 'tn_naattukootam_farmer':
            add('veshti_tucked', () => _veshti(person, { color: 0xe8e0cc, tucked: true }));
            add('bare_feet', () => _bareFeet(person));
            add('head_towel', () => _headTowel(person, 0xf0ead8)); break;
        case 'tn_vyapari':
            add('veshti_pleat', () => _veshti(person, { color: 0xf4efe0 }));
            add('moustache', () => _moustache(person));
            add('glasses', () => _glasses(person)); break;
        case 'tn_pujari':
            add('veshti_pleat', () => _veshti(person, { color: 0xf4efe0 }));
            add('bare_feet', () => _bareFeet(person));
            add('topknot', () => _topknot(person));
            add('vibhuti_marks', () => _vibhuti(person));
            add('sacred_thread', () => _thread(person)); break;
        case 'tn_teacher': case 'tn_kalai_teacher':
            add('saree_pallu_pleats', () => _saree(person, { lower: 0x5a3a6e, pallu: 0xc8a44a, pleat: 0x452c56 }));
            add('pottu', () => _pottu(person));
            add('glasses', () => _glasses(person));
            add('book_in_hand', () => {
                const bk = createBook({});
                bk.group.position.set(0, -0.04, 0.06); bk.group.rotation.x = -0.5;
                person.arms[1].hand.add(bk.group);
            }); break;
        case 'tn_snake_charmer':
            add('turban_layers', () => _turban(person, 0xe07830));
            add('bead_necklace', () => {
                const beads = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.014, 8, 22), toonMaterial(0x5a3a22, { roughness: 0.8 }));
                beads.position.set(0, 1.02, 0.05); beads.rotation.x = Math.PI / 2 - 0.35; person.group.add(beads);
            });
            add('snake_basket', () => _snakeBasket(person)); break;
        case 'tn_bus_conductor':
            add('whistle', () => {
                const w = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.045, 8), toonMaterial(0xc8ccd4, { roughness: 0.35 }));
                w.rotation.x = Math.PI / 2; w.position.set(0.03, 0.115, 0.335); person.headPivot.add(w);
            });
            add('ticket_pouch', () => _ticketPouch(person));
            add('ticket_bundle', () => box(person.arms[1].hand, 0.055, 0.075, 0.014, toonMaterial(0xf6efdc, { roughness: 0.9 }), 0, -0.04, 0.04)); break;
        case 'tn_auto_driver':
            add('lungi_tucked', () => _veshti(person, { color: 0x33506e, tucked: true }));
            add('towel_shoulder', () => _towel(person, 0xd83a3a, -1)); break;
        case 'tn_police_local':
            add('lungi_wrap', () => _veshti(person, { color: 0x8a7a52, tucked: true }));
            add('moustache', () => _moustache(person)); break;
        case 'tn_kid_street':
            add('bare_feet', () => _bareFeet(person)); break;
        default:
            break;
    }
    if (name === 'tn_thatha' || name === 'tn_paatti') {
        applyPose(person, 'hunched');
        person.group.rotation.x = 0.14; // whole-body elder lean ~8°
    }
    person.tnAccessories = acc;
    person.tnArchetype = name;
    return person;
}

export function createCharacter(name, overrides = {}) {
    if (isArcherPreset(name)) {
        throw new Error(`'${name}' is a GLB preset — use loadStickmanArcher('${name}') from stickman-archer/index.js (async), not createCharacter`);
    }
    if (name === 'ghost_child') return createGhostChild(overrides);
    if (name === 'masked_intruder') return createMaskedIntruder(overrides);
    if (name === 'twins') return createTwins(overrides).a;
    const preset = CHARACTER_PRESETS[name];
    if (!preset) throw new Error(`unknown character preset '${name}' (have: ${listCharacterPresets().join(', ')}; archer GLB: ${Object.keys(ARCHER_VARIANTS).join(', ')})`);
    return createBigHeadPerson({ ...preset, ...overrides });
}

export default createCharacter;
