// =====================================================
// camera/shotPlayer.js — shot-list camera player
// Production Factory asset library. Generalized from the
// night-stairs v6 camera block: keyframed shots (pos/look/FOV
// keys with per-segment easing), dolly pushes, micro drift,
// and decaying impact punch (shake + FOV dip) on flagged shots.
// Shot entry: { from, to, pos?, look?, fov?, push?, ease?,
//               punch? (0..1 strength), keys?: [{at,pos,look,fov,ease?}] }
// applyShotsCamera(camera, shots, t) -> { shot, age, punch }
// =====================================================
import * as THREE from 'three';

const clamp01 = v => Math.min(1, Math.max(0, v));
const lerp = (a, b, k) => a + (b - a) * k;
const sstep = k => { k = clamp01(k); return k * k * (3 - 2 * k); };
function easeBy(name, u) {
    if (name === 'out') return 1 - Math.pow(1 - u, 3);
    if (name === 'linear') return u;
    return sstep(u); // inOut
}

export function applyShotsCamera(camera, shots, t, { driftX = 0.03, driftY = 0.02 } = {}) {
    const shot = shots.find(s => t >= s.from && t < s.to) || shots[shots.length - 1];
    const age = t - shot.from;
    let camPos, camLook, camFov;
    if (shot.keys) {
        let ki = 0;
        while (ki < shot.keys.length - 2 && age > shot.keys[ki + 1].at) ki++;
        const k0 = shot.keys[ki], k1 = shot.keys[ki + 1];
        const ku = clamp01((age - k0.at) / Math.max(0.001, k1.at - k0.at));
        const ke = easeBy(k0.ease || 'inOut', ku);
        camPos = new THREE.Vector3().lerpVectors(k0.pos, k1.pos, ke);
        camLook = new THREE.Vector3().lerpVectors(k0.look, k1.look, ke);
        camFov = lerp(k0.fov, k1.fov, ke);
    } else {
        const lt = clamp01(age / (shot.to - shot.from));
        const prog = easeBy(shot.ease || 'inOut', lt);
        const dolly = 1 - (shot.push || 0) * prog;
        camLook = shot.look;
        camPos = new THREE.Vector3().copy(shot.look).addScaledVector(new THREE.Vector3().copy(shot.pos).sub(shot.look), dolly);
        camFov = shot.fov;
    }
    camera.position.copy(camPos);
    camera.position.x += Math.sin(t * 0.5) * driftX;
    camera.position.y += Math.sin(t * 0.7 + 1) * driftY;
    let punch = 0;
    if (shot.punch) {
        punch = Math.exp(-age * 6) * shot.punch;
        if (punch > 0.02) {
            camera.position.x += Math.sin(t * 85) * 0.035 * punch;
            camera.position.y += Math.cos(t * 97) * 0.028 * punch;
            camFov -= 5 * punch;
        }
    }
    camera.lookAt(camLook);
    if (Math.abs(camera.fov - camFov) > 0.01) { camera.fov = camFov; camera.updateProjectionMatrix(); }
    return { shot, age, punch };
}

export default applyShotsCamera;
