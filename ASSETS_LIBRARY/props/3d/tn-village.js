// =====================================================
// props/3d/tn-village.js — Tamil Nadu village asset batch
// Production Factory asset library (tn_* builders). Reusable
// NPR/toon props, vehicles, trees, temple structures and rural
// set pieces with animation handles ({group, mesh, state,
// update(t), trigger(), ...parts}). Palettes: terracotta,
// mustard, coconut green, brass, vermilion, indigo.
// Re-exported from props/3d/index.js. Original code.
// =====================================================
import * as THREE from 'three';
import { toonMaterial, addOutline, box, rbox, tubeBetween, V3, makeRadialTexture, makeCanvasTex, hash2 } from '../../materials/toon.js';
import { createWallClock } from './index.js';

let _flameTex = null, _steamTex = null;
const flameTex = () => (_flameTex ??= makeRadialTexture('rgba(255,244,210,0.95)', 'rgba(255,170,70,0.40)'));
const steamTex = () => (_steamTex ??= makeRadialTexture('rgba(255,255,255,0.55)', 'rgba(255,255,255,0.18)'));

export const TN_PALETTE = {
    terracotta: 0xB85C38, clayDark: 0x7A3F28, mustard: 0xD4A017, coconutGreen: 0x4A7C59,
    leafGreen: 0x5a9a3a, brass: 0xC5A059, vermilion: 0xD9381E, indigo: 0x1F3A5F,
    vibhutiWhite: 0xF2F2F2, turmeric: 0xf2b83a, stoneGrey: 0x8a8578, mudBrown: 0x9a7452, cream: 0xf4efe0
};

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
function flameSprite(sx = 0.1, sy = 0.16) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.95 }));
    s.scale.set(sx, sy, 1); return s;
}
function steamSprites(parent, count = 3, y0 = 0.3) {
    const arr = [];
    for (let i = 0; i < count; i++) {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex(), transparent: true, depthWrite: false, opacity: 0.3 }));
        s.position.set(0, y0, 0); s.userData.y0 = y0; s.userData.i = i;
        parent.add(s); arr.push(s);
    }
    return arr;
}
function steamUpdate(sprites, t, speed = 0.45, range = 0.4, on = true) {
    const n = sprites.length || 1;
    sprites.forEach((s, i) => {
        const ph = ((t * speed + i / n) % 1 + 1) % 1;
        s.position.y = (s.userData.y0 ?? 0.3) + ph * range;
        s.position.x = Math.sin((t + i * 1.7) * 2.1) * 0.03;
        s.material.opacity = on ? (1 - ph) * 0.32 : 0;
        s.scale.setScalar(0.13 + ph * 0.26);
        s.visible = on;
    });
}
function flickerUpdate(flames, t, base = 0.95) {
    flames.forEach((f, i) => {
        const k = 0.82 + hash2(Math.floor(t * 11), i * 3 + 1) * 0.36;
        f.material.opacity = base * k;
        const sy = f.scale.y || 0.16;
        f.scale.y = sy * (0.9 + k * 0.18);
    });
}
function lathe(parent, pts, mat, x = 0, y = 0, z = 0) {
    const pts2 = pts.map(([a, b]) => new THREE.Vector2(a, b));
    const m = new THREE.Mesh(new THREE.LatheGeometry(pts2, 22), mat);
    m.position.set(x, y, z); parent.add(m); return m;
}
function spokedWheel(r = 0.32, tube = 0.03, spokes = 8, tireColor = 0x2a2a2e, hubColor = 0x8a6a3a) {
    const g = new THREE.Group();
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 10, 26), M(tireColor, { roughness: 0.8 }));
    g.add(rim); addOutline(rim, 1.05);
    const hub = cyl(g, r * 0.22, r * 0.22, tube * 2.4, M(hubColor, { roughness: 0.6 }), 0, 0, 0, 12);
    hub.rotation.x = Math.PI / 2;
    for (let i = 0; i < spokes; i++) {
        const a = (i / spokes) * Math.PI * 2;
        const sp = cyl(g, tube * 0.32, tube * 0.32, r * 0.94, M(hubColor, { roughness: 0.7 }), Math.cos(a) * r * 0.47, Math.sin(a) * r * 0.47, 0, 6);
        sp.rotation.z = a - Math.PI / 2;
    }
    return g;
}
function solidWheel(r = 0.16, w = 0.07, tireColor = 0x1a1a1e, hubColor = 0xb8bcc4) {
    const g = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.TorusGeometry(r, w * 0.55, 10, 24), M(tireColor, { roughness: 0.9 }));
    tire.rotation.y = Math.PI / 2; g.add(tire); addOutline(tire, 1.05);
    const hub = cyl(g, r * 0.45, r * 0.45, w * 1.1, M(hubColor, { roughness: 0.4 }), 0, 0, 0, 14);
    hub.rotation.z = Math.PI / 2; g.add(hub);
    return g;
}
function rollWheels(p, wheels, t, speed = 5) {
    if (p.state === 'rolling' || p.state === 'running') wheels.forEach(w => { w.rotation.x = t * speed; });
}

// ---------- Daily life ----------
export function createTnKalUruli({ brass = TN_PALETTE.brass } = {}) {
    const g = new THREE.Group();
    const bowl = lathe(g, [[0.001, 0], [0.12, 0.008], [0.2, 0.028], [0.26, 0.065], [0.285, 0.105], [0.275, 0.125]], M(brass, { roughness: 0.3 }));
    addOutline(bowl, 1.04);
    const rimT = new THREE.Mesh(new THREE.TorusGeometry(0.278, 0.013, 8, 26), M(brass, { roughness: 0.3 }));
    rimT.rotation.x = Math.PI / 2; rimT.position.y = 0.122; g.add(rimT);
    const water = new THREE.Mesh(new THREE.CircleGeometry(0.24, 22), new THREE.MeshBasicMaterial({ color: 0xbdd8e8 }));
    water.rotation.x = -Math.PI / 2; water.position.y = 0.105; g.add(water);
    // floating flower petals
    for (let i = 0; i < 5; i++) sph(g, 0.018, M(i % 2 ? 0xf2994a : 0xf2e8f0, { roughness: 0.8 }), (hash2(i, 1) - 0.5) * 0.3, 0.115, (hash2(i, 2) - 0.5) * 0.3, 1, 0.4, 1);
    const steam = steamSprites(g, 3, 0.22);
    const p = base(g, 'steaming');
    p.update = t => steamUpdate(steam, t, 0.4, 0.38, p.state === 'steaming');
    p.trigger = () => { p.state = p.state === 'steaming' ? 'still' : 'steaming'; steam.forEach(s => { s.visible = p.state === 'steaming'; }); };
    return { ...p, bowl, water, steam };
}
export function createTnChatti({ clay = TN_PALETTE.clayDark } = {}) {
    const g = new THREE.Group();
    const pot = lathe(g, [[0.001, 0], [0.1, 0.005], [0.17, 0.07], [0.185, 0.15], [0.13, 0.24], [0.1, 0.27], [0.115, 0.3], [0.13, 0.3]], M(clay, { roughness: 0.85 }));
    addOutline(pot, 1.04);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.014, 8, 20), M(clay, { roughness: 0.85 }));
    rim.rotation.x = Math.PI / 2; rim.position.y = 0.3; g.add(rim);
    const bellyBand = new THREE.Mesh(new THREE.TorusGeometry(0.186, 0.01, 8, 22), M(0x5f3120, { roughness: 0.95 }));
    bellyBand.rotation.x = Math.PI / 2; bellyBand.position.y = 0.15; g.add(bellyBand);
    const water = new THREE.Mesh(new THREE.CircleGeometry(0.095, 18), new THREE.MeshBasicMaterial({ color: 0x9fc4d8 }));
    water.rotation.x = -Math.PI / 2; water.position.y = 0.285; g.add(water);
    const p = base(g); return { ...p, pot, water };
}
export function createTnKudam({ clay = 0xa85a38 } = {}) {
    const g = new THREE.Group();
    const pot = lathe(g, [[0.001, 0], [0.09, 0.005], [0.15, 0.09], [0.16, 0.22], [0.11, 0.38], [0.085, 0.44], [0.1, 0.475], [0.11, 0.475]], M(clay, { roughness: 0.85 }));
    addOutline(pot, 1.04);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.012, 8, 22), M(0xf2e8ce, { roughness: 0.9 }));
    band.rotation.x = Math.PI / 2; band.position.y = 0.2; g.add(band);
    const band2 = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.01, 8, 22), M(0x8a4a2e, { roughness: 0.95 }));
    band2.rotation.x = Math.PI / 2; band2.position.y = 0.32; g.add(band2);
    const p = base(g); return { ...p, pot };
}
export function createTnMortarPestle({ stone = 0x7a7568 } = {}) {
    const g = new THREE.Group();
    const mortar = cyl(g, 0.17, 0.13, 0.2, M(stone, { roughness: 0.95 }), 0, 0.1, 0, 18); addOutline(mortar, 1.05);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.02, 8, 22), M(stone, { roughness: 0.95 }));
    rim.rotation.x = Math.PI / 2; rim.position.y = 0.2; g.add(rim);
    const inner = new THREE.Mesh(new THREE.CircleGeometry(0.13, 18), M(0x4a453c, { roughness: 1 }));
    inner.rotation.x = -Math.PI / 2; inner.position.y = 0.185; g.add(inner);
    const rice = sph(g, 0.09, M(0xf6efdc, { roughness: 0.95 }), 0, 0.19, 0, 1, 0.35, 1);
    const pestle = new THREE.Group(); pestle.position.set(0.22, 0.05, 0.08); pestle.rotation.z = -0.5; g.add(pestle);
    const shaft = cyl(pestle, 0.028, 0.036, 0.42, M(0x6e6a5e, { roughness: 0.95 }), 0, 0.21, 0, 12); addOutline(shaft, 1.07);
    sph(pestle, 0.045, M(0x6e6a5e, { roughness: 0.95 }), 0, 0.02, 0);
    const p = base(g, 'idle');
    p.update = t => {
        if (p.state !== 'pounding') return;
        const cyc = (t % 0.9) / 0.9;
        pestle.position.y = 0.05 + Math.sin(cyc * Math.PI * 2) * 0.09 + 0.09;
        pestle.rotation.z = -0.5 + Math.sin(cyc * Math.PI * 2) * 0.18;
    };
    p.trigger = () => { p.state = p.state === 'pounding' ? 'idle' : 'pounding'; };
    return { ...p, mortar, pestle, rice };
}
export function createTnCharpai({ w = 0.65, l = 1.7, woodColor = 0x7a5230 } = {}) {
    const g = new THREE.Group();
    const tex = makeCanvasTex(128, 256, (ctx, cw, ch) => {
        // woven over-under rope grid: alternating light/dark cells
        for (let ry = 0; ry < ch / 16; ry++) for (let rx = 0; rx < cw / 16; rx++) {
            const over = (rx + ry) % 2 === 0;
            ctx.fillStyle = over ? '#cfa96e' : '#a37c46';
            ctx.fillRect(rx * 16, ry * 16, 16, 16);
            ctx.fillStyle = over ? 'rgba(90,62,30,0.5)' : 'rgba(230,205,160,0.5)';
            if (over) ctx.fillRect(rx * 16, ry * 16 + 11, 16, 5); else ctx.fillRect(rx * 16 + 11, ry * 16, 5, 16);
        }
        ctx.strokeStyle = 'rgba(80,55,28,0.65)'; ctx.lineWidth = 2;
        for (let x = 0; x <= cw; x += 16) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, ch); ctx.stroke(); }
    });
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(2, 5);
    const top = box(g, w, 0.03, l, new THREE.MeshToonMaterial({ map: tex }), 0, 0.38, 0); addOutline(top, 1.03);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => box(g, 0.055, 0.38, 0.055, M(woodColor), sx * (w / 2 - 0.03), 0.19, sz * (l / 2 - 0.03)));
    box(g, w, 0.05, 0.04, M(woodColor), 0, 0.36, -l / 2 + 0.02);
    box(g, w, 0.05, 0.04, M(woodColor), 0, 0.36, l / 2 - 0.02);
    const p = base(g); p.seatY = 0.4;
    return { ...p, top };
}
export function createTnTerracottaRoofTile({ cols = 5, rows = 2, color = TN_PALETTE.terracotta } = {}) {
    const g = new THREE.Group(); const mat = M(color, { roughness: 0.85 });
    box(g, cols * 0.16, 0.025, rows * 0.34, M(0x6e4a2c), 0, -0.01, 0);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const tile = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.32, 12, 1, true, 0, Math.PI), new THREE.MeshToonMaterial({ color, roughness: 0.85, side: THREE.DoubleSide }));
        tile.rotation.z = Math.PI / 2; tile.rotation.y = Math.PI / 2;
        tile.position.set((c - (cols - 1) / 2) * 0.15, 0.02, (r - (rows - 1) / 2) * 0.32);
        tile.rotation.x = 0; tile.rotation.order = 'YXZ'; tile.rotation.y = 0; tile.rotation.z = Math.PI / 2;
        g.add(tile);
    }
    const p = base(g); return { ...p };
}
export function createTnCowDungCakeStack({ count = 7 } = {}) {
    const g = new THREE.Group();
    for (let i = 0; i < count; i++) {
        const cake = cyl(g, 0.13 - i * 0.004, 0.125 - i * 0.004, 0.032, M(i % 2 ? 0x8a7a58 : 0x7a6c4e, { roughness: 1 }), (hash2(i, 1) - 0.5) * 0.05, 0.016 + i * 0.033, (hash2(i, 2) - 0.5) * 0.05, 14);
        cake.rotation.y = hash2(i, 3) * 3;
    }
    const p = base(g); return { ...p };
}
export function createTnFirewoodBundle({ logs = 6 } = {}) {
    const g = new THREE.Group();
    const spots = [[-0.07, 0.045], [0.07, 0.045], [0, 0.045], [-0.04, 0.13], [0.04, 0.13], [0, 0.21]];
    const logMeshes = [];
    for (let i = 0; i < logs; i++) {
        const [x, y] = spots[i % spots.length];
        const log = cyl(g, 0.042, 0.048, 0.85, M(i % 2 ? 0x8a6238 : 0x75502e, { roughness: 0.95 }), x, y, (hash2(i, 1) - 0.5) * 0.06, 10);
        log.rotation.x = Math.PI / 2; logMeshes.push(log);
    }
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.012, 8, 20), M(0xb89a68, { roughness: 1 }));
    band.position.set(0, 0.09, 0.18); band.scale.set(1, 1.15, 1); g.add(band);
    const p = base(g); return { ...p, logs: logMeshes };
}
export function createTnChulha({ clay = TN_PALETTE.clayDark } = {}) {
    const g = new THREE.Group();
    const dome = sph(g, 0.3, M(clay, { roughness: 0.95 }), 0, 0.1, 0, 1, 0.85, 1); addOutline(dome, 1.03);
    const mouth = box(g, 0.2, 0.14, 0.05, M(0x140f0c, { roughness: 1 }), 0, 0.1, 0.27);
    const flames = [];
    [-0.05, 0.02, 0.07].forEach((x, i) => {
        const f = flameSprite(0.09, 0.15); f.position.set(x, 0.13 + i * 0.015, 0.26); g.add(f); flames.push(f);
    });
    const pot = lathe(g, [[0.001, 0], [0.09, 0.005], [0.14, 0.06], [0.15, 0.13], [0.11, 0.19], [0.12, 0.21]], M(0x3a3a3e, { roughness: 0.6 }), 0, 0.3, 0);
    const steam = steamSprites(g, 3, 0.55);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.35 }));
    glow.scale.setScalar(0.5); glow.position.set(0, 0.14, 0.3); g.add(glow);
    const p = base(g, 'lit');
    p.update = t => {
        const on = p.state === 'lit';
        flickerUpdate(flames, t, on ? 0.95 : 0.1);
        flames.forEach(f => { f.visible = on; });
        glow.material.opacity = on ? 0.3 + hash2(Math.floor(t * 9), 2) * 0.15 : 0;
        steamUpdate(steam, t, 0.5, 0.45, on);
    };
    p.trigger = () => { p.state = p.state === 'lit' ? 'off' : 'lit'; p.update(0); };
    return { ...p, dome, flames, steam, pot };
}
function teaStallCounter(g, w = 1.1) {
    const counter = box(g, w, 0.72, 0.4, M(0x8a6238, { roughness: 0.8 }), 0, 0.36, 0); addOutline(counter, 1.03);
    box(g, w + 0.12, 0.04, 0.5, M(0xa87a48, { roughness: 0.7 }), 0, 0.74, 0);
    for (let i = 0; i < 4; i++) {
        const glass = cyl(g, 0.028, 0.022, 0.07, M(0xe8f2f6, { transparent: true, opacity: 0.4, roughness: 0.2 }), -w / 2 + 0.18 + i * 0.22, 0.795, 0.05, 12);
        glass.material.depthWrite = false;
        cyl(g, 0.024, 0.02, 0.04, M(0xd8762e, { roughness: 0.4 }), -w / 2 + 0.18 + i * 0.22, 0.782, 0.05, 12);
    }
    const jar = sph(g, 0.11, M(0xc23a5a, { roughness: 0.4 }), w / 2 - 0.16, 0.85, -0.08, 1, 0.85, 1);
    cyl(g, 0.05, 0.06, 0.03, M(0x8a2a42), w / 2 - 0.16, 0.95, -0.08, 12);
    return counter;
}
export function createTnTeashop({ } = {}) {
    const g = new THREE.Group();
    teaStallCounter(g, 1.15);
    [-1, 1].forEach(sd => box(g, 0.06, 1.5, 0.06, M(0x6e4a2c), sd * 0.55, 0.75, -0.18));
    const roof = box(g, 1.45, 0.04, 0.75, M(0xb85c38, { roughness: 0.9 }), 0, 1.58, 0.02); roof.rotation.x = 0.22;
    const signTex = makeCanvasTex(256, 64, (ctx, cw, ch) => {
        ctx.fillStyle = '#33506e'; ctx.fillRect(0, 0, cw, ch);
        ctx.fillStyle = '#f2d98a'; ctx.font = '700 34px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('டீ கடை', cw / 2, ch / 2 + 2);
    });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.18), new THREE.MeshBasicMaterial({ map: signTex }));
    sign.position.set(0, 1.38, 0.24); g.add(sign);
    const steam = steamSprites(g, 2, 0.9); steam.forEach(s => s.position.x = -0.3);
    const p = base(g, 'open');
    p.update = t => steamUpdate(steam, t, 0.5, 0.3, p.state === 'open');
    p.trigger = () => { p.state = p.state === 'open' ? 'closed' : 'open'; };
    return { ...p, steam, sign };
}
export const createTnSaraiSmallTeashop = createTnTeashop;
export function createTnVerandaPillar({ h = 2.2, woodColor = 0x7a5230 } = {}) {
    const g = new THREE.Group();
    box(g, 0.34, 0.12, 0.34, M(0x8a6a4a, { roughness: 0.85 }), 0, 0.06, 0);
    const post = box(g, 0.16, h, 0.16, M(woodColor, { roughness: 0.8 }), 0, h / 2 + 0.1, 0); addOutline(post, 1.04);
    box(g, 0.3, 0.1, 0.3, M(woodColor), 0, h + 0.12, 0);
    const chain = cyl(g, 0.006, 0.006, 0.3, M(0x4a4a4e, { roughness: 0.4 }), 0.22, h - 0.05, 0.1, 6);
    chain.rotation.z = 0.15;
    const lampMat = M(0xfff2cf, { emissive: 0xffcf7a, emissiveIntensity: 1.5, roughness: 0.3 });
    sph(g, 0.045, lampMat, 0.24, h - 0.24, 0.1);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.35 }));
    glow.scale.setScalar(0.4); glow.position.set(0.24, h - 0.24, 0.1); g.add(glow);
    const p = base(g, 'lit');
    p.update = t => { if (p.state === 'lit') { glow.material.opacity = 0.3 + hash2(Math.floor(t * 9), 4) * 0.14; } };
    p.trigger = () => { p.state = p.state === 'lit' ? 'off' : 'lit'; glow.visible = p.state === 'lit'; lampMat.emissiveIntensity = p.state === 'lit' ? 1.5 : 0.05; };
    return { ...p, post, glow };
}
export function createTnThoranam({ length = 1.6, strands = 4 } = {}) {
    const g = new THREE.Group();
    const rope = cyl(g, 0.008, 0.008, length, M(0x8a6238), 0, 0, 0, 8); rope.rotation.z = Math.PI / 2;
    const strandGroups = [];
    for (let sIdx = 0; sIdx < strands; sIdx++) {
        const pivot = new THREE.Group();
        pivot.position.set(-length / 2 + (sIdx + 0.5) * (length / strands), 0, 0);
        g.add(pivot);
        const dropLen = 0.3 + (sIdx % 2) * 0.12;
        for (let i = 0; i < 6; i++) {
            const leaf = sph(pivot, 0.035, M(i % 2 ? 0x4a8a3a : 0xf2994a, { roughness: 0.9 }), (i % 2 ? 0.025 : -0.025), -0.05 - i * (dropLen / 6), 0, 0.6, 1.3, 0.35);
            leaf.rotation.z = (i % 2 ? -0.4 : 0.4);
        }
        strandGroups.push(pivot);
    }
    const p = base(g);
    p.update = t => strandGroups.forEach((sg, i) => { sg.rotation.x = Math.sin(t * 1.4 + i * 1.3) * 0.14; sg.rotation.z = Math.sin(t * 0.9 + i) * 0.05; });
    return { ...p, strands: strandGroups, rope };
}
export function createTnKolamDecal({ size = 0.9 } = {}) {
    const tex = makeCanvasTex(256, 256, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(250,250,246,0.95)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
        const cx = w / 2, cy = h / 2;
        ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.stroke();
        for (let ring = 0; ring < 3; ring++) {
            const R = 42 + ring * 26;
            for (let i = 0; i < 12; i++) {
                const a = (i / 12) * Math.PI * 2 + ring * 0.26;
                ctx.beginPath(); ctx.arc(cx + Math.cos(a) * R, cy + Math.sin(a) * R, 15 + ring * 3, a, a + Math.PI * 1.45);
                ctx.stroke();
            }
        }
        // outer petal loops
        for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2;
            ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 108, cy + Math.sin(a) * 108, 13, a, a + Math.PI * 1.5); ctx.stroke();
        }
        ctx.fillStyle = 'rgba(250,250,246,0.95)';
        for (let gy = 0; gy < 5; gy++) for (let gx = 0; gx < 5; gx++) {
            ctx.beginPath(); ctx.arc(48 + gx * 40, 48 + gy * 40, 3.4, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#e04a28';
        ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.fill();
    });
    const g = new THREE.Group();
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    plane.rotation.x = -Math.PI / 2; plane.position.y = 0.005; g.add(plane);
    const p = base(g); p.group.traverse(o => { if (o.isMesh) o.castShadow = false; });
    return { ...p, plane };
}

// ---------- Food ----------
function smallBowl(parent, x, z, liquidColor, r = 0.055) {
    const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
    cyl(g, r, r * 0.55, 0.035, M(0xb8bcc4, { roughness: 0.35 }), 0, 0.018, 0, 16);
    const liq = new THREE.Mesh(new THREE.CircleGeometry(r * 0.85, 16), M(liquidColor, { roughness: 0.35 }));
    liq.rotation.x = -Math.PI / 2; liq.position.y = 0.032; g.add(liq);
    return g;
}
export function createTnIdliPlate({ } = {}) {
    const g = new THREE.Group();
    const plate = cyl(g, 0.16, 0.11, 0.022, M(0xb8bcc4, { roughness: 0.35 }), 0, 0.011, 0, 22); addOutline(plate, 1.04);
    [[-0.05, -0.03], [0.055, -0.02], [0, 0.055]].forEach(([x, z]) => sph(g, 0.042, M(0xf8f4e8, { roughness: 0.9 }), x, 0.045, z, 1, 0.62, 1));
    smallBowl(g, 0.13, 0.09, 0xd8762e, 0.045); // sambar
    smallBowl(g, -0.13, 0.09, 0xf0ead8, 0.045); // chutney
    const p = base(g); return { ...p, plate };
}
export function createTnDosaPlate({ } = {}) {
    const g = new THREE.Group();
    const plate = cyl(g, 0.17, 0.12, 0.022, M(0xb8bcc4, { roughness: 0.35 }), 0, 0.011, 0, 22); addOutline(plate, 1.04);
    const dosa = cyl(g, 0.035, 0.035, 0.24, M(0xd8a85e, { roughness: 0.85 }), -0.02, 0.05, 0, 14);
    dosa.rotation.z = Math.PI / 2; dosa.rotation.y = 0.25; addOutline(dosa, 1.06);
    smallBowl(g, 0.12, 0.06, 0xf0ead8, 0.045);
    smallBowl(g, 0.12, -0.07, 0xd8762e, 0.045);
    const steam = steamSprites(g, 2, 0.14);
    const p = base(g, 'steaming');
    p.update = t => steamUpdate(steam, t, 0.5, 0.22, p.state === 'steaming');
    p.trigger = () => { p.state = p.state === 'steaming' ? 'still' : 'steaming'; };
    return { ...p, plate, dosa, steam };
}
export function createTnPongalPot({ } = {}) {
    const g = new THREE.Group();
    const pot = lathe(g, [[0.001, 0], [0.1, 0.005], [0.16, 0.07], [0.165, 0.16], [0.12, 0.22], [0.13, 0.24]], M(TN_PALETTE.clayDark, { roughness: 0.85 }));
    addOutline(pot, 1.04);
    const dome = sph(g, 0.115, M(0xf2dfae, { roughness: 0.75 }), 0, 0.24, 0, 1, 0.55, 1);
    for (let i = 0; i < 5; i++) sph(g, 0.016, M(0xd8a83a, { roughness: 0.8 }), (hash2(i, 1) - 0.5) * 0.14, 0.29, (hash2(i, 2) - 0.5) * 0.14, 1, 0.6, 1);
    // turmeric stick + ginger bits
    cyl(g, 0.008, 0.01, 0.09, M(0xe09a2e), 0.06, 0.3, 0.03, 8).rotation.z = 0.4;
    const steam = steamSprites(g, 3, 0.34);
    const p = base(g, 'steaming');
    p.update = t => steamUpdate(steam, t, 0.55, 0.4, p.state === 'steaming');
    p.trigger = () => { p.state = p.state === 'steaming' ? 'still' : 'steaming'; };
    return { ...p, pot, dome, steam };
}
export function createTnSambarBowl({ } = {}) {
    const g = new THREE.Group();
    const bowl = cyl(g, 0.1, 0.055, 0.07, M(0xb8bcc4, { roughness: 0.35 }), 0, 0.035, 0, 20); addOutline(bowl, 1.05);
    const liquid = cyl(g, 0.088, 0.088, 0.012, M(0xd8762e, { roughness: 0.4 }), 0, 0.068, 0, 20);
    for (let i = 0; i < 6; i++) sph(g, 0.011, M(0x8a5636, { roughness: 0.8 }), (hash2(i, 1) - 0.5) * 0.11, 0.076, (hash2(i, 2) - 0.5) * 0.11, 1, 0.6, 1);
    for (let i = 0; i < 3; i++) box(g, 0.03, 0.006, 0.012, M(0x3a7a34), (hash2(i, 3) - 0.5) * 0.1, 0.077, (hash2(i, 4) - 0.5) * 0.1);
    const p = base(g); return { ...p, bowl, liquid };
}
export function createTnRasamBowl({ } = {}) {
    const g = new THREE.Group();
    const bowl = cyl(g, 0.1, 0.055, 0.07, M(0xb85c38, { roughness: 0.6 }), 0, 0.035, 0, 20); addOutline(bowl, 1.05);
    const liquid = cyl(g, 0.088, 0.088, 0.012, M(0xa83a24, { roughness: 0.4 }), 0, 0.068, 0, 20);
    for (let i = 0; i < 4; i++) { const w = box(g, 0.03, 0.012, 0.018, M(0xd84a34, { roughness: 0.7 }), (hash2(i, 1) - 0.5) * 0.1, 0.076, (hash2(i, 2) - 0.5) * 0.1); w.rotation.y = i * 0.8; }
    sph(g, 0.013, M(0xf2e8ce), 0.03, 0.078, 0.02, 1, 0.6, 1);
    const steam = steamSprites(g, 2, 0.12);
    const p = base(g, 'steaming');
    p.update = t => steamUpdate(steam, t, 0.5, 0.2, p.state === 'steaming');
    p.trigger = () => { p.state = p.state === 'steaming' ? 'still' : 'steaming'; };
    return { ...p, bowl, liquid, steam };
}
export function createTnCoconutHalf({ } = {}) {
    const g = new THREE.Group();
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.07, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M(0x6e4a2c, { roughness: 0.95, side: THREE.DoubleSide }));
    shell.position.y = 0.07; g.add(shell); addOutline(shell, 1.05);
    const flesh = new THREE.Mesh(new THREE.CircleGeometry(0.062, 18), M(0xf8f4e8, { roughness: 0.7 }));
    flesh.rotation.x = -Math.PI / 2; flesh.position.y = 0.068; g.add(flesh);
    const p = base(g); return { ...p, shell, flesh };
}
export function createTnBananaLeafMeal({ } = {}) {
    const g = new THREE.Group();
    const leaf = sph(g, 0.3, M(0x4a8a34, { roughness: 0.9 }), 0, 0.012, 0, 1, 0.045, 0.62); addOutline(leaf, 1.03);
    const stem = cyl(g, 0.008, 0.012, 0.14, M(0x5a8a3a), -0.34, 0.015, 0, 8); stem.rotation.z = Math.PI / 2;
    sph(g, 0.11, M(0xf8f4e8, { roughness: 0.95 }), -0.08, 0.045, 0, 1.15, 0.42, 0.9); // rice mound
    sph(g, 0.05, M(0xd8762e, { roughness: 0.85 }), 0.14, 0.04, -0.07, 1, 0.55, 1);
    sph(g, 0.045, M(0x7a9a3a, { roughness: 0.85 }), 0.15, 0.04, 0.04, 1, 0.55, 1);
    sph(g, 0.04, M(0xf2c94c, { roughness: 0.85 }), 0.05, 0.045, 0.1, 1, 0.5, 1);
    const papad = cyl(g, 0.055, 0.055, 0.006, M(0xe8d8a8, { roughness: 0.9 }), 0.2, 0.035, 0.0, 16);
    const p = base(g); return { ...p, leaf, papad };
}
export function createTnFilterCoffee({ } = {}) {
    const g = new THREE.Group();
    const dabara = lathe(g, [[0.001, 0], [0.055, 0.003], [0.075, 0.02], [0.085, 0.045]], M(0xc8ccd4, { roughness: 0.3 }));
    addOutline(dabara, 1.05);
    const froth = new THREE.Mesh(new THREE.CircleGeometry(0.07, 18), M(0xe8c8a0, { roughness: 0.6 }));
    froth.rotation.x = -Math.PI / 2; froth.position.y = 0.042; g.add(froth);
    const tumbler = lathe(g, [[0.001, 0], [0.032, 0.002], [0.038, 0.03], [0.042, 0.075], [0.045, 0.08]], M(0xc8ccd4, { roughness: 0.3 }), 0.11, 0.01, 0.02);
    const steam = steamSprites(g, 2, 0.12); steam.forEach(s => { s.position.x += 0.05; });
    const p = base(g, 'steaming');
    p.update = t => steamUpdate(steam, t, 0.45, 0.22, p.state === 'steaming');
    p.trigger = () => { p.state = p.state === 'steaming' ? 'still' : 'steaming'; };
    return { ...p, dabara, tumbler, steam };
}
export function createTnTeaGlass({ } = {}) {
    const g = new THREE.Group();
    const cup = cyl(g, 0.032, 0.024, 0.085, M(0xe8f2f6, { roughness: 0.2, transparent: true, opacity: 0.4, side: THREE.DoubleSide }), 0, 0.042, 0, 16);
    cup.material.depthWrite = false;
    cyl(g, 0.028, 0.022, 0.05, M(0xd8762e, { roughness: 0.4 }), 0, 0.032, 0, 16);
    const saucer = cyl(g, 0.055, 0.035, 0.012, M(0xb8bcc4, { roughness: 0.35 }), 0, 0.006, 0, 18);
    const steam = steamSprites(g, 2, 0.1);
    const p = base(g, 'steaming');
    p.update = t => steamUpdate(steam, t, 0.5, 0.18, p.state === 'steaming');
    p.trigger = () => { p.state = p.state === 'steaming' ? 'still' : 'steaming'; };
    return { ...p, cup, steam };
}
export function createTnBananaBunch({ color = 0xf2d13a, count = 7 } = {}) {
    const g = new THREE.Group();
    const stem = cyl(g, 0.016, 0.022, 0.16, M(0x6e8a3a), 0, 0.28, 0, 8); stem.rotation.z = 0.25;
    const bananas = [];
    for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const b = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.022, 8, 14, 2.1), M(color, { roughness: 0.65 }));
        b.position.set(Math.cos(a) * 0.07, 0.16, Math.sin(a) * 0.07);
        b.rotation.set(0.4, -a + Math.PI / 2, 2.4);
        g.add(b); bananas.push(b);
    }
    const p = base(g); p.update = t => { g.rotation.z = Math.sin(t * 1.2) * 0.03; };
    return { ...p, bananas, stem };
}
export function createTnSugarcaneStalk({ h = 1.5 } = {}) {
    const g = new THREE.Group();
    const stalk = cyl(g, 0.026, 0.032, h, M(0x9ab87a, { roughness: 0.7 }), 0, h / 2, 0, 12); addOutline(stalk, 1.05);
    for (let y = 0.22; y < h - 0.1; y += 0.22) {
        const node = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.008, 8, 14), M(0x7a9a5a, { roughness: 0.8 }));
        node.rotation.x = Math.PI / 2; node.position.y = y; g.add(node);
    }
    for (let i = 0; i < 4; i++) {
        const leaf = box(g, 0.035, 0.4, 0.006, M(0x6a9a4a, { roughness: 0.9 }), Math.cos(i * 1.7) * 0.06, h - 0.08, Math.sin(i * 1.7) * 0.06);
        leaf.rotation.set(Math.sin(i * 1.7) * 0.6, 0, -Math.cos(i * 1.7) * 0.6);
    }
    const p = base(g); p.update = t => { g.rotation.z = Math.sin(t * 1.1) * 0.02; };
    return { ...p, stalk };
}
export function createTnGroundnutHeap({ } = {}) {
    const g = new THREE.Group();
    const mound = sph(g, 0.16, M(0xc8a86a, { roughness: 1 }), 0, 0.02, 0, 1, 0.42, 1); addOutline(mound, 1.03);
    for (let i = 0; i < 14; i++) {
        const a = hash2(i, 1) * Math.PI * 2, d = hash2(i, 2) * 0.13;
        const nut = sph(g, 0.022, M(0xd8bc84, { roughness: 0.95 }), Math.cos(a) * d, 0.075 - d * 0.25, Math.sin(a) * d, 1.35, 0.75, 0.8);
        nut.rotation.y = hash2(i, 3) * 3;
    }
    const p = base(g); return { ...p, mound };
}
export function createTnPaanai({ } = {}) {
    const g = new THREE.Group();
    const pot = lathe(g, [[0.001, 0], [0.1, 0.005], [0.17, 0.07], [0.18, 0.16], [0.12, 0.24], [0.13, 0.26]], M(TN_PALETTE.clayDark, { roughness: 0.85 }));
    addOutline(pot, 1.04);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.014, 8, 22), M(TN_PALETTE.vermilion, { roughness: 0.8 }));
    band.rotation.x = Math.PI / 2; band.position.y = 0.19; g.add(band);
    const coconut = sph(g, 0.055, M(0x6e5638, { roughness: 0.95 }), 0, 0.3, 0, 1, 0.9, 1);
    for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const leaf = box(g, 0.03, 0.11, 0.006, M(0x4a8a34, { roughness: 0.9 }), Math.cos(a) * 0.05, 0.34, Math.sin(a) * 0.05);
        leaf.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
    }
    const p = base(g); return { ...p, pot, coconut };
}
export function createTnBetelLeafBox({ } = {}) {
    const g = new THREE.Group();
    const boxMesh = rbox(g, 0.2, 0.045, 0.14, 0.01, M(0x8a5a2e, { roughness: 0.7 }), 0, 0.022, 0); addOutline(boxMesh, 1.06);
    for (let i = 0; i < 5; i++) {
        const leaf = sph(g, 0.045, M(0x3a7a34, { roughness: 0.85 }), -0.06 + i * 0.03, 0.055, (hash2(i, 1) - 0.5) * 0.05, 0.75, 0.22, 1.05);
        leaf.rotation.y = hash2(i, 2) * 3;
    }
    sph(g, 0.02, M(0xf2e8ce), 0.07, 0.06, 0.03, 1, 0.7, 1); // areca nut bits
    const p = base(g); return { ...p, box: boxMesh };
}
export function createTnPalmJaggery({ } = {}) {
    const g = new THREE.Group();
    const block = rbox(g, 0.17, 0.06, 0.11, 0.018, M(0x7a4a26, { roughness: 0.85 }), 0, 0.03, 0); addOutline(block, 1.05);
    const chunk = rbox(g, 0.07, 0.045, 0.06, 0.012, M(0x8a5a30, { roughness: 0.9 }), 0.15, 0.022, 0.04);
    chunk.rotation.y = 0.5;
    const chunk2 = rbox(g, 0.055, 0.04, 0.05, 0.01, M(0x6e4020, { roughness: 0.9 }), -0.13, 0.02, -0.03);
    chunk2.rotation.y = -0.4;
    const p = base(g); return { ...p, block };
}

// ---------- Transport ----------
function wheelSet(p, wheels) {
    p._wheels = wheels;
    const prev = p.update;
    p.update = t => { if (p.state === 'rolling' || p.state === 'running') wheels.forEach(w => { w.rotation.x = t * 5; }); if (prev) prev.call(p, t); };
    return p;
}
export function createTnScooter({ color = 0x3a6a8a } = {}) {
    const g = new THREE.Group(); const mat = M(color, { roughness: 0.45 });
    const floor = box(g, 0.34, 0.05, 0.55, mat, 0, 0.32, 0.05); addOutline(floor, 1.04);
    const shield = box(g, 0.36, 0.55, 0.07, mat, 0, 0.62, 0.38); shield.rotation.x = -0.28; addOutline(shield, 1.04);
    const bodyRear = rbox(g, 0.36, 0.34, 0.62, 0.09, mat, 0, 0.5, -0.42); addOutline(bodyRear, 1.04);
    const seat = rbox(g, 0.3, 0.09, 0.48, 0.04, M(0x2a2018, { roughness: 0.9 }), 0, 0.71, -0.4);
    const bar = cyl(g, 0.016, 0.016, 0.44, M(0xb8bcc4, { roughness: 0.35 }), 0, 0.98, 0.3, 10); bar.rotation.z = Math.PI / 2;
    const lamp = sph(g, 0.045, M(0xfff2cf, { emissive: 0xffdf9a, emissiveIntensity: 1.2 }), 0, 0.86, 0.44, 1, 1, 0.6);
    const mirror1 = cyl(g, 0.006, 0.006, 0.14, M(0xb8bcc4), -0.2, 1.06, 0.3, 6); mirror1.rotation.z = 0.3;
    sph(g, 0.035, M(0xd8e4ea, { roughness: 0.2 }), -0.23, 1.13, 0.3, 1, 1, 0.35);
    const frontWheel = solidWheel(0.21, 0.06); frontWheel.position.set(0, 0.21, 0.52); g.add(frontWheel);
    const rearWheel = solidWheel(0.21, 0.07); rearWheel.position.set(0, 0.21, -0.58); g.add(rearWheel);
    [-1, 1].forEach(sd => { const fork = cyl(g, 0.014, 0.014, 0.5, M(0xb8bcc4, { roughness: 0.4 }), sd * 0.05, 0.45, 0.47, 8); fork.rotation.x = -0.28; });
    const stand = cyl(g, 0.011, 0.011, 0.34, M(0x2a2c33), -0.12, 0.14, -0.15, 8); stand.rotation.z = 0.5;
    const p = base(g, 'parked'); wheelSet(p, [frontWheel, rearWheel]);
    p.trigger = () => { p.state = p.state === 'rolling' ? 'parked' : 'rolling'; };
    return { ...p, wheels: [frontWheel, rearWheel], seat, lamp };
}
export function createTnCycleBlack({ } = {}) {
    const g = new THREE.Group();
    const frameMat = M(0x1c1e24, { roughness: 0.45 });
    const chrome = M(0xb8bcc4, { roughness: 0.35 });
    const tube = (a, b, r = 0.016, mat = frameMat) => tubeBetween(g, V3(...a), V3(...b), r, mat);
    tube([0, 0.32, 0.32], [0, 0.78, -0.05]);      // seat tube
    tube([0, 0.78, -0.05], [0, 0.82, 0.42]);      // top tube
    tube([0, 0.32, 0.32], [0, 0.72, 0.45]);       // down tube
    tube([0, 0.72, 0.45], [0, 0.34, 0.62]);       // fork
    tube([0, 0.32, 0.32], [0, 0.34, -0.42], 0.013); // chain stay
    tube([0, 0.78, -0.05], [0, 0.34, -0.42], 0.013); // seat stay
    const seat = box(g, 0.09, 0.035, 0.24, M(0x5a3a26, { roughness: 0.8 }), 0, 0.84, -0.08); seat.rotation.x = 0.08;
    const bar = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.012, 8, 18, Math.PI), chrome);
    bar.position.set(0, 0.92, 0.46); bar.rotation.z = Math.PI; g.add(bar);
    sph(g, 0.022, M(0xc8a44a, { roughness: 0.35 }), 0.1, 0.94, 0.46, 1, 0.7, 1); // bell
    const mkWheel = (z) => {
        const w = new THREE.Group(); w.position.set(0, 0.34, z); g.add(w);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.016, 8, 26), frameMat);
        rim.rotation.y = Math.PI / 2; w.add(rim);
        for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            const sp = cyl(w, 0.004, 0.004, 0.62, chrome, 0, 0, 0, 4);
            sp.rotation.x = a; sp.rotation.order = 'ZYX';
            sp.position.set(0, 0, 0);
            const holder = new THREE.Group(); holder.rotation.x = a; holder.add(sp); sp.position.set(0, 0, 0); sp.rotation.set(0, 0, 0);
            sp.position.y = 0; w.add(holder);
        }
        const hub = cyl(w, 0.03, 0.03, 0.07, chrome, 0, 0, 0, 10); hub.rotation.z = Math.PI / 2;
        return w;
    };
    const wheelF = mkWheel(0.62), wheelR = mkWheel(-0.42);
    const crank = cyl(g, 0.07, 0.07, 0.015, chrome, 0, 0.32, 0.3, 18); crank.rotation.z = Math.PI / 2;
    box(g, 0.03, 0.1, 0.015, M(0x2a2c33), 0.03, 0.26, 0.36);
    box(g, 0.03, 0.1, 0.015, M(0x2a2c33), -0.03, 0.38, 0.24);
    const p = base(g, 'parked'); wheelSet(p, [wheelF, wheelR]);
    p.trigger = () => { p.state = p.state === 'rolling' ? 'parked' : 'rolling'; };
    return { ...p, wheels: [wheelF, wheelR], seat, bar };
}
function oxPair(g, zFront) {
    const mat = M(0xe8e2d4, { roughness: 0.95 });
    const oxen = [];
    [-0.42, 0.42].forEach((ox, oi) => {
        const oxG = new THREE.Group(); oxG.position.set(ox, 0, zFront); g.add(oxG);
        const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 0.62, 6, 12), mat);
        body.rotation.x = Math.PI / 2; body.position.y = 0.78; oxG.add(body); addOutline(body, 1.05);
        const hump = sph(oxG, 0.17, mat, 0, 1.0, 0.32, 0.9, 0.9, 1);
        const head = new THREE.Group(); head.position.set(0, 0.82, 0.55); oxG.add(head);
        const skull = box(head, 0.24, 0.28, 0.3, mat, 0, 0, 0.08); addOutline(skull, 1.06);
        sph(head, 0.05, M(0x2a2018), -0.07, 0.05, 0.22); sph(head, 0.05, M(0x2a2018), 0.07, 0.05, 0.22);
        sph(head, 0.055, M(0xd8a8a0, { roughness: 0.8 }), 0, -0.08, 0.24, 1.1, 0.7, 0.8); // muzzle
        [-1, 1].forEach(sd => {
            const horn = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 8, 14, Math.PI * 0.8), M(0xe8e0cc, { roughness: 0.6 }));
            horn.position.set(sd * 0.13, 0.16, 0.02); horn.rotation.z = sd * 0.5; head.add(horn);
            const ear = box(head, 0.05, 0.09, 0.02, mat, sd * 0.16, 0.05, 0.02); ear.rotation.z = sd * 0.6;
        });
        [[-0.11, 0.2], [0.11, 0.2], [-0.11, -0.22], [0.11, -0.22]].forEach(([lx, lz]) => {
            const leg = cyl(oxG, 0.035, 0.028, 0.62, mat, lx, 0.31, lz, 8); addOutline(leg, 1.07);
            box(oxG, 0.07, 0.05, 0.09, M(0x4a3a2c), lx, 0.025, lz + 0.02);
        });
        const tail = cyl(oxG, 0.018, 0.01, 0.45, mat, 0, 0.72, -0.52, 8); tail.rotation.x = 0.5;
        oxen.push({ group: oxG, head, body });
    });
    const yoke = cyl(g, 0.03, 0.03, 1.15, M(0x7a5230), 0, 1.08, zFront + 0.18, 10); yoke.rotation.z = Math.PI / 2;
    return oxen;
}
export function createTnBullockCart({ } = {}) {
    const g = new THREE.Group();
    const wood = M(0x8a6238, { roughness: 0.85 });
    const bed = box(g, 1.15, 0.07, 1.7, wood, 0, 0.78, -0.2); addOutline(bed, 1.03);
    [-1, 1].forEach(sd => {
        box(g, 0.05, 0.3, 1.7, wood, sd * 0.56, 0.96, -0.2);
        const railPts = [0.82, 0.98].map(y => new THREE.Vector3(sd * 0.56, y, -1.0));
        tubeBetween(g, railPts[0], new THREE.Vector3(sd * 0.56, 1.1, 0.55), 0.02, wood);
    });
    const load = sph(g, 0.42, M(0xd8bc7a, { roughness: 1 }), 0, 0.95, -0.4, 1.2, 0.55, 1.7); // hay load
    const wheelLP = new THREE.Group(); wheelLP.position.set(-0.72, 0.52, -0.15); wheelLP.rotation.y = Math.PI / 2; g.add(wheelLP);
    const wheelL = spokedWheel(0.52, 0.045, 10, 0x5a4632, 0x7a5a38); wheelLP.add(wheelL);
    const wheelRP = new THREE.Group(); wheelRP.position.set(0.72, 0.52, -0.15); wheelRP.rotation.y = Math.PI / 2; g.add(wheelRP);
    const wheelR = spokedWheel(0.52, 0.045, 10, 0x5a4632, 0x7a5a38); wheelRP.add(wheelR);
    const axle = cyl(g, 0.035, 0.035, 1.5, M(0x5a4632), 0, 0.52, -0.15, 10); axle.rotation.z = Math.PI / 2;
    [-0.3, 0.3].forEach(x => { const pole = cyl(g, 0.028, 0.032, 1.5, wood, x, 0.72, 1.15, 10); pole.rotation.x = Math.PI / 2 - 0.12; });
    const oxen = oxPair(g, 1.95);
    const p = base(g, 'parked');
    const prevUpdate = p.update;
    p.update = t => {
        if (p.state === 'rolling') {
            wheelL.rotation.z = t * 2.2; wheelR.rotation.z = t * 2.2;
            oxen.forEach((o, i) => { o.head.position.y = 0.82 + Math.sin(t * 2.4 + i * 1.4) * 0.035; });
        }
    };
    p.trigger = () => { p.state = p.state === 'rolling' ? 'parked' : 'rolling'; };
    return { ...p, wheels: [wheelL, wheelR], oxen, bed };
}
export function createTnAutoRickshaw({ color = 0xf2c618 } = {}) {
    const g = new THREE.Group();
    const yellow = M(color, { roughness: 0.45 });
    const black = M(0x1c1e24, { roughness: 0.6 });
    const bodyLow = rbox(g, 1.15, 0.42, 1.9, 0.07, black, 0, 0.42, -0.1); addOutline(bodyLow, 1.04);
    const cabin = rbox(g, 1.1, 0.62, 1.35, 0.09, yellow, 0, 0.92, -0.25); addOutline(cabin, 1.04);
    // curved canopy: flat crown + two sloped side slabs (reads as bent sheet metal)
    const roofCrown = box(g, 0.62, 0.035, 1.42, yellow, 0, 1.42, -0.25); addOutline(roofCrown, 1.04);
    [-1, 1].forEach(sd => {
        const slab = box(g, 0.34, 0.03, 1.42, yellow, sd * 0.46, 1.33, -0.25);
        slab.rotation.z = -sd * 0.62;
        const pillar = cyl(g, 0.018, 0.018, 0.55, black, sd * 0.55, 1.05, 0.42, 8);
        pillar.rotation.x = -0.2;
    });
    const roof = roofCrown;
    const bench = box(g, 1.0, 0.14, 0.42, M(0x3a2a1c, { roughness: 0.9 }), 0, 0.62, -0.62);
    const driverSeat = box(g, 0.45, 0.12, 0.4, M(0x3a2a1c, { roughness: 0.9 }), 0, 0.66, 0.28);
    const shield = box(g, 1.0, 0.5, 0.04, M(color, { roughness: 0.45 }), 0, 0.68, 0.86); shield.rotation.x = -0.25; addOutline(shield, 1.04);
    const wind = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.4), new THREE.MeshBasicMaterial({ color: 0xbdd8e8, transparent: true, opacity: 0.35 }));
    wind.position.set(0, 0.98, 0.8); wind.rotation.x = -0.25; g.add(wind);
    [-1, 1].forEach(sd => {
        const frameBar = box(g, 0.035, 0.44, 0.025, black, sd * 0.47, 0.98, 0.815);
        frameBar.rotation.x = -0.25;
    });
    const topBar = box(g, 0.96, 0.035, 0.025, black, 0, 1.17, 0.76); topBar.rotation.x = -0.25;
    const bar = cyl(g, 0.014, 0.014, 0.5, M(0xb8bcc4, { roughness: 0.35 }), 0, 1.0, 0.55, 10); bar.rotation.z = Math.PI / 2;
    sph(g, 0.04, M(0xfff2cf, { emissive: 0xffdf9a, emissiveIntensity: 1.2 }), 0, 0.72, 0.99, 1, 1, 0.6);
    const wheelF = solidWheel(0.19, 0.06); wheelF.position.set(0, 0.19, 0.95); g.add(wheelF);
    const wheelL = solidWheel(0.19, 0.07); wheelL.position.set(-0.55, 0.19, -0.72); g.add(wheelL);
    const wheelR = solidWheel(0.19, 0.07); wheelR.position.set(0.55, 0.19, -0.72); g.add(wheelR);
    const fork = cyl(g, 0.016, 0.016, 0.55, M(0xb8bcc4), 0, 0.5, 0.88, 8); fork.rotation.x = -0.3;
    const p = base(g, 'parked'); wheelSet(p, [wheelF, wheelL, wheelR]);
    p.trigger = () => { p.state = p.state === 'rolling' ? 'parked' : 'rolling'; };
    return { ...p, wheels: [wheelF, wheelL, wheelR], bench, cabin };
}
export function createTnShareAuto({ color = 0xf2c618 } = {}) {
    const g = new THREE.Group();
    const yellow = M(color, { roughness: 0.45 });
    const black = M(0x1c1e24, { roughness: 0.6 });
    const body = rbox(g, 1.25, 0.45, 2.5, 0.07, black, 0, 0.44, -0.15); addOutline(body, 1.04);
    const trim = box(g, 1.27, 0.09, 2.52, yellow, 0, 0.68, -0.15);
    [-1.35, -0.45, 0.45].forEach(z => box(g, 1.05, 0.13, 0.4, M(0x3a2a1c, { roughness: 0.9 }), 0, 0.66, z));
    [[-0.58, -1.25], [0.58, -1.25], [-0.58, 0.75], [0.58, 0.75]].forEach(([x, z]) => cyl(g, 0.022, 0.022, 0.62, black, x, 0.95, z, 8));
    const roof = cyl(g, 0.64, 0.64, 2.3, yellow, 0, 1.3, -0.15, 18);
    roof.rotation.x = Math.PI / 2; roof.scale.set(1, 1, 0.4);
    const cowl = rbox(g, 0.62, 0.5, 0.5, 0.09, yellow, 0, 0.62, 1.25); addOutline(cowl, 1.04);
    sph(g, 0.055, M(0xfff2cf, { emissive: 0xffdf9a, emissiveIntensity: 1.2 }), 0, 0.78, 1.52, 1, 1, 0.6);
    const wind = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.42), new THREE.MeshBasicMaterial({ color: 0xbdd8e8, transparent: true, opacity: 0.35 }));
    wind.position.set(0, 1.05, 1.05); wind.rotation.x = -0.2; g.add(wind);
    [-1, 1].forEach(sd => { const fb = box(g, 0.045, 0.46, 0.03, black, sd * 0.5, 1.05, 1.06); fb.rotation.x = -0.2; });
    const wheelF = solidWheel(0.2, 0.06); wheelF.position.set(0, 0.2, 1.35); g.add(wheelF);
    const wheelL = solidWheel(0.2, 0.07); wheelL.position.set(-0.58, 0.2, -1.0); g.add(wheelL);
    const wheelR = solidWheel(0.2, 0.07); wheelR.position.set(0.58, 0.2, -1.0); g.add(wheelR);
    const p = base(g, 'parked'); wheelSet(p, [wheelF, wheelL, wheelR]);
    p.trigger = () => { p.state = p.state === 'rolling' ? 'parked' : 'rolling'; };
    return { ...p, wheels: [wheelF, wheelL, wheelR], roof };
}
export function createTnBusTnstc({ } = {}) {
    const g = new THREE.Group();
    const cream = M(0xf0ead8, { roughness: 0.5 });
    const green = M(0x2e7a4a, { roughness: 0.5 });
    const body = rbox(g, 1.05, 1.1, 3.6, 0.06, cream, 0, 1.05, 0); addOutline(body, 1.03);
    box(g, 1.07, 0.3, 3.62, green, 0, 0.62, 0);
    const winMat = M(0x22303e, { roughness: 0.25 });
    for (let i = 0; i < 6; i++) box(g, 0.03, 0.34, 0.42, winMat, 0.535, 1.28, -1.45 + i * 0.58);
    for (let i = 0; i < 6; i++) box(g, 0.03, 0.34, 0.42, winMat, -0.535, 1.28, -1.45 + i * 0.58);
    const shield = box(g, 0.95, 0.5, 0.03, winMat, 0, 1.3, 1.82);
    const grille = box(g, 0.7, 0.28, 0.03, M(0x8a8f98, { roughness: 0.5 }), 0, 0.72, 1.82);
    const headlights = [-1, 1].map(sd => sph(g, 0.07, M(0xfff2cf, { emissive: 0xffdf9a, emissiveIntensity: 1.4 }), sd * 0.36, 0.78, 1.84, 1, 1, 0.5));
    const wheels = [];
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sz]) => {
        const w = solidWheel(0.34, 0.09); w.position.set(sx * 0.5, 0.34, sz * 1.25); g.add(w); wheels.push(w);
        const arch = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.035, 8, 16, Math.PI), green);
        arch.position.set(sx * 0.53, 0.34, sz * 1.25); arch.rotation.y = Math.PI / 2; g.add(arch);
    });
    box(g, 0.3, 0.5, 0.03, winMat, 0.54, 0.95, 1.45); // door outline side
    const p = base(g, 'parked'); wheelSet(p, wheels);
    p.trigger = () => { p.state = p.state === 'rolling' ? 'parked' : 'rolling'; };
    return { ...p, wheels, headlights, body };
}
export function createTnTractor({ } = {}) {
    const g = new THREE.Group();
    const green = M(0x3a8a3a, { roughness: 0.5 });
    const yellow = M(0xf2c618, { roughness: 0.5 });
    const hood = rbox(g, 0.55, 0.42, 1.15, 0.06, green, 0, 0.78, 0.55); addOutline(hood, 1.04);
    box(g, 0.5, 0.3, 0.05, M(0x2a2c33), 0, 0.72, 1.14);
    const chassis = box(g, 0.5, 0.25, 0.9, green, 0, 0.62, -0.45);
    const seat = rbox(g, 0.42, 0.1, 0.4, 0.04, M(0x2a2018, { roughness: 0.9 }), 0, 0.95, -0.55);
    const wheelCol = cyl(g, 0.025, 0.025, 0.4, M(0x2a2c33), 0, 0.95, -0.15, 8); wheelCol.rotation.x = 0.5;
    const steer = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.018, 8, 20), M(0x2a2c33));
    steer.position.set(0, 1.12, -0.22); steer.rotation.x = 1.1; g.add(steer);
    const exhaust = cyl(g, 0.028, 0.032, 0.55, M(0x2a2c33, { roughness: 0.5 }), 0.18, 1.15, 0.75, 10);
    const puffs = steamSprites(g, 3, 1.5); puffs.forEach(s => { s.position.x = 0.18; s.position.z = 0.75; });
    const wheels = [];
    [-1, 1].forEach(sd => {
        const rear = new THREE.Group(); rear.position.set(sd * 0.52, 0.52, -0.55); g.add(rear);
        const tire = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.13, 12, 24), M(0x1a1a1e, { roughness: 0.95 }));
        tire.rotation.y = Math.PI / 2; rear.add(tire); addOutline(tire, 1.04);
        const hub = cyl(rear, 0.2, 0.2, 0.16, yellow, 0, 0, 0, 16); hub.rotation.z = Math.PI / 2;
        const fender = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.05, 8, 18, Math.PI), green);
        fender.position.copy(rear.position); fender.rotation.y = Math.PI / 2; g.add(fender);
        wheels.push(rear);
        const front = solidWheel(0.24, 0.09, 0x1a1a1e, 0xf2c618); front.position.set(sd * 0.4, 0.24, 0.95); g.add(front); wheels.push(front);
    });
    const p = base(g, 'idle');
    p.update = t => {
        if (p.state === 'running') { wheels.forEach(w => { w.rotation.x = t * 3; }); steamUpdate(puffs, t, 0.8, 0.5, true); }
        else steamUpdate(puffs, t, 0.8, 0.5, false);
    };
    p.trigger = () => { p.state = p.state === 'running' ? 'idle' : 'running'; };
    return { ...p, wheels, puffs, hood, seat, steer };
}
export function createTnBoatParisaal({ } = {}) {
    const g = new THREE.Group();
    const wood = M(0x7a5230, { roughness: 0.85 });
    const hull = box(g, 0.8, 0.22, 2.6, wood, 0, 0.22, 0); addOutline(hull, 1.04);
    const bow = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.8, 4), wood);
    bow.position.set(0, 0.22, 1.65); bow.rotation.set(0, Math.PI / 4, -Math.PI / 2); bow.scale.set(1, 1, 0.55); g.add(bow);
    const stern = box(g, 0.78, 0.16, 0.3, wood, 0, 0.3, -1.3);
    [-0.32, 0.32].forEach(x => box(g, 0.06, 0.12, 2.5, M(0x8a6238), x, 0.36, 0));
    box(g, 0.7, 0.04, 0.25, M(0x9a7452), 0, 0.36, -0.9);
    box(g, 0.7, 0.04, 0.25, M(0x9a7452), 0, 0.36, 0.5);
    const oar = new THREE.Group(); oar.position.set(0.45, 0.4, 0.3); oar.rotation.z = 0.7; g.add(oar);
    cyl(oar, 0.018, 0.018, 1.3, wood, 0, -0.5, 0, 8);
    box(oar, 0.02, 0.3, 0.1, wood, 0, -1.2, 0);
    const p = base(g); p.update = t => { g.position.y = Math.sin(t * 1.3) * 0.03; g.rotation.z = Math.sin(t * 0.9) * 0.02; };
    return { ...p, hull, bow, oar };
}
export function createTnFishingCatamaran({ } = {}) {
    const g = new THREE.Group();
    [-0.35, 0, 0.35].forEach(x => {
        const log = cyl(g, 0.09, 0.09, 2.6, M(0x9a7452, { roughness: 0.9 }), x, 0.1, 0, 12);
        log.rotation.x = Math.PI / 2; addOutline(log, 1.04);
    });
    box(g, 0.85, 0.05, 1.1, M(0x8a6238), 0, 0.24, 0.1);
    cyl(g, 0.025, 0.03, 1.7, M(0x6e4a2c), 0, 1.05, -0.1, 10);
    const sailShape = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0, 1.35), new THREE.Vector2(0.95, 0.1)]);
    const sail = new THREE.Mesh(new THREE.ShapeGeometry(sailShape), new THREE.MeshToonMaterial({ color: 0xf0e6cc, side: THREE.DoubleSide }));
    sail.position.set(0.03, 0.35, -0.08); sail.rotation.y = Math.PI / 2; g.add(sail);
    const p = base(g); p.update = t => { g.position.y = Math.sin(t * 1.5 + 1) * 0.04; g.rotation.x = Math.sin(t * 1.1) * 0.03; };
    return { ...p, sail };
}
export function createTnHandPump({ } = {}) {
    const g = new THREE.Group();
    const iron = M(0x2e5a6e, { roughness: 0.5 });
    const baseCyl = cyl(g, 0.16, 0.2, 0.24, iron, 0, 0.12, 0, 16); addOutline(baseCyl, 1.05);
    cyl(g, 0.045, 0.055, 0.55, iron, 0, 0.5, 0, 12);
    const spout = cyl(g, 0.028, 0.034, 0.42, iron, 0.16, 0.62, 0, 10); spout.rotation.z = -1.05;
    const leverPivot = new THREE.Group(); leverPivot.position.set(0, 0.78, 0); g.add(leverPivot);
    const lever = cyl(leverPivot, 0.02, 0.02, 0.85, M(0xb8bcc4, { roughness: 0.4 }), 0.4, 0, 0, 10);
    lever.rotation.z = Math.PI / 2;
    sph(leverPivot, 0.035, M(0x2a2c33), 0.82, 0, 0);
    const stream = cyl(g, 0.016, 0.02, 0.4, M(0x9fd4ec, { roughness: 0.3, transparent: true, opacity: 0.75 }), 0.34, 0.38, 0, 10);
    stream.material.depthWrite = false;
    const puddle = new THREE.Mesh(new THREE.CircleGeometry(0.26, 20), new THREE.MeshBasicMaterial({ color: 0x7ab8d4 }));
    puddle.rotation.x = -Math.PI / 2; puddle.position.set(0.34, 0.006, 0); g.add(puddle);
    const p = base(g, 'idle');
    p.update = t => {
        if (p.state !== 'pumping') { stream.visible = false; return; }
        stream.visible = true;
        leverPivot.rotation.z = Math.sin(t * 4.2) * 0.38;
        stream.scale.y = 0.85 + Math.sin(t * 9) * 0.15;
    };
    p.trigger = () => { p.state = p.state === 'pumping' ? 'idle' : 'pumping'; if (p.state === 'idle') leverPivot.rotation.z = 0; };
    return { ...p, leverPivot, stream, puddle };
}

// ---------- Trees & nature ----------
function trunk(g, h = 2.2, r = 0.14, color = 0x7a5a3a, lean = 0.06) {
    const mat = M(color, { roughness: 0.95 });
    const lower = cyl(g, r * 0.85, r * 1.15, h * 0.55, mat, -lean * h * 0.2, h * 0.27, 0, 12);
    lower.rotation.z = lean;
    const upper = cyl(g, r * 0.55, r * 0.85, h * 0.5, mat, lean * h * 0.22, h * 0.72, 0, 12);
    upper.rotation.z = -lean * 0.7;
    addOutline(lower, 1.05); addOutline(upper, 1.05);
    return new THREE.Group();
}
function canopyBlobs(parent, cx, cy, cz, spread, radius, color, n = 5, flat = 0.75) {
    const group = new THREE.Group(); group.position.set(cx, cy, cz); parent.add(group);
    const mat = M(color, { roughness: 0.95 });
    for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const b = sph(group, radius * (0.65 + hash2(i, 3) * 0.4), mat, Math.cos(a) * spread, (hash2(i, 4) - 0.5) * radius * 0.5, Math.sin(a) * spread, 1, flat, 1);
        addOutline(b, 1.03);
    }
    sph(group, radius, mat, 0, radius * 0.3, 0, 1, flat, 1);
    return group;
}
export function createTnCoconutPalm({ h = 4.2 } = {}) {
    const g = new THREE.Group();
    // ringed, gently curved segmented trunk
    const trunkMat = M(0x8a7458, { roughness: 0.95 });
    const segs = 6, segH = h / segs;
    let leanX = 0;
    for (let i = 0; i < segs; i++) {
        const rB = 0.17 - i * 0.011, rT = 0.17 - (i + 1) * 0.011;
        const seg = cyl(g, rT, rB, segH + 0.02, trunkMat, leanX, segH * (i + 0.5), 0, 12);
        seg.rotation.z = -0.045;
        addOutline(seg, 1.04);
        const ringSeg = new THREE.Mesh(new THREE.TorusGeometry(rB, 0.014, 8, 16), M(0x6e5a42, { roughness: 1 }));
        ringSeg.rotation.x = Math.PI / 2; ringSeg.position.set(leanX, segH * i + 0.02, 0); g.add(ringSeg);
        leanX += 0.09;
    }
    const crown = new THREE.Group(); crown.position.set(leanX + 0.05, h + 0.05, 0); g.add(crown);
    // bent frond geometry: plane curved downward toward the tip, tapered
    const frondGeo = new THREE.PlaneGeometry(0.17, 1.55, 1, 6);
    frondGeo.translate(0, 0.775, 0);
    {
        const pos = frondGeo.attributes.position;
        for (let vi = 0; vi < pos.count; vi++) {
            const y = pos.getY(vi), u = y / 1.55;
            pos.setX(vi, pos.getX(vi) * (1 - u * 0.55));
            pos.setZ(vi, -u * u * 0.55);
        }
        frondGeo.computeVertexNormals();
    }
    const frondMat = new THREE.MeshToonMaterial({ color: TN_PALETTE.coconutGreen, roughness: 0.95, side: THREE.DoubleSide });
    const fronds = [];
    for (let i = 0; i < 10; i++) {
        const pivot = new THREE.Group();
        pivot.rotation.y = (i / 10) * Math.PI * 2 + hash2(i, 2) * 0.3;
        crown.add(pivot);
        const frond = new THREE.Mesh(frondGeo, frondMat);
        frond.rotation.x = 1.02 + hash2(i, 5) * 0.35; // tilt outward, bend droops the tip
        pivot.add(frond);
        fronds.push(pivot);
    }
    // coconut clusters tight at crown base
    [[-0.1, -0.1, 0.05], [0.06, -0.13, 0.1], [0.12, -0.07, -0.06], [-0.04, -0.16, -0.04]].forEach(([x, y, z], i) =>
        sph(crown, 0.085, M(i % 2 ? 0x6e7a3a : 0x5a6e34, { roughness: 0.95 }), x, y, z));
    const p = base(g);
    p.update = t => fronds.forEach((f, i) => { f.rotation.x = Math.sin(t * 1.3 + i * 1.1) * 0.07; });
    return { ...p, crown, fronds };
}
export function createTnBananaPlant({ } = {}) {
    const g = new THREE.Group();
    const stem = cyl(g, 0.09, 0.13, 1.5, M(0x7ab87a, { roughness: 0.9 }), 0, 0.75, 0, 12); addOutline(stem, 1.05);
    const leaves = [];
    for (let i = 0; i < 6; i++) {
        const pivot = new THREE.Group(); pivot.position.y = 1.52; pivot.rotation.y = (i / 6) * Math.PI * 2; g.add(pivot);
        const leaf = sph(pivot, 0.55, M(TN_PALETTE.leafGreen, { roughness: 0.9 }), 0, 0.18, 0.5, 0.32, 0.06, 1);
        leaf.rotation.x = 0.5; addOutline(leaf, 1.04);
        leaves.push(pivot);
    }
    const bunch = sph(g, 0.09, M(0xf2d13a, { roughness: 0.8 }), 0.16, 1.15, 0.08, 0.8, 1.25, 0.8);
    const p = base(g);
    p.update = t => leaves.forEach((l, i) => { l.rotation.x = Math.sin(t * 1.2 + i * 1.2) * 0.08; });
    return { ...p, leaves, stem };
}
export function createTnBanyanTree({ } = {}) {
    const g = new THREE.Group();
    trunk(g, 2.6, 0.3, 0x7a6248, 0.03);
    const canopy = canopyBlobs(g, 0, 3.1, 0, 1.5, 1.15, 0x4a7a36, 6, 0.6);
    const branch = cyl(g, 0.09, 0.11, 2.6, M(0x7a6248, { roughness: 0.95 }), 0.7, 2.5, 0.3, 10);
    branch.rotation.z = Math.PI / 2 - 0.12;
    const roots = [];
    [[-1.4, 0.4], [1.2, -0.7], [0.3, 1.3], [-0.6, -1.2]].forEach(([x, z]) => {
        const root = cyl(g, 0.035, 0.05, 2.3, M(0x8a7458, { roughness: 0.95 }), x, 1.55, z, 8);
        root.rotation.z = x * 0.06; roots.push(root);
    });
    const p = base(g);
    p.update = t => { canopy.rotation.z = Math.sin(t * 0.7) * 0.012; };
    return { ...p, canopy, branch, roots };
}
function simpleShadeTree({ h = 2.6, canopyR = 1.0, color = 0x4a7a36, fruit = null, pods = false } = {}) {
    const g = new THREE.Group();
    trunk(g, h, 0.16, 0x7a5a3a, 0.05);
    const canopy = canopyBlobs(g, 0.1, h + 0.55, 0, canopyR * 0.55, canopyR, color, 5, 0.8);
    const extras = [];
    if (fruit) {
        for (let i = 0; i < 10; i++) {
            const a = hash2(i, 1) * Math.PI * 2;
            extras.push(sph(g, 0.055, M(fruit, { roughness: 0.7 }), Math.cos(a) * canopyR * 0.85, h + 0.3 + hash2(i, 2) * canopyR * 0.5, Math.sin(a) * canopyR * 0.85));
        }
    }
    if (pods) {
        for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2;
            const pod = cyl(g, 0.014, 0.02, 0.26, M(0x8a6a3a, { roughness: 0.9 }), Math.cos(a) * canopyR * 0.8, h + 0.15, Math.sin(a) * canopyR * 0.8, 6);
            pod.rotation.z = Math.cos(a) * 0.2; extras.push(pod);
        }
    }
    const p = base(g);
    p.update = t => { canopy.rotation.z = Math.sin(t * 0.9) * 0.015; };
    return { ...p, canopy, extras };
}
export function createTnNeemTree({ } = {}) { return simpleShadeTree({ h: 2.4, canopyR: 0.95, color: 0x5a9a42 }); }
export function createTnMangoTree({ } = {}) { return simpleShadeTree({ h: 2.5, canopyR: 1.1, color: 0x3f7030, fruit: 0xf2994a }); }
export function createTnTamarindTree({ } = {}) { return simpleShadeTree({ h: 2.7, canopyR: 1.25, color: 0x4a7a38, pods: true }); }
export function createTnPeepalTree({ } = {}) { return simpleShadeTree({ h: 2.8, canopyR: 1.05, color: 0x6a9a4a }); }
export function createTnTeakTree({ } = {}) { return simpleShadeTree({ h: 3.6, canopyR: 0.85, color: 0x44682e }); }
export function createTnCurryLeafBush({ } = {}) {
    const g = new THREE.Group();
    for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const stem = cyl(g, 0.014, 0.02, 0.55, M(0x5a7a3a), Math.cos(a) * 0.1, 0.27, Math.sin(a) * 0.1, 8);
        stem.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35);
        for (let j = 0; j < 4; j++) {
            const leaflet = sph(g, 0.045, M(0x4a8a34, { roughness: 0.9 }), Math.cos(a) * (0.12 + j * 0.035), 0.38 + j * 0.09, Math.sin(a) * (0.12 + j * 0.035), 0.55, 1.1, 0.55);
            leaflet.rotation.y = a;
        }
    }
    const p = base(g);
    p.update = t => { g.rotation.z = Math.sin(t * 1.4) * 0.015; };
    return { ...p };
}
export function createTnTulsiMadam({ } = {}) {
    const g = new THREE.Group();
    const platform = box(g, 0.42, 0.34, 0.42, M(TN_PALETTE.terracotta, { roughness: 0.9 }), 0, 0.17, 0); addOutline(platform, 1.04);
    box(g, 0.5, 0.05, 0.5, M(0x9a4a2e), 0, 0.36, 0);
    const pot = cyl(g, 0.11, 0.085, 0.14, M(TN_PALETTE.terracotta, { roughness: 0.9 }), 0, 0.45, 0, 14); addOutline(pot, 1.05);
    sph(g, 0.1, M(0x4a7a38, { roughness: 0.95 }), 0, 0.62, 0, 1, 0.85, 1);
    for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const leaf = sph(g, 0.04, M(0x5a9a42, { roughness: 0.9 }), Math.cos(a) * 0.1, 0.66, Math.sin(a) * 0.1, 0.6, 1.1, 0.6);
        leaf.rotation.y = a;
    }
    const diya = sph(g, 0.035, M(0x8a5a2e), 0.16, 0.4, 0.12, 1, 0.5, 1);
    const flame = flameSprite(0.05, 0.08); flame.position.set(0.16, 0.47, 0.12); g.add(flame);
    const p = base(g, 'lit');
    p.update = t => flickerUpdate([flame], t, p.state === 'lit' ? 0.95 : 0.08);
    p.trigger = () => { p.state = p.state === 'lit' ? 'off' : 'lit'; };
    return { ...p, pot, flame };
}
export function createTnPaddyField({ w = 4, d = 3, rows = 5, cols = 9, golden = false } = {}) {
    const g = new THREE.Group();
    const water = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color: 0x6a9ab8 }));
    water.rotation.x = -Math.PI / 2; water.position.y = 0.015; g.add(water);
    const mud = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.3, d + 0.3), M(0x8a6f4e, { roughness: 1 }));
    mud.rotation.x = -Math.PI / 2; mud.position.y = 0.004; g.add(mud);
    const tufts = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const pivot = new THREE.Group();
        pivot.position.set(-w / 2 + (c + 0.5) * (w / cols), 0, -d / 2 + (r + 0.5) * (d / rows));
        pivot.userData.phase = c * 0.35 + r * 0.15;
        g.add(pivot);
        for (let b = 0; b < 3; b++) {
            const blade = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.3, 5), M(0x5a9a3a, { roughness: 0.95 }));
            blade.position.set((hash2(b + r * 3, c) - 0.5) * 0.06, 0.15, (hash2(b, c + r) - 0.5) * 0.06);
            blade.rotation.z = (hash2(b, r + c) - 0.5) * 0.35;
            pivot.add(blade);
            if (golden) {
                const tip = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.09, 5), M(0xd8b45a, { roughness: 0.9 }));
                tip.position.set(blade.position.x, 0.32, blade.position.z);
                tip.rotation.z = blade.rotation.z;
                pivot.add(tip);
            }
        }
        tufts.push(pivot);
    }
    const p = base(g);
    p.update = t => tufts.forEach(tuft => { tuft.rotation.x = Math.sin(t * 1.6 + tuft.userData.phase) * 0.09; });
    return { ...p, tufts, water };
}
export function createTnLilyPond({ r = 1.1 } = {}) {
    const g = new THREE.Group();
    const water = new THREE.Mesh(new THREE.CircleGeometry(r, 28), new THREE.MeshBasicMaterial({ color: 0x4a7a96 }));
    water.rotation.x = -Math.PI / 2; water.position.y = 0.02; g.add(water);
    for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        sph(g, 0.16 + hash2(i, 1) * 0.08, M(0x8a8578, { roughness: 1 }), Math.cos(a) * r, 0.03, Math.sin(a) * r, 1, 0.45, 1);
    }
    const pads = [];
    for (let i = 0; i < 5; i++) {
        const pad = cyl(g, 0.13 + hash2(i, 2) * 0.06, 0.13, 0.012, M(0x4a8a4a, { roughness: 0.9 }), (hash2(i, 3) - 0.5) * r * 1.2, 0.035, (hash2(i, 4) - 0.5) * r * 1.2, 16);
        pads.push(pad);
    }
    const lotus = new THREE.Group(); lotus.position.set(0.2, 0.05, 0.1); g.add(lotus);
    for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const petal = sph(lotus, 0.045, M(0xf2a8c8, { roughness: 0.8 }), Math.cos(a) * 0.04, 0.03, Math.sin(a) * 0.04, 0.7, 1.1, 0.7);
        petal.rotation.z = Math.cos(a) * 0.4;
    }
    sph(lotus, 0.025, M(0xf2d13a), 0, 0.045, 0);
    const ripples = [];
    for (let i = 0; i < 3; i++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.12 + i * 0.09, 0.006, 6, 28), new THREE.MeshBasicMaterial({ color: 0xd8ecf6, transparent: true, opacity: 0.5 }));
        ring.rotation.x = Math.PI / 2; ring.position.set(-0.3, 0.035, 0.2); g.add(ring); ripples.push(ring);
    }
    const p = base(g);
    p.update = t => {
        ripples.forEach((ring, i) => { const k = ((t * 0.4 + i / 3) % 1); ring.scale.setScalar(0.7 + k * 1.1); ring.material.opacity = 0.5 * (1 - k); });
        pads.forEach((pad, i) => { pad.position.y = 0.035 + Math.sin(t * 1.3 + i * 1.6) * 0.006; });
    };
    return { ...p, water, pads, ripples, lotus };
}
export function createTnCanalWater({ length = 4, width = 0.8 } = {}) {
    const g = new THREE.Group();
    const water = new THREE.Mesh(new THREE.PlaneGeometry(length, width), new THREE.MeshBasicMaterial({ color: 0x5a8ab0 }));
    water.rotation.x = -Math.PI / 2; water.position.y = 0.03; water.rotation.z = Math.PI / 2; g.add(water);
    [-1, 1].forEach(sd => box(g, length, 0.12, 0.18, M(0x8a6f4e, { roughness: 1 }), 0, 0.06, sd * (width / 2 + 0.1)));
    const ripples = [];
    for (let i = 0; i < 7; i++) {
        const line = box(g, 0.3, 0.006, 0.03, new THREE.MeshBasicMaterial({ color: 0xd8ecf6, transparent: true, opacity: 0.55 }), -length / 2 + i * (length / 7), 0.04, (hash2(i, 1) - 0.5) * width * 0.6);
        line.material.depthWrite = false;
        ripples.push(line);
    }
    const p = base(g);
    p.update = t => ripples.forEach((line, i) => {
        line.position.x = -length / 2 + (((i / ripples.length) + t * 0.07) % 1) * length;
        line.material.opacity = 0.55 * (0.6 + Math.sin(t * 2 + i) * 0.4);
    });
    return { ...p, water, ripples };
}

// ---------- Temple & sacred ----------
export function createTnGopuramSmall({ tiers = 5, baseW = 1.1 } = {}) {
    const g = new THREE.Group();
    const bandColors = [0xf2e8ce, 0xB85C38, 0xD4A017, 0x1F3A5F, 0xe0883a];
    // base plinth wider than the first tier
    const plinth = box(g, baseW * 1.24, 0.2, baseW * 1.0, M(0x9a9488, { roughness: 0.95 }), 0, 0.1, 0);
    addOutline(plinth, 1.03);
    box(g, baseW * 1.32, 0.05, baseW * 1.08, M(0x8a5a2e), 0, 0.22, 0);
    const tierH = baseW * 0.42;
    for (let i = 0; i < tiers; i++) {
        const w = baseW * (1 - i * 0.13), h = tierH;
        const tier = box(g, w, h, w * 0.8, M(bandColors[i % bandColors.length], { roughness: 0.8 }), 0, 0.24 + h / 2 + i * h * 0.92, 0);
        addOutline(tier, 1.03);
        box(g, w * 1.06, 0.035, w * 0.86, M(0x8a5a2e), 0, 0.24 + h * (i + 1) * 0.92, 0);
    }
    const topTierW = baseW * (1 - (tiers - 1) * 0.13);
    const topY = 0.24 + tiers * tierH * 0.92;
    // barrel-vault (shikhara) roof over the top tier
    const vault = new THREE.Mesh(new THREE.CylinderGeometry(topTierW * 0.42, topTierW * 0.42, topTierW * 0.72, 18, 1, false, 0, Math.PI), M(0xB85C38, { roughness: 0.8 }));
    vault.rotation.z = Math.PI / 2; vault.rotation.y = Math.PI / 2;
    vault.position.set(0, topY + 0.02, 0);
    vault.scale.set(1, 1, 0.8);
    g.add(vault); addOutline(vault, 1.03);
    // kalasam finials: cone + sphere row on the vault
    const finials = [];
    for (let i = 0; i < 3; i++) {
        const fx = (i - 1) * topTierW * 0.3;
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.13, 10), M(TN_PALETTE.brass, { roughness: 0.35 }));
        cone.position.set(fx, topY + topTierW * 0.42 + 0.07, 0); g.add(cone);
        const ball = sph(g, 0.032, M(TN_PALETTE.brass, { roughness: 0.35 }), fx, topY + topTierW * 0.42 + 0.16, 0);
        finials.push(cone, ball);
    }
    // doorway niche on the bottom tier front
    const niche = box(g, baseW * 0.3, tierH * 0.78, 0.04, M(0x1c1410, { roughness: 1 }), 0, 0.24 + tierH * 0.42, baseW * 0.41);
    box(g, baseW * 0.38, 0.045, 0.05, M(TN_PALETTE.brass, { roughness: 0.4 }), 0, 0.24 + tierH * 0.85, baseW * 0.41);
    const p = base(g); return { ...p, vault, finials, niche };
}
export function createTnMuruganTempleFront({ } = {}) {
    const g = new THREE.Group();
    const hall = box(g, 2.2, 1.3, 0.5, M(0xf0e2c8, { roughness: 0.9 }), 0, 0.65, -0.3); addOutline(hall, 1.03);
    const gop = createTnGopuramSmall({ tiers: 4, baseW: 0.85 });
    gop.group.position.set(0, 1.3, -0.3); g.add(gop.group);
    const doorway = box(g, 0.55, 0.85, 0.06, M(0x140f0c, { roughness: 1 }), 0, 0.45, -0.03);
    [-1, 1].forEach(sd => {
        const pillar = cyl(g, 0.055, 0.065, 1.05, M(0xc23a28, { roughness: 0.8 }), sd * 0.72, 0.55, 0.12, 12);
        addOutline(pillar, 1.05);
        box(g, 0.18, 0.08, 0.18, M(0xf2c94c), sd * 0.72, 1.1, 0.12);
    });
    const roofSlab = box(g, 2.5, 0.08, 0.9, M(0xb85c38, { roughness: 0.9 }), 0, 1.32, -0.05); roofSlab.rotation.x = 0.1;
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.4 }));
    glow.scale.setScalar(0.7); glow.position.set(0, 0.5, 0.15); g.add(glow);
    const p = base(g, 'lit');
    p.update = t => { if (p.state === 'lit') glow.material.opacity = 0.34 + hash2(Math.floor(t * 8), 6) * 0.14; };
    p.trigger = () => { p.state = p.state === 'lit' ? 'off' : 'lit'; glow.visible = p.state === 'lit'; };
    return { ...p, gopuram: gop.group, glow, doorway };
}
export function createTnKuladeivamShrine({ } = {}) {
    const g = new THREE.Group();
    box(g, 0.8, 0.18, 0.5, M(TN_PALETTE.stoneGrey, { roughness: 0.95 }), 0, 0.09, 0);
    const stone = box(g, 0.42, 0.72, 0.14, M(0x9a9488, { roughness: 0.95 }), 0, 0.54, -0.08); addOutline(stone, 1.04);
    const cloth = box(g, 0.46, 0.5, 0.02, M(TN_PALETTE.vermilion, { roughness: 0.95 }), 0, 0.52, 0.005);
    box(g, 0.46, 0.08, 0.022, M(0xf4efe0), 0, 0.3, 0.005);
    const flame = flameSprite(0.07, 0.12); flame.position.set(0.22, 0.26, 0.18); g.add(flame);
    const diya = sph(g, 0.045, M(0x8a5a2e), 0.22, 0.19, 0.18, 1, 0.5, 1);
    const p = base(g, 'lit');
    p.update = t => flickerUpdate([flame], t, p.state === 'lit' ? 0.95 : 0.05);
    p.trigger = () => { p.state = p.state === 'lit' ? 'off' : 'lit'; };
    return { ...p, stone, cloth, flame };
}
export function createTnPillaiyarShrine({ } = {}) {
    const g = new THREE.Group();
    box(g, 0.7, 0.16, 0.45, M(TN_PALETTE.stoneGrey, { roughness: 0.95 }), 0, 0.08, 0);
    const niche = box(g, 0.5, 0.55, 0.3, M(0xf0e2c8, { roughness: 0.9 }), 0, 0.44, -0.05); addOutline(niche, 1.04);
    const inner = box(g, 0.34, 0.38, 0.05, M(0x2a1f18, { roughness: 1 }), 0, 0.44, 0.09);
    // stylized seated figure (abstract iconic form)
    const idol = new THREE.Group(); idol.position.set(0, 0.22, 0.1); g.add(idol);
    const mat = M(0xd8c8a8, { roughness: 0.6 });
    sph(idol, 0.09, mat, 0, 0.1, 0, 1.15, 0.85, 0.9);
    sph(idol, 0.065, mat, 0, 0.24, 0.01);
    const trunkPts = [new THREE.Vector3(0, 0.22, 0.06), new THREE.Vector3(0.02, 0.16, 0.12), new THREE.Vector3(0.05, 0.13, 0.16)];
    idol.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trunkPts), 10, 0.018, 8), mat));
    [-1, 1].forEach(sd => {
        const ear = sph(idol, 0.045, mat, sd * 0.075, 0.24, 0, 0.5, 1, 0.8);
        const tusk = cyl(idol, 0.004, 0.009, 0.05, M(0xf8f4e8), sd * 0.035, 0.19, 0.06, 6);
        tusk.rotation.x = 0.5;
    });
    const modaka = sph(idol, 0.025, M(0xf2c94c), 0.06, 0.16, 0.09);
    for (let i = 0; i < 6; i++) sph(g, 0.022, M(i % 2 ? 0xf2994a : 0xf2e8f0, { roughness: 0.8 }), -0.25 + i * 0.1, 0.74, 0.12);
    const flame = flameSprite(0.06, 0.1); flame.position.set(0.26, 0.26, 0.18); g.add(flame);
    const p = base(g, 'lit');
    p.update = t => flickerUpdate([flame], t, p.state === 'lit' ? 0.95 : 0.05);
    p.trigger = () => { p.state = p.state === 'lit' ? 'off' : 'lit'; };
    return { ...p, idol, flame };
}
export function createTnDeepastambham({ tiers = 4 } = {}) {
    const g = new THREE.Group();
    box(g, 0.5, 0.14, 0.5, M(TN_PALETTE.stoneGrey, { roughness: 0.95 }), 0, 0.07, 0);
    const flames = [];
    for (let i = 0; i < tiers; i++) {
        const y = 0.32 + i * 0.42, w = 0.42 - i * 0.045;
        const tierBox = box(g, w, 0.3, w * 0.6, M(TN_PALETTE.stoneGrey, { roughness: 0.95 }), 0, y, 0);
        addOutline(tierBox, 1.04);
        box(g, w + 0.06, 0.04, w * 0.6 + 0.06, M(0x8a6434, { roughness: 0.9 }), 0, y + 0.17, 0);
        const f = flameSprite(0.09, 0.15); f.position.set(0, y + 0.26, w * 0.32); g.add(f); flames.push(f);
        const f2 = flameSprite(0.07, 0.12); f2.position.set(0, y + 0.25, -w * 0.32); g.add(f2); flames.push(f2);
        const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.3 }));
        glow.scale.setScalar(0.55); glow.position.set(0, y + 0.2, w * 0.34); g.add(glow); flames.push(glow);
    }
    const finial = sph(g, 0.05, M(TN_PALETTE.brass, { roughness: 0.35 }), 0, 0.32 + tiers * 0.42 + 0.1, 0);
    const p = base(g, 'lit');
    p.update = t => { if (p.state === 'lit') flickerUpdate(flames.filter((f, i) => i % 3 !== 2), t, 0.95); };
    p.trigger = () => { p.state = p.state === 'lit' ? 'off' : 'lit'; flames.forEach(f => { if (f.isSprite) f.material.opacity = p.state === 'lit' ? f.material.opacity : 0.04; }); };
    return { ...p, flames, finial };
}
export function createTnBellTemple({ h = 1.9 } = {}) {
    const g = new THREE.Group();
    const wood = M(0x7a5230, { roughness: 0.85 });
    [-1, 1].forEach(sd => { const post = box(g, 0.11, h, 0.11, wood, sd * 0.42, h / 2, 0); addOutline(post, 1.05); });
    const beam = box(g, 1.15, 0.1, 0.12, wood, 0, h, 0); addOutline(beam, 1.05);
    const roof = box(g, 1.3, 0.05, 0.5, M(TN_PALETTE.terracotta, { roughness: 0.9 }), 0, h + 0.18, 0); roof.rotation.x = 0.18;
    const bellPivot = new THREE.Group(); bellPivot.position.set(0, h - 0.05, 0); g.add(bellPivot);
    cyl(bellPivot, 0.02, 0.02, 0.22, M(0x5a4632), 0, -0.1, 0, 8);
    const bellProfile = [[0.001, 0], [0.05, -0.02], [0.07, -0.09], [0.11, -0.18], [0.13, -0.24]].map(([x, y]) => new THREE.Vector2(x, y));
    const bell = new THREE.Mesh(new THREE.LatheGeometry(bellProfile, 18), M(TN_PALETTE.brass, { roughness: 0.3, metalness: 0.4 }));
    bell.position.y = -0.18; bellPivot.add(bell); addOutline(bell, 1.04);
    sph(bellPivot, 0.028, M(0x5a4632), 0, -0.45, 0);
    const p = base(g, 'still'); p._t0 = -10;
    p.update = t => {
        const age = t - p._t0;
        bellPivot.rotation.z = p.state === 'swinging' && age >= 0 ? Math.sin(age * 4.2) * 0.4 * Math.exp(-age * 0.55) : 0;
    };
    p.trigger = (t = 0) => { p._t0 = t; p.state = 'swinging'; };
    return { ...p, bellPivot, bell };
}
export function createTnKulamTank({ w = 3.2, d = 2.4 } = {}) {
    const g = new THREE.Group();
    const stone = M(TN_PALETTE.stoneGrey, { roughness: 0.95 });
    for (let s = 0; s < 3; s++) {
        const ww = w - s * 0.5, dd = d - s * 0.5, y = 0.09 + s * 0.16;
        box(g, ww, 0.16, 0.22, stone, 0, y, -dd / 2);
        box(g, ww, 0.16, 0.22, stone, 0, y, dd / 2);
        box(g, 0.22, 0.16, dd, stone, -ww / 2, y, 0);
        box(g, 0.22, 0.16, dd, stone, ww / 2, y, 0);
    }
    const water = new THREE.Mesh(new THREE.PlaneGeometry(w - 1.1, d - 1.1), new THREE.MeshBasicMaterial({ color: 0x5a8ab0 }));
    water.rotation.x = -Math.PI / 2; water.position.y = 0.3; g.add(water);
    const p = base(g);
    p.update = t => { water.material.color.setHSL(0.55, 0.35, 0.5 + Math.sin(t * 1.4) * 0.04); };
    return { ...p, water };
}
export function createTnStoneNandi({ } = {}) {
    const g = new THREE.Group();
    const stone = M(0x8f8a80, { roughness: 0.95 });
    box(g, 0.75, 0.14, 0.95, stone, 0, 0.07, 0);
    const body = sph(g, 0.3, stone, 0, 0.48, -0.05, 0.95, 0.9, 1.3); addOutline(body, 1.04);
    const hump = sph(g, 0.17, stone, 0, 0.72, 0.28, 0.9, 0.9, 1);
    const head = new THREE.Group(); head.position.set(0, 0.62, 0.42); g.add(head);
    const skull = box(head, 0.3, 0.3, 0.34, stone, 0, 0, 0.06); addOutline(skull, 1.05);
    [-1, 1].forEach(sd => {
        const horn = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 8, 14, Math.PI * 0.85), stone);
        horn.position.set(sd * 0.16, 0.14, 0.02); horn.rotation.z = sd * 0.5; head.add(horn);
        const ear = box(head, 0.05, 0.1, 0.02, stone, sd * 0.18, 0.08, 0.02); ear.rotation.z = sd * 0.6;
    });
    sph(head, 0.06, M(0x7a7568, { roughness: 0.95 }), 0, -0.1, 0.22, 1.2, 0.7, 0.8);
    [-1, 1].forEach(sd => { box(g, 0.12, 0.09, 0.3, stone, sd * 0.17, 0.18, 0.3); }); // folded front legs
    const tail = cyl(g, 0.018, 0.012, 0.4, stone, 0, 0.45, -0.48, 8); tail.rotation.x = 0.4;
    const p = base(g); return { ...p, head, body };
}
export function createTnVelKambam({ h = 2.4 } = {}) {
    const g = new THREE.Group();
    cyl(g, 0.06, 0.08, 0.3, M(TN_PALETTE.stoneGrey, { roughness: 0.95 }), 0, 0.15, 0, 12);
    const pole = cyl(g, 0.028, 0.036, h, M(0xc8a44a, { roughness: 0.45 }), 0, h / 2 + 0.25, 0, 12); addOutline(pole, 1.05);
    const spear = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.42, 10), M(TN_PALETTE.brass, { roughness: 0.3 }));
    spear.scale.z = 0.45; spear.position.y = h + 0.45; g.add(spear);
    const feather = sph(g, 0.09, M(0x2e7a9a, { roughness: 0.8 }), 0, h + 0.72, 0, 0.5, 1.3, 0.18);
    sph(g, 0.03, M(0x3a5aa8), 0, h + 0.78, 0.025, 1, 1.3, 0.4);
    const garland = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 8, 20), M(TN_PALETTE.vermilion, { roughness: 0.85 }));
    garland.position.y = h - 0.15; garland.rotation.x = 0.35; g.add(garland);
    for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        sph(g, 0.022, M(i % 2 ? 0xf2994a : 0xf2e8f0, { roughness: 0.8 }), Math.cos(a) * 0.11, h - 0.15 + Math.sin(a) * 0.11, Math.sin(a) * 0.11 * 0.35);
    }
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.3 }));
    glow.scale.setScalar(0.45); glow.position.y = h + 0.45; g.add(glow);
    const p = base(g, 'lit');
    p.update = t => { if (p.state === 'lit') glow.material.opacity = 0.26 + Math.sin(t * 2.1) * 0.07; };
    p.trigger = () => { p.state = p.state === 'lit' ? 'off' : 'lit'; glow.visible = p.state === 'lit'; };
    return { ...p, pole, spear, glow };
}
export function createTnKavadi({ } = {}) {
    const g = new THREE.Group();
    const pole = cyl(g, 0.028, 0.028, 1.5, M(0x8a5a2e, { roughness: 0.8 }), 0, 0.75, 0, 10);
    pole.rotation.z = Math.PI / 2; pole.position.y = 0.1;
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.03, 10, 24, Math.PI), M(0xf2c94c, { roughness: 0.6 }));
    arch.position.y = 0.12; g.add(arch);
    for (let i = 0; i <= 10; i++) {
        const a = (i / 10) * Math.PI;
        sph(g, 0.028, M(i % 2 ? 0xf2994a : 0xe04a5a, { roughness: 0.8 }), Math.cos(a) * 0.42, 0.12 + Math.sin(a) * 0.42, 0);
    }
    [-1, 1].forEach(sd => {
        const feather = sph(g, 0.09, M(0x2e7a9a, { roughness: 0.8 }), sd * 0.44, 0.3, 0, 0.45, 1.5, 0.18);
        feather.rotation.z = -sd * 0.25;
        sph(g, 0.032, M(0xf2c94c), sd * 0.47, 0.38, 0.02, 1, 1.3, 0.4);
        cyl(g, 0.05, 0.065, 0.16, M(TN_PALETTE.brass, { roughness: 0.4 }), sd * 0.62, -0.02, 0, 12);
    });
    const p = base(g);
    p.update = t => { g.rotation.z = Math.sin(t * 1.8) * 0.035; g.position.y = Math.abs(Math.sin(t * 3.6)) * 0.03; };
    return { ...p, arch, pole };
}
export function createTnPookkaPlate({ } = {}) {
    const g = new THREE.Group();
    const plate = cyl(g, 0.19, 0.13, 0.025, M(TN_PALETTE.brass, { roughness: 0.35 }), 0, 0.012, 0, 22); addOutline(plate, 1.05);
    const flowerColors = [0xf2994a, 0xf2e8f0, 0xf2c94c, 0xe04a5a];
    for (let i = 0; i < 14; i++) {
        const a = hash2(i, 1) * Math.PI * 2, d = hash2(i, 2) * 0.11;
        sph(g, 0.028, M(flowerColors[i % 4], { roughness: 0.85 }), Math.cos(a) * d, 0.04 + hash2(i, 3) * 0.02, Math.sin(a) * d, 1, 0.7, 1);
    }
    const flame = flameSprite(0.06, 0.1); flame.position.set(0.1, 0.09, 0.05); g.add(flame);
    const camphor = sph(g, 0.02, M(0xf8f4e8), 0.1, 0.045, 0.05, 1, 0.6, 1);
    const p = base(g, 'lit');
    p.update = t => flickerUpdate([flame], t, p.state === 'lit' ? 0.95 : 0.05);
    p.trigger = () => { p.state = p.state === 'lit' ? 'off' : 'lit'; };
    return { ...p, plate, flame };
}
export function createTnAratiLamp({ } = {}) {
    const g = new THREE.Group();
    cyl(g, 0.09, 0.13, 0.03, M(TN_PALETTE.brass, { roughness: 0.35 }), 0, 0.015, 0, 18);
    cyl(g, 0.018, 0.026, 0.2, M(TN_PALETTE.brass, { roughness: 0.35 }), 0, 0.12, 0, 12);
    const plate = cyl(g, 0.17, 0.15, 0.025, M(TN_PALETTE.brass, { roughness: 0.3 }), 0, 0.24, 0, 22); addOutline(plate, 1.05);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.011, 8, 18, Math.PI), M(TN_PALETTE.brass, { roughness: 0.35 }));
    handle.position.set(0, 0.24, -0.16); handle.rotation.x = Math.PI / 2; g.add(handle);
    const flames = [];
    for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const cup = sph(g, 0.028, M(0x9a7a34, { roughness: 0.5 }), Math.cos(a) * 0.12, 0.26, Math.sin(a) * 0.12, 1, 0.55, 1);
        const f = flameSprite(0.055, 0.1); f.position.set(Math.cos(a) * 0.12, 0.32, Math.sin(a) * 0.12); g.add(f); flames.push(f);
    }
    const center = flameSprite(0.07, 0.12); center.position.set(0, 0.34, 0); g.add(center); flames.push(center);
    const p = base(g, 'lit');
    p.update = t => { flickerUpdate(flames, t, p.state === 'lit' ? 0.95 : 0.05); g.rotation.y = Math.sin(t * 0.8) * 0.25; };
    p.trigger = () => { p.state = p.state === 'lit' ? 'off' : 'lit'; };
    return { ...p, flames, plate };
}
export function createTnTherCar({ } = {}) {
    const g = new THREE.Group();
    const wood = M(0x8a5a2e, { roughness: 0.8 });
    const platform = box(g, 1.3, 0.14, 1.9, wood, 0, 0.62, 0); addOutline(platform, 1.03);
    box(g, 1.34, 0.1, 1.94, M(0xb85c38, { roughness: 0.85 }), 0, 0.72, 0);
    [-1, 1].forEach(sd => {
        const panel = box(g, 0.04, 0.5, 1.7, wood, sd * 0.62, 0.95, 0); addOutline(panel, 1.04);
        for (let i = 0; i < 5; i++) sph(g, 0.04, M(i % 2 ? 0xf2994a : 0xf2e8f0, { roughness: 0.85 }), sd * 0.65, 1.1, -0.7 + i * 0.35);
    });
    const tiers = [1.05, 0.8, 0.55];
    tiers.forEach((tw, i) => {
        const tier = box(g, tw, 0.3, tw * 1.25, M([0xf2e8ce, 0xb85c38, 0xf2c94c][i], { roughness: 0.85 }), 0, 0.95 + i * 0.32, -0.1);
        addOutline(tier, 1.04);
    });
    for (let i = 0; i < 3; i++) sph(g, 0.045, M(TN_PALETTE.brass, { roughness: 0.35 }), (i - 1) * 0.2, 1.95, -0.1);
    const garland = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.028, 8, 24), M(0xf2994a, { roughness: 0.85 }));
    garland.position.set(0, 1.0, 0.82); g.add(garland);
    const wheels = [];
    [[-0.78, 0.62], [0.78, 0.62], [-0.78, -0.72], [0.78, -0.72]].forEach(([x, z]) => {
        const pivot = new THREE.Group(); pivot.position.set(x, 0.42, z); pivot.rotation.y = Math.PI / 2; g.add(pivot);
        const w = spokedWheel(0.42, 0.04, 10, 0x5a4632, 0x8a5a2e);
        pivot.add(w); wheels.push(w);
    });
    [-0.35, 0.35].forEach(x => { const pole = cyl(g, 0.03, 0.034, 1.4, wood, x, 0.75, 1.55, 10); pole.rotation.x = Math.PI / 2 - 0.18; });
    const p = base(g, 'parked');
    p.update = t => { if (p.state === 'rolling') wheels.forEach(w => { w.rotation.z = t * 1.6; }); };
    p.trigger = () => { p.state = p.state === 'rolling' ? 'parked' : 'rolling'; };
    return { ...p, wheels, platform, garland };
}

// ---------- Rural structures ----------
export function createTnMudHouseWall({ w = 2.6, h = 1.7 } = {}) {
    const g = new THREE.Group();
    const tex = makeCanvasTex(256, 128, (ctx, cw, ch) => {
        ctx.fillStyle = '#9a7452'; ctx.fillRect(0, 0, cw, ch);
        for (let i = 0; i < 500; i++) { ctx.fillStyle = `rgba(${90 + hash2(i, 1) * 60},${60 + hash2(i, 2) * 40},30,0.25)`; ctx.fillRect(hash2(i, 3) * cw, hash2(i, 4) * ch, 6, 3); }
        ctx.strokeStyle = 'rgba(60,40,25,0.5)'; ctx.lineWidth = 1.5;
        for (let i = 0; i < 7; i++) { ctx.beginPath(); let x = hash2(i, 5) * cw, y = hash2(i, 6) * 40; ctx.moveTo(x, y); for (let sLine = 0; sLine < 4; sLine++) { x += (hash2(i, sLine + 7) - 0.5) * 30; y += 22; ctx.lineTo(x, y); } ctx.stroke(); }
    });
    const wall = box(g, w, h, 0.18, new THREE.MeshToonMaterial({ map: tex }), 0, h / 2, 0); addOutline(wall, 1.03);
    const doorHole = box(g, 0.55, 1.05, 0.05, M(0x140f0c, { roughness: 1 }), -w * 0.22, 0.53, 0.1);
    const winHole = box(g, 0.4, 0.4, 0.05, M(0x1a1410, { roughness: 1 }), w * 0.28, h * 0.62, 0.1);
    box(g, 0.46, 0.05, 0.06, M(0x6e4a2c), w * 0.28, h * 0.62 + 0.23, 0.1);
    const p = base(g); return { ...p, wall, doorHole };
}
export function createTnVerandaThinnai({ w = 2.6, d = 1.1 } = {}) {
    const g = new THREE.Group();
    const platform = box(g, w, 0.34, d, M(0xa8845e, { roughness: 0.95 }), 0, 0.17, 0); addOutline(platform, 1.03);
    box(g, w, 0.1, 0.12, M(0x8a6a48), 0, 0.05, d / 2 + 0.04);
    const backWall = box(g, w, 1.5, 0.14, M(0x9a7452, { roughness: 0.95 }), 0, 1.05, -d / 2 + 0.02); addOutline(backWall, 1.03);
    [-1, 1].forEach(sd => {
        const pillar = cyl(g, 0.055, 0.065, 1.55, M(0x7a5230, { roughness: 0.85 }), sd * (w / 2 - 0.18), 1.1, d / 2 - 0.12, 12);
        addOutline(pillar, 1.05);
    });
    const steps = box(g, 0.7, 0.12, 0.3, M(0x8a8578, { roughness: 0.95 }), 0, 0.06, d / 2 + 0.14);
    const p = base(g); p.seatY = 0.34;
    return { ...p, platform, steps };
}
export function createTnKottagaiRoof({ w = 2.2, d = 1.5, h = 0.85 } = {}) {
    const g = new THREE.Group();
    const tex = makeCanvasTex(256, 128, (ctx, cw, ch) => {
        ctx.fillStyle = '#b89a5a'; ctx.fillRect(0, 0, cw, ch);
        ctx.strokeStyle = 'rgba(90,65,30,0.6)'; ctx.lineWidth = 1.6;
        for (let x = 0; x < cw; x += 7) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 8, ch); ctx.stroke(); }
        for (let y = 0; y < ch; y += 26) { ctx.fillStyle = 'rgba(90,65,30,0.35)'; ctx.fillRect(0, y, cw, 3); }
    });
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(3, 1);
    const mat = new THREE.MeshToonMaterial({ map: tex, side: THREE.DoubleSide });
    const slopeLen = Math.hypot(d / 2, h);
    [-1, 1].forEach(sd => {
        const panel = new THREE.Mesh(new THREE.PlaneGeometry(w, slopeLen), mat);
        panel.position.set(0, h / 2, sd * d / 4);
        panel.rotation.x = sd > 0 ? -(Math.PI / 2 - Math.atan2(h, d / 2)) : (Math.PI / 2 - Math.atan2(h, d / 2));
        panel.rotation.order = 'ZYX';
        panel.rotation.set(sd * (Math.PI / 2 - Math.atan2(h, d / 2)) * -1, 0, 0);
        // simpler: rotate plane to slope via lookAt-style tilt
        panel.rotation.set(sd * 0.9, 0, 0);
        panel.position.set(0, h / 2 + 0.02, sd * d / 4);
        g.add(panel); addOutline(panel, 1.02);
    });
    const ridge = cyl(g, 0.03, 0.03, w + 0.15, M(0x6e5230), 0, h + 0.03, 0, 10); ridge.rotation.z = Math.PI / 2;
    const p = base(g); return { ...p, ridge };
}
export function createTnWellStone({ } = {}) {
    const g = new THREE.Group();
    const stone = M(0x8a8578, { roughness: 0.95 });
    for (let i = 0; i < 3; i++) {
        const ring = cyl(g, 0.48, 0.5, 0.18, stone, 0, 0.09 + i * 0.18, 0, 18);
        if (i === 0) addOutline(ring, 1.04);
    }
    const water = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20), new THREE.MeshBasicMaterial({ color: 0x2a3f52 }));
    water.rotation.x = -Math.PI / 2; water.position.y = 0.3; g.add(water);
    [-1, 1].forEach(sd => box(g, 0.09, 0.85, 0.09, M(0x7a5230), sd * 0.52, 0.75, 0));
    const bar = cyl(g, 0.03, 0.03, 1.25, M(0x6e4a2c), 0, 1.14, 0, 10); bar.rotation.z = Math.PI / 2;
    const ropeG = new THREE.Group(); ropeG.position.set(0, 1.14, 0); g.add(ropeG);
    cyl(ropeG, 0.012, 0.012, 0.55, M(0xb89a68, { roughness: 1 }), 0, -0.28, 0, 8);
    const bucket = cyl(ropeG, 0.09, 0.07, 0.12, M(0x5a4632, { roughness: 0.9 }), 0, -0.6, 0, 14); addOutline(bucket, 1.06);
    const p = base(g);
    p.update = t => { ropeG.rotation.z = Math.sin(t * 1.3) * 0.05; ropeG.rotation.x = Math.cos(t * 1.1) * 0.04; };
    return { ...p, ropeG, bucket, water };
}
export function createTnSiloGrain({ } = {}) {
    const g = new THREE.Group();
    const body = lathe(g, [[0.001, 0], [0.3, 0.01], [0.36, 0.2], [0.37, 0.5], [0.3, 0.72]], M(TN_PALETTE.terracotta, { roughness: 0.9 }));
    addOutline(body, 1.04);
    const lid = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.26, 18), M(0xb89a5a, { roughness: 0.95 }));
    lid.position.y = 0.84; g.add(lid); addOutline(lid, 1.04);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.365, 0.018, 8, 24), M(0x8a4a2e, { roughness: 0.9 }));
    band.rotation.x = Math.PI / 2; band.position.y = 0.42; g.add(band);
    const p = base(g); return { ...p, body, lid };
}
export function createTnCattleShed({ w = 1.8, d = 1.4 } = {}) {
    const g = new THREE.Group();
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => cyl(g, 0.045, 0.055, 1.35, M(0x7a5230), sx * (w / 2 - 0.08), 0.68, sz * (d / 2 - 0.08), 10));
    const roof = box(g, w + 0.25, 0.05, d + 0.25, M(0xb89a5a, { roughness: 0.95 }), 0, 1.5, 0); roof.rotation.z = 0.1;
    const hay = sph(g, 0.5, M(0xd8c47a, { roughness: 1 }), -0.3, 0.18, 0.1, 1.2, 0.5, 1);
    const trough = box(g, 0.7, 0.16, 0.22, M(0x6e4a2c, { roughness: 0.9 }), 0.35, 0.1, 0.35); addOutline(trough, 1.05);
    const p = base(g); return { ...p, hay, trough };
}
export function createTnFenceThorns({ length = 2.2 } = {}) {
    const g = new THREE.Group();
    const posts = [];
    for (let x = -length / 2; x <= length / 2 + 0.01; x += 0.55) {
        const post = cyl(g, 0.025, 0.035, 0.85, M(0x6e5230, { roughness: 0.95 }), x, 0.42, (hash2(x * 10, 1) - 0.5) * 0.06, 8);
        post.rotation.z = (hash2(x * 10, 2) - 0.5) * 0.16; posts.push(post);
    }
    for (let i = 0; i < 26; i++) {
        const x = -length / 2 + hash2(i, 1) * length;
        const branch = cyl(g, 0.008, 0.014, 0.5 + hash2(i, 2) * 0.3, M(0x5a4632, { roughness: 1 }), x, 0.45 + hash2(i, 3) * 0.3, (hash2(i, 4) - 0.5) * 0.15, 6);
        branch.rotation.set((hash2(i, 5) - 0.5) * 1.2, 0, (hash2(i, 6) - 0.5) * 1.4);
        for (let th = 0; th < 3; th++) {
            const thorn = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.045, 5), M(0x8a7a5a, { roughness: 0.9 }));
            thorn.position.set(x + (hash2(i, th + 7) - 0.5) * 0.15, 0.4 + hash2(i, th + 10) * 0.45, (hash2(i, th + 13) - 0.5) * 0.15);
            thorn.rotation.set(hash2(i, th + 16) * 3, 0, hash2(i, th + 19) * 3);
            g.add(thorn);
        }
    }
    const p = base(g); return { ...p, posts };
}
export function createTnStoneBoundary({ length = 2.4 } = {}) {
    const g = new THREE.Group();
    let seedI = 0;
    for (let row = 0; row < 3; row++) {
        let x = -length / 2 + (row % 2) * 0.16;
        while (x < length / 2 - 0.1) {
            const wdt = 0.28 + hash2(seedI, 1) * 0.18;
            const stone = box(g, wdt, 0.15, 0.24, M(row % 2 ? 0x8f8a80 : 0x7d786c, { roughness: 1 }), x + wdt / 2, 0.08 + row * 0.155, (hash2(seedI, 2) - 0.5) * 0.03);
            stone.rotation.y = (hash2(seedI, 3) - 0.5) * 0.14;
            x += wdt + 0.015; seedI++;
        }
    }
    const p = base(g); return { ...p };
}
export function createTnStreetLampOld({ } = {}) {
    const g = new THREE.Group();
    cyl(g, 0.07, 0.1, 0.25, M(0x3a3f45, { roughness: 0.6 }), 0, 0.12, 0, 12);
    cyl(g, 0.035, 0.05, 3.1, M(0x3a3f45, { roughness: 0.6 }), 0, 1.75, 0, 12);
    const arm = cyl(g, 0.025, 0.025, 0.7, M(0x3a3f45, { roughness: 0.6 }), 0.3, 3.32, 0, 10); arm.rotation.z = Math.PI / 2;
    box(g, 0.34, 0.09, 0.16, M(0x3a3f45, { roughness: 0.6 }), 0.62, 3.3, 0);
    const bulbMat = M(0xffc98a, { emissive: 0xff9a3a, emissiveIntensity: 2.0, roughness: 0.3, transparent: true, opacity: 0.95 });
    const bulb = box(g, 0.28, 0.05, 0.1, bulbMat, 0.62, 3.24, 0);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex(), color: 0xffb36a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.55 }));
    glow.scale.setScalar(1.15); glow.position.set(0.62, 3.24, 0); g.add(glow);
    const light = new THREE.PointLight(0xffa04a, 0, 8, 2); light.position.set(0.62, 3.2, 0); g.add(light);
    const p = base(g, 'on');
    p.update = t => {
        if (p.state !== 'on') return;
        const dip = hash2(Math.floor(t * 3), 11) > 0.88 ? 0.35 : 1;
        light.intensity = 2.4 * dip;
        glow.material.opacity = 0.5 * dip;
        bulbMat.emissiveIntensity = 2.0 * dip;
    };
    p.trigger = () => { p.state = p.state === 'on' ? 'off' : 'on'; if (p.state === 'off') { light.intensity = 0; glow.material.opacity = 0; bulbMat.emissiveIntensity = 0.05; } };
    return { ...p, bulb, glow, light, bulbMat };
}

export { flameTex as tnFlameTex };


