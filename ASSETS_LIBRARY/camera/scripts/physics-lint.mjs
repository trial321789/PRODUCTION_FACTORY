// =====================================================
// camera/scripts/physics-lint.mjs — C6 motion/physics gate
// Production Factory asset library (Node, no dependencies).
// Usage: node physics-lint.mjs <motion-manifest.json>
// Manifest format:
//   { durationSec, maxSpeed? (m/s, default 8),
//     entities: [{ id, radius?,
//                  samples: [{t,x,y,z}],              // sorted by t
//                  contacts?: [{t,groundY,planted}],  // foot planted flags
//                  faceTrack?: [{t,xPct,yPctBottom}], // screen pos % (9:16)
//                  propStates?: [{t,state}] }] }      // rest|held|thrown|landed...
// Checks (CAMERA_ANGLE_LIBRARY "Physics lint"): teleports (speed cap),
// unintentional overlaps (radius pairs at matched t), foot-slide while
// planted, 9:16 safe zones (faces out of lowest fifth / right rail),
// prop state continuity. Exit 1 on any ERROR.
// =====================================================
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = (a, b) => Math.hypot((a.x||0)-(b.x||0), (a.y||0)-(b.y||0), (a.z||0)-(b.z||0));

export function lintMotionManifest(data) {
    const errors = [], warnings = [];
    const err = m => errors.push(m), warn = m => warnings.push(m);
    if (!data || !Array.isArray(data.entities) || data.entities.length === 0) {
        err('manifest.entities[] missing or empty'); return { errors, warnings };
    }
    const maxSpeed = data.maxSpeed ?? 8;
    const entities = data.entities;

    for (const e of entities) {
        const id = e.id || '(unnamed)';
        const s = [...(e.samples || [])].sort((a, b) => a.t - b.t);
        e._sorted = s;
        for (let i = 1; i < s.length; i++) {
            const dt = s[i].t - s[i - 1].t;
            if (!(dt > 0)) { err(`${id}: non-increasing sample time at t=${s[i].t}`); continue; }
            const speed = dist(s[i], s[i - 1]) / dt;
            if (speed > maxSpeed) err(`${id}: teleport-like move ${speed.toFixed(1)} m/s at t=${s[i - 1].t}→${s[i].t} (cap ${maxSpeed})`);
        }
        // foot slide: planted samples must not translate horizontally
        if (Array.isArray(e.contacts) && e.contacts.length) {
            const byT = new Map(s.map(p => [Math.round(p.t * 100), p]));
            const planted = e.contacts.filter(c => c.planted).sort((a, b) => a.t - b.t);
            let slide = 0;
            for (let i = 1; i < planted.length; i++) {
                const a = byT.get(Math.round(planted[i - 1].t * 100)), b = byT.get(Math.round(planted[i].t * 100));
                if (!a || !b) continue;
                slide += Math.hypot(b.x - a.x, b.z - a.z);
                if (Math.abs((a.y ?? 0) - planted[i - 1].groundY) > 0.08) warn(`${id}: contact sample at t=${planted[i - 1].t} floats ${Math.abs((a.y??0)-planted[i-1].groundY).toFixed(2)}m above groundY`);
            }
            if (slide > 0.1) warn(`${id}: foot-slide while planted totals ${slide.toFixed(2)}m (gate: planted feet stay)`);
        }
        if (Array.isArray(e.faceTrack)) {
            for (const f of e.faceTrack) {
                if (f.yPctBottom < 20) warn(`${id}: face in lowest fifth at t=${f.t} (yBottom ${f.yPctBottom}%) — caption/UI zone on 9:16`);
                if (f.xPct > 85) warn(`${id}: face in right rail at t=${f.t} (x ${f.xPct}%) — platform UI zone`);
            }
        }
        if (Array.isArray(e.propStates) && e.propStates.length) {
            const ok = { '(start)': ['rest', 'held'], rest: ['held', 'thrown'], held: ['thrown', 'rest'], thrown: ['landed'], landed: ['rest', 'held'] };
            let prev = '(start)';
            for (const ps of [...e.propStates].sort((a, b) => a.t - b.t)) {
                if (!(ok[prev] || []).includes(ps.state)) warn(`${id}: prop state ${prev}→${ps.state} at t=${ps.t} breaks continuity (rest→held→thrown→landed)`);
                prev = ps.state;
            }
        }
    }
    // overlaps at matched times (rounded to 1/100s)
    const withRadius = entities.filter(e => typeof e.radius === 'number');
    for (let i = 0; i < withRadius.length; i++) {
        for (let j = i + 1; j < withRadius.length; j++) {
            const A = withRadius[i], B = withRadius[j];
            const bByT = new Map(B._sorted.map(p => [Math.round(p.t * 100), p]));
            for (const p of A._sorted) {
                const q = bByT.get(Math.round(p.t * 100));
                if (!q) continue;
                const d = dist(p, q);
                if (d < A.radius + B.radius - 1e-6) err(`${A.id} × ${B.id}: overlap ${d.toFixed(2)}m < r1+r2 ${(A.radius + B.radius).toFixed(2)}m at t=${p.t}`);
            }
        }
    }
    for (const e of entities) delete e._sorted;
    return { errors, warnings };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
    const file = process.argv.slice(2).find(a => !a.startsWith('--'));
    if (!file) { console.error('usage: node physics-lint.mjs <motion-manifest.json>'); process.exit(2); }
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    const { errors, warnings } = lintMotionManifest(data);
    for (const w of warnings) console.log(`WARN  ${w}`);
    for (const e of errors) console.log(`ERROR ${e}`);
    console.log(`${file}: ${errors.length} error(s), ${warnings.length} warning(s)`);
    process.exit(errors.length ? 1 : 0);
}
