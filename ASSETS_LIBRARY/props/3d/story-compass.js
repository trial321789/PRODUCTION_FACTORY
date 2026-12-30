// Story-driven procedural prop: brass pocket compass.
// Contract: createXxx() -> { group, ...handles, update?, trigger? }.
import * as THREE from 'three';
import { toonMaterial, addOutline } from '../../materials/toon.js';

export function createStoryCompass() {
    const group = new THREE.Group();
    const brass = () => toonMaterial(0xb0843a, { roughness: 0.32 });
    const rimMat = () => toonMaterial(0x7c5624, { roughness: 0.4 });

    // Case: flat round body lying on the ground, opens by lifting lid
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 28), brass());
    body.position.y = 0.03; group.add(body); addOutline(body, 1.06);

    // Dial face
    const dial = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 0.008, 28),
        toonMaterial(0xf2e8cc, { roughness: 0.7 })
    );
    dial.position.y = 0.064; group.add(dial);

    // Cardinal ticks
    for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const long = i % 2 === 0;
        const tick = new THREE.Mesh(
            new THREE.BoxGeometry(long ? 0.012 : 0.008, 0.004, long ? 0.045 : 0.026),
            toonMaterial(0x35291d)
        );
        tick.position.set(Math.sin(a) * 0.20, 0.070, Math.cos(a) * 0.20);
        tick.rotation.y = a;
        group.add(tick);
    }

    // Needle: red north half + white south half, pivot at center
    const needle = new THREE.Group();
    needle.position.y = 0.077;
    const north = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.15, 4), toonMaterial(0xd9382e));
    north.rotation.x = -Math.PI / 2; north.position.z = -0.075; needle.add(north);
    const south = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.15, 4), toonMaterial(0xf4f1e8));
    south.rotation.x = Math.PI / 2; south.position.z = 0.075; needle.add(south);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), brass());
    needle.add(pin);
    group.add(needle);

    // Glass cover
    const glass = new THREE.Mesh(
        new THREE.CircleGeometry(0.24, 28),
        new THREE.MeshBasicMaterial({ color: 0xdff2ff, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide })
    );
    glass.rotation.x = -Math.PI / 2; glass.position.y = 0.09; group.add(glass);

    // Hinged lid (pivot at back edge z=-0.28)
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.06, -0.28); group.add(lidPivot);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.035, 28), rimMat());
    lid.position.set(0, 0.017, 0.28); lidPivot.add(lid); addOutline(lid, 1.06);
    const lidRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.012, 8, 28), brass());
    lidRing.rotation.x = Math.PI / 2; lidRing.position.set(0, 0.036, 0.28); lidPivot.add(lidRing);
    lidPivot.rotation.x = -1.15; // open by default

    // Top loop
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 8, 16), brass());
    loop.position.set(0, 0.03, -0.34); group.add(loop);

    const p = { group, needle, lid: lidPivot, glass, update, trigger, state: 'open' };
    let targetAngle = -1.15;
    function update(t) {
        needle.rotation.y = Math.sin(t * 0.7) * 0.22 + Math.sin(t * 1.9) * 0.04;
        lidPivot.rotation.x += (targetAngle - lidPivot.rotation.x) * 0.12;
    }
    function trigger() {
        p.state = p.state === 'open' ? 'closed' : 'open';
        targetAngle = p.state === 'open' ? -1.15 : 0;
    }
    return p;
}
