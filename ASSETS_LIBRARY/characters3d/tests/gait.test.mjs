// characters3d/tests/gait.test.mjs — planted-foot + IK verification (Node, no deps)
// Run: node ASSETS_LIBRARY/characters3d/tests/gait.test.mjs
import { gaitAt, gaitAtDistance, solveTwoBoneIK, applyGait } from '../gait.js';

let failures = 0;
const check = (name, cond, extra = '') => {
    console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? ' — ' + extra : ''}`);
    if (!cond) failures++;
};

// 1) Stance foot is world-fixed: hip advances with distance, foot relZ
//    cancels it exactly during the left leg's stance window.
{
    const stepLength = 0.44;
    const worlds = [];
    for (let i = 0; i <= 24; i++) {
        const dist = i * 0.02; // 0..0.48m of travel
        const g = gaitAtDistance(dist, { stepLength });
        if (g.left.contact) worlds.push(dist + g.left.relZ);
    }
    const maxDrift = Math.max(...worlds) - Math.min(...worlds);
    check('stance foot world-fixed while body travels', maxDrift < 0.002, `drift range ${maxDrift.toFixed(4)}m over ${worlds.length} samples`);
}

// 2) Duty 0.62 walk always has a planted foot; double support exists.
{
    let anyMissing = false, sawDouble = false;
    for (let i = 0; i < 200; i++) {
        const g = gaitAt(i / 200, { duty: 0.62 });
        if (!g.anyContact) anyMissing = true;
        if (g.bothContact) sawDouble = true;
    }
    check('walk duty 0.62 never airborne, double support sampled', !anyMissing && sawDouble);
}

// 3) Swing foot clears the ground and lands back at contact height.
{
    const g = gaitAt(0.85, { duty: 0.62, stepHeight: 0.09 });
    check('swing foot lifts (relY>0) mid-swing', !g.left.contact && g.left.relY > 0.03, `relY=${g.left.relY.toFixed(3)}`);
    check('swing foot returns to ground at contact', gaitAt(0.0, { duty: 0.62 }).left.relY === 0);
}

// 4) applyGait drives leg pivots from the sample (fake person, no three).
{
    const person = { legs: [{ pivot: { rotation: { x: 0 } } }, { pivot: { rotation: { x: 0 } } }] };
    applyGait(person, gaitAt(0.1, {}));
    check('applyGait sets leg rotations at phase 0.1 (L foot fwd, R foot back)',
        person.legs[0].pivot.rotation.x < -0.1 && person.legs[1].pivot.rotation.x > 0.1,
        `L=${person.legs[0].pivot.rotation.x.toFixed(3)} R=${person.legs[1].pivot.rotation.x.toFixed(3)}`);
}

// 5) 2-bone IK: knee reaches the right lengths, bends forward, clamps far targets.
{
    const upper = 0.26, lower = 0.26;
    const sol = solveTwoBoneIK({ targetZ: 0.25, targetY: -0.42, upperLen: upper, lowerLen: lower });
    const dHipKnee = Math.hypot(sol.knee.z, sol.knee.y);
    const dKneeFoot = Math.hypot(sol.target.z - sol.knee.z, sol.target.y - sol.knee.y);
    check('IK segment lengths preserved', Math.abs(dHipKnee - upper) < 0.002 && Math.abs(dKneeFoot - lower) < 0.002,
        `hip-knee=${dHipKnee.toFixed(3)} knee-foot=${dKneeFoot.toFixed(3)}`);
    check('IK knee poles forward (+Z)', sol.knee.z > 0.15, `kneeZ=${sol.knee.z.toFixed(3)}`);
    check('IK flexion >0 for bent target, ~0 when straight', sol.kneeFlexion > 0.2 &&
        solveTwoBoneIK({ targetZ: 0, targetY: -(upper + lower) + 0.001, upperLen: upper, lowerLen: lower }).kneeFlexion < 0.25,
        `bent=${sol.kneeFlexion.toFixed(3)}`);
    const far = solveTwoBoneIK({ targetZ: 2, targetY: -0.5, upperLen: upper, lowerLen: lower });
    check('IK clamps unreachable target', far.clamped && Math.hypot(far.target.z, far.target.y) <= upper + lower - 0.0005,
        `clamped dist=${far.distance.toFixed(3)}`);
}

console.log(failures ? `\n${failures} FAILURE(S)` : '\nALL PASS');
process.exit(failures ? 1 : 0);
