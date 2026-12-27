// =====================================================
// materials/toon.js — shared toon materials + ink outlines + mesh helpers
// Production Factory asset library (free to use in our projects).
// Consumers: characters3d/bighead, environments/*, three-js projects.
// =====================================================
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

function makeGradient(values) {
    const data = new Uint8Array(values);
    const tx = new THREE.DataTexture(data, values.length, 1, THREE.RedFormat);
    tx.minFilter = THREE.NearestFilter; tx.magFilter = THREE.NearestFilter;
    tx.generateMipmaps = false; tx.needsUpdate = true;
    return tx;
}
export const toonGradient = makeGradient([140, 200, 255]);
export const toonGradientSoft = makeGradient([200, 235, 255]);

export function toonMaterial(color, opts = {}) {
    const { roughness, metalness, ...rest } = opts;
    return new THREE.MeshToonMaterial({ color, gradientMap: toonGradient, ...rest });
}

export const outlineMat = new THREE.MeshBasicMaterial({ color: 0x201612, side: THREE.BackSide });
export const OUTLINES = [];

export function addOutline(mesh, s = 1.05) {
    const o = new THREE.Mesh(mesh.geometry, outlineMat);
    o.scale.setScalar(s); o.userData.isOutline = true;
    mesh.add(o); OUTLINES.push(o);
    return o;
}

// Add inverted-hull outlines to box-shaped furniture/props under root.
export function addPropOutlines(root, maxDim = 2.6) {
    const targets = [];
    root.traverse(o => {
        if (o.isMesh && o.geometry && o.geometry.type === 'BoxGeometry' && !o.userData.isOutline) {
            const gp = o.geometry.parameters;
            if (gp && gp.width < maxDim && gp.height < maxDim && !o.children.some(c => c.userData.isOutline)) targets.push(o);
        }
    });
    targets.forEach(m => addOutline(m, 1.05));
    return targets.length;
}

export function box(parent, w, h, d, mat, x, y, z) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); parent.add(m); return m;
}
export function rbox(parent, w, h, d, r, mat, x, y, z) {
    const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, r), mat);
    m.position.set(x, y, z); parent.add(m); return m;
}
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export function tubeBetween(parent, a, b, r, mat) {
    const dir = new THREE.Vector3().subVectors(b, a); const len = dir.length();
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), mat);
    m.position.copy(a).addScaledVector(dir, 0.5);
    m.quaternion.setFromUnitVectors(V3(0, 1, 0), dir.normalize());
    parent.add(m); return m;
}

export function hash2(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
}

export function makeCanvasTex(w, h, draw, srgb = true) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
}

export function makeRadialTexture(inner, mid) {
    return makeCanvasTex(128, 128, (ctx, w, h) => {
        const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
        g.addColorStop(0, inner); g.addColorStop(0.35, mid); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    });
}
