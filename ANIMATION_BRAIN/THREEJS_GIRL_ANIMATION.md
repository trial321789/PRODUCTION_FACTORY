# Three.js Girl Animation — How-To (for any model)

Companion to `ANIMATION_BIBLE.md`. Read the Bible first; this file is only the
Three.js implementation for the girl characters (`tn_teen_girl`, `tn_ponnu`,
and the same rig for `tn_amma` / `mom` / `grandma`).

## 0. The #1 mistake other models make

`actor.setAction(name, intensity)` (in
`ASSETS_LIBRARY/characters3d/bighead/index.js`) is a **static pose setter**,
not an animator. Calling it once per state-change and then adding
`Math.sin(t)` wobbles produces a mannequin that snaps between poses.

Correct model: **every frame**, `renderAt(t)` must compute pose from `t`
deterministically (so `?frame=N` capture matches playback), blending between
actions over time. Never accumulate state in `requestAnimationFrame` deltas
that `?frame=N` cannot reproduce.

## 1. What the rig actually exposes

```js
import createBigHeadPerson from '../../../ASSETS_LIBRARY/characters3d/bighead/index.js';
import { CHARACTER_PRESETS } from '../../../ASSETS_LIBRARY/characters3d/presets.js';

const actor = createBigHeadPerson({ ...CHARACTER_PRESETS.tn_teen_girl, scale: 1.5 });
scene.add(actor.group);
// actor.group            root Group (move/turn the whole character here)
// actor.headPivot        head Group at y=1.22 — head turns/tilts here ONLY
// actor.arms[].pivot     shoulder pivots, {pivot, hand, side}  side<0 = her left(viewer right)
// actor.legs[].pivot     hip pivots, {pivot, side}
// actor.eyes[2], actor.eyeArcs[2], actor.browL, actor.browR
// actor.mouthO, actor.smile
// actor.setExpression(name, k)  neutral|happy|surprised|scared|angry, k in [0,1]
// actor.setAction(name, k)      idle|surprised|scared|run|reach|wave  (POSE only)
```

Hard rules:

- Rotate **pivots**, never the meshes inside them; never move eyes/brows by
  hand — use `setExpression`.
- `setAction()` resets **all** pivots every call. Anything you set on
  `headPivot`/arms **before** calling it is erased. Order per frame:
  `setAction(...)` first, then your additive offsets.
- Don't fight over one joint: one owner per joint per frame. Track what
  `setAction` already did (e.g. it sets `headPivot.rotation.z`) before adding.

## 2. Per-frame recipe (the only loop shape allowed)

```js
function renderAt(t) {                       // t in seconds, pure function of t
  // 1. BEAT: what is she doing/wanting now? (story beat, not a pose name)
  // 2. BLEND: ease a 0->1 weight per action over 0.15-0.35 s at each cut.
  //    Never hard-switch setAction('scared') -> it pops.
  // 3. POSE:  actor.setAction(dominantAction, intensity);
  // 4. ACTING LAYER (additive, after setAction, ordered eyes->head->torso->arms):
  //      - gaze/head turn toward the thing she notices, LEADS the body by ~0.1 s
  //      - anticipation: opposite lean 0.1-0.2 s before reach/step/turn
  //      - follow-through: arms/hair lag the torso, overshoot, settle
  // 5. ALWAYS-ALIVE: breath, blink, weight shift (section 4) — small, always on.
  // 6. CAMERA last, only if the beat earns it. Then renderer.render(...).
}
window.renderFrame = n => { renderAt(n / 30); return true; };  // 30 fps capture
```

State between frames is allowed only as *derived from t* (e.g. a spring whose
step is re-simulated from beat start, or precomputed keyframe times). If
`?frame=120` differs between two loads, the animation is wrong.

## 3. Timing tools — ban the single sine

- `Math.sin` on everything = robotic signature (Bible §3). Use it **only** for
  breath/idle sway, low amplitude.
- Use **keyframe segments with different easings** per joint. Minimal set:

```js
const clamp01 = v => Math.max(0, Math.min(1, v));
const seg = (t, a, b) => clamp01((t - a) / (b - a));          // 0..1 in [a,b]
const easeOut = x => 1 - Math.pow(1 - x, 3);                  // arrive fast, settle slow
const easeInOut = x => x < .5 ? 2*x*x : 1 - Math.pow(-2*x + 2, 2) / 2;
const backOut = x => { const c = 1.70158; return 1 + (c+1)*Math.pow(x-1,3) + c*Math.pow(x-1,2); }; // overshoot
```

- Stagger joints: eyes/head first, arms 2-4 frames (0.07-0.13 s) later,
  hair/cloth last. Same start time on all joints = puppet.
- Holds: freeze the *action*, keep breath + tiny drift (Bible §9).

## 4. Always-alive layer (girl-specific amplitudes, subtle!)

Big on screen because head is oversized — keep small or it reads as a bobblehead:

| Layer | How | Amplitude / period |
|---|---|---|
| Breath | `actor.group.position.y` + slight shoulder (arm pivot z) rise | ±0.015, 3.2 s cycle |
| Blink | scale eyes y -> 0.1 for 0.08 s (use `actor.eyes`, restore after) | random-ish 2-6 s, seeded from t |
| Weight shift | `group.rotation.z` / hip sway | ±0.02 rad, slow, uneven |
| Gaze idle | `headPivot.rotation.y` small wander toward interest | ±0.06 rad |
| Hair (long/braid) | hair is merged into `headPivot` — **cannot** lag separately; fake it with tiny head-counter-rotation lag, or accept it and don't over-rotate the head | ≤0.05 rad lag |

Note: do NOT add `headPivot.rotation.y = sin(t*2.1)*0.035` on top of a reaching
head — pick one head story per beat.

## 5. Acting beats for the girl (write these before coding)

Fill in Bible §1 for every shot: wants / noticed / feels / about to do / look here.
Then map to joints, e.g. "notices lamp" beat:

```
0.00  eyes widen (setExpression surprised, k via easeOut)      <- eyes lead
0.12  head turns toward lamp (headPivot.rotation.y -> target, easeInOut)
0.25  torso/group leans in slightly, weight toward lamp foot
0.35  reach arm (side<0) rises on an arc (rotation.z + slight rotation.x fwd)
0.80  hold: breath + blink only (moving hold), gaze locked on lamp
```

"Scared / don't look back" beat: flinch = fast `easeOut` crouch (group y down
0.05, head down) + arms pull in, **then** slow rise; head turn away first,
body follows; never instant `setAction('scared',1)` at full intensity.

## 6. Feet, roots, camera

- Moving: root (`group.position`) moves, legs swing from hip pivots with
  contact timing; if she is stationary in these scenes, legs stay planted —
  don't swing legs while `group.position` is static (gliding/fake walk).
- Big-head rig on orthographic 9:16: keep subject centered, headroom small;
  camera zoom punch (≤6%) only on the reaction beat, eased, then released.

## 7. Verify (mandatory, Bible workflow)

1. Render preview frames: `?frame=0,30,60,120,210` contact sheet, inspect —
   a pose you did not see rendered does not exist.
2. Rig/avatar check: `three-js/3d/src/contactSheet.js` presets incl.
   `tn_teen_girl`; swap character via storyBoard buttons to confirm the
   animation is rig-driven, not girl-meshpos hack.
3. 60-second check (Bible §15): emotion readable muted? constant-speed motion?
   torso rigid? face reacts before body? abrupt stops? Any "no" = rework.

## 8. Anti-patterns (seen in failed model attempts — do not repeat)

- ❌ `setAction('idle')` once + `group.position.y = sin(t)*0.02` = "animation".
- ❌ Hard-switching actions/expressions per beat (pop). Blend k over 0.15-0.35 s.
- ❌ Setting `headPivot.rotation` before `setAction` (erased) or both systems fighting.
- ❌ Symmetrical arms/brows both sides always; no anticipation; no follow-through.
- ❌ Perpetual head sway during a focused/stared beat.
- ❌ Non-deterministic `Date.now()`/accumulated deltas — breaks `?frame=N`.
- ❌ Editing `ASSETS_LIBRARY/characters3d/bighead/index.js` poses to fix one
  scene — reusable rig stays general; scene acting lives in the scene file.
