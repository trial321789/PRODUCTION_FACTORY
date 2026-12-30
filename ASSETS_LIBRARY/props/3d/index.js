// =====================================================
// props/3d/index.js — reusable 3D prop builders
// Production Factory asset library. Procedural Three.js props
// (toon materials + ink outlines) so fast-cut films stop
// hand-building the same objects per scene: cake, candle,
// chair, door, phone, flashlight (+ beam cone), wall clock,
// framed picture, bowl, cup, book, hanging lamp.
// Caller adds .group to its scene and animates the returned
// part handles (flames, glow, lensMat, door pivot, clock hands).
// Sprites/flames use radial-gradient textures (browser canvas).
// =====================================================
import * as THREE from 'three';
import { toonMaterial, addOutline, box, rbox, makeRadialTexture, makeCanvasTex, hash2 } from '../../materials/toon.js';

let _flameTex = null, _inkTex = null;
const flameTex = () => (_flameTex ??= makeRadialTexture('rgba(255,244,210,0.95)', 'rgba(255,170,70,0.40)'));
const inkTex = () => (_inkTex ??= makeRadialTexture('rgba(6,5,12,0.92)', 'rgba(10,8,20,0.55)'));

function flameSprite(sx = 0.16, sy = 0.24) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.95 }));
    s.scale.set(sx, sy, 1);
    return s;
}
function glowSprite(scale = 0.7, opacity = 0.9) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity }));
    s.scale.setScalar(scale);
    return s;
}
function finish(group) {
    group.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return group;
}

// Candle: wax + wick + flame sprite. Animate flame.material.opacity / scale.
export function createCandle({ waxColor = 0xf2e8ce, height = 0.18, radius = 0.035 } = {}) {
    const group = new THREE.Group();
    const wax = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 1.12, height, 12), toonMaterial(waxColor, { roughness: 0.5 }));
    wax.position.y = height / 2; group.add(wax); addOutline(wax, 1.1);
    const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.02, 6), toonMaterial(0x241a16));
    wick.position.y = height + 0.008; group.add(wick);
    const flame = flameSprite(0.16, 0.24); flame.position.y = height + 0.09; group.add(flame);
    return { group: finish(group), flame, wax };
}

// Cake with candles. Flames start unlit (opacity 0); caller drives
// flames[i].material.opacity / .visible and glow.material.opacity.
export function createCake({ flavors = [0xe88aa8, 0xf6e3c8, 0xfff6e8], candleColors = [0xd64a3a, 0xf2c94c, 0x2a9db8], candles = 3 } = {}) {
    const group = new THREE.Group();
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.03, 20), toonMaterial(0xf4efe4, { roughness: 0.35 }));
    plate.position.y = 0.015; group.add(plate); addOutline(plate, 1.06);
    const radii = [0.27, 0.2, 0.14], heights = [0.16, 0.14, 0.12];
    let y = 0.03;
    flavors.slice(0, 3).forEach((col, i) => {
        const layer = new THREE.Mesh(new THREE.CylinderGeometry(radii[i], radii[i], heights[i], 20), toonMaterial(col, { roughness: 0.6 }));
        layer.position.y = y + heights[i] / 2; group.add(layer); addOutline(layer, 1.05);
        y += heights[i];
    });
    const flames = [], waxes = [];
    for (let i = 0; i < candles; i++) {
        const cx = candles === 1 ? 0 : -0.09 + i * (0.18 / Math.max(1, candles - 1));
        const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.11, 8), toonMaterial(candleColors[i % candleColors.length], { roughness: 0.5 }));
        wax.position.set(cx, y + 0.055, 0); group.add(wax); waxes.push(wax);
        const flame = flameSprite(0.07, 0.11);
        flame.position.set(cx, y + 0.15, 0); flame.material.opacity = 0; flame.visible = false;
        group.add(flame); flames.push(flame);
    }
    const glow = glowSprite(0.9, 0); glow.position.y = y + 0.2; group.add(glow);
    return { group: finish(group), flames, glow, candles: waxes, topY: y };
}

export function createChair({ color = 0x5a3a26, seatY = 0.45 } = {}) {
    const group = new THREE.Group();
    const mat = toonMaterial(color, { roughness: 0.75 });
    const seat = box(group, 0.46, 0.05, 0.44, mat, 0, seatY, 0); addOutline(seat, 1.05);
    const back = box(group, 0.46, 0.55, 0.05, mat, 0, seatY + 0.3, -0.2); back.rotation.x = -0.08; addOutline(back, 1.05);
    [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]].forEach(([x, z]) => box(group, 0.05, seatY, 0.05, mat, x, seatY / 2, z));
    return { group: finish(group), seat, back };
}

// Door with frame + hinged panel. setOpen(0..1, dir=1): pivot.rotation.y = dir * 1.35 * k.
export function createDoor({ width = 0.98, height = 2.05, color = 0x5a4230, frameColor = 0x4a2f1e, knobColor = 0xc8a44a } = {}) {
    const group = new THREE.Group();
    const matFrame = toonMaterial(frameColor, { roughness: 0.75 });
    const dark = new THREE.Mesh(new THREE.PlaneGeometry(width + 0.04, height + 0.04), new THREE.MeshBasicMaterial({ color: 0x06050c }));
    dark.position.set(0, height / 2, -0.06); group.add(dark);
    box(group, 0.1, height + 0.1, 0.12, matFrame, -width / 2 - 0.05, (height + 0.1) / 2, 0);
    box(group, 0.1, height + 0.1, 0.12, matFrame, width / 2 + 0.05, (height + 0.1) / 2, 0);
    box(group, width + 0.2, 0.1, 0.12, matFrame, 0, height + 0.05, 0);
    const pivot = new THREE.Group(); pivot.position.set(-width / 2, 0, 0.03); group.add(pivot);
    const panel = box(pivot, width, height, 0.06, toonMaterial(color, { roughness: 0.8 }), width / 2, height / 2, 0);
    addOutline(panel, 1.04);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), toonMaterial(knobColor, { roughness: 0.35 }));
    knob.position.set(width - 0.12, 1.0, 0.07); pivot.add(knob);
    const setOpen = (k, dir = 1) => { pivot.rotation.y = dir * 1.35 * Math.min(1, Math.max(0, k)); };
    return { group: finish(group), pivot, panel, setOpen };
}

export function createPhone({ bodyColor = 0x1c1e24, screenColor = 0x9fd8ff } = {}) {
    const group = new THREE.Group();
    const body = rbox(group, 0.078, 0.16, 0.014, 0.008, toonMaterial(bodyColor, { roughness: 0.4 }), 0, 0, 0);
    addOutline(body, 1.08);
    const screenMat = new THREE.MeshBasicMaterial({ color: screenColor });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.138), screenMat);
    screen.position.set(0, -0.004, 0.0085); group.add(screen);
    const camDot = new THREE.Mesh(new THREE.CircleGeometry(0.006, 10), new THREE.MeshBasicMaterial({ color: 0x0a0c10 }));
    camDot.position.set(0, 0.068, 0.009); group.add(camDot);
    const glow = glowSprite(0.34, 0.3); glow.position.z = 0.05; group.add(glow);
    group.userData.buzzing = false;
    const buzz = (t, amp = 0.0025) => {
        if (!group.userData.buzzing) return;
        group.position.x = Math.sin(t * 91) * amp;
        group.rotation.z = Math.sin(t * 83) * 0.02 * (amp / 0.0025);
    };
    return { group: finish(group), screenMat, glow, buzz };
}

export function createFlashlight({ bodyColor = 0x241a16 } = {}) {
    const group = new THREE.Group();
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.22, 12), toonMaterial(bodyColor, { roughness: 0.6 }));
    tube.rotation.x = Math.PI / 2; group.add(tube); addOutline(tube, 1.12);
    const lensMat = toonMaterial(0xfff6d8, { emissive: 0xffdf9a, emissiveIntensity: 3.0, roughness: 0.3 });
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.05, 14), lensMat);
    lens.position.z = 0.115; group.add(lens);
    const glow = glowSprite(0.7, 0.9); glow.position.z = 0.16; group.add(glow);
    const light = new THREE.PointLight(0xffe2b0, 0, 4.5, 2);
    light.position.set(0, 0, 0.3); group.add(light);
    return { group: finish(group), lensMat, glow, light };
}

// Volumetric-looking beam cone: apex at local origin, opens toward +Z.
// Casts no shadow and stays out of the NPR normal pass (noNormal).
export function createFlashlightBeam({ length = 2.6, radius = 0.6, color = 0xffe9bb } = {}) {
    const geo = new THREE.ConeGeometry(radius, length, 20, 1, true);
    geo.rotateX(-Math.PI / 2); geo.translate(0, 0, length / 2);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.visible = false; mesh.renderOrder = 5; mesh.userData.noNormal = true; mesh.castShadow = false; mesh.receiveShadow = false;
    return { group: mesh, mesh, mat };
}

// Wall clock. Angles are hand rotations (z): hour default just past 3, minute on 12-ish.
export function createWallClock({ radius = 0.3, faceColor = 0xf4efe0, rimColor = 0x4a2f1e, handColor = 0x1a1418, hourAngle = -Math.PI / 2 - 0.21, minuteAngle = -0.21 } = {}) {
    const group = new THREE.Group();
    const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.035, 10, 36), toonMaterial(rimColor, { roughness: 0.6 }));
    group.add(rim); addOutline(rim, 1.06);
    const face = new THREE.Mesh(new THREE.CircleGeometry(radius, 36), toonMaterial(faceColor, { roughness: 0.5 }));
    face.position.z = 0.01; group.add(face);
    const handMat = new THREE.MeshBasicMaterial({ color: handColor });
    const mkHand = (len, wdt, ang) => {
        const p = new THREE.Group(); p.rotation.z = ang; p.position.z = 0.035;
        const h = new THREE.Mesh(new THREE.BoxGeometry(wdt, len, 0.012), handMat);
        h.position.y = len / 2; p.add(h); group.add(p); return p;
    };
    const hourHand = mkHand(radius * 0.53, 0.035, hourAngle);
    const minuteHand = mkHand(radius * 0.8, 0.025, minuteAngle);
    const secondHand = mkHand(radius * 0.87, 0.012, 0);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), handMat);
    pin.position.z = 0.04; group.add(pin);
    const setTime = t => { secondHand.rotation.z = -Math.floor(t) * (Math.PI * 2 / 60); };
    return { group: finish(group), hourHand, minuteHand, secondHand, setTime };
}

export function createFramedPicture({ w = 1.0, h = 0.63, frameColor = 0x5a3a26, texture = null, fallbackColor = 0xb8d4e8 } = {}) {
    const group = new THREE.Group();
    const frame = box(group, w + 0.14, h + 0.14, 0.06, toonMaterial(frameColor, { roughness: 0.7 }), 0, 0, -0.02);
    addOutline(frame, 1.04);
    const planeMat = texture
        ? new THREE.MeshBasicMaterial({ map: texture })
        : toonMaterial(fallbackColor, { roughness: 0.9 });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), planeMat);
    plane.position.z = 0.02; group.add(plane);
    return { group: finish(group), plane, frame };
}

export function createBowl({ color = 0x2a6aa8, radius = 0.24, height = 0.13 } = {}) {
    const group = new THREE.Group();
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.5, height, 20), toonMaterial(color, { roughness: 0.4 }));
    bowl.position.y = height / 2; group.add(bowl); addOutline(bowl, 1.06);
    const inner = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.88, 20), toonMaterial(0x1c1c22, { roughness: 0.9 }));
    inner.rotation.x = -Math.PI / 2; inner.position.y = height - 0.012; group.add(inner);
    return { group: finish(group), bowl, inner };
}

export function createCup({ color = 0xf4efe4, coffee = true } = {}) {
    const group = new THREE.Group();
    const mat = toonMaterial(color, { roughness: 0.35, side: THREE.DoubleSide });
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.036, 0.09, 16, 1, true), mat);
    cup.position.y = 0.045; group.add(cup); addOutline(cup, 1.1);
    const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.036, 16), mat);
    bottom.rotation.x = Math.PI / 2; bottom.position.y = 0.002; group.add(bottom);
    if (coffee) {
        const top = new THREE.Mesh(new THREE.CircleGeometry(0.04, 16), toonMaterial(0x3a2114, { roughness: 0.25 }));
        top.rotation.x = -Math.PI / 2; top.position.y = 0.082; group.add(top);
    }
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.007, 8, 16, Math.PI), mat);
    handle.position.set(0.048, 0.045, 0); handle.rotation.z = -Math.PI / 2; group.add(handle);
    return { group: finish(group), cup };
}

export function createBook({ coverColor = 0xc23a28, w = 0.22, h = 0.3, t = 0.04 } = {}) {
    const group = new THREE.Group();
    const pages = box(group, w * 0.94, h * 0.96, t * 0.8, toonMaterial(0xf6efdc, { roughness: 0.9 }), w * 0.02, 0, 0);
    const coverMat = toonMaterial(coverColor, { roughness: 0.6 });
    const front = box(group, w, h, 0.006, coverMat, 0, 0, t / 2); addOutline(front, 1.05);
    box(group, w, h, 0.006, coverMat, 0, 0, -t / 2);
    box(group, 0.012, h, t, coverMat, -w / 2 + 0.006, 0, 0);
    return { group: finish(group), pages, front };
}

export function createHangingLamp({ shadeColor = 0xe8b45a, cordLen = 0.7 } = {}) {
    const group = new THREE.Group();
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, cordLen, 6), toonMaterial(0x241a16));
    cord.position.y = -cordLen / 2; group.add(cord);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.22, 20, 1, true), toonMaterial(shadeColor, { side: THREE.DoubleSide, roughness: 0.7 }));
    shade.position.y = -cordLen - 0.08; group.add(shade); addOutline(shade, 1.05);
    const bulbMat = toonMaterial(0xfff2cf, { emissive: 0xffcf7a, emissiveIntensity: 2.0, roughness: 0.3 });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), bulbMat);
    bulb.position.y = -cordLen - 0.18; group.add(bulb);
    const glow = glowSprite(0.55, 0.35); glow.position.y = -cordLen - 0.18; group.add(glow);
    return { group: finish(group), bulbMat, bulb, glow };
}

// =====================================================
// Batch 2 props (2026-12-27 factory pass): horror/thriller,
// everyday, action and environment-linked builders. Each
// returns { group, mesh: group, state, update(t), trigger(),
// ...handles } — update/trigger only where animated.
// =====================================================
const M = (c, o = {}) => toonMaterial(c, { roughness: 0.7, ...o });
function cyl(parent, r1, r2, h, mat, x, y, z, seg = 12) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat);
    m.position.set(x, y, z); parent.add(m); return m;
}
function sph(parent, r, mat, x, y, z, sx = 1, sy = 1, sz = 1) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat);
    m.position.set(x, y, z); m.scale.set(sx, sy, sz); parent.add(m); return m;
}
function base(group, state = 'idle') {
    const p = { group: finish(group), mesh: group, state, update() {}, trigger() {} };
    p.group.userData.prop = p;
    return p;
}

export function createKnife({ bladeColor = 0xd8dee6, handleColor = 0x3a2a1c } = {}) {
    const g = new THREE.Group();
    const blade = box(g, 0.035, 0.012, 0.24, M(bladeColor, { roughness: 0.3 }), 0, 0, 0.16); addOutline(blade, 1.08);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.07, 4), M(bladeColor, { roughness: 0.3 }));
    tip.position.set(0, 0, 0.315); tip.rotation.x = Math.PI / 2; tip.scale.y = 1; tip.scale.x = 0.28; g.add(tip);
    cyl(g, 0.016, 0.019, 0.13, M(handleColor), 0, 0, -0.03, 10).rotation.x = Math.PI / 2;
    const p = base(g); return { ...p, blade, tip };
}
export function createBat({ woodColor = 0xc89858 } = {}) {
    const g = new THREE.Group();
    const bat = cyl(g, 0.034, 0.017, 0.72, M(woodColor), 0, 0.36, 0, 12); addOutline(bat, 1.06);
    sph(g, 0.026, M(0x8a5f30), 0, 0.015, 0);
    const p = base(g); return { ...p, bat };
}
export function createRope({ color = 0xb89a68, coils = 3 } = {}) {
    const g = new THREE.Group();
    const mat = M(color, { roughness: 0.95 });
    for (let i = 0; i < coils; i++) {
        const t = new THREE.Mesh(new THREE.TorusGeometry(0.16 - i * 0.012, 0.028, 8, 24), mat);
        t.rotation.x = Math.PI / 2; t.position.y = 0.03 + i * 0.045; g.add(t); addOutline(t, 1.05);
    }
    const pts = [new THREE.Vector3(0.14, 0.05, 0.05), new THREE.Vector3(0.3, 0.035, 0.16), new THREE.Vector3(0.44, 0.03, 0.1), new THREE.Vector3(0.52, 0.035, 0.22)];
    const tail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.024, 8), mat);
    g.add(tail);
    const p = base(g); return { ...p, tail };
}
export function createKey({ metal = 0xc8a44a } = {}) {
    const g = new THREE.Group(); const mat = M(metal, { roughness: 0.35 });
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.009, 8, 18), mat);
    bow.position.set(-0.07, 0, 0); g.add(bow); addOutline(bow, 1.1);
    const shaft = cyl(g, 0.008, 0.008, 0.11, mat, 0.02, 0, 0, 8); shaft.rotation.z = Math.PI / 2;
    box(g, 0.012, 0.03, 0.008, mat, 0.065, -0.016, 0);
    box(g, 0.012, 0.022, 0.008, mat, 0.045, -0.012, 0);
    const p = base(g); p.group.rotation.x = Math.PI / 2; return { ...p, bow, shaft };
}
export function createPadlock({ bodyColor = 0x8a6a3a, shackleColor = 0xc8ccd4 } = {}) {
    const g = new THREE.Group();
    const body = rbox(g, 0.11, 0.1, 0.035, 0.012, M(bodyColor, { roughness: 0.45 }), 0, 0.05, 0); addOutline(body, 1.07);
    const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.009, 8, 18, Math.PI), M(shackleColor, { roughness: 0.3 }));
    shackle.position.set(0, 0.1, 0); g.add(shackle);
    const p = base(g, 'closed');
    p.trigger = () => { p.state = p.state === 'closed' ? 'open' : 'closed'; shackle.rotation.z = p.state === 'open' ? 0.5 : 0; };
    return { ...p, body, shackle };
}
export function createMirror({ w = 0.5, h = 0.7, frameColor = 0x5a3a26 } = {}) {
    const g = new THREE.Group();
    box(g, w + 0.07, h + 0.07, 0.04, M(frameColor), 0, 0, -0.015);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: 0xcfe0e8 }));
    glass.position.z = 0.01; g.add(glass);
    const shine = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.28, h * 1.15), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }));
    shine.position.set(-w * 0.18, 0, 0.02); shine.rotation.z = 0.5; g.add(shine);
    const p = base(g);
    p.update = t => { shine.position.x = -w * 0.3 + ((t * 0.07) % 1) * w * 0.6; };
    return { ...p, glass, shine };
}
export function createDoll({ dressColor = 0x8a3a4a, skinColor = 0xe8dcc8 } = {}) {
    const g = new THREE.Group();
    const dress = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 14), M(dressColor, { roughness: 0.85 }));
    dress.position.y = 0.13; g.add(dress); addOutline(dress, 1.06);
    const chest = sph(g, 0.055, M(dressColor), 0, 0.26, 0);
    const headG = new THREE.Group(); headG.position.set(0, 0.34, 0); g.add(headG);
    const head = sph(headG, 0.075, M(skinColor, { roughness: 0.55 }), 0, 0.04, 0, 0.9, 1.05, 0.9); addOutline(head, 1.05);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.078, 16, 10, 0, Math.PI * 2, 0, 1.5), M(0x2a1a12, { roughness: 0.95 }));
    hair.position.y = 0.05; hair.scale.set(0.92, 1.05, 0.92); headG.add(hair);
    [-1, 1].forEach(sd => {
        sph(headG, 0.011, M(0x14100e), sd * 0.028, 0.045, 0.062);
        const braid = cyl(headG, 0.012, 0.008, 0.13, M(0x2a1a12), sd * 0.075, -0.03, 0.01, 8);
        braid.rotation.z = sd * 0.25;
        const arm = cyl(g, 0.013, 0.011, 0.13, M(skinColor), sd * 0.075, 0.22, 0.02, 8);
        arm.rotation.z = sd * 0.7;
    });
    const p = base(g, 'still');
    p.update = t => { if (p.state === 'watching') headG.rotation.z = Math.sin(t * 0.6) * 0.22 + Math.sin(t * 1.7) * 0.04; };
    p.trigger = () => { p.state = p.state === 'watching' ? 'still' : 'watching'; if (p.state === 'still') headG.rotation.z = 0; };
    return { ...p, head: headG, dress };
}
function staticTexture() {
    return makeCanvasTex(128, 96, (ctx, w, h) => {
        const img = ctx.createImageData(w, h);
        for (let i = 0; i < img.data.length; i += 4) {
            const v = Math.floor(hash2(i, 7) * 220) + 30;
            img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
        }
        ctx.putImageData(img, 0, 0);
    });
}
export function createTelevision({ w = 0.62, h = 0.46, bodyColor = 0x2e2a33 } = {}) {
    const g = new THREE.Group();
    const body = rbox(g, w, h, 0.16, 0.02, M(bodyColor, { roughness: 0.55 }), 0, h / 2 + 0.08, 0); addOutline(body, 1.04);
    const tex = staticTexture();
    const screenMat = new THREE.MeshBasicMaterial({ map: tex });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.82, h * 0.78), screenMat);
    screen.position.set(-w * 0.03, h / 2 + 0.08, 0.085); g.add(screen);
    const glow = glowSprite(0.8, 0.3); glow.position.set(0, h / 2 + 0.08, 0.16); g.add(glow);
    [-1, 1].forEach(sd => {
        const ant = cyl(g, 0.004, 0.004, 0.42, M(0xb8bcc4, { roughness: 0.35 }), sd * 0.13, h + 0.32, -0.03, 6);
        ant.rotation.z = -sd * 0.55;
        box(g, 0.05, h * 0.5, 0.02, M(0x1c1a20), sd * (w / 2 + 0.01), h / 2 + 0.08, 0);
    });
    const stand = box(g, w * 0.5, 0.06, 0.2, M(bodyColor), 0, 0.04, 0);
    const p = base(g, 'static-on');
    p.update = t => {
        if (p.state !== 'static-on') return;
        tex.offset.set(hash2(Math.floor(t * 9), 3) * 0.06 - 0.03, hash2(Math.floor(t * 9), 8) * 0.04 - 0.02);
        glow.material.opacity = 0.24 + hash2(Math.floor(t * 12), 5) * 0.16;
    };
    p.trigger = () => { p.state = p.state === 'static-on' ? 'off' : 'static-on'; screenMat.color.setScalar(p.state === 'static-on' ? 1 : 0.12); glow.visible = p.state === 'static-on'; };
    return { ...p, screen, screenMat, glow, stand };
}
export function createRadio({ bodyColor = 0x8a4a32 } = {}) {
    const g = new THREE.Group();
    const body = rbox(g, 0.3, 0.17, 0.09, 0.02, M(bodyColor, { roughness: 0.55 }), 0, 0.1, 0); addOutline(body, 1.05);
    const grille = box(g, 0.13, 0.11, 0.01, M(0x2a2018), -0.06, 0.1, 0.048);
    const dial = box(g, 0.11, 0.035, 0.01, M(0xf2d98a, { roughness: 0.3 }), 0.075, 0.135, 0.048);
    [-1, 1].forEach((sd, i) => { const k = cyl(g, 0.016, 0.016, 0.02, M(0x1c1a20), 0.045 + i * 0.06, 0.06, 0.05, 12); k.rotation.x = Math.PI / 2; });
    const ant = cyl(g, 0.003, 0.003, 0.34, M(0xb8bcc4, { roughness: 0.35 }), 0.16, 0.3, -0.02, 6);
    ant.rotation.z = -0.5;
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.008, 8, 18, Math.PI), M(0x2a2018));
    handle.position.y = 0.19; g.add(handle);
    const p = base(g, 'off');
    const needle = box(g, 0.004, 0.028, 0.004, M(0xc23a28), 0.045, 0.135, 0.055);
    p.update = t => { if (p.state === 'on') needle.position.x = 0.075 + Math.sin(t * 0.8) * 0.03; };
    p.trigger = () => { p.state = p.state === 'on' ? 'off' : 'on'; };
    return { ...p, body, dial, needle, grille };
}
function curtainPanel(w, h, color1, color2) {
    const tex = makeCanvasTex(128, 256, (ctx, cwv, ch) => {
        ctx.fillStyle = color1; ctx.fillRect(0, 0, cwv, ch);
        ctx.fillStyle = color2;
        for (let y = 20; y < ch; y += 56) for (let x = (y % 112 === 20 ? 24 : 56); x < cwv; x += 56) {
            ctx.beginPath(); ctx.ellipse(x, y, 9, 13, 0, 0, Math.PI * 2); ctx.fill();
        }
        for (let x = 0; x < cwv; x += 3) {
            ctx.fillStyle = `rgba(0,0,0,${0.1 + 0.16 * (0.5 + 0.5 * Math.sin(x * 0.22))})`;
            ctx.fillRect(x, 0, 3, ch);
        }
    });
    const geo = new THREE.PlaneGeometry(w, h, 14, 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 9) * 0.05);
    geo.computeVertexNormals();
    geo.translate(0, -h / 2, 0); // hang from top pivot
    const m = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ map: tex, gradientMap: undefined, side: THREE.DoubleSide }));
    return m;
}
export function createCurtain({ w = 0.85, h = 2.2, rodColor = 0x5a3a26 } = {}) {
    const g = new THREE.Group();
    const rod = cyl(g, 0.018, 0.018, w + 0.3, M(rodColor), 0, 0, 0, 10); rod.rotation.z = Math.PI / 2;
    [-1, 1].forEach(sd => sph(g, 0.032, M(rodColor), sd * (w / 2 + 0.16), 0, 0));
    const panel = curtainPanel(w, h, '#c23a28', '#e8853a'); panel.position.y = -0.02; g.add(panel);
    const p = base(g);
    p.update = t => { panel.rotation.x = Math.sin(t * 1.3) * 0.045; panel.rotation.z = Math.sin(t * 0.9 + 1) * 0.02; };
    return { ...p, panel, rod };
}
export function createWardrobe({ w = 1.2, h = 2.1, d = 0.55, color = 0x6a4a32 } = {}) {
    const g = new THREE.Group();
    const carcass = box(g, w, h, d, M(color, { roughness: 0.7 }), 0, h / 2, 0); addOutline(carcass, 1.03);
    const dark = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.1, h - 0.15), new THREE.MeshBasicMaterial({ color: 0x0a0806 }));
    dark.position.set(0, h / 2, d / 2 - 0.02); g.add(dark);
    const doorMat = M(color, { roughness: 0.65 });
    const mkDoor = sd => {
        const pivot = new THREE.Group(); pivot.position.set(sd * 0.03, 0, d / 2 + 0.02); g.add(pivot);
        const panel = box(pivot, w / 2 - 0.05, h - 0.12, 0.035, doorMat, -sd * (w / 4 - 0.02), h / 2, 0);
        addOutline(panel, 1.04);
        sph(pivot, 0.022, M(0xc8a44a, { roughness: 0.35 }), -sd * (w / 2 - 0.14), 1.02, 0.04);
        return pivot;
    };
    const doorL = mkDoor(-1), doorR = mkDoor(1);
    const p = base(g, 'closed');
    p.update = t => {
        const target = p.state === 'open' ? 1 : 0;
        p._k = (p._k ?? 0) + (target - (p._k ?? 0)) * Math.min(1, 0.08);
        doorL.rotation.y = -p._k * 1.15; doorR.rotation.y = p._k * 1.15;
    };
    p.trigger = () => { p.state = p.state === 'open' ? 'closed' : 'open'; };
    return { ...p, doorL, doorR, dark };
}
export function createBed({ w = 1.1, l = 2.0, woodColor = 0x5a3a26, blanketColor = 0x3a6a8a } = {}) {
    const g = new THREE.Group();
    const wood = M(woodColor, { roughness: 0.75 });
    box(g, w, 0.14, l, wood, 0, 0.18, 0);
    box(g, w, 0.55, 0.07, wood, 0, 0.42, -l / 2 + 0.035);
    box(g, w, 0.3, 0.07, wood, 0, 0.3, l / 2 - 0.035);
    const mattress = rbox(g, w - 0.08, 0.18, l - 0.1, 0.05, M(0xf0ead8, { roughness: 0.95 }), 0, 0.33, 0); addOutline(mattress, 1.03);
    const blanket = rbox(g, w - 0.04, 0.09, l * 0.62, 0.04, M(blanketColor, { roughness: 0.95 }), 0, 0.44, l * 0.14);
    blanket.rotation.x = 0.03; addOutline(blanket, 1.03);
    const lump = sph(g, 0.26, M(blanketColor, { roughness: 0.95 }), 0.1, 0.5, l * 0.3, 1.4, 0.55, 1.1);
    const p = base(g); return { ...p, mattress, blanket, lump };
}
export function createPillow({ color = 0xf4efe0, w = 0.55 } = {}) {
    const g = new THREE.Group();
    const pil = rbox(g, w, 0.13, w * 0.62, 0.055, M(color, { roughness: 0.95 }), 0, 0.065, 0);
    addOutline(pil, 1.04);
    const p = base(g); return { ...p, pillow: pil };
}
export function createAlarmClock({ radius = 0.09, bodyColor = 0xc23a28 } = {}) {
    const clock = createWallClock({ radius, rimColor: bodyColor });
    const g = clock.group;
    [-1, 1].forEach(sd => {
        sph(g, radius * 0.28, M(0xc8ccd4, { roughness: 0.35 }), sd * radius * 0.75, radius * 1.15, 0);
        const foot = cyl(g, radius * 0.09, radius * 0.12, radius * 0.35, M(0x241a16), sd * radius * 0.7, -radius * 1.1, 0, 8);
        foot.rotation.z = sd * 0.4;
    });
    const hammer = cyl(g, radius * 0.07, radius * 0.07, radius * 0.5, M(0xc8ccd4), 0, radius * 1.25, 0, 8);
    const p = base(g, 'idle');
    let baseY = 0;
    p.update = t => {
        clock.setTime(t);
        if (p.state === 'ringing') {
            g.position.y = baseY + Math.abs(Math.sin(t * 34)) * 0.006;
            g.rotation.z = Math.sin(t * 41) * 0.05;
            hammer.rotation.z = Math.sin(t * 47) * 0.5;
        } else { g.position.y = baseY; g.rotation.z = 0; hammer.rotation.z = 0; }
    };
    p.trigger = () => { p.state = p.state === 'ringing' ? 'idle' : 'ringing'; };
    p.group.userData.baseY = 0;
    return { ...p, clock, hammer };
}

export function createLaptop({ bodyColor = 0xb8bcc4, screenColor = 0x9fd8ff, openK = 0.85 } = {}) {
    const g = new THREE.Group();
    const baseMesh = rbox(g, 0.34, 0.018, 0.24, 0.006, M(bodyColor, { roughness: 0.4 }), 0, 0.009, 0); addOutline(baseMesh, 1.05);
    box(g, 0.3, 0.004, 0.1, M(0x2a2c33), 0, 0.02, 0.03); // keyboard slab
    const hinge = new THREE.Group(); hinge.position.set(0, 0.018, -0.12); g.add(hinge);
    const lid = rbox(hinge, 0.34, 0.23, 0.012, 0.006, M(bodyColor, { roughness: 0.4 }), 0, 0.115, 0); addOutline(lid, 1.05);
    const screenMat = new THREE.MeshBasicMaterial({ color: screenColor });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.19), screenMat);
    screen.position.set(0, 0.115, 0.008); hinge.add(screen);
    const glow = glowSprite(0.5, 0.25); glow.position.set(0, 0.12, 0.12); hinge.add(glow);
    const p = base(g, openK > 0.05 ? 'open' : 'closed');
    p._k = openK;
    p.update = t => { hinge.rotation.x = -p._k * 1.85; if (p.state === 'open') glow.material.opacity = 0.22 + Math.sin(t * 2.2) * 0.05; };
    p.update(0);
    p.trigger = () => { p.state = p.state === 'open' ? 'closed' : 'open'; p._k = p.state === 'open' ? 1 : 0; p.update(0); };
    return { ...p, hinge, screenMat, glow };
}
export function createMonitor({ w = 0.55, h = 0.34, screenColor = 0xa8d8f0 } = {}) {
    const g = new THREE.Group();
    const panel = rbox(g, w, h, 0.03, 0.008, M(0x1c1e24, { roughness: 0.45 }), 0, 0.42, 0); addOutline(panel, 1.04);
    const screenMat = new THREE.MeshBasicMaterial({ color: screenColor });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.92, h * 0.88), screenMat);
    screen.position.set(0, 0.42, 0.017); g.add(screen);
    cyl(g, 0.025, 0.035, 0.22, M(0x1c1e24), 0, 0.14, -0.02, 10);
    box(g, 0.22, 0.018, 0.16, M(0x1c1e24), 0, 0.01, 0);
    const p = base(g, 'on');
    p.update = t => { if (p.state === 'on') screenMat.color.setHSL(0.55, 0.25, 0.72 + Math.sin(t * 1.7) * 0.03); };
    p.trigger = () => { p.state = p.state === 'on' ? 'off' : 'on'; screenMat.color.setScalar(p.state === 'on' ? 1 : 0.1); };
    return { ...p, screenMat, panel };
}
export function createDesk({ w = 1.4, d = 0.7, h = 0.74, color = 0x8a6238 } = {}) {
    const g = new THREE.Group(); const mat = M(color, { roughness: 0.7 });
    const top = box(g, w, 0.05, d, mat, 0, h, 0); addOutline(top, 1.03);
    box(g, 0.06, h, d - 0.08, mat, -w / 2 + 0.05, h / 2, 0);
    box(g, 0.06, h, d - 0.08, mat, w / 2 - 0.05, h / 2, 0);
    const drawer = box(g, w * 0.42, 0.14, 0.02, M(0x744f2c), -w * 0.2, h - 0.12, d / 2 - 0.03); addOutline(drawer, 1.05);
    sph(g, 0.016, M(0xc8a44a, { roughness: 0.35 }), -w * 0.2, h - 0.12, d / 2);
    const p = base(g); return { ...p, top, drawer };
}
export function createSofa({ w = 1.8, color = 0x7a4a5a } = {}) {
    const g = new THREE.Group(); const mat = M(color, { roughness: 0.95 });
    const baseMesh = rbox(g, w, 0.32, 0.8, 0.08, mat, 0, 0.3, 0); addOutline(baseMesh, 1.04);
    const back = rbox(g, w, 0.55, 0.18, 0.07, mat, 0, 0.68, -0.33); addOutline(back, 1.04);
    [-1, 1].forEach(sd => { const arm = rbox(g, 0.18, 0.3, 0.8, 0.07, mat, sd * (w / 2 - 0.09), 0.58, 0); addOutline(arm, 1.04); });
    const cushions = [-0.28, 0.28].map(k => {
        const c = rbox(g, w * 0.42, 0.14, 0.62, 0.06, M(color, { roughness: 1 }), k * w * 0.55, 0.5, 0.04);
        addOutline(c, 1.04); return c;
    });
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => box(g, 0.07, 0.16, 0.07, M(0x3a2a1c), sx * (w / 2 - 0.12), 0.08, sz * 0.3));
    const p = base(g); return { ...p, cushions };
}
export function createBackpack({ color = 0x3a6a8a, accent = 0xf2994a } = {}) {
    const g = new THREE.Group();
    const body = rbox(g, 0.3, 0.42, 0.18, 0.06, M(color, { roughness: 0.9 }), 0, 0.21, 0); addOutline(body, 1.05);
    const pocket = rbox(g, 0.2, 0.18, 0.05, 0.02, M(accent, { roughness: 0.9 }), 0, 0.16, 0.11); addOutline(pocket, 1.06);
    const flap = box(g, 0.3, 0.1, 0.02, M(color, { roughness: 0.9 }), 0, 0.42, 0.095);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 8, 16, Math.PI), M(0x2a2c33));
    handle.position.set(0, 0.44, 0); g.add(handle);
    [-1, 1].forEach(sd => {
        const strap = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.016, 8, 16, Math.PI), M(0x2a2c33, { roughness: 0.95 }));
        strap.position.set(sd * 0.1, 0.28, -0.1); strap.rotation.y = Math.PI / 2; strap.rotation.x = 0.3; g.add(strap);
    });
    const p = base(g); return { ...p, body, pocket };
}
export function createMoneyStack({ stackColor = 0x7ab87a } = {}) {
    const g = new THREE.Group();
    for (let i = 0; i < 3; i++) {
        const b = box(g, 0.16, 0.028, 0.07, M(stackColor, { roughness: 0.85 }), (i - 1) * 0.008, 0.014 + i * 0.029, (i % 2) * 0.006 - 0.003);
        b.rotation.y = (i - 1) * 0.14; addOutline(b, 1.06);
    }
    box(g, 0.03, 0.095, 0.075, M(0xf2c94c, { roughness: 0.6 }), 0, 0.045, 0);
    const p = base(g); return { ...p };
}
export function createPlant({ potColor = 0xb85c38, leafColor = 0x4a8a4a, size = 1 } = {}) {
    const g = new THREE.Group();
    const pot = cyl(g, 0.11, 0.08, 0.16, M(potColor, { roughness: 0.8 }), 0, 0.08, 0, 14); addOutline(pot, 1.06);
    cyl(g, 0.115, 0.115, 0.025, M(potColor), 0, 0.165, 0, 14);
    const leaves = [];
    for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const leaf = sph(g, 0.09, M(leafColor, { roughness: 0.95 }), Math.cos(a) * 0.09, 0.3 + (i % 2) * 0.07, Math.sin(a) * 0.09, 0.55, 1.25, 0.55);
        leaf.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); addOutline(leaf, 1.07); leaves.push(leaf);
        cyl(g, 0.008, 0.012, 0.16, M(0x3a6a34), Math.cos(a) * 0.04, 0.22, Math.sin(a) * 0.04, 6);
    }
    sph(g, 0.1, M(leafColor, { roughness: 0.95 }), 0, 0.42, 0, 1, 0.8, 1);
    g.scale.setScalar(size);
    const p = base(g); p.update = t => { g.rotation.z = Math.sin(t * 1.1) * 0.008; };
    return { ...p, leaves, pot };
}
export function createVase({ color = 0x3a7ab8, flowers = true } = {}) {
    const g = new THREE.Group();
    const profile = [[0.001, 0], [0.055, 0.005], [0.075, 0.07], [0.05, 0.16], [0.032, 0.22], [0.04, 0.26]].map(([x, y]) => new THREE.Vector2(x, y));
    const vase = new THREE.Mesh(new THREE.LatheGeometry(profile, 20), M(color, { roughness: 0.35 }));
    g.add(vase); addOutline(vase, 1.05);
    if (flowers) {
        for (let i = 0; i < 3; i++) {
            const a = (i - 1) * 0.5;
            const stem = cyl(g, 0.005, 0.007, 0.22, M(0x3a6a34), Math.sin(a) * 0.05, 0.36, 0, 6);
            stem.rotation.z = -a * 0.55;
            sph(g, 0.035, M([0xe88aa8, 0xf2994a, 0xf2c94c][i], { roughness: 0.8 }), Math.sin(a) * 0.13, 0.48, 0);
        }
    }
    const p = base(g); return { ...p, vase };
}
export function createDigitalClock({ text = '3:12', color = 0xff5a4a } = {}) {
    const g = new THREE.Group();
    const body = rbox(g, 0.24, 0.1, 0.045, 0.012, M(0x1c1e24, { roughness: 0.45 }), 0, 0.07, 0); addOutline(body, 1.06);
    const tex = makeCanvasTex(256, 96, (ctx, w, h) => {
        ctx.fillStyle = '#0a0a0c'; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#ff6a55'; ctx.font = '700 62px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(text, w / 2, h / 2 + 2);
    });
    const disp = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.075), new THREE.MeshBasicMaterial({ map: tex }));
    disp.position.set(0, 0.07, 0.024); g.add(disp);
    [-1, 1].forEach(sd => { const f = box(g, 0.03, 0.025, 0.03, M(0x1c1e24), sd * 0.08, 0.012, 0); f.rotation.z = sd * 0.2; });
    const p = base(g, 'on');
    p.update = t => { disp.material.color.setScalar(p.state === 'on' ? (Math.floor(t * 2) % 2 === 0 ? 1 : 0.82) : 0.25); };
    p.trigger = () => { p.state = p.state === 'on' ? 'off' : 'on'; };
    return { ...p, body, disp };
}
function boardTexture(draw) { return makeCanvasTex(256, 192, draw); }
export function createWhiteboard({ w = 0.9, h = 0.65 } = {}) {
    const g = new THREE.Group();
    box(g, w + 0.05, h + 0.05, 0.03, M(0x9aa0aa, { roughness: 0.4 }), 0, 0, -0.01);
    const tex = boardTexture((ctx, cw, ch) => {
        ctx.fillStyle = '#f6f8f8'; ctx.fillRect(0, 0, cw, ch);
        ctx.strokeStyle = '#33506e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
        for (let r = 0; r < 4; r++) {
            ctx.beginPath(); ctx.moveTo(18, 44 + r * 38);
            for (let x = 18; x < cw - 30 - (r % 2) * 60; x += 14) ctx.lineTo(x, 44 + r * 38 + Math.sin(x * 0.3 + r) * 4);
            ctx.stroke();
        }
        ctx.strokeStyle = '#c23a28'; ctx.beginPath(); ctx.arc(cw - 52, 52, 17, 0, Math.PI * 2); ctx.stroke();
    });
    const board = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
    board.position.z = 0.008; g.add(board);
    box(g, w * 0.7, 0.02, 0.03, M(0x9aa0aa), 0, -h / 2 - 0.02, 0.02);
    const marker = cyl(g, 0.008, 0.008, 0.1, M(0xc23a28), w * 0.18, -h / 2 - 0.005, 0.03, 8);
    marker.rotation.z = Math.PI / 2;
    const p = base(g); return { ...p, board };
}
export function createChecklistBoard({ w = 0.55, h = 0.7 } = {}) {
    const g = new THREE.Group();
    box(g, w + 0.04, h + 0.04, 0.025, M(0x5a3a26, { roughness: 0.7 }), 0, 0, -0.008);
    const tex = boardTexture((ctx, cw, ch) => {
        ctx.fillStyle = '#f4efe2'; ctx.fillRect(0, 0, cw, ch);
        ctx.strokeStyle = '#2e4a3a'; ctx.lineWidth = 4;
        for (let r = 0; r < 5; r++) {
            const y = 36 + r * 32;
            ctx.strokeRect(20, y - 10, 18, 18);
            if (r < 3) { ctx.beginPath(); ctx.moveTo(23, y); ctx.lineTo(29, y + 8); ctx.lineTo(38, y - 8); ctx.stroke(); }
            ctx.beginPath(); ctx.moveTo(50, y); ctx.lineTo(cw - 24 - (r % 3) * 34, y); ctx.stroke();
        }
    });
    const board = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
    board.position.z = 0.006; g.add(board);
    const p = base(g); return { ...p, board };
}
export function createArrowSign({ color = 0xf2c94c, boardColor = 0x2e4a6e, dir = 1 } = {}) {
    const g = new THREE.Group();
    cyl(g, 0.025, 0.03, 0.9, M(0x5a4632), 0, 0.45, 0, 10);
    const board = box(g, 0.62, 0.24, 0.03, M(boardColor, { roughness: 0.6 }), dir * 0.18, 0.95, 0); addOutline(board, 1.05);
    const shaft = box(board, 0.34, 0.07, 0.012, M(color, { roughness: 0.5 }), dir * 0.03, 0, 0.022);
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.16, 4), M(color, { roughness: 0.5 }));
    head.position.set(dir * 0.26, 0, 0.022); head.rotation.z = dir > 0 ? -Math.PI / 2 : Math.PI / 2; head.scale.z = 0.16; board.add(head);
    const p = base(g); return { ...p, board, shaft };
}
export function createTrashBin({ color = 0x7a828c } = {}) {
    const g = new THREE.Group();
    const bin = cyl(g, 0.15, 0.12, 0.34, M(color, { roughness: 0.5 }), 0, 0.17, 0, 16); addOutline(bin, 1.05);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.014, 8, 22), M(color, { roughness: 0.45 }));
    rim.rotation.x = Math.PI / 2; rim.position.y = 0.34; g.add(rim);
    const paper = sph(g, 0.07, M(0xf0ead8, { roughness: 0.95 }), 0.05, 0.36, 0.02, 1, 0.8, 1);
    paper.geometry = new THREE.IcosahedronGeometry(0.07, 0);
    const p = base(g); return { ...p, bin, paper };
}
export function createPlate({ color = 0xf4efe4, radius = 0.13 } = {}) {
    const g = new THREE.Group();
    const plate = cyl(g, radius, radius * 0.62, 0.022, M(color, { roughness: 0.35 }), 0, 0.011, 0, 22); addOutline(plate, 1.05);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.97, 0.008, 8, 28), M(color, { roughness: 0.35 }));
    rim.rotation.x = Math.PI / 2; rim.position.y = 0.022; g.add(rim);
    const p = base(g); return { ...p, plate };
}
export function createFork({ metal = 0xc8ccd4 } = {}) {
    const g = new THREE.Group(); const mat = M(metal, { roughness: 0.3 });
    box(g, 0.016, 0.006, 0.11, mat, 0, 0.003, -0.05);
    box(g, 0.026, 0.006, 0.03, mat, 0, 0.003, 0.015);
    for (let i = 0; i < 4; i++) box(g, 0.004, 0.005, 0.045, mat, -0.0098 + i * 0.0065, 0.003, 0.052);
    const p = base(g); return { ...p };
}
export function createSpoon({ metal = 0xc8ccd4 } = {}) {
    const g = new THREE.Group(); const mat = M(metal, { roughness: 0.3 });
    box(g, 0.014, 0.005, 0.11, mat, 0, 0.003, -0.045);
    const bowl = sph(g, 0.026, mat, 0, 0.004, 0.045, 0.75, 0.25, 1.25); addOutline(bowl, 1.08);
    const p = base(g); return { ...p, bowl };
}
export function createBottle({ color = 0x3a7a4a, labelColor = 0xf2e8ce } = {}) {
    const g = new THREE.Group();
    const glassMat = M(color, { roughness: 0.25, transparent: true, opacity: 0.82 });
    const body = cyl(g, 0.042, 0.045, 0.19, glassMat, 0, 0.095, 0, 16); addOutline(body, 1.05);
    const shoulder = cyl(g, 0.013, 0.042, 0.05, glassMat, 0, 0.215, 0, 16);
    cyl(g, 0.013, 0.013, 0.05, glassMat, 0, 0.26, 0, 12);
    cyl(g, 0.016, 0.016, 0.022, M(0xc23a28, { roughness: 0.5 }), 0, 0.292, 0, 12);
    const label = cyl(g, 0.0465, 0.0465, 0.07, M(labelColor, { roughness: 0.9 }), 0, 0.1, 0, 16);
    const p = base(g); return { ...p, body, label };
}
export function createGlass({ liquidColor = 0xf2994a } = {}) {
    const g = new THREE.Group();
    const glassMat = M(0xe8f2f6, { roughness: 0.15, transparent: true, opacity: 0.35, side: THREE.DoubleSide });
    const cup = cyl(g, 0.042, 0.034, 0.12, glassMat, 0, 0.06, 0, 18); cup.material.depthWrite = false;
    const bottom = cyl(g, 0.034, 0.034, 0.008, glassMat, 0, 0.004, 0, 18);
    const liquid = cyl(g, 0.038, 0.032, 0.07, M(liquidColor, { roughness: 0.3, transparent: true, opacity: 0.9 }), 0, 0.045, 0, 18);
    const p = base(g); return { ...p, cup, liquid };
}
export function createKettle({ color = 0xb8bcc4 } = {}) {
    const g = new THREE.Group(); const mat = M(color, { roughness: 0.35 });
    const body = sph(g, 0.11, mat, 0, 0.1, 0, 1, 0.88, 1); addOutline(body, 1.05);
    const spout = cyl(g, 0.016, 0.028, 0.11, mat, 0.12, 0.15, 0, 10); spout.rotation.z = -0.8;
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 8, 18, Math.PI), M(0x2a2c33));
    handle.position.y = 0.17; g.add(handle);
    cyl(g, 0.035, 0.045, 0.025, M(0x2a2c33), 0, 0.195, 0, 14);
    sph(g, 0.014, M(0x2a2c33), 0, 0.215, 0);
    const p = base(g); return { ...p, body, spout };
}
export function createToaster({ color = 0xc8ccd4 } = {}) {
    const g = new THREE.Group();
    const body = rbox(g, 0.26, 0.16, 0.15, 0.03, M(color, { roughness: 0.35 }), 0, 0.08, 0); addOutline(body, 1.04);
    box(g, 0.2, 0.012, 0.03, M(0x14100e), 0, 0.163, 0);
    const lever = box(g, 0.02, 0.035, 0.02, M(0x2a2c33), 0.145, 0.1, 0);
    const toast = rbox(g, 0.11, 0.09, 0.018, 0.008, M(0xe8c88a, { roughness: 0.9 }), -0.04, 0.2, 0);
    toast.rotation.z = 0.08; addOutline(toast, 1.06);
    const p = base(g, 'down');
    p.trigger = () => { p.state = p.state === 'up' ? 'down' : 'up'; toast.position.y = p.state === 'up' ? 0.24 : 0.17; lever.position.y = p.state === 'up' ? 0.13 : 0.09; };
    return { ...p, body, toast, lever };
}

export function createSword({ bladeColor = 0xd8dee6, gripColor = 0x5a3a26, gemColor = 0xc23a5a } = {}) {
    const g = new THREE.Group(); const steel = M(bladeColor, { roughness: 0.28 });
    const blade = box(g, 0.012, 0.62, 0.045, steel, 0, 0.45, 0); addOutline(blade, 1.06);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.1, 4), steel);
    tip.position.y = 0.81; tip.scale.z = 0.24; g.add(tip);
    box(g, 0.16, 0.025, 0.03, M(0xc8a44a, { roughness: 0.35 }), 0, 0.13, 0);
    cyl(g, 0.016, 0.018, 0.12, M(gripColor, { roughness: 0.9 }), 0, 0.06, 0, 10);
    sph(g, 0.022, M(gemColor, { roughness: 0.3 }), 0, -0.005, 0);
    const p = base(g); return { ...p, blade, tip };
}
export function createShield({ color = 0x33506e, rimColor = 0xc8a44a, bossColor = 0xd8dee6 } = {}) {
    const g = new THREE.Group();
    const face = cyl(g, 0.3, 0.3, 0.035, M(color, { roughness: 0.5 }), 0, 0, 0, 26);
    face.rotation.x = Math.PI / 2; addOutline(face, 1.04);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.016, 8, 32), M(rimColor, { roughness: 0.35 }));
    g.add(rim);
    const boss = sph(g, 0.07, M(bossColor, { roughness: 0.35 }), 0, 0, 0.03, 1, 1, 0.55);
    const p = base(g); return { ...p, face, boss };
}
export function createStaff({ woodColor = 0x6e4a2c, orbColor = 0x9fd8ff } = {}) {
    const g = new THREE.Group();
    const shaft = cyl(g, 0.014, 0.018, 1.5, M(woodColor, { roughness: 0.85 }), 0, 0.75, 0, 10); addOutline(shaft, 1.06);
    const claw = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 8, 18, Math.PI * 1.3), M(0xc8a44a, { roughness: 0.35 }));
    claw.position.y = 1.56; claw.rotation.z = Math.PI * 0.85; g.add(claw);
    const orb = sph(g, 0.045, M(orbColor, { roughness: 0.2, emissive: orbColor, emissiveIntensity: 0.7 }), 0, 1.56, 0);
    const glow = glowSprite(0.34, 0.5); glow.position.y = 1.56; g.add(glow);
    const p = base(g, 'lit');
    p.update = t => { if (p.state === 'lit') glow.material.opacity = 0.42 + Math.sin(t * 2.6) * 0.1; };
    p.trigger = () => { p.state = p.state === 'lit' ? 'dim' : 'lit'; glow.visible = p.state === 'lit'; };
    return { ...p, shaft, orb, glow };
}
// Toy-like prop pistol (bright colours, orange tip — deliberately non-realistic).
export function createPistolProp({ bodyColor = 0x3a86d8, gripColor = 0x2a2c33 } = {}) {
    const g = new THREE.Group();
    const body = rbox(g, 0.2, 0.055, 0.035, 0.008, M(bodyColor, { roughness: 0.5 }), 0, 0.05, 0); addOutline(body, 1.06);
    const barrel = cyl(g, 0.014, 0.014, 0.09, M(0x2a2c33), 0.13, 0.055, 0, 10); barrel.rotation.z = Math.PI / 2;
    const tip = cyl(g, 0.016, 0.016, 0.025, M(0xf2994a, { roughness: 0.5 }), 0.185, 0.055, 0, 10); tip.rotation.z = Math.PI / 2;
    const grip = box(g, 0.035, 0.11, 0.03, M(gripColor), -0.06, -0.025, 0); grip.rotation.z = 0.25;
    const sight = box(g, 0.012, 0.02, 0.008, M(gripColor), 0.08, 0.088, 0);
    const p = base(g); return { ...p, body, grip };
}
function starTexture() {
    return makeCanvasTex(128, 128, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
        grad.addColorStop(0, 'rgba(255,250,230,1)'); grad.addColorStop(0.35, 'rgba(255,190,90,0.85)'); grad.addColorStop(1, 'rgba(255,150,60,0)');
        ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(64, 64, 62, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,246,220,0.95)';
        for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2;
            ctx.save(); ctx.translate(64, 64); ctx.rotate(a);
            ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(62, 0); ctx.lineTo(0, 3); ctx.closePath(); ctx.fill(); ctx.restore();
        }
    });
}
let _starTex = null;
export function createImpactSpark({ scale = 0.7 } = {}) {
    const g = new THREE.Group();
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: (_starTex ??= starTexture()), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
    s.scale.setScalar(scale); g.add(s);
    const p = base(g, 'idle'); p._t0 = -10;
    p.update = t => {
        const age = t - p._t0;
        if (age < 0 || age > 0.32) { s.material.opacity = 0; s.visible = false; return; }
        const k = age / 0.32;
        s.visible = true;
        s.material.opacity = (1 - k) * 0.95;
        s.scale.setScalar(scale * (0.6 + k * 0.9));
        s.material.rotation = k * 0.6;
    };
    p.trigger = (t = 0) => { p._t0 = t; p.state = 'burst'; };
    return { ...p, sprite: s };
}
export function createShockwaveRing({ color = 0xffe9bb, maxRadius = 1.2 } = {}) {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.86, 1.0, 40), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; g.add(ring);
    const p = base(g, 'idle'); p._t0 = -10;
    p.update = t => {
        const age = t - p._t0;
        if (age < 0 || age > 0.55) { ring.material.opacity = 0; ring.visible = false; return; }
        const k = age / 0.55;
        ring.visible = true;
        ring.scale.setScalar(Math.max(0.01, k * maxRadius));
        ring.material.opacity = (1 - k) * 0.8;
    };
    p.trigger = (t = 0) => { p._t0 = t; p.state = 'expanding'; };
    return { ...p, ring };
}
export function createDustCloud({ count = 6, color = 0xb8a888 } = {}) {
    const g = new THREE.Group();
    const tex = makeRadialTexture('rgba(255,255,255,0.5)', 'rgba(255,255,255,0.15)');
    const puffs = [];
    for (let i = 0; i < count; i++) {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, depthWrite: false, opacity: 0.3 }));
        s.position.set((hash2(i, 1) - 0.5) * 0.5, 0.08 + hash2(i, 2) * 0.22, (hash2(i, 3) - 0.5) * 0.5);
        s.scale.setScalar(0.22 + hash2(i, 4) * 0.22);
        g.add(s); puffs.push(s);
    }
    const p = base(g, 'idle'); p._t0 = -10;
    p.update = t => {
        const age = t - p._t0;
        puffs.forEach((s, i) => {
            const drift = age > 0 ? Math.min(1, age / 1.4) : 0;
            s.material.opacity = (p.state === 'active' ? 0.34 * (1 - drift * 0.7) : 0.16);
            s.position.y = 0.08 + i * 0.012 + drift * 0.14;
            s.scale.setScalar((0.22 + hash2(i, 4) * 0.22) * (1 + drift * 0.7));
        });
    };
    p.trigger = (t = 0) => { p._t0 = t; p.state = 'active'; };
    return { ...p, puffs };
}
export function createSpeedLines({ count = 14, length = 1.4, color = 0xffffff } = {}) {
    const g = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false });
    const lines = [];
    for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const len = length * (0.6 + hash2(i, 9) * 0.7);
        const line = new THREE.Mesh(new THREE.BoxGeometry(0.014, len, 0.004), mat);
        line.position.set(Math.cos(a) * (0.85 + hash2(i, 4) * 0.3), Math.sin(a) * (1.1 + hash2(i, 5) * 0.35), (hash2(i, 6) - 0.5) * 0.4);
        line.rotation.z = a - Math.PI / 2;
        g.add(line); lines.push(line);
    }
    const p = base(g, 'off');
    p.update = t => { mat.opacity = p.state === 'on' ? 0.32 + Math.sin(t * 6) * 0.12 : 0; g.visible = p.state === 'on'; };
    p.trigger = () => { p.state = p.state === 'on' ? 'off' : 'on'; g.visible = p.state === 'on'; };
    g.visible = false;
    return { ...p, lines, mat };
}
export function createDebrisChunk({ color = 0x8a7a68, size = 0.09 } = {}) {
    const g = new THREE.Group();
    const chunk = new THREE.Mesh(new THREE.IcosahedronGeometry(size, 0), M(color, { roughness: 0.95 }));
    chunk.position.y = size; chunk.rotation.set(hash2(1, 1) * 3, hash2(2, 2) * 3, 0);
    g.add(chunk); addOutline(chunk, 1.08);
    const p = base(g, 'rest');
    p.update = t => { if (p.state === 'tumbling') { chunk.rotation.x = t * 3.1; chunk.rotation.z = t * 2.3; } };
    p.trigger = () => { p.state = p.state === 'tumbling' ? 'rest' : 'tumbling'; };
    return { ...p, chunk };
}
export function createCrackDecal({ w = 0.5, color = '#2a2118' } = {}) {
    const tex = makeCanvasTex(256, 256, (ctx, cw, ch) => {
        ctx.clearRect(0, 0, cw, ch);
        ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.lineCap = 'round';
        const cx = cw / 2, cy = ch / 2;
        let seed = 7;
        const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
        for (let i = 0; i < 9; i++) {
            let a = (i / 9) * Math.PI * 2 + rnd() * 0.4;
            let x = cx, y = cy;
            ctx.beginPath(); ctx.moveTo(x, y);
            const len = 70 + rnd() * 45;
            for (let sLine = 0; sLine < 5; sLine++) {
                a += (rnd() - 0.5) * 0.55;
                x += Math.cos(a) * (len / 5); y += Math.sin(a) * (len / 5);
                ctx.lineTo(x, y);
                if (sLine === 2 && rnd() > 0.4) { ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a + 0.8) * 22, y + Math.sin(a + 0.8) * 22); ctx.moveTo(x, y); }
            }
            ctx.stroke();
        }
    });
    const g = new THREE.Group();
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, w), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    g.add(plane);
    const p = base(g); p.group.traverse(o => { if (o.isMesh) o.castShadow = false; });
    return { ...p, plane };
}
export function createBloodSplatSprite({ scale = 0.5, color = '#a02323' } = {}) {
    const tex = makeCanvasTex(128, 128, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = color;
        let seed = 13;
        const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
        for (let i = 0; i < 26; i++) {
            const a = rnd() * Math.PI * 2, d = rnd() * 44, r = 3 + rnd() * 13 * (1 - d / 70);
            ctx.beginPath(); ctx.ellipse(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, r, r * (0.6 + rnd() * 0.6), a, 0, Math.PI * 2); ctx.fill();
        }
        ctx.beginPath(); ctx.arc(64, 64, 17, 0, Math.PI * 2); ctx.fill();
    });
    const g = new THREE.Group();
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.9 }));
    s.scale.setScalar(scale); g.add(s);
    const p = base(g); return { ...p, sprite: s };
}
// Environment-linked props
export function createDoorAjar({ openK = 0.35, ...opts } = {}) {
    const d = createDoor(opts); d.setOpen(openK, 1);
    const p = { ...d, mesh: d.group, state: 'ajar', _k: openK };
    p.update = () => d.setOpen(p._k, 1);
    p.trigger = () => { p._k = p._k > 0.5 ? 0.12 : 0.85; d.setOpen(p._k, 1); p.state = p._k > 0.5 ? 'open' : 'ajar'; };
    return p;
}
export function createDoorClosed(opts = {}) {
    const d = createDoor(opts);
    const p = { ...d, mesh: d.group, state: 'closed' };
    p.update = () => {};
    p.trigger = () => { d.setOpen(1, 1); p.state = 'open'; };
    return p;
}
export function createDoormat({ w = 0.75, color = 0x8a5a3a, stripeColor = 0xf2e8ce } = {}) {
    const g = new THREE.Group();
    const mat = box(g, w, 0.016, w * 0.55, M(color, { roughness: 0.98 }), 0, 0.008, 0); addOutline(mat, 1.04);
    box(g, w * 0.86, 0.005, w * 0.09, M(stripeColor, { roughness: 0.98 }), 0, 0.018, -w * 0.17);
    box(g, w * 0.86, 0.005, w * 0.09, M(stripeColor, { roughness: 0.98 }), 0, 0.018, w * 0.17);
    const p = base(g); return { ...p, mat };
}
export function createLightSwitch({ on = true } = {}) {
    const g = new THREE.Group();
    box(g, 0.075, 0.12, 0.014, M(0xf0ead8, { roughness: 0.5 }), 0, 0, 0);
    const leverPivot = new THREE.Group(); leverPivot.position.set(0, 0, 0.012); g.add(leverPivot);
    box(leverPivot, 0.022, 0.045, 0.014, M(0xd8d2c2, { roughness: 0.5 }), 0, 0, 0.008);
    const p = base(g, on ? 'on' : 'off'); p._k = on ? 1 : 0;
    p.update = () => { leverPivot.rotation.x = -0.32 + p._k * 0.64; };
    p.update(0);
    p.trigger = () => { p.state = p.state === 'on' ? 'off' : 'on'; p._k = p.state === 'on' ? 1 : 0; p.update(0); };
    return { ...p, leverPivot };
}
export function createWallLamp({ color = 0xe8b45a } = {}) {
    const g = new THREE.Group();
    box(g, 0.09, 0.16, 0.03, M(0x3a2f26), 0, 0, 0);
    const arm = cyl(g, 0.012, 0.012, 0.18, M(0x3a2f26), 0, 0.03, 0.09, 8); arm.rotation.x = Math.PI / 2;
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.1, 16, 1, true), M(color, { side: THREE.DoubleSide, roughness: 0.6 }));
    shade.position.set(0, 0.02, 0.18); g.add(shade); addOutline(shade, 1.06);
    const bulbMat = M(0xfff2cf, { emissive: 0xffcf7a, emissiveIntensity: 1.6, roughness: 0.3 });
    sph(g, 0.032, bulbMat, 0, -0.01, 0.18);
    const glow = glowSprite(0.42, 0.4); glow.position.set(0, -0.01, 0.2); g.add(glow);
    const light = new THREE.PointLight(0xffd9a0, 0, 3.5, 2); light.position.set(0, 0, 0.3); g.add(light);
    const p = base(g, 'on');
    p.update = t => { if (p.state === 'on') light.intensity = 1.6 + Math.sin(t * 7.3) * 0.12; };
    p.trigger = () => { p.state = p.state === 'on' ? 'off' : 'on'; light.intensity = p.state === 'on' ? 1.6 : 0; bulbMat.emissiveIntensity = p.state === 'on' ? 1.6 : 0.05; glow.visible = p.state === 'on'; };
    light.intensity = 1.6;
    return { ...p, bulbMat, glow, light, shade };
}
export function createCeilingFan({ color = 0xd8d2c2, blades = 4 } = {}) {
    const g = new THREE.Group();
    cyl(g, 0.018, 0.018, 0.3, M(0x5a554c), 0, -0.15, 0, 10);
    const rotor = new THREE.Group(); rotor.position.y = -0.32; g.add(rotor);
    sph(rotor, 0.07, M(color, { roughness: 0.5 }), 0, 0, 0);
    const bladeMeshes = [];
    for (let i = 0; i < blades; i++) {
        const pivot = new THREE.Group(); pivot.rotation.y = (i / blades) * Math.PI * 2; rotor.add(pivot);
        const b = box(pivot, 0.55, 0.012, 0.14, M(color, { roughness: 0.7 }), 0.36, 0, 0);
        b.rotation.x = 0.18; bladeMeshes.push(b);
    }
    const p = base(g, 'off'); p._speed = 0;
    p.update = t => { rotor.rotation.y = t * p._speed; };
    p.trigger = () => { p.state = p.state === 'on' ? 'off' : 'on'; p._speed = p.state === 'on' ? 7 : 0; if (p.state === 'off') rotor.rotation.y = 0; };
    return { ...p, rotor, blades: bladeMeshes };
}
export function createWindowPane({ w = 1.5, h = 1.75, frameColor = 0x5a3a26 } = {}) {
    const g = new THREE.Group();
    const tex = makeCanvasTex(256, 320, (ctx, cw, ch) => {
        const grad = ctx.createLinearGradient(0, 0, 0, ch);
        grad.addColorStop(0, '#101c3a'); grad.addColorStop(1, '#24355e');
        ctx.fillStyle = grad; ctx.fillRect(0, 0, cw, ch);
        const glow = ctx.createRadialGradient(198, 52, 4, 198, 52, 60);
        glow.addColorStop(0, 'rgba(232,238,248,0.55)'); glow.addColorStop(1, 'rgba(232,238,248,0)');
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(198, 52, 60, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e8eef8'; ctx.beginPath(); ctx.arc(198, 52, 20, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0d1526';
        [[8, 120, 74, 200], [88, 84, 66, 236], [160, 140, 88, 180]].forEach(([x, y, bw, bh]) => ctx.fillRect(x, y, bw, bh));
        ctx.fillStyle = '#ffd98a';
        for (let i = 0; i < 42; i++) { ctx.fillRect(14 + hash2(i, 3) * (cw - 28), 96 + hash2(i, 7) * (ch - 120), 7, 10); }
    });
    const frameMat = M(frameColor, { roughness: 0.7 });
    box(g, w + 0.18, h + 0.18, 0.07, frameMat, 0, 0, -0.02);
    const paneMat = new THREE.MeshBasicMaterial({ map: tex });
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), paneMat);
    pane.position.z = 0.02; g.add(pane);
    box(g, 0.055, h, 0.03, frameMat, 0, 0, 0.03);
    box(g, w, 0.055, 0.03, frameMat, 0, 0, 0.03);
    const p = base(g, 'night');
    p.update = t => { if (p.state === 'night') paneMat.color.setScalar(0.9 + hash2(Math.floor(t * 6), 3) * 0.1); };
    return { ...p, pane, paneMat };
}
export function createWindowCurtain({ w = 0.6, h = 1.6, panels = 2 } = {}) {
    const g = new THREE.Group();
    const rod = cyl(g, 0.016, 0.016, w * panels + 0.3, M(0x5a3a26), 0, 0, 0, 10); rod.rotation.z = Math.PI / 2;
    const panelMeshes = [];
    for (let i = 0; i < panels; i++) {
        const panel = curtainPanel(w, h, '#c23a28', '#e8853a');
        panel.position.set((i - (panels - 1) / 2) * (w + 0.04), -0.02, 0);
        g.add(panel); panelMeshes.push(panel);
    }
    const p = base(g);
    p.update = t => panelMeshes.forEach((panel, i) => { panel.rotation.x = Math.sin(t * 1.2 + i * 1.4) * 0.05; });
    return { ...p, panels: panelMeshes, rod };
}
export function createMailbox({ color = 0x33506e, flagColor = 0xd83a3a } = {}) {
    const g = new THREE.Group();
    box(g, 0.09, 0.85, 0.09, M(0x5a4632), 0, 0.425, 0);
    const body = rbox(g, 0.24, 0.22, 0.42, 0.03, M(color, { roughness: 0.5 }), 0, 0.96, 0); addOutline(body, 1.05);
    const top = cyl(g, 0.12, 0.12, 0.42, M(color, { roughness: 0.5 }), 0, 1.07, 0, 16);
    top.rotation.x = Math.PI / 2; top.scale.y = 1;
    const door = cyl(g, 0.105, 0.105, 0.015, M(color, { roughness: 0.45 }), 0, 1.0, 0.215, 18);
    door.rotation.x = Math.PI / 2;
    const flagPivot = new THREE.Group(); flagPivot.position.set(0.13, 1.12, 0.12); g.add(flagPivot);
    box(flagPivot, 0.015, 0.16, 0.015, M(0x8a8f98, { roughness: 0.4 }), 0, 0.05, 0);
    const flag = box(flagPivot, 0.09, 0.045, 0.008, M(flagColor, { roughness: 0.5 }), 0.045, 0.12, 0);
    const p = base(g, 'down');
    p.update = () => { flagPivot.rotation.z = p.state === 'up' ? 0 : -1.35; };
    p.trigger = () => { p.state = p.state === 'up' ? 'down' : 'up'; p.update(0); };
    p.update(0);
    return { ...p, body, flagPivot };
}
export function createStreetlamp({ color = 0x2e3438, lampColor = 0xffd98a } = {}) {
    const g = new THREE.Group();
    cyl(g, 0.09, 0.12, 0.18, M(color, { roughness: 0.6 }), 0, 0.09, 0, 14);
    cyl(g, 0.035, 0.05, 3.2, M(color, { roughness: 0.6 }), 0, 1.75, 0, 12);
    const armCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 3.3, 0), new THREE.Vector3(0.35, 3.45, 0), new THREE.Vector3(0.7, 3.4, 0)]);
    const arm = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 10, 0.03, 8), M(color, { roughness: 0.6 }));
    g.add(arm);
    const bulbMat = M(lampColor, { emissive: 0xffcf7a, emissiveIntensity: 1.8, roughness: 0.3, transparent: true, opacity: 0.95 });
    const bulb = sph(g, 0.09, bulbMat, 0.72, 3.32, 0, 1.3, 0.8, 1);
    const cap = cyl(g, 0.03, 0.11, 0.08, M(color), 0.72, 3.42, 0, 12);
    const glow = glowSprite(0.85, 0.5); glow.position.set(0.72, 3.32, 0); g.add(glow);
    const light = new THREE.PointLight(0xffd9a0, 0, 7, 2); light.position.set(0.72, 3.25, 0); g.add(light);
    const p = base(g, 'on');
    p.update = t => { if (p.state === 'on') light.intensity = 2.2 + Math.sin(t * 9.1) * 0.15; };
    p.trigger = () => { p.state = p.state === 'on' ? 'off' : 'on'; light.intensity = p.state === 'on' ? 2.2 : 0; glow.visible = p.state === 'on'; bulbMat.emissiveIntensity = p.state === 'on' ? 1.8 : 0.05; };
    light.intensity = 2.2;
    return { ...p, bulb, glow, light, bulbMat };
}
export function createCarSimple({ color = 0xa83a3a, trimColor = 0x22242a } = {}) {
    const g = new THREE.Group();
    const body = rbox(g, 0.78, 0.3, 1.85, 0.07, M(color, { roughness: 0.45 }), 0, 0.42, 0); addOutline(body, 1.04);
    const cabin = rbox(g, 0.68, 0.27, 0.95, 0.06, M(0x2a3542, { roughness: 0.25 }), 0, 0.68, -0.08); addOutline(cabin, 1.04);
    const wheels = [];
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sz]) => {
        const w = cyl(g, 0.17, 0.17, 0.1, M(0x1a1a1e, { roughness: 0.9 }), sx * 0.36, 0.17, sz * 0.58, 18);
        w.rotation.z = Math.PI / 2;
        const hub = cyl(g, 0.07, 0.07, 0.11, M(0xb8bcc4, { roughness: 0.35 }), sx * 0.36, 0.17, sz * 0.58, 12);
        hub.rotation.z = Math.PI / 2;
        wheels.push({ wheel: w, hub, pivot: w });
    });
    [-1, 1].forEach(sd => {
        const hl = sph(g, 0.045, M(0xfff2cf, { emissive: 0xffdf9a, emissiveIntensity: 1.2 }), sd * 0.26, 0.46, 0.94, 1, 0.8, 0.5);
        const tl = box(g, 0.12, 0.05, 0.02, M(0xd83a3a, { emissive: 0xa02020, emissiveIntensity: 0.6 }), sd * 0.26, 0.48, -0.94);
    });
    box(g, 0.8, 0.05, 0.06, M(trimColor), 0, 0.3, 0.94);
    box(g, 0.8, 0.05, 0.06, M(trimColor), 0, 0.3, -0.94);
    const p = base(g, 'parked');
    p.update = t => { if (p.state === 'rolling') wheels.forEach(w => { w.wheel.rotation.x = t * 6; w.hub.rotation.x = t * 6; }); };
    p.trigger = () => { p.state = p.state === 'rolling' ? 'parked' : 'rolling'; };
    return { ...p, body, cabin, wheels };
}

export * from './tn-village.js';

export { flameTex, inkTex };
export { createStoryLantern } from './story-props.js';
export { createStoryCompass } from './story-compass.js';
