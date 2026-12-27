// =====================================================
// environments/stairwell/index.js — stairwell set + uniform actors
// Production Factory asset library. Extracted from the night-stairs
// films: steps, railing, boots on mat, closing door (hinge pivot),
// and a uniformed flashlight actor factory (belt/buttons/torch).
// =====================================================
import * as THREE from 'three';
import { toonMaterial, box, tubeBetween, V3, makeRadialTexture } from '../../materials/toon.js';
import { makeSmoothNoiseTexture } from '../../procedural/smooth-textures.js';
import { createBigHeadPerson } from '../../characters3d/bighead/index.js';

const floorTexS = makeSmoothNoiseTexture({ min: 200, max: 255, scale: 0.05, anisotropy: 8 });
floorTexS.repeat.set(3, 3);
const wallTexS = makeSmoothNoiseTexture({ min: 215, max: 255, scale: 0.035, srgb: true, anisotropy: 8 });
wallTexS.repeat.set(3, 1.5);
const glowTexS = makeRadialTexture('rgba(255,244,210,0.95)', 'rgba(255,170,70,0.40)');

export function buildStairwell(scene, { x = 9.5 } = {}) {
    const SX = x;
    const g = new THREE.Group(); scene.add(g);
    const matDarkWood = toonMaterial(0x5a3a26, { roughness: 0.7 });
    const matFaceDark = toonMaterial(0x241a16, { roughness: 0.6 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(6, 7), toonMaterial(0x4a5566, { map: floorTexS }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(SX, 0, 0.6); floor.receiveShadow = true; g.add(floor);
    box(g, 6, 3.6, 0.15, toonMaterial(0x5a6273, { map: wallTexS }), SX, 1.8, -2.4);
    box(g, 0.15, 3.6, 7, toonMaterial(0x4c5462, { map: wallTexS }), SX - 2.6, 1.8, 0.4);
    for (let i = 0; i < 6; i++) {
        box(g, 2.3, 0.18 * (i + 1), 0.44, toonMaterial(0x6a7284, { roughness: 0.9 }), SX - 0.6, 0.09 * (i + 1), -0.4 - i * 0.44);
    }
    tubeBetween(g, V3(SX - 1.65, 0.85, 0.35), V3(SX - 1.65, 2.0, -2.3), 0.035, matDarkWood);
    const mat2 = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.7), toonMaterial(0x7a4a3a, { roughness: 1 }));
    mat2.rotation.x = -Math.PI / 2; mat2.position.set(SX + 1.35, 0.015, 0.9); g.add(mat2);
    [-0.14, 0.14].forEach(bx => {
        box(g, 0.16, 0.09, 0.34, matFaceDark, SX + 1.35 + bx, 0.06, 0.9);
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.3, 10), matFaceDark);
        shaft.position.set(SX + 1.35 + bx, 0.22, 0.78); g.add(shaft);
    });
    // closing door on the back wall (hinge pivot at its left jamb)
    const doorPivot = new THREE.Group(); doorPivot.position.set(SX - 2.05, 0, -2.28); g.add(doorPivot);
    box(doorPivot, 0.95, 1.95, 0.07, toonMaterial(0x4a3a30, { roughness: 0.8 }), 0.475, 0.98, 0);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), toonMaterial(0xc8a44a, { roughness: 0.35 }));
    knob.position.set(0.82, 0.98, 0.07); doorPivot.add(knob);
    box(g, 1.15, 2.1, 0.1, matDarkWood, SX - 1.58, 1.02, -2.42);
    return { group: g, doorPivot, SX };
}

export function createStairActor(scene, { x, z, y = 0, coat = 0x33455c } = {}) {
    const p = createBigHeadPerson({ shirt: coat, pants: 0x2c3138, hair: 0x1c1a20, scale: 1.08, hairStyle: 'short' });
    scene.add(p.group);
    p.group.position.set(x, y, z);
    const matFaceDark = toonMaterial(0x241a16, { roughness: 0.6 });
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.09, 0.37), matFaceDark);
    belt.position.y = 0.72; p.group.add(belt);
    for (let i = 0; i < 3; i++) {
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), matFaceDark);
        b.position.set(0, 0.98 - i * 0.16, 0.19); p.group.add(b);
    }
    const arm = p.arms[1];
    arm.pivot.rotation.x = -0.95;
    const torch = new THREE.Group(); torch.position.set(0, -0.5, 0.06); arm.pivot.add(torch);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.22, 10), matFaceDark);
    tube.rotation.x = Math.PI / 2; torch.add(tube);
    const faceMat = toonMaterial(0xfff6d8, { emissive: 0xffdf9a, emissiveIntensity: 3.2, roughness: 0.3 });
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.05, 12), faceMat);
    lens.position.z = 0.115; torch.add(lens);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexS, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.9 }));
    glow.scale.setScalar(0.95); glow.position.z = 0.16; torch.add(glow);
    const light = new THREE.PointLight(0xffe2b0, 2.2, 4.5, 2);
    light.position.set(0, 0, 0.3); torch.add(light);
    p.eyeArcs.forEach(e => { e.visible = false; });
    return { person: p, group: p.group, baseY: y, baseZ: z, light };
}

export default buildStairwell;
