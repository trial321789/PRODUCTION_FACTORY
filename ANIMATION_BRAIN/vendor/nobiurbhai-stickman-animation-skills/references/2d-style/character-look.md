# Character + world look — locked, high-quality 2D

## Characters (the 2D half) — LOCKED

- **Head:** big, round, white, slightly wider than tall, about half the whole figure. The head is the character — it carries the expression, the identity and the comedy. Never shrink it, never squash it, never crop it. Faces and heads stay pure white in every scene: scene light, tint and grade never touch the characters.
- **Outline:** thick near-black brown brush outline, about 6% of head width, heavier at the bottom. Never a thin flat line, never a wobbly sketch line. The outline is the single biggest difference between "clean" and "hand-drawn": a thin or wobbly outline reads as a sketch at once.
- **Face:** tall dark oval eyes by default; thick dashes for bored/sleepy/blink; white rings with dot pupil for shock; flat-lidded half eyes for angry/smug; `><` for laugh. Thick arched brows, always visible, sitting high on the forehead. Wide dark D-grin with a white tooth row; heavy wide frowns. No nose. Moustache sits under where the nose would be, never in the mouth. Beards start below the mouth.
- **Faces (16, locked):** neutral, grin, beam, smile, smugsmile, smirk, sly, bored, sleepy, stern, angry, shock, nervous, think, laugh, wink. Expressions are swaps, not morphs: a face change is a hard swap to another locked face, usually on a cut or on a 2–3 frame blink. There is no in-between.
- **Body:** pear-shaped pill body, one flat colour. One flat colour per character + one accent (red, blue, white, purple, stripes). No patterns except stripes.
- **Limbs:** chunky limbs, small dark hands, small dark foot ovals. Hands are small circles or simple mitten shapes when they need to hold something. No knees, no elbows, no fingers in detail.
- **Role by hat:** the hat IS the character design. Miner hat, top hat, bowler, red cap with "C", turban, tricorn, gold helmet with red plume, blue-grey helmet. Hats sit ON the crown (worn, not floating), brows always show under the brim. Same head + different hat = different character. Keep a hat sheet.
- **Master sheet (Claude output):** Claude draws the character sheet once per video: one hero, one antagonist, crowd variants, all 16 faces, all arm poses (hang, hip, wave, up, point, hold, holdUp, staff, chin, mouth, cross, thumb), the walk/run cycle (2 poses + bob). Same head, same limbs, same colours in every shot. Never redraw the hero per shot. A new cast is designed for every video — never reuse old characters from another video.
- **Crowd figures:** the same head + torso + limbs, smaller, in varied flat colours. No individual faces needed past the front rank. Extras: 3+ characters on screen in about 25% of frames.

## World (the 2D half) — detailed high-quality 2D illustration

- **Construction:** full 2D illustration with perspective (walls converge, roads narrow, tracks curve away), painted texture (stone blocks, wood planks, rock, grass, water), soft shadows under characters and objects, and depth of field (background hills/sky slightly soft, foreground sharp).
- **Locations in the seven videos:** stone castle + green valley (#01); mine tunnels + desert + wooden mine buildings (#02); amusement park + coaster + night sky + road (#03); cliff fortress + red-yurt camp + rain (#04); pirate ship + sea + storm (#05); pyramid + fire + dark tunnel (#06); Andean stone village + church + sea (#07).
- **Day/night:** every video uses light as a story tool. Day = saturated blue sky, bright sun. Night = deep blue, moon, lanterns, campfire, torchlight, lightning. The night scenes are where the "weird" beats happen (rain, bread smell, waves, burying the jar).
- **Depth of field:** backgrounds are slightly soft; the hero and the evidence (pan, jar, flake, loop) are sharp.
- **Weather and water:** rain streaks, wave wash, dust clouds, smoke, fire, steam — the world moves even when the characters don't. The 9.7-second bowl reveal in #04 has no people on screen at all: rain + pooling + springs do the moving.
- **Layers (Claude output, 6 layers):** sky/back (locked) → far background → midground/world → characters → foreground → captions (locked to screen). Foreground elements in every travelling shot: grass tufts, wall edges, ropes, railings, cannon barrels — things that slide past fast at the frame edge and sell the camera move.
- **Lighting presets per mood:** golden key + violet shadows for drama, moon-blue for explanation, warm stage, cold cell, fire orange.
- **One cutaway / mechanism shot per video:** a cross-section or mechanism view that shows how the thing works inside.

## Colour

- **Palette:** saturated natural colours — blue sky, green grass/fields, warm stone (tan/orange/brown), wood brown, sea blue. Bright overall, 4+ distinct hue families per frame, never a one-colour grade, nothing muted, nothing neon (except the loop's lights at night and the storm light in #05).
- **One accent per beat:** red hero (#01), gold (#02), red carpet + red cart (#03), red yurts (#04), red (#05), green jar (#06). The accent is the thing to look at. Everything else stays in the natural palette.
- **Captions stay white** in every lighting condition — the black outline is what keeps them readable over bright sky and dark tunnel alike.
- **White flashes:** 0–1 per video, only for literal light sources.

## Line, shading, layers

- **Characters:** thick brush outline, flat fills, no gradient, no shadow on the body. The character's shadow is cast ON THE GROUND (soft ellipse under the feet), not on the body.
- **World:** full shading in 2D — highlights, shadows, texture, reflections on water and metal, inked outlines on the world too. The contrast (flat character vs shaded world) is what makes the characters pop.
- **In-world signs/labels:** 3–6 per video that carry a joke or a fact ("OPENING TOMORROW", a box labelled "LAW", a mine sign). They are part of the world, drawn on the object, not floating captions.

## Hero-size gate (QA — measured by eye from the frame sheets)

| Shot type | Hero height (% of frame height) | Gate |
|---|---|---|
| Build beat (default) | 35–65% | PASS in range; under 25% = REJECT; over 80% = REJECT |
| Close-up | 60–70% | PASS in range |
| Face-only close-up | Face fills at most ~60% of frame width | Over that = REJECT (never a hat-only frame) |
| Opening establishing shot | Any size (world is the subject) | Allowed once, at the hook only |
| Final wide payoff shot | Any size (world is the subject) | Allowed once, at the payoff only |
| Every other shot | Under 25% | REJECT — camera too far |

What the originals actually show (by eye from the frame sheets, approximate): close-ups run 60–90% (faces fill the frame in #01 shot 6, #05 shot 23); medium shots run 35–65%; wide travelling and payoff shots drop to 10–25% — those wide shots are the reason a copy can end up with a tiny hero. v2 keeps the wide size ONLY in the two allowed shots above. In every build beat, if the hero is under 35%, move the camera closer — do not shrink the character to fit more world in.

## #07 standard (v3 — Toonimation, video 0umFEGJdJbk, 73.0 s, 10 shots)

By eye from the frame sheet of #07. This video sets the v3 character and
background standard — better than #01–06 in both, and the standard every
new build is judged against.

- **Character:** egg-shaped white head, wider at the bottom, about half
  the whole figure. Dark navy cap over the top of the head, red-yellow
  checkered headband, thick angled brows, small dark eyes, small frown
  mouth. Red rounded body with a checkered belt and a small checkered
  chest patch. Thin dark-purple stick arms and legs, small dark hands
  and feet. Hammer prop. One hero (the builder) plus three matching
  figures in white hats in one shot. Faces swap, never morph.
- **Character vs #01–06:** same big-head family, but the head is more
  egg-shaped (not a perfect circle), the face is often in 3/4 profile,
  the brows are thicker and more angled, and the body carries small
  pattern detail (checkered belt and patch) instead of one flat colour
  with nothing on it. The head stays pure white in every scene.
- **Hero size in #07 (by eye, approximate):** shot 1 ~70% (carving
  close-up); shot 3 ~15% (small figure at the wall — the wall is the
  subject); shot 5 ~30% (front figure of three walking); shot 6 ~45%
  (seated hero); shot 10 ~10% (tiny hero before the standing church —
  the final wide payoff, allowed). 6 of 10 shots have no character at
  all: the stone, the wall, the ship, the brick wall, the cracker
  device and the church carry those shots. That is the v3 object-shot
  exception — allowed only when the mechanism itself is the evidence.
- **Background:** painterly soft-shaded 2D world, softer than #01–06.
  Hazy grey mountains, terraced green hills, round soft trees, stone
  walls of irregular polygonal blocks with visible joints, dirt ground
  scattered with pebbles, clay pots, a wooden hut, a white-plaster
  church with peeling stains, arched windows and a bell tower,
  purple-pink sunset sky. Soft frontal light, neutral about 5000K,
  background slightly soft (shallow depth of field feel). Texture in
  every layer: stone joints, plaster stains, wood grain, pebbles, sky
  gradient. A background with no texture, no perspective or no light
  direction is a REJECT — it reads as a cheap low-quality cartoon at
  once.
- **Colour:** warm daylight, saturated blue sky, green hills, warm tan
  stone, red hero body, purple-pink sunset in the last shots. One
  accent per beat.

## What NOT to do

- Hand sketching, wobbly lines, thin flat outlines — this is the v1 failure. Clean vector shapes only.
- Flat-minimal backgrounds (blank colour, no texture, no perspective) — the world must feel like a place.
- Characters without outlines, or with thick cartoon outlines in the wrong place (the outline is thick on the head, about 6% of head width, heavier at the bottom).
- A rainbow of accent colours in one shot — one accent per beat.
- Squashing the head to fit the frame, or cropping the hero's head/hands/feet.
- Morphing faces. Faces swap.
- An object shot with no character and no mechanism — if there is no hero and no evidence object, the shot has no subject.
- A tiny hero in a build beat. If the hero is under 25%, the shot is rejected, whatever else is right about it.

## Detail standard — measured, from repos and decode (Part E)

Full detail rules live in `references/stickman-character-scenario.md`.
Summary of the measured values (from `artemnovitckii/claude-animation-skills`,
2,302 stars, stick-figure rig code):

- **Eyes:** spacing 0.072 from centre, radius 0.042 (wide eyes 1.3x),
  pupil 0.45x eye radius with a white highlight at 0.3x pupil radius.
  Blink closes the eye to 0.92 of its height.
- **Brows:** line at eye height − 0.07, width 0.03 each side, line width
  0.014, curved. Always visible, high on the forehead.
- **Mouth:** centre at head centre + 0.085 down. Smile arc radius 0.045;
  flat line 0.03 each side; frown arc 0.04; o ellipse 0.02 × 0.026;
  grin 0.058 wide × 0.042 high.
- **Limbs:** round-capped lines, width 0.028, 2-bone IK. Arm segments
  0.14 and 0.13; leg segments 0.155 and 0.155. Poses from the pose table
  (idle / handsUp / hips) — never freehand joints.
- **Hats:** bandana (red with white dots), sailor hat, captain hat. Hat
  sits ON the crown; brows show under the brim.
- **World detail:** stone block joints, wood grain, grass/leaf variation,
  water reflection, one light direction, sky gradient, dust/smoke/rain
  particles, foreground element in every travelling shot.
- **Character design is exactly the items listed above — nothing else. A frame that reads as a cheap low-quality cartoon (thin
  outline, small head, empty background, sketch lines) is a REJECT —
  add the missing detail from the master sheet and rebuild.
