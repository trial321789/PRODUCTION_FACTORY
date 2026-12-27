// =====================================================
// camera/scripts/validate-shot-list.mjs — C5 shot-list gate
// Production Factory asset library (Node, no dependencies).
// Usage: node validate-shot-list.mjs <shot-list.json> [--angles <angles.json>]
// Accepts both formats:
//   A) template format  { film:{durationSec,width,height,fps}, shots:[{id,from,to,anglePreset,fov,pos,look,caption}] }
//   B) compact format   { duration|durationSec, shots:[{from,to,preset|anglePreset,fov,keys:[{at,pos,look,fov}]}] }
// pos/look may be [x,y,z] arrays or {x,y,z} objects.
// Exit 1 on any ERROR; warnings print but pass. Rules come from
// ANIMATION_BRAIN/PRODUCTION_INTELLIGENCE (CAMERA_ANGLE_LIBRARY pace
// gates + SCENE_CONTRACT_AND_GATES): known preset ids, sane FOV,
// contiguous timing, no dead holds, fast-cut pace band, caption length.
// =====================================================
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

export function loadAngles(anglesPath) {
    const p = anglesPath || path.resolve(here, '../angles.json');
    const data = JSON.parse(fs.readFileSync(p, 'utf8'));
    return new Set((data.presets || []).map(x => x.id));
}

function posOk(v) {
    if (Array.isArray(v)) return v.length >= 3 && v.every(n => typeof n === 'number' && Number.isFinite(n));
    if (v && typeof v === 'object') return ['x', 'y', 'z'].every(k => typeof v[k] === 'number' && Number.isFinite(v[k]));
    return false;
}
function samePos(a, b) {
    const va = Array.isArray(a) ? a : [a?.x, a?.y, a?.z];
    const vb = Array.isArray(b) ? b : [b?.x, b?.y, b?.z];
    return va.every((n, i) => Math.abs(n - vb[i]) < 1e-6);
}

export function validateShotList(data, { presetIds } = {}) {
    const errors = [], warnings = [];
    const err = m => errors.push(m);
    const warn = m => warnings.push(m);
    if (!data || typeof data !== 'object') { err('shot list is not an object'); return { errors, warnings }; }
    const film = data.film || {};
    const duration = data.durationSec ?? data.duration ?? film.durationSec ?? null;
    const shots = data.shots;
    if (!Array.isArray(shots) || shots.length === 0) { err('shots[] missing or empty'); return { errors, warnings }; }
    if (duration === null) warn('no durationSec/duration declared — coverage cannot be checked');

    let prevTo = null;
    const durations = [];
    shots.forEach((s, i) => {
        const label = s.id || `S${String(i + 1).padStart(2, '0')}`;
        if (!(typeof s.from === 'number' && typeof s.to === 'number' && s.to > s.from)) {
            err(`${label}: invalid range from=${s.from} to=${s.to}`); return;
        }
        durations.push(s.to - s.from);
        if (prevTo !== null) {
            if (s.from < prevTo - 1e-6) err(`${label}: overlaps previous shot (from ${s.from} < prev to ${prevTo})`);
            else if (s.from > prevTo + 1e-6) warn(`${label}: gap ${prevTo}→${s.from}s before this shot (allowed only if intentional, e.g. template examples)`);
        }
        prevTo = Math.max(prevTo ?? -Infinity, s.to);

        const presetId = s.preset || s.anglePreset || null;
        if (presetIds && presetId && !presetIds.has(presetId)) err(`${label}: unknown preset '${presetId}' (not in angles.json)`);
        if (presetIds && !presetId) warn(`${label}: no preset/anglePreset id — add one so intent is reviewable`);

        const fov = s.fov;
        if (fov !== undefined && !(typeof fov === 'number' && fov >= 18 && fov <= 75)) warn(`${label}: fov ${fov} outside sane 18–75 vertical band at 540×960`);

        if (Array.isArray(s.keys) && s.keys.length >= 2) {
            s.keys.forEach((k, ki) => {
                if (!posOk(k.pos)) err(`${label} key${ki}: pos missing/invalid`);
                if (!posOk(k.look)) err(`${label} key${ki}: look missing/invalid`);
            });
            const first = s.keys[0], last = s.keys[s.keys.length - 1];
            const still = samePos(first.pos, last.pos) && samePos(first.look, last.look);
            if (still && (s.to - s.from) > 0.4 && !s.freezeBeat) warn(`${label}: dead hold ${((s.to - s.from)).toFixed(2)}s with static camera — mark freezeBeat:true with a reason, or add micro-motion (dead-hold gate 0.35s)`);
        } else {
            if (!posOk(s.pos)) err(`${label}: pos missing/invalid (array [x,y,z] or {x,y,z})`);
            if (!posOk(s.look)) err(`${label}: look missing/invalid`);
            const move = String(s.move || '').toLowerCase();
            if ((s.to - s.from) > 0.4 && /lock|static|fixed/.test(move) && !s.freezeBeat) warn(`${label}: locked-off shot ${(s.to - s.from).toFixed(2)}s — needs subject/micro motion or freezeBeat:true`);
        }
        if (typeof s.caption === 'string' && s.caption.trim().split(/\s+/).filter(Boolean).length > 3) {
            warn(`${label}: caption '${s.caption}' is >3 words (v3 rule: max 2–3 words per label; long story captions need an explicit exception)`);
        }
    });
    if (duration !== null && shots.length) {
        const lastTo = Math.max(...shots.map(s => s.to));
        if (lastTo > duration + 1e-6) err(`shots end at ${lastTo}s but duration is ${duration}s`);
        if (lastTo < duration - 0.05) warn(`shots end at ${lastTo}s, duration ${duration}s — tail uncovered`);
    }
    if (durations.length) {
        const sorted = [...durations].sort((a, b) => a - b);
        const median = sorted[Math.floor(sorted.length / 2)];
        if (median > 2.5) warn(`median shot ${median.toFixed(2)}s is slow for fast-cut (target ~1.4s fast / ~2.1s standard)`);
        if (median < 0.6) warn(`median shot ${median.toFixed(2)}s is very fast — check readability`);
        const whipCount = shots.filter(s => /whip/i.test(String(s.cutIn || '') + String(s.move || ''))).length;
        if (whipCount > 1) warn(`${whipCount} whip moves in one film (gate: max 1 whip per short)`);
    }
    return { errors, warnings };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
    const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
    const anglesArg = process.argv.includes('--angles') ? process.argv[process.argv.indexOf('--angles') + 1] : null;
    const file = args[0];
    if (!file) { console.error('usage: node validate-shot-list.mjs <shot-list.json> [--angles <angles.json>]'); process.exit(2); }
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    const presetIds = loadAngles(anglesArg);
    const { errors, warnings } = validateShotList(data, { presetIds });
    for (const w of warnings) console.log(`WARN  ${w}`);
    for (const e of errors) console.log(`ERROR ${e}`);
    console.log(`${file}: ${errors.length} error(s), ${warnings.length} warning(s)`);
    process.exit(errors.length ? 1 : 0);
}
