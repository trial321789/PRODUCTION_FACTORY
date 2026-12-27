# ACTION CAMERA MOVES — whip pans, impact frames, vertigo, tall reframing

Synthesised (own words) from the stickman-action-film runtime (`references/camera.md`),
the claude-3d-animated-shorts camera director, and the YTA staging study.
Vendor copies: `ANIMATION_BRAIN/vendor/stickman-action-film/`,
`vendor/stickman-animation/engine-styx/cinematic.mjs`, `vendor/YTA/src/`.
Use with CINEMATIC_VIDEO_LANGUAGE.md for non-action films.

## Framing numbers (subject-first)

- Fighters fill **60–85% of frame height** during exchanges. Whole-city
  establishing shots are for the opening/ending only.
- Leave more room **in the direction of the blow** than behind it.
- Lens feel = danger feel: wide/low for the heavy blow, long lens for the
  technical exchange before it. Changing focal length is a story change.
- FOV discipline (from the shorts engine): keep 36–44° vertical for normal
  shots. Extreme jumps (45°→23°) read as broken unless the move is the point.

## Move catalog (specs, adapt numbers to 30 fps)

| Move | Spec | Use |
|---|---|---|
| **heroPushIn** | Low-angle push ±0.6 m over the shot, easeOutCubic, handheld breathing amplitude 0.008–0.01 (barely visible) | Hero intro, decision beats |
| **snapZoom** | FOV 39°→33° punch in ~0.22 s (comedic/reaction punch), subject stays fully framed | Discovery, "oh no" beat |
| **whipPan** | 0.22–0.28 s ease-in-out pan (+roll ≤0.035 rad) that lands dead-centre on the reacting character/subject. **Max one per scene.** | Attention transfer between two subjects |
| **dollyZoom (vertigo)** | Dolly back while FOV narrows 42°→31° so subject size stays locked; background warps. Dutch tilt ≤0.025 rad | Realisation, threat reveal |
| **orbit / bullet-time** | World slows (time-scale ~0.05) while camera orbits the head | The one held moment before impact |
| **run-with** | Camera tracks beside runner (yaw looking back at subject), foreground streaks past | Chases, escapes |
| **locked tripod** | No drift at all | Eerie calm after takeover; contrast with handheld acts |

Micro handheld: amplitude in pixels-equivalent, 0 = tripod, small = breathing,
large = running operator. Reserve shake for impacts (below), never constant.

## Cutting rules for action

- Exchange shots: **0.5–1.5 s**. Heavy single blow: 1–1.6 s. Quiet pictures: 2–4 s.
- Cut **on the movement**: next shot starts while the previous move is still
  going, same screen position. Cut on contact frames for hits.
- **Never two shots with nearly the same size and angle in a row.**
- Screen direction is law: left fighter enters from left. Cross the line only
  inside a camera move (orbit/whip), never with a blind cut.
- Stop following at the blow: let the thrown body leave frame, cut to the
  shot that catches it landing.
- Series of similar strikes: one angle per 2–3 blows, not one per blow.
- Tall (9:16) version is **reframed per shot from subject positions, never
  cropped** from wide. Keep faces/contacts out of the lowest fifth and the
  right edge (platform UI lives there).

## Impact frames, shake, slow motion

- **Impact frame**: 1–3 frames (34–70 ms) at the contact: light-then-colour /
  dark-then-colour / colour-only variants, cropped around both bodies,
  brush/speed strokes along the force direction. Few per film (single digits
  per 90 s in the reference) — each counts as a flash.
- **Flash safety**: never more than **3 large flashes/second**. Measure the
  exported MP4 (flash check), do not eyeball it.
- **Shake**: ~15 px for a good blow, ~26 px for a landing, direction =
  direction of force, fast decay. Impact frames already carry shake+push-in.
- **Slow motion**: only *before* a blow (e.g. 0.3× for 0.2 s), never during
  contact chaos. One slow beat per exchange maximum.

## Motion blur (scenery only)

Reference technique: scenery and performers render on separate layers; the
finish smears **scenery only** by camera speed (actors stay sharp), fast
limbs get sub-frame smear ghosts. Cheap three.js equivalents for us:
(a) ghost clones of fast limbs at ±1 frame with low opacity,
(b) Blender/compositor blur on the background pass (phase 2),
(c) whip-pan blur grade during the pan frames only.
A tracking shot along a wall needs the wall's depth passed to the blur or it
streaks at the wrong speed — note `qb` (wall depth) in the shot spec.

## Consequences and sound (the part most ports skip)

- The set answers the hit: cracks, craters, broken walls, dust — and **scars
  persist** into later shots. Damage is state, not decoration.
- Every hit sounds different: layer sharp transient + body thud + low boom +
  detail, from **real recordings** (now in `ASSETS_LIBRARY/audio/sfx/action-film/`,
  CC0 — see its LICENSES.txt). Air pulled away just before impact; music ducks
  under blows and goes silent in held-breath beats. Levels: mix ≈ −14 LUFS,
  true peak ≤ −1 dBTP, blows ≥3 dB above music.
- Effects come last and never cover the contact. Weak impact? Fix pose,
  timing, camera, sound — not more glow or particles.

## Staging-study method (from YTA)

To learn a reference's camera: rebuild its shot list as data — per shot:
time range, cut type (`cut` / `soft` / `whip` / `none`), keyframed
pos/look/FOV/roll, focus target, mood. Lens angles are **measured from the
reference's perspective lines**, not guessed. Rebuild timing/framing/moves
with our own characters; do not copy story, dialogue or designs.
`vendor/YTA/src/study/direction.ts` is the worked example format.

## Toon/ink option (from YTA, future style)

3D geometry shaded to read as 2D: lighting normal blended toward camera,
then a 4-stop ramp (deep/shade/base/light) across the camera-facing plane;
inverted-hull ink whose weight follows light (heavy in shadow, thin lit,
fades with distance); faces drawn as ink on the head sphere (eyes/brows/
mouth uniforms) so they slide with the head. Palette authored in OKLCH,
shadows cool with chroma kept, highlights warm. This is an optional style
track — our default remains smooth stylized 3D unless a film declares toon.

## Per-frame QA questions (from the action-film sheet check)

Where do I look first? Are both heads in frame? Do I see the contact? Which
way does the force go? Is there a reason for this angle? Do sizes/angles
alternate across the sheet? Watch at full speed with sound before shipping;
stills-only review misses timing and mix defects.
