# Stickman character + scenario — detail standard from repos and decode

This file is Part E. Character and scenario detail comes only from the
repos below and from the 7 decoded videos. Nothing here was invented:
every measurement names its source. The character is exactly: a big
round white head, dot eyes, a line mouth, stick limbs, a flat-colour
body and a hat. That is the whole character — nothing else is added.

## Repos used (owner/repo, stars read from the GitHub API 2026-12-09)

| Repo | Stars | What was taken |
|---|---|---|
| `kaomei/stickman-video-director` | **10,743**, MIT | Character/scenario direction, quality gates, audio library moods, reference frames |
| `artemnovitckii/claude-animation-skills` | **2,302** | `stick-figure` rig measurements (chars.js), faces, poses, IK, world drawing (env.js) |
| `iart-ai/motion-skills` | **2,823** | Character sheet method, anchor points, poses that read |

Full repo table: `references/repo-sources.md`. No other repo was used.
Low-star stickman repos found and NOT used: `filippocalippo/StykAnimate-App`
1,648 stars, `CryptoYuyyy02/stickman-video-director` 262, `phucnguyentvp1/frameweaver`
127, `krishnagoswami52/stickman-skill` 94, a StickMan repo by owner stanislawfortonski, 92 stars,
`ahmadaryanto/stickman-story` 82, `saiedpod-bot/Stickman-Studio` 67.

## Character — measured rig (from `artemnovitckii/claude-animation-skills`, stick-figure chars.js)

All numbers below are read from that file's drawing code (units are
fractions of the character's scale, head radius = hr):

- **Head:** circle, fill `#f6f2ea` (warm white), shading arc `#dcd5ca`
  on one side. Head radius hr; eyes sit at eye height `hy - 0.005`.
- **Outline (ink):** `#221c22`, line width 0.015–0.017 of scale for face
  lines, limb width **0.028**. Line caps and joins round. Never a wobbly
  sketch line — every line is one smooth stroke.
- **Eyes:** eye spacing **0.072** from centre (each eye at `hx ± 0.072`),
  eye radius **0.042** by default. Wide eyes: radius **× 1.3**. Pupil
  radius **0.45 × eye radius**, pupil offset by look direction
  **0.45 × eye radius**, with a white highlight **0.3 × pupil radius**
  at the pupil's upper-left. Blink closes the eye to **0.92** of its
  height (a blink is a vertical squash, never a redrawn eye).
- **Eye kinds (from the code):** normal, squint (two angled lines),
  happy (upward arc), spiral (14-step spiral, rotates with time), x
  (two crossed lines), wide (1.3x radius), smug / half (lid covers
  the eye, one straight line across). Left and right eyes can differ
  (eyesL / eyesR) — one narrowed eye + one dot eye reads as sly.
- **Brows:** brow line at eye height **− 0.07**, raised by browUp × 0.03;
  brow angle by browAng; brow width **0.03** each side, line width
  **0.014**, curved (quadratic). Brows always visible, sitting high on
  the forehead. One brow can lift alone (browOne) for doubt.
- **Mouth:** mouth centre at head centre + **0.085** down. Line width
  **0.014**. Kinds (from the code, with sizes): smile (arc radius
  0.045), flat (straight line 0.03 each side), frown (arc radius 0.04),
  smirk (curved line, one end up 0.02), o (ellipse 0.02 × 0.026, dark
  fill), grin (wide shape 0.058 wide, 0.042 high, dark red fill with
  white tooth row and tongue), teeth (rectangle 0.06 × 0.045, white
  fill, vertical tooth lines every 0.017).
- **Head tilt and turn:** head rotates by headTilt; face turns by
  `turn × 0.06` sideways. The whole face (eyes, brows, mouth) moves
  with the turn — never draw the face straight on a turned head.
- **Hats (from the code):** bandana (red `#d8312b` with white dots),
  sailor hat, captain hat. A hat sits ON the crown; brows always show
  under the brim. The hat is the character's identity — same head +
  different hat = different character.
- **Limbs:** two-segment arms and legs, drawn as round-capped lines,
  limb width **0.028**. Arm segments 0.14 and 0.13 (× arm length);
  leg segments 0.155 and 0.155. Elbow/knee bend comes from a 2-bone
  IK solve (angles computed from shoulder-to-hand distance), not from
  freehand joints.
- **Common poses (angle pairs, from the code):**
  idle — arms [0.3, −0.1], legs [0.1, −0.04];
  handsUp — arms [2.5, 0.3], legs [0.2, −0.1];
  hips — arms [0.9, −2.2], legs [0.14, −0.04].
  A pose is a set of joint angles, reused exactly — never re-posed
  freehand per shot.
- **Hands:** rounded mitt + thumb (from `iart-ai/motion-skills`
  character reference). Never a polygon hand. Hands attach at the
  arm's end point, computed from the arm angles — never placed by eye.
- **Walk / run:** legs alternate + body bobs (squash on each step);
  6–8 frames per step walking, 4–5 frames per step running, body
  leaning forward when running (from the decode + the rig's leg
  angles). If the body moves without the legs, it is broken.

## Character — design-once sheet (from `iart-ai/motion-skills`, character reference)

- **Design it once, alone, before the scenes.** Render the character
  by itself in every expression and pose the storyboard needs. Look at
  that one sheet and fix it there. A character problem found inside the
  full film costs a whole re-render per attempt; found on the sheet it
  costs one still.
- **Write the character as one function with options** (head, eyes,
  mouth, look direction, rotation, sway) so every scene draws the same
  person. Same head, same limbs, same colours in every shot.
- **Anchor points:** expose the places props attach to (mouth, hands,
  feet) as functions of the character's position, size and rotation.
  Place props from those anchors. Hard-coded coordinates drift the
  moment the character moves, and the prop ends up nowhere near the
  hand or mouth.
- **Poses that read:** pick the camera angle that makes the pose
  unmistakable. Every head sits on a neck or shoulders — a gap between
  head and body reads as a floating head.
- **Draw back to front:** back hair, body, neck, face, front hair, then
  anything held in front.
- **Hair:** a few curved, tapering strands of different lengths leaning
  together read as hair; evenly spaced identical spikes read as a crown.
- **Tell characters apart** by hair, glasses, hat and what they hold —
  not by facial detail. (One repo line about telling people apart by
  body colour is NOT used here: the character's body is one flat colour.)

## Character — the 16 locked faces (from the decode of the 6 videos)

neutral, grin, beam, smile, smugsmile, smirk, sly, bored, sleepy, stern,
angry, shock, nervous, think, laugh, wink. Each face is eyes + brows +
mouth, specified on the master sheet with the measurements above. A face
change is a hard swap — never a morph. Expression changes every
0.3–0.8 s in the reference style (darting eyes, mouth flaps on quoted
lines). A face that drifts between two expressions is a reject.

## Character detail standard (what "detailed" means here)

Detail is measured, not vibes. A character frame passes only if it has
ALL of these:

1. Head shape: big, round, white, slightly wider than tall, about half
   the whole figure. Outline thick near-black brown brush, about **6% of
   head width**, heavier at the bottom.
2. Eyes with the measured spacing and radius above (0.072 spacing,
   0.042 radius), pupils with highlights, brows visible above them.
3. Mouth from the measured set above (not a random line).
4. Hat on the crown, brows showing under the brim.
5. Limbs as round-capped lines at width 0.028, with the pose angles
   from the pose table — no freehand joints, no floating hands.
6. Body: pear-shaped pill body, one flat colour + one accent colour.
   Flat fills, no gradient on the body, no sketch lines.
7. Shadow: a soft contact shadow under the feet, on the ground — never
   shading painted on the body.
8. The same character in every shot: same head, same outline weight,
   same colours. Any drift is a reject.

Missing any one of these = low-detail cartoon = **REJECT**. Add the
missing detail from the master sheet and rebuild the frame.

## Scenario / world — detail standard (from the 7 decoded videos)

The world is a detailed high-quality 2D illustration. Detail is
measured per layer. Every scenario must have ALL of these:

- **Perspective:** walls converge, roads narrow, tracks curve away,
  deck floor in perspective (vanishing point). Flat front-on walls
  with no perspective read as a stage backdrop — reject.
- **Texture, drawn in:** stone blocks with visible joints; wood planks
  with grain lines; rock with cracks; grass and leaves in varied
  shapes (not one repeated tuft); water with reflection lines.
  (From the decode: stone blocks, wood planks, rock, grass, water.)
- **Shadow and light:** soft shadows under characters and objects;
  light has one direction per scene; background slightly soft, hero
  and evidence sharp. Warm sunlight against deep navy-blue shadows,
  never pure black.
- **Sky and distance:** far mountains / hills with haze, sky gradient
  (from the repo world code: sky `#3ea6ee` at top to `#c9ecfb` at the
  horizon; sea palette `#7fd3e0`, `#18a3c0`, `#0d7fa6`). A flat single
  colour sky is a reject.
- **Living environment:** rain streaks, wave wash, dust clouds, smoke,
  fire, steam — the world moves even when the characters do not. The
  bowl reveal in video #04 has no people on screen at all: rain +
  pooling + springs do the moving.
- **Foreground:** grass tufts, wall edges, ropes, railings, cannon
  barrels — things that slide past fast at the frame edge and sell the
  camera move. Every travelling shot needs at least one foreground
  element.
- **One accent colour per beat.** Everything else stays in the world's
  natural palette.
- **3–6 in-world signs or labels per video** that carry a joke or a fact.

Forbidden in a scenario: flat-minimal background, empty solid-colour
background, low-quality cartoon background (one flat colour + one
wobbly line), a world with no perspective, a world with no foreground.

## Scenario reference frames (from `kaomei/stickman-video-director`, 10,743 stars)

In `assets/stickman-frames/` (real frames from that repo, compressed):

| Frame | What it shows | Use it for |
|---|---|---|
| `attic.jpg` | Attic interior, warm light, detailed room | Indoor scenario detail: light direction, clutter, texture |
| `courtyard.jpg` | Courtyard, open sky, buildings | Outdoor scenario: perspective, sky gradient, architecture |
| `kitchen.jpg` | Kitchen interior | Indoor scenario: props, light, lived-in detail |
| `coastal-courier-style.jpg` | Coastal scene | Sea/coast scenario: water, horizon, palette |
| `mountain-workshop-style.jpg` | Mountain workshop | Workshop scenario: tools, wood, mountain backdrop |
| `shop-full-body.jpg` | Full-body character in a shop | Character scale in a detailed world: hero height vs. room |

These frames are reference only — study the detail level, do not copy
their characters or stories. The repo's rubber-hose style (thin-line
two-tuft hero, 1930s ink-and-paint scenery) and its B8 approved
standard are the drawing-lock examples: one selection fixes the shared
drawing family for every character in a video.

## Detail QA gate (add to the delivery check)

- [ ] Character: all 8 items of the character detail standard above
      are present in every frame. Any missing item = REJECT.
- [ ] Scenario: all 8 items of the world detail standard above are
      present in every scene. Any missing item = REJECT.
- [ ] Lines are smooth, even vector shapes. No wobbly sketch lines.
- [ ] No low-quality cartoon look: if a frame reads as a cheap cartoon
      (thin outline, small head, empty background, sketch lines), it is
      a REJECT — add detail from the master sheet and the world spec,
      then rebuild.
- [ ] The frame is checked against the reference frame sheets in
      `assets/frame-sheets/` and the stickman frames in
      `assets/stickman-frames/`. A shot skipped in checking is how a bad
      shot ships.

## #07 standard (v3 — Toonimation, video 0umFEGJdJbk)

By eye from the frame sheet of #07, the video that sets the v3
character and background standard.

- **Character:** egg-shaped white head, wider at the bottom, about half
  the whole figure. Dark navy cap over the top of the head, red-yellow
  checkered headband, thick angled brows, small dark eyes, small frown
  mouth. Red rounded body with a checkered belt and a small checkered
  chest patch. Thin dark-purple stick arms and legs, small dark hands
  and feet. Hammer prop. Three matching figures in white hats in one
  shot. Faces swap, never morph. No extra items on the character beyond
  head, eyes, brows, mouth, limbs, body, hat and the hammer prop.
- **Character vs the repo rig:** the repo rig values (eye spacing
  0.072, eye radius 0.042, limb width 0.028, pose angles) still govern
  the drawing. #07 adds: the head is egg-shaped rather than a perfect
  circle; the face is often in 3/4 profile; the brows are thicker and
  more angled; the body carries small pattern detail (checkered belt
  and patch) instead of one flat colour with nothing on it.
- **Background:** painterly soft-shaded 2D world. Hazy grey mountains,
  terraced green hills, round soft trees, stone walls of irregular
  polygonal blocks with visible joints, dirt ground scattered with
  pebbles, clay pots, a wooden hut, a white-plaster church with peeling
  stains, arched windows and a bell tower, purple-pink sunset sky. Soft
  frontal light, neutral about 5000K, background slightly soft. Texture
  in every layer: stone joints, plaster stains, wood grain, pebbles,
  sky gradient. One light direction per scene.
- **Object shots (v3 exception, from #07):** 6 of 10 shots have no
  character — the stone joints, the wall, the ship, the brick wall, the
  cracker device and the church. Each one is allowed because the object
  itself is the evidence the narration names. The hook (shot 1, hero
  ~70%) and the payoff (shot 10, tiny hero before the standing church)
  still have the hero. A shot with no character AND no evidence object
  has no subject — that is a REJECT.
