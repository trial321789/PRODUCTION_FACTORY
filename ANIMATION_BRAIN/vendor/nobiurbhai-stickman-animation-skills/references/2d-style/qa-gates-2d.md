# QA gates — reject a bad build, then fix it

Run every gate before delivery. A single failed gate blocks delivery.

## Gate A — camera flight
- [ ] Camera moves from frame 1.
- [ ] New composition every 2.2 s or less.
- [ ] Hard cuts: at most 2 per video, on a word onset.
- [ ] Dead hold: none over 0.35 s. No fully static hold of 4 frames or more.
- [ ] Every move inside its recipe duration (simple emphasis 0.55–0.95 s; snap reframe 0.35–0.60 s; normal reframe 0.25–0.6 s; complex reveal 0.9–1.4 s; no simple dolly/punch over 1.2 s; no complex reveal over 1.6 s; no single move over 2.5 s).
- [ ] About 6 moves per 10 s; camera moving in at least 65% of frames; a meaningful visual change every 1.5–2.5 s.
- [ ] Move starts 2–4 frames before its trigger word; settles on the part name or result word.
- Fix if slow: shorten moves 25–40%, start earlier, add micro-drift during holds, replace zoom with dolly.

## Gate B — anti-slideshow
- [ ] For EVERY camera move: something else is also moving at the same time (story action, prop effect, water, weather, fire, reactor, environment).
- [ ] No camera move over a frozen scene. A still image with a slow zoom is a slideshow — REJECT.
- [ ] At least 4 motion layers (A–G) in every shot, always A or D, plus F and G.
- [ ] Longest still moment under 0.5 s.
- Fix: add part motion during the camera move; do not move the camera over a frozen scene.

## Gate C — hero size
- [ ] Every shot row in the shot plan lists a hero height %.
- [ ] Build beats: hero 35–65% of frame height. Close-ups: 60–70%. Face fills at most ~60% of frame width.
- [ ] Under 25% in a build beat = REJECT. Over 80% in a build beat = REJECT.
- [ ] Under 25% appears only in the opening establishing shot and the final wide payoff shot.
- [ ] Object shots with no character are allowed only when the mechanism is the evidence (stone, wall, ship, cracker device in #07); the hook and payoff human beats still have the hero.
- Fix: move the camera closer. Do not shrink the character to fit more world in.

## Gate D — clean vector look (not hand-drawn)
- [ ] Lines are smooth, even vector shapes. No wobbly sketch lines anywhere.
- [ ] Head: big, round, white, slightly wider than tall, about half the figure. Outline: thick near-black brown brush, about 6% of head width, heavier at the bottom.
- [ ] Faces are swaps between the 16 locked faces, never morphs.
- [ ] Master character sheet frozen once; hero never redrawn per shot.
- [ ] World: detailed 2D illustration — perspective, texture, shadows, depth of field. No flat-minimal blank background.
- [ ] Faces and heads stay pure white in every scene.
- Fix: redraw the offending asset as clean vector shapes from the master sheet. Never "fix" a sketch by adding more sketch lines.

## Gate E — story and script
- [ ] Hook in the first 5 seconds: paradox + absurd image + number, subject in the first 3 words.
- [ ] "But it gets weirder" at ~10–15 s. One rule with a consequence in the middle. Twist is a visual fact. Payoff in the last shot.
- [ ] 100–135 words, about 4 words per second, zero pauses. No "follow/subscribe" line.
- [ ] Every noun and verb has a visual.

## Gate F — captions and sound
- [ ] Captions: one word at a time (2 words max, never 3), white + black outline, centred near y=1250 of 1920, 88→100% pop on the word. No label with 3+ words. No piled text.
- [ ] Captions never cover the hands in an evidence close-up.
- [ ] Every SFX has a visible trigger at its exact time. About 8 hits per 10 s.
- [ ] Music bed about 20 dB under the voice, mood shift at the twist. Master about -14 LUFS.

## Gate G — frames
- [ ] One still from the middle of EVERY shot rendered and checked on a contact sheet against `assets/frame-sheets/`.
- [ ] Hero's head, hands and feet fully inside the frame in every medium shot. Faces never cropped at the forehead.
- [ ] Dolly-zoom (if used): at least once, at most twice per video, 0.7–1.1 s, hero height change under ~8%.
- [ ] No outside-app step anywhere in the build. No links in the skill files.

## Gate H — detail (character + scenario)

- [ ] Character: all 8 items of the character detail standard in `references/stickman-character-scenario.md` are present in every frame (measured eyes/brows/mouth, hat on the crown, pose angles from the pose table, round-capped limbs at width 0.028, flat-colour body, soft contact shadow under the feet, same character in every shot).
- [ ] Scenario: all 8 items of the world detail standard are present in every scene (perspective, stone joints, wood grain, grass variation, water reflection, one light direction, sky gradient, living weather, foreground element).
- [ ] Low-detail cartoon look = REJECT: thin outline, small head, empty background, sketch lines, or a frame that reads as a cheap cartoon. Fix by adding the missing detail from the master sheet and the world spec, then rebuild the frame.
- [ ] Character design contains only the listed items (head, eyes, mouth, limbs, body, hat).
- Fix: never "fix" a low-detail frame by adding more sketch lines — rebuild it as clean vector shapes from the frozen master sheet.

## Gate I — SFX by scene

- [ ] Every SFX comes from `references/sfx-by-scene.md`: one sound per visible trigger, timed to the frame.
- [ ] No SFX without a trigger; no trigger without an SFX row. About 8 hits per 10 s.
- [ ] SFX under the voice (gain about 0.38); music about 20 dB under the voice; master about -14 LUFS.
- [ ] No identical whoosh on every caption; no two sounds on one trigger; payoff followed by 0.5–1 s of near-silence.

## Gate J — caption size (v3, from video #07)

- [ ] Every label is 1 or 2 words. No label has 3+ words.
- [ ] Every label's line height is at most 5.0% of frame height (54 px on the 608 canvas; 96 px on the 1920 canvas). Typical labels sit at 3.5–4.5% (38–49 px on the 608 canvas; 68–87 px on the 1920 canvas).
- [ ] No styled word sits in the caption band. Big numbers appear only as object-following counters (like "12" at 132 px and "00" at 108 px in #07), never as captions.
- [ ] Caption band: bottom-centre, top of the text at y ≈ 68% of frame height. Captions never cover the hero's hands in an evidence close-up.
- [ ] Every size in the caption timing table names its canvas (608 or 1920). A size with no canvas named is a fail — the two canvases differ by ×1.78 and mixing them up is how captions come out far too big.
- Fix: split a 3+ word label into one-word labels; shrink an over-cap label to 4.2% (46 px on the 608 canvas); move a styled word out of the band and onto its object.

## Failure table

| Symptom | Cause | Fix |
|---|---|---|
| Feels slow / slideshow-like | Long slow moves; frozen scene under the camera | Shorten moves 25–40%, start earlier, add part motion during the move; never a slower longer move |
| Feels flat | Zoom instead of dolly; no parallax | Replace zoom with dolly; add parallax layers |
| Feels messy | Orbit too wide; too many heroes | Reduce orbit angle (15–35 degrees), keep one hero, darken background |
| Looks hand-drawn | Sketch lines; thin outline; hero redrawn per shot | Clean vector shapes from the frozen master sheet; thick brush outline ~6% of head width |
| Low detail / cheap cartoon look | Missing measured detail (eyes, brows, mouth, pose angles, world texture) | Add the missing detail from `references/stickman-character-scenario.md`; rebuild the frame — never add sketch lines |
| SFX sounds wrong | Same whoosh on every caption; SFX louder than the voice; sound with no visible trigger | Pick by scene from `references/sfx-by-scene.md`; one sound per trigger; SFX gain about 0.38 |
| Hero too small | Camera too far; wide framing copied into build beats | Move camera closer; hero 35–65% in build beats; under 25% is a reject |
| Face looks wrong | Face morphed; hat floating; brows hidden | Swap to a locked face; hat sits on the crown; brows always visible under the brim |
| Captions pile up | Labels left past their word | Hard in/out on the word; one word at a time; split 4+ word labels |
| Captions too big | 3+ word labels; styled words in the caption band; label over 5.0% line height | Max 2 words per label; styled words only as object-following counters; cap 5.0% (54 px on the 608 canvas) |
| Camera stops between shots | Cut hands over to a still camera | Next shot's camera starts moving from frame 1 |
| Shake everywhere | Shake used as default | Shake is a spice: one meaning, once per video |
