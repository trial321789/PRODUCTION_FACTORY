// =====================================================
// characters3d/gait.js — planted-foot gait + 2-bone IK math
// Production Factory asset library (pure math, no three import
// in gaitAt/solveTwoBoneIK so Node tests can verify contacts).
// Concepts adapted in our own words from the contact-authority
// gait model in confusionlab/000397-procedural-animation
// (NO LICENSE in that repo — concepts only, code rewritten;
// see ANIMATION_BRAIN/INHERITED_SOURCES.md) and the analytic
// 2-bone IK approach in Keeno-Corp/paprika3d procedural-ik
// skill (Apache-2.0 vendor copy in ANIMATION_BRAIN/vendor/).
// Core rules: a stance foot is a WORLD-SPACE hard constraint
// (fixed ground pivot while the body travels over it); duty
// factor >0.5 gives double support so a planted foot always
// exists while walking; the swing foot regains full authority
// before touchdown (late-swing settle + clearance arc).
// Coordinates: forward +Z, up +Y. gaitAt returns per-leg
// {relZ, relY, rotX, contact, phase} where rotX is the bighead
// hip-pivot rotation.x that puts the foot at (relZ, relY):
// positive rotation.x swings the foot BACKWARD (-Z), so
// rotX = -atan2(relZ, legLength).
// =====================================================

const clamp01 = v => Math.min(1, Math.max(0, v));
const lerp = (a, b, k) => a + (b - a) * k;
const fract = v => v - Math.floor(v);
const smoother = u => { u = clamp01(u); return u * u * u * (u * (u * 6 - 15) + 10); }; // quintic

function legAt(lp, { duty, stepLength, stepHeight, legLength }) {
    // One cycle travels 2*stepLength (two footfalls). During stance
    // (fraction `duty` of the cycle) the hip travels duty*2*stepLength
    // over the planted foot, so the foot's relZ range must be exactly
    // that travel — otherwise the planted foot slides in world space.
    const travel = 2 * duty * stepLength;
    if (lp < duty) {
        // stance: foot planted — relZ travels linearly +travel/2 -> -travel/2 as the body passes over
        const u = lp / duty;
        return { relZ: lerp(travel / 2, -travel / 2, u), relY: 0, contact: true, phase: lp };
    }
    const u = (lp - duty) / (1 - duty);
    return {
        // swing: horizontal travel settles late (quintic), clearance peaks early
        relZ: lerp(-travel / 2, travel / 2, smoother(u)),
        relY: Math.sin(Math.PI * Math.pow(u, 0.75)) * stepHeight,
        contact: false, phase: lp
    };
}

// Full gait cycle at cyclePhase (1.0 = two steps). Defaults follow
// the walk band: duty 0.62 (walk ~0.64→0.56 by speed), steps in metres.
export function gaitAt(cyclePhase, { duty = 0.62, stepLength = 0.44, stepHeight = 0.09, legLength = 0.52, bobAmp = 0.025 } = {}) {
    const p = fract(cyclePhase);
    const opts = { duty: clamp01(duty) || 0.62, stepLength, stepHeight, legLength };
    const left = legAt(p, opts);
    const right = legAt(fract(p + 0.5), opts);
    for (const leg of [left, right]) leg.rotX = -Math.atan2(leg.relZ, Math.max(0.05, legLength - leg.relY));
    const hipBob = bobAmp * (0.5 - 0.5 * Math.cos(4 * Math.PI * (p - 0.06)));
    return { phase: p, left, right, hipBob, anyContact: left.contact || right.contact, bothContact: left.contact && right.contact };
}

// Phase from travelled distance: one cycle = two steps.
export function gaitAtDistance(distance, opts = {}) {
    const stepLength = opts.stepLength ?? 0.44;
    return gaitAt(distance / (2 * stepLength), opts);
}

// Analytic 2-bone IK in the sagittal (forward/up) plane.
// Hip at origin; target given as {z (forward), y (up, negative = below hip)}.
// Returns knee position, hip pitch from straight-down, and knee flexion
// (0 = fully straight). Unreachable targets are clamped along the ray.
export function solveTwoBoneIK({ targetZ = 0, targetY = -0.5, upperLen = 0.26, lowerLen = 0.26, poleSign = 1 } = {}) {
    let d = Math.hypot(targetZ, targetY);
    const maxD = upperLen + lowerLen - 0.001;
    const minD = Math.abs(upperLen - lowerLen) + 0.001;
    const clamped = d > maxD || d < minD;
    d = Math.min(maxD, Math.max(minD, d || minD));
    const dirZ = d > 0 ? targetZ / (Math.hypot(targetZ, targetY) || 1) : 0;
    const dirY = d > 0 ? targetY / (Math.hypot(targetZ, targetY) || 1) : -1;
    const tz = dirZ * d, ty = dirY * d;
    const a = (upperLen * upperLen - lowerLen * lowerLen + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, upperLen * upperLen - a * a));
    // perpendicular in (z,y); pick the candidate whose knee points most forward (+Z pole)
    let perpZ = -dirY, perpY = dirZ;
    if (perpZ * poleSign < 0) { perpZ = -perpZ; perpY = -perpY; }
    const kneeZ = dirZ * a + perpZ * h;
    const kneeY = dirY * a + perpY * h;
    const hipAngle = Math.atan2(kneeZ, -kneeY);
    const cosKnee = Math.min(1, Math.max(-1, (upperLen * upperLen + lowerLen * lowerLen - d * d) / (2 * upperLen * lowerLen)));
    const kneeFlexion = Math.PI - Math.acos(cosKnee);
    return { knee: { z: kneeZ, y: kneeY }, target: { z: tz, y: ty }, hipAngle, kneeFlexion, distance: d, clamped };
}

// Apply a gait sample to a bighead-style person ({legs:[{pivot}], arms?}).
// Sets hip-pivot rotation.x only; caller owns group position/height
// (use gait.hipBob). armSwing optionally counter-swings the arms.
export function applyGait(person, gait, { amplitude = 1, armSwing = false } = {}) {
    if (person.legs?.[0]) person.legs[0].pivot.rotation.x = gait.left.rotX * amplitude;
    if (person.legs?.[1]) person.legs[1].pivot.rotation.x = gait.right.rotX * amplitude;
    if (armSwing && person.arms?.[0] && person.arms?.[1]) {
        person.arms[0].pivot.rotation.x = gait.right.rotX * 0.55 * amplitude;
        person.arms[1].pivot.rotation.x = gait.left.rotX * 0.55 * amplitude;
    }
    return gait.hipBob;
}

export default gaitAt;
