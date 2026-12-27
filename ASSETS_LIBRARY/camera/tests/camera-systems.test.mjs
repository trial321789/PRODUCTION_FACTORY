// camera/tests/camera-systems.test.mjs — C1–C6 gate tests (Node, no deps)
// Run: node ASSETS_LIBRARY/camera/tests/camera-systems.test.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PRESETS, getPreset, resolveShotFov } from '../cameraPresets.js';
import { validateShotList, loadAngles } from '../scripts/validate-shot-list.mjs';
import { lintMotionManifest } from '../scripts/physics-lint.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
let failures = 0;
const check = (name, cond, extra = '') => {
    console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? ' — ' + extra : ''}`);
    if (!cond) failures++;
};

// 1) cameraPresets.js mirrors angles.json exactly (sync guard)
const angles = JSON.parse(fs.readFileSync(path.resolve(here, '../angles.json'), 'utf8'));
check('preset count matches angles.json (20)', PRESETS.length === angles.presets.length && PRESETS.length === 20, `js=${PRESETS.length} json=${angles.presets.length}`);
check('preset ids/fields/fov in sync', angles.presets.every(p => {
    const q = getPreset(p.id);
    return q && q.fovDeg === p.fovDeg && q.pitchDeg === p.pitchDeg && q.fillHeightPct === p.fillHeightPct && q.move === p.move && q.cutIn === p.cutIn;
}));
check('unknown preset resolves null', getPreset('nope_nope') === null);
check('resolveShotFov: explicit wins', resolveShotFov(50, { preset: 'face_closeup' }) === 50);
check('resolveShotFov: preset fallback', resolveShotFov(undefined, { preset: 'face_closeup' }) === 36);
check('resolveShotFov: shot.fov fallback', resolveShotFov(undefined, { fov: 44 }) === 44);

// 2) C5 validator — the brain template must pass with warnings only
const presetIds = loadAngles();
const template = JSON.parse(fs.readFileSync(path.resolve(here, '../../../ANIMATION_BRAIN/templates/shot-list.template.json'), 'utf8'));
const tv = validateShotList(template, { presetIds });
check('template shot-list: 0 errors', tv.errors.length === 0, tv.errors.join('; '));

// 3) C5 validator catches bad preset + overlap + bad range
const bad = validateShotList({
    durationSec: 4,
    shots: [
        { id: 'A', from: 0, to: 2, preset: 'no_such_preset', pos: [0, 1, 3], look: [0, 1, 0] },
        { id: 'B', from: 1.5, to: 1.5, pos: [0, 1, 3], look: [0, 1, 0] }
    ]
}, { presetIds });
check('validator flags unknown preset', bad.errors.some(e => e.includes('unknown preset')));
check('validator flags overlap/bad range', bad.errors.length >= 2, bad.errors.join('; '));

// 4) C6 lint — clean manifest passes, dirty manifest fails on teleport+overlap+slide
const clean = lintMotionManifest({ entities: [
    { id: 'kid', radius: 0.3, samples: [{ t: 0, x: 0, y: 0, z: 0 }, { t: 1, x: 0.5, y: 0, z: 0 }],
      contacts: [{ t: 0, groundY: 0, planted: true }, { t: 1, groundY: 0, planted: false }],
      faceTrack: [{ t: 0, xPct: 50, yPctBottom: 60 }] },
    { id: 'mom', radius: 0.3, samples: [{ t: 0, x: 3, y: 0, z: 0 }, { t: 1, x: 3, y: 0, z: 0 }] }
]});
check('physics lint: clean manifest 0 errors', clean.errors.length === 0, clean.errors.join('; '));

const dirty = lintMotionManifest({ entities: [
    { id: 'kid', radius: 0.5, samples: [{ t: 0, x: 0, y: 0, z: 0 }, { t: 0.5, x: 9, y: 0, z: 0 }],
      contacts: [{ t: 0, groundY: 0, planted: true }, { t: 0.5, groundY: 0, planted: true }] },
    { id: 'wallprop', radius: 0.5, samples: [{ t: 0, x: 0.4, y: 0, z: 0 }] }
]});
check('physics lint: teleport flagged', dirty.errors.some(e => e.includes('teleport')));
check('physics lint: overlap flagged', dirty.errors.some(e => e.includes('overlap')));
check('physics lint: foot slide warned', dirty.warnings.some(w => w.includes('foot-slide')));

console.log(failures ? `\n${failures} FAILURE(S)` : '\nALL PASS');
process.exit(failures ? 1 : 0);
