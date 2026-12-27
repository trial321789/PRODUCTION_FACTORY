// =====================================================
// characters3d/bighead/index.js — big-head cartoon character factory
// Production Factory asset library. One builder for all projects:
// proportions/face/hair from the v5/v6 night-stairs films, matching
// the reference reel's ink-face language (arc eyes happy, oval eyes
// shock, brows on skin under fringe, O-mouth, bob hair options).
// Caller adds .group to its scene/graph. Returns pivots for posing:
// { group, headPivot, eyes, eyeArcs, browL, browR, mouthO, smile, arms, legs }
// arms[i] = { pivot, hand, side }  legs[i] = { pivot, side } (hip pivots)
// =====================================================
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toonMaterial, toonGradientSoft, addOutline, box, rbox } from '../../materials/toon.js';

export function createBigHeadPerson({ shirt = 0x3a7bd5, pants = 0x333a44, skin = 0xf6cf9f, hair = 0x4a2e1e, scale = 0.85, capColor = null, hairStyle = 'bob' } = {}) {
    const g = new THREE.Group();
    const matShirt = toonMaterial(shirt, { roughness: 0.85 });
    const matPants = toonMaterial(pants, { roughness: 0.9 });
    const matSkinL = toonMaterial(skin, { roughness: 0.65 });
    const matHairL = toonMaterial(hair, { roughness: 0.9 });
    matSkinL.gradientMap = toonGradientSoft; matHairL.gradientMap = toonGradientSoft;
    const matFaceDark = toonMaterial(0x241a16, { roughness: 0.6 });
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
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.365, 24, 12, 0, Math.PI * 2, 0, hairStyle === 'bob' ? 1.05 : 1.15), matHairL);
    hairCap.position.y = 0.22; hairCap.scale.set(1.18, 0.95, 0.98); headPivot.add(hairCap); addOutline(hairCap, 1.04);
    const hairSides = new THREE.Group(); headPivot.add(hairSides);
    [-1, 1].forEach(sd => {
        const panel = new THREE.Mesh(new RoundedBoxGeometry(0.13, 0.62, 0.30, 2, 0.05), matHairL);
        panel.position.set(sd * 0.37, 0.06, -0.03); hairSides.add(panel); addOutline(panel, 1.06);
    });
    const hairBack = new THREE.Mesh(new RoundedBoxGeometry(0.58, 0.58, 0.10, 2, 0.04), matHairL);
    hairBack.position.set(0, 0.08, -0.31); hairSides.add(hairBack);
    hairSides.visible = hairStyle === 'bob' && capColor === null;
    if (capColor !== null) {
        const matCap = toonMaterial(capColor, { roughness: 0.8 });
        const crown = new THREE.Mesh(new THREE.SphereGeometry(0.365, 20, 10, 0, Math.PI * 2, 0, 1.05), matCap);
        crown.position.y = 0.235; headPivot.add(crown);
        const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.025, 16), matCap);
        brim.position.set(0, 0.42, 0.3); brim.scale.set(1, 1, 1.3); headPivot.add(brim);
        hairCap.visible = false;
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
    const mouthO = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), matFaceDark);
    mouthO.position.set(0, 0.10, 0.30); mouthO.scale.set(0.001, 0.001, 0.5); mouthO.visible = false; headPivot.add(mouthO);
    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 8, 20, Math.PI), matFaceDark);
    smile.position.set(0, 0.13, 0.31); smile.rotation.z = Math.PI; headPivot.add(smile);
    g.scale.setScalar(scale);
    return { group: g, headPivot, eyes, eyeArcs, browL, browR, mouthO, smile, arms, legs };
}

export default createBigHeadPerson;
