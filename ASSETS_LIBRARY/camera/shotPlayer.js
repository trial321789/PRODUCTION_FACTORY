// =====================================================
// camera/shotPlayer.js — shot-list camera player
// Production Factory asset library. Generalized from the
// night-stairs v6 camera block: keyframed shots (pos/look/FOV
// keys with per-segment easing), dolly pushes, micro drift,
// and decaying impact punch (shake + FOV dip) on flagged shots.
// Shot entry: { from, to, pos?, look?, fov?, push?, ease?,
//               preset?/anglePreset? (id from cameraPresets.js — intent;
//               explicit fov/keys always win), punch? (0..1 strength OR
//               {strength, dir:{x,y,roll}}), keys?: [{at,pos,look,fov,ease?}] }
// applyShotsCamera(camera, shots, t) -> { shot, age, punch }
// C2/C3/C4 helpers: leadRoomLookAt (velocity look-ahead follow),
// autoFrameTwo (two-subject framing solve), impactPunchOffset
// (directional punch decay), cameraSpeed (velocity-matched cuts).
// Gates: scripts/validate-shot-list.mjs (C5), scripts/physics-lint.mjs (C6).
// =====================================================
import * as THREE from 'three';
import { getPreset, presetIdOf, resolveShotFov } from './cameraPresets.js';

export { PRESETS, PRESET_MAP, getPreset, presetIdOf, resolveShotFov } from './cameraPresets.js';
export function presetOf(shot) { return getPreset(presetIdOf(shot)); }

const clamp01 = v => Math.min(1, Math.max(0, v));
const lerp = (a, b, k) => a + (b - a) * k;
const sstep = k => { k = clamp01(k); return k * k * (3 - 2 * k); };
function easeBy(name, u) {
    if (name === 'out') return 1 - Math.pow(1 - u, 3);
    if (name === 'linear') return u;
    return sstep(u); // inOut
}

// C4: camera speed between two samples (velocity-matched transitions / whip smear scaling).
export function cameraSpeed(prevPos, prevT, pos, t) {
    if (!prevPos || prevT === null || prevT === undefined) return 0;
    const dt = t - prevT;
    if (!(dt > 0.001 && dt < 0.1)) return 0;
    return pos.distanceTo(prevPos) / dt;
}

// C2: lead-room look target — aim ahead of a moving subject, clamped.
export function leadRoomLookAt(target, velocity, { ahead = 0.22, weight = 0.35, maxLead = 1.2 } = {}) {
    const base = target.isVector3 ? target.clone() : new THREE.Vector3(target.x || 0, target.y || 0, target.z || 0);
    if (!velocity) return base;
    const v = velocity.isVector3 ? velocity : new THREE.Vector3(velocity.x || 0, velocity.y || 0, velocity.z || 0);
    const lead = v.clone().multiplyScalar(ahead * weight);
    if (lead.length() > maxLead) lead.setLength(maxLead);
    return base.add(lead);
}

// C3: frame two subjects — keep the current camera axis, solve the distance.
export function autoFrameTwo(camera, a, b, { aspect = 540 / 960, padding = 1.3, subjectRadius = 0.45, minDistance = 1.2, maxDistance = 16 } = {}) {
    const va = a.isVector3 ? a : new THREE.Vector3(a.x || 0, a.y || 0, a.z || 0);
    const vb = b.isVector3 ? b : new THREE.Vector3(b.x || 0, b.y || 0, b.z || 0);
    const mid = va.clone().add(vb).multiplyScalar(0.5);
    const radius = va.distanceTo(vb) / 2 + subjectRadius;
    const halfV = THREE.MathUtils.degToRad(camera.fov) / 2;
    const distV = radius / Math.max(0.05, Math.tan(halfV));
    const distH = radius / Math.max(0.05, Math.tan(halfV) * aspect);
    const distance = Math.min(maxDistance, Math.max(minDistance, Math.max(distV, distH) * padding));
    const dir = camera.position.clone().sub(mid);
    if (dir.lengthSq() < 1e-6) dir.set(0, 0.35, 1);
    dir.normalize();
    camera.position.copy(mid).addScaledVector(dir, distance);
    camera.lookAt(mid);
    camera.updateProjectionMatrix();
    return { midpoint: mid, distance };
}

// Trauma shake (game-feel model: majidmanzarpour/threejs-game-skills MIT
// vendor copy + paprika3d shake guide Apache-2.0): add trauma (cap 1.0),
// shake amplitude = trauma^2 so small events barely move the camera,
// trauma decays LINEARLY per second, noise is deterministic from story
// time. SHAKE-LAST CONTRACT: applyShotsCamera recomputes the resting
// camera from the shot keys every frame and adds punch offsets after —
// never smooth a follow target toward a shaken position.
export const TRAUMA_EVENTS = { pickup: 0.15, hit: 0.4, explosion: 0.7 };
function pseudoNoise(t, seed) {
    const x = Math.sin(t * 12.9898 + seed * 78.233) * 43758.5453;
    return (x - Math.floor(x)) * 2 - 1;
}
export function traumaShake(t, at, trauma, { decay = 1.4, maxOffset = 0.15, maxRoll = 0.1, freq = 32 } = {}) {
    const age = t - at;
    const remaining = age < 0 ? 0 : Math.max(0, Math.min(1, trauma) - decay * age);
    const shake = remaining * remaining;
    const ft = t * freq;
    return {
        x: maxOffset * shake * pseudoNoise(ft, 1),
        y: maxOffset * shake * pseudoNoise(ft, 2),
        roll: maxRoll * shake * pseudoNoise(ft, 3),
        amount: remaining, shake
    };
}

// C3/C4: decaying impact punch at time `at`, optionally kicked by force direction.
export function impactPunchOffset(t, at, strength = 1, dir = null) {
    const age = t - at;
    if (age < 0) return { x: 0, y: 0, roll: 0, fovDip: 0, amount: 0 };
    const amount = Math.exp(-age * 6) * strength;
    return {
        x: Math.sin(t * 85) * 0.035 * amount + (dir?.x || 0) * 0.05 * amount,
        y: Math.cos(t * 97) * 0.028 * amount + (dir?.y || 0) * 0.05 * amount,
        roll: (dir?.roll || 0) * amount,
        fovDip: 5 * amount,
        amount
    };
}

export function applyShotsCamera(camera, shots, t, { driftX = 0.03, driftY = 0.02 } = {}) {
    const shot = shots.find(s => t >= s.from && t < s.to) || shots[shots.length - 1];
    const age = t - shot.from;
    const preset = getPreset(presetIdOf(shot));
    let camPos, camLook, camFov;
    if (shot.keys) {
        let ki = 0;
        while (ki < shot.keys.length - 2 && age > shot.keys[ki + 1].at) ki++;
        const k0 = shot.keys[ki], k1 = shot.keys[ki + 1];
        const ku = clamp01((age - k0.at) / Math.max(0.001, k1.at - k0.at));
        const ke = easeBy(k0.ease || 'inOut', ku);
        camPos = new THREE.Vector3().lerpVectors(k0.pos, k1.pos, ke);
        camLook = new THREE.Vector3().lerpVectors(k0.look, k1.look, ke);
        const f0 = resolveShotFov(k0.fov, shot, 40);
        const f1 = resolveShotFov(k1.fov, shot, f0);
        camFov = lerp(f0, f1, ke);
    } else {
        const lt = clamp01(age / (shot.to - shot.from));
        const prog = easeBy(shot.ease || 'inOut', lt);
        const driftPush = (preset?.id === 'continuous_drift' || shot.continuousDrift) ? 0.07 : 0;
        const dolly = 1 - Math.max(shot.push || 0, driftPush) * prog;
        camLook = shot.look;
        camPos = new THREE.Vector3().copy(shot.look).addScaledVector(new THREE.Vector3().copy(shot.pos).sub(shot.look), dolly);
        camFov = resolveShotFov(shot.fov, shot, 40);
    }
    camera.position.copy(camPos);
    camera.position.x += Math.sin(t * 0.5) * driftX;
    camera.position.y += Math.sin(t * 0.7 + 1) * driftY;
    let punch = 0;
    let punchRoll = 0;
    if (shot.punch) {
        if (typeof shot.punch === 'object') {
            const off = impactPunchOffset(t, shot.from, shot.punch.strength ?? 1, shot.punch.dir || null);
            punch = off.amount;
            if (punch > 0.02) {
                camera.position.x += off.x;
                camera.position.y += off.y;
                camFov -= off.fovDip;
                punchRoll = off.roll;
            }
            if (typeof shot.punch.trauma === 'number') {
                const tr = traumaShake(t, shot.from, shot.punch.trauma, {
                    decay: shot.punch.decay ?? 1.4,
                    maxOffset: shot.punch.maxOffset ?? 0.08,
                    maxRoll: shot.punch.maxRoll ?? 0.08
                });
                camera.position.x += tr.x;
                camera.position.y += tr.y;
                punchRoll += tr.roll;
                punch = Math.max(punch, tr.amount);
            }
        } else {
            punch = Math.exp(-age * 6) * shot.punch;
            if (punch > 0.02) {
                camera.position.x += Math.sin(t * 85) * 0.035 * punch;
                camera.position.y += Math.cos(t * 97) * 0.028 * punch;
                camFov -= 5 * punch;
            }
        }
    }
    camera.lookAt(camLook);
    if (punchRoll) camera.rotateZ(punchRoll);
    if (Math.abs(camera.fov - camFov) > 0.01) { camera.fov = camFov; camera.updateProjectionMatrix(); }
    return { shot, age, punch };
}

export default applyShotsCamera;
