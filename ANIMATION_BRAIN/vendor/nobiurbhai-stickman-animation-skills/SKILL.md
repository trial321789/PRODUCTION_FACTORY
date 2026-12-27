---
name: stickman-animation-skills
description: Make a RicksClips3000-style high-quality 2D explainer Short (1080x1920, 60-75 s) with clean 2D characters, a detailed 2D world, one continuous moving camera, word-by-word captions and scene-matched SFX. Use for a Short in this style, a breakdown of one of the seven decoded videos, camera direction, or the full build from script to finished frames.
---

# Claude Stickman Animation Skills — Ricks Clips style 2D + reference camera

> **This is one unified skill with five parts. Use all of them.**
>
> - **Part A — the 7 decoded videos.** RicksClips3000-style high-quality 2D Shorts,
>   breakdowns with character included: `references/breakdowns/01–07/report.md`,
>   original frame sheets in `assets/frame-sheets/01–07/`, look/story/captions in
>   `references/2d-style/`. This part says *what* to make and *what it looks like*.
> - **Part B — the camera skill from the two reference videos.** The only camera
>   rules in this skill: `references/camera/camera-recipes.md`,
>   `references/camera/camera-evidence.md`, `references/camera/camera-qa-gates.md`,
>   `templates/camera-shot-plan.md`. This part says *how the camera moves* — and
>   Part A follows it exactly. Where Part A and Part B ever disagree on camera,
>   Part B wins.
> - **Part C — the Zack camera from online + GitHub research.**
>   `references/camera/zack-camera-github.md`: measured studies of his Shorts
>   (99% of shots moving on the first frame, median shot 1.4 s, 61% push/pull
>   at 1.8x) and camera rules taken from three 2000+ star repos only — no
>   Zack-named repo over 2000 stars exists, and the file says so honestly.
>   Where Part B and Part C disagree, the stricter rule wins.
> - **Part D — SFX by scene.** `references/sfx-by-scene.md`: every sound
>   picked by its scene, timed to the frame, under the voice — with the
>   measured candidate counts kept separate from verified sounds.
> - **Credits — where everything was collected from, with credit:** `references/credits.md` (also `CREDITS.md` at the plugin root).
>
> - **Part E — stickman character + scenario detail.**
>   `references/stickman-character-scenario.md`: measured rig values from
>   2000+ star repos (eye spacing 0.072, eye radius 0.042, limb width
>   0.028, hats, poses, IK) and the world detail standard, with reference
>   frames in `assets/stickman-frames/`. The character is exactly: a big
>   round white head, dot eyes, a line mouth, stick limbs, a flat-colour
>   body and a hat — nothing else.

> **What this skill makes:** a 60–75 second vertical explainer Short that looks and moves like the decoded reference videos — clean vector 2D characters with big round white heads inside a detailed, textured, high-quality 2D world, a camera that never stops and re-composes every ~2 seconds, word-by-word captions, and a hook → Problem → "But it gets weirder" → twist → payoff story.
>
> **What it does NOT make:** a slideshow of stills with a slow zoom, a hand-drawn sketch look, a flat-minimal background, a video where the hero is a tiny figure, a static tripod video, or a cartoon with no camera movement. If the camera stops, if the hero is under 25% of frame height in a build beat, if the lines wobble like a sketch, or if the captions pile up — it is wrong. Start over.
>
> **How it is made:** Claude itself makes everything with its own model. Claude outputs the character sheet (exact vector shapes, colours, proportions), the world (detailed 2D illustration spec, layer by layer), the camera flight (keyframe table with values), the captions (word-timed), and the sound plan. There is no step that sends the user to another app or tool. If a step cannot be done by Claude in this session, say so plainly instead of naming an outside app.

## Why v2 exists (what v1 got wrong)

1. **v1 looked hand-drawn.** Its workflow told the maker to sketch characters by hand frame by frame. Hand sketching always wobbles. v2 forbids sketching: characters and world are clean vector shapes with smooth, even outlines, built once and reused.
2. **v1 made the hero too small.** Its framing rule was written down but never enforced in the workflow. v2 makes hero size a QA gate on every shot: build beat 35–65% of frame height, close-up 60–70%, under 25% in a build beat is a REJECT.
3. **v1 felt like a slideshow.** Its camera rule was "one slow push-in per shot" with shots as long as 32 seconds. The reference camera does the opposite: a new composition every ~2.1 seconds inside one continuous flight, a fast eased move (0.3–0.6 s) into each composition, then a slow drift. v2 uses the reference camera rules only — see `references/camera/camera-recipes.md`.

## Why v3 exists (what v2 got wrong)

1. **v2 captions were too big.** v2 allowed 1–3 words per label and big styled words in the caption band, so a 3-word label at 46 px filled most of the frame width. Video #07 (Toonimation, 0umFEGJdJbk) sets the new standard, measured: max 2 words per label (121 one-word, 19 two-word, 0 three-word in 140 labels), line height cap 5.0% of frame height (54 px on the 608 canvas), typical 3.5–4.5%, and NO styled word in the caption band at all — the only big text is two object-following counters. Honest note: #07's measured mean (45.4 px) is NOT smaller than #01–06 (37.6–48.5 px); the small clean read comes from the 2-word cap and the empty caption band, and that is what v3 enforces. See `references/2d-style/captions-sound.md` and Gate J.
2. **v2 character and background were not good enough.** #07 shows the better standard: an egg-shaped white head with a navy cap and a checkered headband, checkered belt and chest patch, dark-purple stick limbs, a hammer prop — and a painterly soft-shaded world (hazy mountains, terraced hills, polygonal stone blocks with joints, plaster stains, pebbles, sunset sky). v3 adds that character and background spec to `references/2d-style/character-look.md` and `references/stickman-character-scenario.md`.
3. **v2 forbade every shot without a character.** #07 has 6 of 10 shots with no character at all — the stone, the wall, the ship, the brick wall, the cracker device and the church ARE the subject there. v3 allows object shots, but only when the mechanism itself is the evidence; the hook and the payoff human beats still have the hero. See the object-shot exception in rule 3 and Gate C.

## The look (locked)

- **Characters:** clean vector 2D. Big round white head, slightly wider than tall, head about half the whole figure — never a small head on a long body. Thick near-black brown brush outline, about 6% of head width, heavier at the bottom, never a thin flat line and never a wobbly sketch line. Pear-shaped pill body, one flat colour. Chunky limbs, small dark hands, small dark foot ovals. Tall dark oval eyes by default; thick dash eyes for bored/sleepy; white ring with dot pupil for shock; flat-lidded half eyes for angry/smug; `><` for laugh. Thick arched brows, always visible, sitting high on the forehead. Wide dark D-grin with a white tooth row; heavy wide frowns. Hats sit ON the crown, brows always show under the brim. Faces never morph — an expression change is a hard swap to one of the 16 locked faces (neutral, grin, beam, smile, smugsmile, smirk, sly, bored, sleepy, stern, angry, shock, nervous, think, laugh, wink).
- **World:** detailed high-quality 2D illustration. Perspective (walls converge, roads narrow, tracks curve away), painted texture (stone blocks, wood planks, rock, grass, water), soft shadows under characters and objects, depth of field (background slightly soft, hero and evidence sharp), weather and water that move (rain, waves, dust, smoke, fire, steam). Flat-minimal backgrounds are forbidden — the world must feel like a place. #07 sets the background standard: painterly soft-shaded world, hazy mountains, terraced hills, polygonal stone blocks with joints, plaster stains, pebbles, sunset sky — texture in every layer, never a flat wash. The characters stay pure white in every scene: scene light and tint never touch the character faces.
- **Colour:** saturated natural colours, bright overall, 4+ distinct hue families per frame, one accent colour per beat. Warm sunlight against deep navy-blue shadows, never pure black. 3–6 in-world signs or labels per video that carry a joke or a fact.
- **Motion, every frame:** something moves in every frame. The longest still moment in the reference style is under 0.5 seconds. Every shot stacks at least 4 of these 7 layers: (A) story action, (B) face — expression change every 0.3–0.8 s, darting eyes, mouth flaps on quoted lines, (C) body idle — sway, fidget, props moving, (D) reactors — others laugh, lean in, walk in, fall over, (E) props and effects — sparks, glints, smoke, pours, glow-ups, (F) living environment — water, weather, flames, clocks, birds, crowds, (G) parallax — the camera glides past foreground objects. A shot with fewer than 4 layers is unfinished.

## The 13 golden rules

1. **One continuous camera flight, zero stillness.** The camera moves from frame 1. A new composition every ~2.1 seconds, via camera moves, not cuts. Hard cuts: at most 2 per video, on a word onset. Dead hold max 0.35 s. No fully static hold of 4 frames or more. If the camera stops for no reason, the video is dead.
2. **Fast move, then drift.** Every new composition starts with a fast eased move (0.3–0.6 s), then a slow drift with a little roll. No slow straight-line moves, no parking. A simple emphasis move is 0.55–0.95 s; a snap reframe 0.35–0.60 s; a normal reframe 0.25–0.6 s. Reject a simple dolly or punch-in over 1.2 s, a complex reveal over 1.6 s, any dead hold over 0.35 s, any single move longer than 2.5 s.
3. **Hero size is law.** Build beat: hero 35–65% of frame height. Close-up: 60–70%. Under 25% in a build beat = REJECT (camera too far). Over 80% in a build beat = REJECT (context lost). A face fills at most ~60% of frame width — never a hat-only frame. Under 25% is allowed in exactly two places: the opening establishing shot and the final wide payoff shot, and nowhere else. Object shots with no character are allowed only when the mechanism itself is the evidence (the stone, the wall, the ship, the cracker device in #07) — and the hook and the payoff human beats still have the hero.
4. **Alternate scale: macro → wide → face.** Never two medium shots in a row. No shot without a character in it — or a macro of the prop the narrator names, which then pulls back to a character, or a mechanism shot where the object itself is the evidence (#07: the stone, the wall, the ship, the cracker device). No long empty establishing shots.
5. **Every clause is a camera destination.** Move start = trigger word (2–4 frames before it). Move settle = part name or result word. Hold after settle = micro-motion only (0.15–0.35% drift per frame). A meaningful visual change lands every 1.5–2.5 seconds. Shot every 2–4 s (average ~2.3 s); about 6 moves per 10 s; camera moving in at least 65% of frames.
6. **Characters move with their bodies, not just their mouths.** Walk = legs alternate + body bobs (squash on each step). Every big action has anticipation (wind-up, 4–6 frames) then a fast strike (2–4 frames). Faces swap expressions — they never morph. If a character slides across the frame without leg movement, it is broken.
7. **Hands do the explaining.** Every claim is shown as a hand action in close-up (digging, counting, smashing, pouring, wrapping). The face reacts above the hands.
8. **The still hero.** When everyone panics, the hero stands still, arms at sides. Stillness after motion is the strongest reaction in this style.
9. **Captions are law (v3):** one word at a time, 2 words max, never 3, white with a black outline, centred near y=1250 of 1920, popping 88→100% on the spoken word, bottom-centre, hard in and out. Line height cap 5.0% of frame height (54 px on the 608 canvas; 96 px on the 1920 canvas), typical 3.5–4.5%. NO styled word in the caption band — big numbers live on the object they count, never in the caption band. Never let text pile up.
10. **No outside step, no hand sketch.** Claude produces every asset in this session (character sheet, world spec, camera keyframe table, caption timing, sound plan). Hand-sketching is forbidden. The finished frames are judged against the reference frame sheets before delivery.
11. **Detail is law, not decoration.** Character and world must both pass
    the detail standard in `references/stickman-character-scenario.md`:
    measured eyes/brows/mouth, hat on the crown, pose angles from the
    pose table, stone joints, wood grain, grass variation, water
    reflection, one light direction, sky gradient, living weather. A
    frame that reads as a cheap low-quality cartoon (thin outline, small
    head, empty background, sketch lines) is a REJECT — add the missing
    detail from the master sheet and rebuild. Character design is exactly
    the items listed above — nothing else.
12. **SFX by scene, never by habit.** Every sound comes from
    `references/sfx-by-scene.md`: ding on reveals, pop on caption pops,
    whoosh on camera moves, hit on impacts, silence where nothing
    changes. The same whoosh on every caption is forbidden. SFX under
    the voice (gain about 0.38), music about 20 dB under the voice,
    master about -14 LUFS.
13. **Strictest camera wins.** Part B, Part C and the repo camera rules
    all govern the camera. Where they disagree, the stricter rule wins:
    dead hold max 0.35 s, composition 1.4–3 s, new camera phase every
    0.65–0.9 s, hard cuts at most 2 per video (0 is better).

## Workflow — Claude-native (Claude produces every output below)

### 0. Pick the topic and verify the mechanism
Find the real mechanism (how it actually works, with real numbers and real names). Write a verified brief: the hook fact, the "But" turn, the twist fact, the payoff fact. A wrong mechanism is a wrong video — no camera move can save it. The twist must be a visual fact (flat gold flakes, a teardrop loop, a hidden farm, a planted jar), not an opinion. Output: a one-page brief, shown to the user before anything is drawn.

### 1. Script (show it to the user before building)
- 100–135 words, 60–75 s, about 4 words per second, zero pauses. Use `templates/script-template.md`.
- Sentence 1: a paradox, subject named in the first 3 words, absurd image + a number. No title, no "Did you know".
- Rapid escalation: two or three details that make the situation sound impossible. Then the pivot. The twist lands in the last second and loops the video.
- "But it gets weirder" at ~10–15 s. One rule with a consequence in the middle (nobody touches it → someone reaches → slap / rain = death). Most surprising fact in the last shot. No "follow/subscribe" line.
- Write the caption words as you write the script — captions ARE the script, word for word. Output: script + word timing table (every word with its time).

### 2. Shot plan (show it to the user before building)
- Use `templates/shot-plan-template.md`. One row per shot: time, words, setting, character action, face, hero height %, camera move (reference recipe name + duration in seconds), transition, framing.
- Plan a new composition every ~2.1 s. Alternate macro → wide → face. Never two medium shots in a row. Every shot gets exactly one camera move from `references/camera/camera-recipes.md`, with its duration inside the recipe's range. Every shot lists at least 4 motion layers (A–G).
- Mark the one static moment (if any, max 0.35 s) and the one shake moment (if any) with their reason. No reason = no static, no shake.
- Output: the full shot-plan table, with a hero-height % in every row.

### 3. Characters — freeze the master sheet first (Claude output)
- Claude outputs the character sheet (`templates/character-sheet-template.md`): one hero, one antagonist, crowd variants. Same head, same limbs, same colours in every shot. Never redraw the hero per shot.
- The sheet lists, for each character: head shape and size (wider than tall, about half the figure), outline weight (~6% of head width), eye set, brow set, mouth set, the 16 locked faces, body shape, limb shapes, hat (sits on the crown), and the walk/run cycle (2 poses + bob).
- Hands: the hand poses the story needs (point, hold, pour, smash, count, wrap, slap) specified on the sheet before any frame is made.

### 4. World — Claude outputs the world spec (2D illustration)
- Claude outputs the world spec layer by layer: sky/back, far background, midground, hero layer, foreground, caption layer. Each layer lists its shapes, colours, textures, shadows and light — perspective, texture, shadow and depth all drawn in 2D, clean vector shapes, no sketch lines.
- One accent colour per beat. Everything else stays in the world's natural palette. Day = saturated blue sky, bright sun. Night = deep blue, moon, lanterns, campfire, torchlight, lightning.
- Foreground elements in every travelling shot: grass tufts, wall edges, ropes, railings, cannon barrels — things that slide past fast at the frame edge and sell the camera move.

### 5. Camera — Claude outputs the keyframe table
- Claude outputs the camera keyframe table (`templates/camera-keyframe-template.md`): for every move, start time, end time, recipe name, start and end framing, easing, and the word it lands on. Camera, look target and focus target are keyframed together, from the word timings.
- Ease every move (fast start, strong travel, short settle). Arrive 2–4 frames before the noun. Payoffs land on the word or 0–9 frames after. 2–4% overshoot on mechanical locks. Motion blur shutter about 0.35–0.5 for fast moves. Hold creep 0.15–0.35% per frame.
- Dolly-zoom: at least once per video, at most twice, 0.7–1.1 s, hero height change under ~8%, physical camera move with focal change in the opposite direction, keyframed together.
- Anti-slideshow rule (hard gate): a camera move over a frozen scene is forbidden. Every camera move must happen while the subject or a part is also moving (layer A or E at minimum). A still image with a slow zoom is a slideshow, not a video — reject it.

### 6. Captions + sound — Claude outputs the timed plan
- Captions: one word at a time (2 words max, never 3), white, black outline, centred near y=1250 of 1920, 88→100% pop on the word. Line height cap 5.0% (54 px on the 608 canvas; 96 px on the 1920 canvas), typical 3.5–4.5%. No styled word in the caption band. Output: the caption timing table (word, time in, time out).
- Voice: the narration is recorded by the user, or spoken by a voice the user already has. Voice first, captions timed to the voice — never the other way round.
- SFX: pick every sound from `references/sfx-by-scene.md` (Part D) — about 8 hits per 10 seconds, one sound per visible trigger, timed to the frame, under the voice. Whooshes on camera moves, dings on reveals and numbers, pops on caption pops, hits on impacts. Music bed, if used, sits about 20 dB under the voice and shifts mood at the twist. Final master about -14 LUFS. Output: the SFX table (time, sound, on-screen trigger).

### 7. Frames + self-check before delivery (use `templates/checklist.md`)
- Claude produces the frames (or the complete frame-by-frame build plan with every frame specified) and checks every frame against the reference frame sheets in `assets/frame-sheets/`.
- Check every shot: camera moving from frame 1? New composition every ~2.1 s? Hero 35–65% in build beats, 60–70% in close-ups, never under 25% except the two allowed wides? Lines clean vector, not sketch? Character and world pass the detail standard in `references/stickman-character-scenario.md` (measured eyes/brows/mouth, pose angles, stone joints, wood grain, sky gradient, living weather) — low-detail cartoon look is a REJECT? SFX all from `references/sfx-by-scene.md`, one sound per trigger, under the voice? At least 4 motion layers? Faces swapped, not morphed? Legs moving whenever the body moves? Captions one word at a time, never piled? One move per shot, inside its recipe duration? Static/shake used at most once each, with a reason? Payoff in the last shot? No outside-app step anywhere in the build? Character design contains only the listed items (head, eyes, mouth, limbs, body, hat)?
- Render one still from the middle of EVERY shot and check the whole contact sheet. A shot skipped in checking is how a bad shot ships.

## What the numbers say (measured from the 7 decoded videos + the 2 reference videos)

- Duration 61.1–74.4 s, mean 66.8 s (7 videos). Shots (detector hard cuts) 9–30, mean 18.0 (126 total). Compositions change about every 2.1 s inside one continuous flight (independent frame-by-frame study of the same channel: camera moving on 83% of frames, 96.6% of frames have motion, longest still under 0.5 s).
- Reference videos: 69L18XqgIqc — 70.7 s, 1 detector shot / 1 scene / 1 camera setup, confidence 0.648, styled text ×1, text labels ×186, voice + 31 SFX, 26 SFX on text/sticker pops. e_6l6FkDKLQ — 69.5 s, 2 shots / 1 scene / 2 camera setups, confidence 0.844, subtitles only, 9 SFX (unconfirmed).
- Captions: 99–179 word labels per video (mean 133.8); white text + near-black outline (2–3 px), no box; mean line height 3.4–4.4% of frame height. #07 (Toonimation): 140 labels, mean line height 4.2% (45.4 px), median 4.26% (46 px); 121 one-word, 19 two-word, 0 three-word; only 2 styled texts, both object text; counters "12" 132 px and "00" 108 px follow their objects. v3 caption cap (Gate J): max 2 words, line height max 5.0%.
- Transitions (detector, 6 videos): dissolve ×17, zoom ×5, jump cut ×3, blur ×1, flash ×1, whip pan ×1 (28 labelled; the rest are hard cuts). #07 adds flash ×1 (into shot 2) and wipe ×1 (into shot 9). Reference style rule: hard cuts at most 2 per video — compositions change by camera moves and moving dissolves (6–10 frames, both sides moving the same way), not by cuts.
- SFX candidates 73–95 per video (unconfirmed signal counts); music measured by the tool in 1 of 6 videos only — the independent study of the same channel finds a music bed about 20 dB under the voice in its videos, so treat the tool's "no music" as a measurement gap, not a fact.
- Full numbers: `references/2d-style/style-bible.md` and `references/breakdowns/`.
- Zack studies (Part C): 99% of shots moving on the first frame (2,046 shots / 104 Shorts); median shot 1.4 s; 61% push/pull at about 1.8x per shot; new view about every 3 s; hard cuts 0–6 per minute, 6 of 10 Shorts with none; pace 2.76 words/second; median 82 words / 31 s; "But" at 10.3 s in 68% of scripts; 0 follow asks in 119 scripts; music about 19 LU under the voice.
- GitHub repos used (Part C + Part E, stars read from the API 2026-12-09): kaomei/stickman-video-director 10,743 stars (MIT); iart-ai/motion-skills 2,823 stars; artemnovitckii/claude-animation-skills 2,302 stars. No Zack-named repo over 2000 stars was found (best: 137 stars) — see `references/repo-sources.md`.
- SFX candidates (Part D, unconfirmed signal counts): 6 videos — whoosh 177, ding 99, pop 68, hit 12 (507 total, 151 unclassified); 13 Zack Shorts — whoosh 54, ding 21, pop 14, hit 1 (90 total, mean 6.9 per video).

## Read these first

| File | What it teaches |
|---|---|
| `references/camera/camera-recipes.md` | **Part B — the only camera rules.** Rig, speed gates, 14 move recipes, dolly-zoom, timing law, easing, composition, anti-slideshow rule |
| `references/camera/camera-evidence.md` | **Part B — proof.** What the two decoded reference videos actually measured, and how to read their frame sheets |
| `references/camera/camera-qa-gates.md` | **Part B — pass/fail.** Run it before calling any camera plan done |
| `references/camera/zack-camera-github.md` | **Part C — Zack camera.** Online studies + camera from three 2000+ star repos, strictest-wins rule |
| `references/sfx-by-scene.md` | **Part D — SFX.** Every sound by scene, timed to the frame, under the voice |
| `references/stickman-character-scenario.md` | **Part E — detail.** Measured character rig + world detail standard + detail QA gate |
| `references/repo-sources.md` | **Sources.** Every repo used with star counts, and every repo checked and excluded |
| `references/2d-style/style-bible.md` | **Part A — the numbers.** The measured style profile behind every rule |
| `references/2d-style/character-look.md` | **Part A — the look.** Locked character + world, hero-size gate, motion layers |
| `references/2d-style/story-structure.md` | **Part A — the story.** Hook, Problem → But chain, twist, payoff, loop — beat map of all 6 videos |
| `references/2d-style/ricks-research.md` | **Part A — the channel.** What the Ricks Clips style actually is, match/mismatch against our 6 decoded videos |
| `references/2d-style/captions-sound.md` | **Part A — captions + sound.** Measured styles and the timed plan |
| `references/2d-style/claude-workflow.md` | **Part A — outputs.** What Claude outputs at each step, and how to check it |
| `references/2d-style/qa-gates-2d.md` | **Part A — gates.** The gates that reject a bad build, and the fixes |
| `references/2d-style/breakdowns-top6.md` | **Part A — the 7 videos.** One section each — what to steal from each |
| `references/breakdowns/` | **Part A — full reports.** Shot-by-shot tables with hero height %, original frame sheet + 9-tile sheet + storyboard per video (in `assets/frame-sheets/`) |
| `assets/frame-sheets/` | Original frame sheets: 7 decoded videos + 2 reference videos, made from real frames (compressed) |
| `templates/` | Script, shot-plan, character-sheet, camera-keyframe and camera-shot-plan templates, checklist |
