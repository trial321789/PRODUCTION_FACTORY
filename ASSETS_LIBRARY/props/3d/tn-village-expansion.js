// =====================================================
// props/3d/tn-village-expansion.js — Tamil Nadu village asset expansion
// Production Factory asset library (tn_* builders). Reusable NPR/toon
// props extending the rural Tamil Nadu village universe: weekly market
// stalls, bus stop shelter, village gate arch, rice mill hopper, washing ghat,
// clay pot stack, vendor pushcart, temple rath wheel, toddy tapper ladder,
// and panchayat notice board. Palettes match tn-village.js.
// =====================================================
import * as THREE from 'three';
import { toonMaterial, addOutline, box, rbox, tubeBetween, V3, makeCanvasTex, hash2 } from '../../materials/toon.js';
import { TN_PALETTE, tnFlameTex as flameTex } from './tn-village.js';

const M = (c, o = {}) => toonMaterial(c, { roughness: 0.7, ...o });
function cyl(parent, r1, r2, h, mat, x, y, z, seg = 14) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat);
    m.position.set(x, y, z); parent.add(m); return m;
}
function sph(parent, r, mat, x, y, z, sx = 1, sy = 1, sz = 1) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat);
    m.position.set(x, y, z); m.scale.set(sx, sy, sz); parent.add(m); return m;
}
function finish(group) {
    group.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return group;
}
function base(group, state = 'idle') {
    const p = { group: finish(group), mesh: group, state, update() {}, trigger() {} };
    p.group.userData.prop = p;
    return p;
}
function lathe(parent, pts, mat, x = 0, y = 0, z = 0) {
    const pts2 = pts.map(([a, b]) => new THREE.Vector2(a, b));
    const m = new THREE.Mesh(new THREE.LatheGeometry(pts2, 22), mat);
    m.position.set(x, y, z); parent.add(m); return m;
}
function solidWheel(r = 0.16, w = 0.07, tireColor = 0x1a1a1e, hubColor = 0xb8bcc4) {
    const g = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.TorusGeometry(r, w * 0.55, 10, 24), M(tireColor, { roughness: 0.9 }));
    tire.rotation.y = Math.PI / 2; g.add(tire); addOutline(tire, 1.05);
    const hub = cyl(g, r * 0.45, r * 0.45, w * 1.1, M(hubColor, { roughness: 0.4 }), 0, 0, 0, 14);
    hub.rotation.z = Math.PI / 2; g.add(hub);
    return g;
}

// 1. Village Welcome Arch / Gateway (ஊராட்சி நுழைவு வாயில்)
export function createTnVillageGateArch({ w = 3.6, h = 2.8 } = {}) {
    const g = new THREE.Group();
    const stone = M(TN_PALETTE.stoneGrey, { roughness: 0.95 });
    // two massive pillars
    [-w / 2 + 0.3, w / 2 - 0.3].forEach(x => {
        box(g, 0.6, h, 0.6, stone, x, h / 2, 0);
        box(g, 0.72, 0.15, 0.72, M(0xb85c38), x, h + 0.08, 0);
    });
    // top lintel beam
    const lintel = box(g, w + 0.4, 0.45, 0.7, M(0xf0e2c8, { roughness: 0.9 }), 0, h + 0.35, 0);
    addOutline(lintel, 1.03);
    // central pediment / arch peak
    const pediment = new THREE.Mesh(new THREE.ConeGeometry(w * 0.35, 0.6, 4), M(TN_PALETTE.terracotta, { roughness: 0.85 }));
    pediment.position.set(0, h + 0.85, 0); pediment.rotation.y = Math.PI / 4; pediment.scale.set(1.4, 1, 0.6);
    g.add(pediment); addOutline(pediment, 1.04);
    // Tamil welcome sign board
    const signTex = makeCanvasTex(256, 64, (ctx, cw, ch) => {
        ctx.fillStyle = '#1f3a5f'; ctx.fillRect(0, 0, cw, ch);
        ctx.fillStyle = '#f2d98a'; ctx.font = '700 28px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('அன்பlə வர, கிராமத்திற்கு!', cw / 2, ch / 2 + 2);
    });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.75, 0.28), new THREE.MeshBasicMaterial({ map: signTex }));
    sign.position.set(0, h + 0.35, 0.36); g.add(sign);
    const p = base(g); return { ...p, lintel, sign };
}

// 2. Bus Stop Shelter (பேருந்து நிறுத்தம்) with bench & tin roof
export function createTnBusStopShelter({ w = 2.4, d = 1.4, h = 2.1 } = {}) {
    const g = new THREE.Group();
    const iron = M(0x3a3f45, { roughness: 0.6 });
    [-w / 2 + 0.1, w / 2 - 0.1].forEach(sx => {
        [-d / 2 + 0.1, d / 2 - 0.1].forEach(sz => {
            cyl(g, 0.035, 0.035, h, iron, sx, h / 2, sz, 8);
        });
    });
    // concrete bench
    const bench = box(g, w - 0.3, 0.42, 0.5, M(TN_PALETTE.stoneGrey, { roughness: 0.9 }), 0, 0.21, 0);
    addOutline(bench, 1.04);
    // corrugated tin roof (sloped)
    const roof = box(g, w + 0.3, 0.06, d + 0.3, M(0x5a6a78, { roughness: 0.5 }), 0, h + 0.05, 0);
    roof.rotation.x = -0.12; addOutline(roof, 1.04);
    // timetable / route board
    const board = box(g, 0.45, 0.55, 0.03, M(0xf4efe0), -w / 2 + 0.3, h / 2, -d / 2 + 0.08);
    const p = base(g); return { ...p, bench, roof, board };
}

// 3. Weekly Market Vegetable / Fruit Stall (சந்தை தள்ளுவண்டி / கடை)
export function createTnMarketStall({ w = 1.4, d = 1.0 } = {}) {
    const g = new THREE.Group();
    const wood = M(0x8a6238, { roughness: 0.8 });
    const table = box(g, w, 0.72, d, wood, 0, 0.36, 0); addOutline(table, 1.04);
    // colourful produce heaps (tomatoes, brinjals, drumsticks)
    [-0.35, 0, 0.35].forEach((x, i) => {
        const col = [0xd9381E, 0x5a2a6e, 0x4a8a34][i];
        sph(g, 0.14, M(col, { roughness: 0.7 }), x, 0.79, 0, 1.2, 0.55, 1.2);
    });
    // overhead canvas awning poles & canopy
    [-w / 2 + 0.08, w / 2 - 0.08].forEach(sx => {
        [-d / 2 + 0.08, d / 2 - 0.08].forEach(sz => {
            cyl(g, 0.02, 0.02, 1.8, wood, sx, 0.9, sz, 8);
        });
    });
    const awning = box(g, w + 0.2, 0.04, d + 0.2, M(TN_PALETTE.vermilion, { roughness: 0.85 }), 0, 1.82, 0);
    awning.rotation.x = 0.15;
    const p = base(g); return { ...p, table, awning };
}

// 4. Village Clay Pot Stack (குடம் அடுக்கு) for water storage
export function createTnClayPotStack({ count = 3 } = {}) {
    const g = new THREE.Group();
    let y = 0;
    for (let i = 0; i < count; i++) {
        const scale = 1 - i * 0.18;
        const pot = lathe(g, [
            [0.001, 0], [0.12 * scale, 0.01], [0.22 * scale, 0.09],
            [0.17 * scale, 0.24], [0.1 * scale, 0.32], [0.12 * scale, 0.35]
        ], M(TN_PALETTE.clayDark, { roughness: 0.85 }), 0, y, 0);
        addOutline(pot, 1.04);
        y += 0.33;
    }
    const p = base(g); return { ...p };
}

// 5. Washing Stone Ghat / Step (துணி துவைக்கும் கல் மேடை)
export function createTnWashingGhat({ } = {}) {
    const g = new THREE.Group();
    const stone = M(TN_PALETTE.stoneGrey, { roughness: 0.9 });
    // sloping washing slab over water/drain
    const slab = box(g, 1.2, 0.18, 0.75, stone, 0, 0.22, 0);
    slab.rotation.x = -0.22; addOutline(slab, 1.04);
    // step platform
    box(g, 1.4, 0.14, 0.9, stone, 0, 0.07, 0.2);
    // wet soap / beating stick
    box(g, 0.06, 0.03, 0.35, M(0x5a3a26), 0.2, 0.35, -0.1).rotation.y = 0.4;
    const p = base(g); return { ...p, slab };
}

// 6. Panchayat Office / Notice Board (ஊராட்சி மன்ற அறிவிப்பு பலகை)
export function createTnPanchayatBoard({ } = {}) {
    const g = new THREE.Group();
    cyl(g, 0.035, 0.035, 2.2, M(0x3a3f45), -0.5, 1.1, 0, 8);
    cyl(g, 0.035, 0.035, 2.2, M(0x3a3f45), 0.5, 1.1, 0, 8);
    const board = box(g, 1.4, 0.9, 0.05, M(0x2e4a3a, { roughness: 0.7 }), 0, 1.8, 0);
    addOutline(board, 1.04);
    // white notice paper pinned
    box(g, 0.5, 0.65, 0.012, M(0xf8f4e8), -0.3, 1.8, 0.03);
    box(g, 0.5, 0.65, 0.012, M(0xf8f4e8), 0.3, 1.8, 0.03);
    const roof = box(g, 1.6, 0.04, 0.3, M(TN_PALETTE.terracotta), 0, 2.28, 0);
    roof.rotation.x = 0.15;
    const p = base(g); return { ...p, board, roof };
}

// 7. Toddy Tapper Palm Ladder (பனையேறும் ஏணி)
export function createTnToddyLadder({ h = 3.2 } = {}) {
    const g = new THREE.Group();
    const wood = M(0x8a6238, { roughness: 0.85 });
    [-0.18, 0.18].forEach(x => cyl(g, 0.025, 0.025, h, wood, x, h / 2, 0, 8));
    for (let y = 0.2; y < h; y += 0.3) {
        cyl(g, 0.018, 0.018, 0.38, wood, 0, y, 0, 8).rotation.z = Math.PI / 2;
    }
    const p = base(g); return { ...p };
}

// 8. Rice Mill Grain Hopper (நெல் அரைக்கும் புனல்)
export function createTnRiceMillHopper({ } = {}) {
    const g = new THREE.Group();
    const metal = M(0x7a828c, { roughness: 0.45 });
    // inverted large cone hopper
    const hopper = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.85, 20, 1, true), metal);
    hopper.position.y = 1.1; hopper.rotation.x = Math.PI; g.add(hopper); addOutline(hopper, 1.04);
    // support stand legs
    [-1, 1].forEach(sx => {
        [-1, 1].forEach(sz => {
            cyl(g, 0.03, 0.03, 0.9, metal, sx * 0.5, 0.45, sz * 0.5, 8);
        });
    });
    // outlet spout at bottom
    cyl(g, 0.06, 0.06, 0.25, metal, 0, 0.25, 0, 12);
    const p = base(g); return { ...p, hopper };
}

FINISH: { finish(g); }
