// =====================================================
// characters3d/silhouette/index.js — faceless shadow figure
// Production Factory asset library. A tall dark humanoid with
// NO face (blank elongated head) and two glowing eye orbs,
// for horror/mystery reveals. Extracted from the phase0 horror
// film's story prop so any film can reuse it.
// Built in metres at height 2.45 (head top), scaled by
// options.height. Casts no shadow (a shadow-being casts none).
// Returns { group, torso, head, arms, eyeOrbs, inkSprite,
//           setEyes(k), setInk(k) } — caller animates transforms.
// =====================================================
import * as THREE from 'three';
import { toonMaterial, makeRadialTexture } from '../../materials/toon.js';

let _flameTex = null, _inkTex = null;
const flameTex = () => (_flameTex ??= makeRadialTexture('rgba(255,244,210,0.95)', 'rgba(255,170,70,0.40)'));
const inkTex = () => (_inkTex ??= makeRadialTexture('rgba(6,5,12,0.92)', 'rgba(10,8,20,0.55)'));

export function createFacelessSilhouette({ height = 2.45, color = 0x17121f, eyeScale = 0.22, eyeColor = null } = {}) {
    const group = new THREE.Group();
    const mat = toonMaterial(color, { roughness: 0.95 });
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 1.05, 6, 14), mat);
    torso.position.y = 1.05; torso.scale.set(1, 1, 0.72); group.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 20, 16), mat);
    head.position.y = 2.02; head.scale.set(0.82, 1.3, 0.85); group.add(head);
    const arms = [-1, 1].map(sd => {
        const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.95, 4, 10), mat);
        arm.position.set(sd * 0.42, 1.12, 0.02); arm.rotation.z = sd * 0.22; group.add(arm);
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), mat);
        hand.position.set(sd * 0.53, 0.55, 0.04); hand.scale.set(0.8, 1.5, 0.8); group.add(hand);
        return { arm, hand, side: sd };
    });
    const eyeOrbs = [-0.085, 0.085].map(ox => {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex(), color: eyeColor ?? 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
        s.scale.setScalar(eyeScale); s.position.set(ox, 2.08, 0.2); group.add(s); return s;
    });
    const inkSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: inkTex(), transparent: true, depthWrite: false, opacity: 0 }));
    inkSprite.scale.set(1.9, 2.9, 1); inkSprite.position.set(0, 1.35, -0.18); inkSprite.visible = false; group.add(inkSprite);
    group.scale.setScalar(height / 2.45);
    group.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.userData.noOutline = true; } });
    const setEyes = k => eyeOrbs.forEach(s => { s.material.opacity = Math.min(1, Math.max(0, k)); s.visible = k > 0.02; });
    const setInk = k => { inkSprite.material.opacity = Math.min(0.95, Math.max(0, k)); inkSprite.visible = k > 0.03; };
    return { group, torso, head, arms, eyeOrbs, inkSprite, setEyes, setInk };
}

export default createFacelessSilhouette;
