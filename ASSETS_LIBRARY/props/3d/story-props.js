// Story-driven procedural props — reference template for local-model authoring.
// Contract: export createXxx() returning { group, ...handles, update?, trigger? }.
// Keep modules <=10 KB, use toonMaterial/addOutline from ../../materials/toon.js,
// no extra npm imports. Register via one export line in ./index.js.
// Gallery: ASSETS_LIBRARY/viewer/index.html auto-discovers every create[A-Z] export.
import * as THREE from 'three';
import { toonMaterial, addOutline, makeRadialTexture } from '../../materials/toon.js';

let _glowTex = null;
function glowTex() {
    return (_glowTex ??= makeRadialTexture('rgba(255,244,205,1)', 'rgba(255,150,40,0)'));
}

// Vintage hand-held lantern: base, tall translucent glass chamber, visible
// glowing flame, domed cap, curved handle. update(t) flickers; trigger() toggles lit/off.
export function createStoryLantern() {
    const group = new THREE.Group();
    const brass = () => toonMaterial(0x8a6234, { roughness: 0.38 });
    const dark = () => toonMaterial(0x2c221c, { roughness: 0.6 });

    // Base: stepped plinth, sits on y=0
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.06, 16), dark());
    foot.position.y = 0.03; group.add(foot); addOutline(foot, 1.06);
    const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.22, 0.05, 16), brass());
    baseRing.position.y = 0.085; group.add(baseRing); addOutline(baseRing, 1.06);

    // Glass chamber: 4 slim corner posts + translucent cylinder (no opaque core)
    const glassMat = new THREE.MeshBasicMaterial({
        color: 0xffdca0, transparent: true, opacity: 0.24,
        depthWrite: false, side: THREE.DoubleSide
    });
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.42, 16, 1, true), glassMat);
    glass.position.y = 0.32; group.add(glass);
    for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.44, 0.022), brass());
        post.position.set(Math.cos(a) * 0.17, 0.32, Math.sin(a) * 0.17);
        group.add(post); addOutline(post, 1.08);
    }

    // Flame: teardrop + additive glow sprite, clearly inside the glass
    const flameGroup = new THREE.Group();
    flameGroup.position.y = 0.22;
    const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.045, 0.15, 10),
        new THREE.MeshBasicMaterial({ color: 0xffb23a })
    );
    flame.position.y = 0.075; flameGroup.add(flame);
    const core = new THREE.Mesh(
        new THREE.ConeGeometry(0.022, 0.09, 8),
        new THREE.MeshBasicMaterial({ color: 0xfff4c8 })
    );
    core.position.y = 0.05; flameGroup.add(core);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glowTex(), transparent: true, blending: THREE.AdditiveBlending,
        depthWrite: false, opacity: 0.85
    }));
    glow.scale.setScalar(0.52); glow.position.y = 0.09; flameGroup.add(glow);
    group.add(flameGroup);

    // Cap: rim + vented dome + finial
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.19, 0.05, 16), brass());
    rim.position.y = 0.555; group.add(rim); addOutline(rim, 1.06);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), dark());
    dome.position.y = 0.58; group.add(dome); addOutline(dome, 1.05);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), brass());
    finial.position.y = 0.76; group.add(finial);

    // Curved carry handle from a torus arc
    const handle = new THREE.Mesh(
        new THREE.TorusGeometry(0.19, 0.016, 8, 24, Math.PI),
        brass()
    );
    handle.position.y = 0.76; group.add(handle); addOutline(handle, 1.06);

    const p = { group, flame: flameGroup, glow, glass, update, trigger, state: 'lit' };
    function update(t) {
        if (p.state !== 'lit') return;
        const f = 1 + 0.12 * Math.sin(t * 7.3) + 0.06 * Math.sin(t * 13.1);
        flameGroup.scale.set(0.96 + 0.04 * Math.sin(t * 9), f, 0.96 + 0.04 * Math.sin(t * 9));
        glow.material.opacity = 0.75 + 0.15 * Math.sin(t * 6.1);
    }
    function trigger() {
        p.state = p.state === 'lit' ? 'off' : 'lit';
        flameGroup.visible = p.state === 'lit';
    }
    return p;
}
