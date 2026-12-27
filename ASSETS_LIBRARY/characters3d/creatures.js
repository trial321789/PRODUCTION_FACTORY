// =====================================================
// characters3d/creatures.js — quadruped/bird/creature builders
// Production Factory asset library. Low-poly procedural animals
// (toon materials + ink outlines) so films stop hand-building
// creatures per scene: dog, cat, bird, rat, shadow_hound
// (glowing eyes + ink body) and spider_creature (8 posed legs,
// paprika3d procedural-ik concept — static pose, no solver).
// Forward is +Z, feet rest on y=0. Each builder returns
// { group, head, legs[], ...part handles }.
// =====================================================
import * as THREE from 'three';
import { toonMaterial, addOutline, box, makeRadialTexture } from '../materials/toon.js';

let _flameTex = null, _inkTex = null;
const flameTex = () => (_flameTex ??= makeRadialTexture('rgba(255,244,210,0.95)', 'rgba(255,170,70,0.40)'));
const inkTex = () => (_inkTex ??= makeRadialTexture('rgba(6,5,12,0.92)', 'rgba(10,8,20,0.55)'));

function finish(group) {
    group.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return group;
}
function eyePair(headGroup, y, z, dx, scale = 0.035, color = 0x241a16, glow = false) {
    const eyes = [-dx, dx].map(ex => {
        if (glow) {
            const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.95 }));
            s.scale.setScalar(scale * 2.2); s.position.set(ex, y, z); headGroup.add(s); return s;
        }
        const e = new THREE.Mesh(new THREE.SphereGeometry(scale, 10, 8), toonMaterial(color));
        e.position.set(ex, y, z); headGroup.add(e); addOutline(e, 1.15); return e;
    });
    return eyes;
}

function quadruped({ bodyLen = 0.55, bodyR = 0.16, legLen = 0.32, color = 0x9a6a42, belly = null, headR = 0.13, ear = 'floppy', tail = 'down', snout = 0.1, eyeGlow = false, ink = false } = {}) {
    const group = new THREE.Group();
    const mat = toonMaterial(color, { roughness: 0.9 });
    const matDark = toonMaterial(0x241a16, { roughness: 0.7 });
    const bodyY = legLen + bodyR * 0.85;
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(bodyR, bodyLen, 6, 14), mat);
    body.rotation.x = Math.PI / 2; body.position.y = bodyY; group.add(body); addOutline(body, 1.06);
    if (belly !== null) {
        const chest = new THREE.Mesh(new THREE.SphereGeometry(bodyR * 0.92, 14, 10), toonMaterial(belly, { roughness: 0.95 }));
        chest.position.set(0, bodyY - bodyR * 0.25, bodyLen * 0.28); chest.scale.set(0.85, 0.8, 0.9); group.add(chest);
    }
    const head = new THREE.Group(); head.position.set(0, bodyY + headR * 0.35, bodyLen / 2 + bodyR * 0.55); group.add(head);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(headR, 18, 14), mat);
    skull.scale.set(1, 0.92, 1); head.add(skull); addOutline(skull, 1.06);
    const snoutMesh = box(head, headR * 0.9, headR * 0.62, snout, mat, 0, -headR * 0.18, headR + snout / 2 - 0.02);
    addOutline(snoutMesh, 1.08);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.22, 10, 8), matDark);
    nose.position.set(0, -headR * 0.05, headR + snout - 0.01); head.add(nose);
    const eyes = eyePair(head, headR * 0.28, headR * 0.82, headR * 0.42, headR * 0.16, 0x1a1410, eyeGlow);
    if (ear === 'pointy') {
        [-1, 1].forEach(sd => {
            const e = new THREE.Mesh(new THREE.ConeGeometry(headR * 0.34, headR * 0.75, 10), mat);
            e.position.set(sd * headR * 0.55, headR * 0.95, -headR * 0.1); e.rotation.z = -sd * 0.18; head.add(e); addOutline(e, 1.08);
        });
    } else if (ear === 'round') {
        [-1, 1].forEach(sd => {
            const e = new THREE.Mesh(new THREE.CylinderGeometry(headR * 0.34, headR * 0.34, headR * 0.1, 12), mat);
            e.position.set(sd * headR * 0.62, headR * 0.72, 0); e.rotation.z = Math.PI / 2; head.add(e);
        });
    } else { // floppy
        [-1, 1].forEach(sd => {
            const e = box(head, headR * 0.32, headR * 0.85, headR * 0.55, mat, sd * headR * 0.95, headR * 0.15, 0);
            e.rotation.z = sd * 0.12; addOutline(e, 1.07);
        });
    }
    const legs = [];
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sz]) => {
        const pivot = new THREE.Group(); pivot.position.set(sx * bodyR * 0.62, bodyY - bodyR * 0.4, sz * (bodyLen * 0.32)); group.add(pivot);
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(bodyR * 0.3, bodyR * 0.24, legLen, 10), mat);
        leg.position.y = -legLen / 2; pivot.add(leg); addOutline(leg, 1.1);
        box(pivot, bodyR * 0.72, bodyR * 0.32, bodyR * 0.95, matDark, 0, -legLen + bodyR * 0.12, bodyR * 0.18);
        legs.push({ pivot, side: sx, front: sz > 0 });
    });
    let tailMesh;
    if (tail === 'up') {
        tailMesh = new THREE.Mesh(new THREE.CylinderGeometry(bodyR * 0.16, bodyR * 0.1, bodyLen * 0.85, 8), mat);
        tailMesh.position.set(0, bodyY + bodyLen * 0.3, -bodyLen / 2 - bodyR * 0.5); tailMesh.rotation.x = -0.5; group.add(tailMesh);
    } else if (tail === 'long') {
        const pts = [new THREE.Vector3(0, bodyY, -bodyLen / 2 - bodyR * 0.4), new THREE.Vector3(0.03, bodyY - legLen * 0.3, -bodyLen / 2 - bodyR - 0.22), new THREE.Vector3(-0.03, bodyY - legLen * 0.55, -bodyLen / 2 - bodyR - 0.4)];
        tailMesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, bodyR * 0.1, 6), toonMaterial(color, { roughness: 0.9 }));
        group.add(tailMesh);
    } else {
        tailMesh = new THREE.Mesh(new THREE.CylinderGeometry(bodyR * 0.18, bodyR * 0.1, bodyLen * 0.5, 8), mat);
        tailMesh.position.set(0, bodyY - bodyR * 0.1, -bodyLen / 2 - bodyR * 0.55); tailMesh.rotation.x = 0.7; group.add(tailMesh);
    }
    let inkSprite = null;
    if (ink) {
        inkSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: inkTex(), transparent: true, depthWrite: false, opacity: 0.5 }));
        inkSprite.scale.set(bodyLen * 1.7, bodyY * 1.7, 1); inkSprite.position.set(0, bodyY * 0.8, -0.05); group.add(inkSprite);
    }
    return { group: finish(group), head, body, legs, eyes, tail: tailMesh, inkSprite };
}

export function createDog({ size = 1, color = 0x9a6a42 } = {}) {
    const r = quadruped({ bodyLen: 0.55, bodyR: 0.16, legLen: 0.32, color, belly: 0xe8dcc8, headR: 0.13, ear: 'floppy', tail: 'down', snout: 0.11 });
    r.group.scale.setScalar(size);
    // tongue
    const tongue = box(r.head, 0.045, 0.012, 0.06, toonMaterial(0xe88aa0, { roughness: 0.6 }), 0, -0.06, 0.19);
    return { ...r, tongue };
}
export function createCat({ size = 1, color = 0x5a5e6a } = {}) {
    const r = quadruped({ bodyLen: 0.42, bodyR: 0.12, legLen: 0.24, color, headR: 0.105, ear: 'pointy', tail: 'up', snout: 0.045, eyeGlow: false });
    r.group.scale.setScalar(size);
    // whiskers
    const wmat = new THREE.MeshBasicMaterial({ color: 0xe8e8e8 });
    [-1, 1].forEach(sd => [0, 1, 2].forEach(i => {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.0016, 0.0016, 0.09, 4), wmat);
        w.position.set(sd * 0.075, -0.01 + (i - 1) * 0.012, 0.125);
        w.rotation.z = Math.PI / 2 + sd * (i - 1) * 0.18; w.rotation.y = -sd * 0.25;
        r.head.add(w);
    }));
    return r;
}
export function createRat({ size = 1, color = 0x8a8378 } = {}) {
    const r = quadruped({ bodyLen: 0.3, bodyR: 0.075, legLen: 0.1, color, headR: 0.065, ear: 'round', tail: 'long', snout: 0.07 });
    r.group.scale.setScalar(size);
    return r;
}
export function createShadowHound({ size = 1.25 } = {}) {
    const r = quadruped({ bodyLen: 0.62, bodyR: 0.17, legLen: 0.36, color: 0x14101c, headR: 0.14, ear: 'pointy', tail: 'down', snout: 0.12, eyeGlow: true, ink: true });
    r.group.scale.setScalar(size);
    return r;
}

export function createBird({ size = 1, color = 0x3a86d8, beakColor = 0xf2994a } = {}) {
    const group = new THREE.Group();
    const mat = toonMaterial(color, { roughness: 0.85 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), mat);
    body.scale.set(0.85, 1, 1.25); body.position.y = 0.24; group.add(body); addOutline(body, 1.06);
    const head = new THREE.Group(); head.position.set(0, 0.4, 0.1); group.add(head);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), mat);
    head.add(skull); addOutline(skull, 1.06);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.1, 10), toonMaterial(beakColor, { roughness: 0.6 }));
    beak.rotation.x = Math.PI / 2; beak.position.set(0, -0.01, 0.13); head.add(beak);
    const eyes = eyePair(head, 0.03, 0.075, 0.048, 0.016);
    const wings = [-1, 1].map(sd => {
        const w = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), mat);
        w.scale.set(0.25, 0.7, 1.15); w.position.set(sd * 0.115, 0.26, -0.01); w.rotation.z = sd * 0.25; group.add(w); addOutline(w, 1.06);
        return w;
    });
    const tail = box(group, 0.1, 0.015, 0.16, mat, 0, 0.3, -0.2); tail.rotation.x = 0.35; addOutline(tail, 1.07);
    const legs = [-1, 1].map(sd => {
        const pivot = new THREE.Group(); pivot.position.set(sd * 0.045, 0.14, 0.02); group.add(pivot);
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 6), toonMaterial(0xf2994a));
        leg.position.y = -0.07; pivot.add(leg);
        box(pivot, 0.05, 0.01, 0.07, toonMaterial(beakColor), 0, -0.135, 0.015);
        return { pivot, side: sd, front: true };
    });
    group.scale.setScalar(size);
    return { group: finish(group), head, body, wings, legs, eyes };
}

export function createSpiderCreature({ size = 1, color = 0x1c1626, eyeColor = null } = {}) {
    const group = new THREE.Group();
    const mat = toonMaterial(color, { roughness: 0.95 });
    const thorax = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), mat);
    thorax.scale.set(1, 0.75, 1.1); thorax.position.set(0, 0.34, 0.12); group.add(thorax); addOutline(thorax, 1.05);
    const abdomen = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), mat);
    abdomen.scale.set(1, 0.85, 1.25); abdomen.position.set(0, 0.38, -0.22); group.add(abdomen); addOutline(abdomen, 1.05);
    const eyeGroup = new THREE.Group(); eyeGroup.position.set(0, 0.36, 0.28); group.add(eyeGroup);
    const eyes = eyePair(eyeGroup, 0.02, 0.02, 0.055, 0.028, 0x1a1410, eyeColor !== null);
    if (eyeColor !== null) eyes.forEach(e => { if (e.material?.color) e.material.color.set(eyeColor); });
    const legs = [];
    [-1, 1].forEach(sd => {
        for (let i = 0; i < 4; i++) {
            const hip = new THREE.Group();
            hip.position.set(sd * 0.13, 0.34, 0.16 - i * 0.11);
            hip.rotation.y = sd * (0.5 - i * 0.32);
            group.add(hip);
            const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.012, 0.34, 6), mat);
            upper.position.set(sd * 0.16, 0.1, 0); upper.rotation.z = sd * 1.05; hip.add(upper);
            const knee = new THREE.Group(); knee.position.set(sd * 0.31, 0.19, 0); hip.add(knee);
            const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.005, 0.36, 6), mat);
            lower.position.set(sd * 0.05, -0.16, 0); lower.rotation.z = sd * 0.35; knee.add(lower);
            legs.push({ pivot: hip, knee, side: sd, index: i });
        }
    });
    group.scale.setScalar(size);
    return { group: finish(group), thorax, abdomen, legs, eyes };
}

export const CREATURES = {
    dog: createDog, cat: createCat, bird: createBird, rat: createRat,
    shadow_hound: createShadowHound, spider_creature: createSpiderCreature
};
export function createCreature(name, opts = {}) {
    const fn = CREATURES[name];
    if (!fn) throw new Error(`unknown creature '${name}' (have: ${Object.keys(CREATURES).join(', ')})`);
    return fn(opts);
}

export default createCreature;
