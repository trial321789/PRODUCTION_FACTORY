# TWO-BONE IK AND FIXED BONES

Rig law for stick figures, stylized humans and animal legs in Godot and
Three.js. Synthesised (own words) from the stickman-video rig reference
(`vendor/awesome-stickman-video/references/rig.md`, Apache-2.0).

## Fixed bone lengths — never stretch

Declare segment lengths once, in local units, and never scale a limb:

| Segment | Example length (local units) |
|---|---|
| Head radius | 36 |
| Neck | 12 |
| Torso (hip→neck base) | 124 |
| Upper arm / forearm | 70 / 66 |
| Thigh / shin | 86 / 84 |
| Foot | 24, points forward, toes dip when lifted |

Standing hip height ≈ **0.955 × (thigh + shin)** so knees are never locked
straight. An unreachable foot/hand target stops where the leg/arm ends
(clamp to bone-length sum) — limbs shorten by bending, never by stretching.

## Two-bone IK (law of cosines)

Given hip→target distance `d`, thigh `a`, shin `b`:

- Clamp `d` to `[|a−b|+ε, a+b−ε]`.
- Hip angle from the hip→target line: `α = acos((a² + d² − b²) / (2·a·d))`.
- Knee angle: `β = acos((a² + b² − d²) / (2·a·b))` (interior angle).
- Knee always bends **forward** (pole vector in front of the character);
  for arms the elbow folds forward. Pole direction is a rig constant, not
  per-frame choice — flipping knees read as broken.

## Feet plant by distance, not by clock

Walk phase comes from **distance the hips travelled** (`q = d / (2·stride)`),
never from time alone:

- Stance half-cycle: foot moves backward relative to hips at exactly hip
  speed → foot is stationary in world space. No sliding at any speed.
- Swing half-cycle: foot travels forward on an inOut curve, lifted by
  `sin(π·g)·lift`.
- Far foot runs half a cycle behind. Hip bob peaks when one leg passes under
  the body. Arms swing opposite their same-side leg using the foot offset
  itself, so arms can never drift out of phase.
- Cycle fades in with speed (full by ~40 px/s in the reference units) and is
  multiplied by a `gait` gate (0 during jumps/pushes so feet follow hips).

This replaces sine-swing legs (our foxRig pattern): sine legs slide because
foot speed ≠ hip speed. IK foot targets + distance phase fix contact.

## Layered clocks (all inside one pure function of time)

1. **Keyed pose** (authored channels, see below).
2. **Walk cycle** (distance-driven, above).
3. **Idle**: breathing ≈3.1 s cycle (hips, lean, arms, head slightly later);
   weight shift ≈5.7 s (hips slide ±, feet planted, knees flex). Fades out
   while walking.
4. **Tremble**: two sines ≈9 Hz + 13 Hz on hips/arms/head (fear).
5. **Line boil** (2D styles): seeded sub-pixel jitter redrawn ~12×/s.
6. **Blinks**: authored list, 0.16 s each, closing to ~10% — never periodic.

## Lead/lag table (removes "everything moves at once")

Sample channels at offsets: eyes `lookX/lookY` **+0.05–0.06 s** (lead),
head tilt +0.05, brow +0.04, near shoulder −0.05, near elbow −0.07,
far shoulder −0.09, far elbow −0.11 (negative = follows). Same law as
ANIMATION_BIBLE §5: eyes → head → torso → arms → accessories.

## Eases by job

| Job | Ease |
|---|---|
| Reactions (shock, snap turns) | `snap` — fast out |
| Gestures (point, shrug) | `back` — overshoot |
| Looks/gaze shifts | `inOut` |
| Travel | `walk` — 15% ramp, constant speed, 15% ramp |
| Settle after action | `out` |

## Face channels (minimal expressive kit)

- `eyeOpen`: 1 normal, ~1.3 alarmed, 1.5–1.6 shock.
- `brow`: hidden at rest in minimal styles; + worried (inner ends up),
  − angry. Brows appear *with* emotion, move asymmetric (see surprise recipe).
- `mouthOpen`: line → round O (shock). `mouthCurve`: smile/frown on the line.
- A head turn is **eyes sliding across the head** (spacing narrows toward
  profile), then head follows. Turning around = 0.16 s flip through edge-on
  with a blink on it.

## Acting rules that come with the rig

- Never both arms in unison, never a perfectly mirrored pose.
- Shock is a sequence: jump back (arms up, eyes 1.5×, mouth O) → land with
  knee absorb (hipDrop ≈30) → crouch (hipDrop ≈80, lean, tremble) → peek
  (keep eyes visible; drop near arm so the face shows).
- One action per beat; anticipation 0.1–0.2 s opposite the move, action fast,
  reaction held 0.4–0.8 s. No principal picture holds still >2.5 s —
  breathing alone does not count.
- Draw order matters in 2D: far arm, far leg, torso, near leg, head/face,
  near arm. Near limbs get an outline pass starting partway down the bone so
  joints stay clean when limbs cross the body.

## Application to our rigs

- **Godot stickman branches**: fixed bone table + IK legs already half-exist;
  unify lengths across projects in ASSETS_LIBRARY registry characters.
- **foxRig (Three.js)**: replace sine leg swing with distance-phased foot
  targets when the walk is next revised (FOOT_PLANTING.md).
- **Diorama people**: keep simple bodies for wide shots; face channels above
  are mandatory only in close-up shots (CINEMATIC_VIDEO_LANGUAGE.md).
