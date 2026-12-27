# Claude workflow — what Claude outputs at each step

This skill is Claude-native. Claude makes everything itself with its own model. No step sends the user to another app or tool. If a step cannot be done by Claude in this session, Claude says so plainly instead of naming an outside app.

## Step outputs

| Step | Claude outputs | Checked against |
|---|---|---|
| 0. Mechanism brief | One-page verified brief: hook fact, "But" turn, twist fact, payoff fact, with real numbers and names | The real mechanism — a wrong fact is a wrong video |
| 1. Script | Script (100–135 words) + word timing table (every word, time in/out) | `templates/script-template.md`, references/2d-style/story-structure.md |
| 2. Shot plan | Full shot-plan table: time, words, setting, character action, face, hero height %, camera move (recipe name + seconds), transition, framing, motion layers (A–G, at least 4 per shot) | `templates/shot-plan-template.md`, references/camera/camera-recipes.md |
| 3. Character sheet | Master character sheet: every character's head, outline, eyes, brows, mouth, 16 faces, body, limbs, hat, arm poses, walk/run cycle | `templates/character-sheet-template.md`, references/2d-style/character-look.md |
| 4. World spec | World spec layer by layer (sky, far background, midground, hero layer, foreground, captions): shapes, colours, textures, shadows, light, perspective | references/2d-style/character-look.md |
| 5. Camera keyframes | Camera keyframe table: every move with start/end time, recipe name, start/end framing, easing, landing word; camera, look target and focus target keyframed together | `templates/camera-keyframe-template.md`, references/camera/camera-recipes.md |
| 6. Captions + sound | Caption timing table + SFX table (time, sound, visible trigger) + music-bed plan | captions-sound.md |
| 7. Frames + check | The finished frames (or the complete frame-by-frame build plan with every frame specified), checked shot by shot | `templates/checklist.md`, assets/frame-sheets/ |

## Character movement rules (Claude applies these when making frames)

- **Body:** big round white head (about half the figure), chunky limbs, flat-colour body. Movement comes from the limbs' angles and the body's squash, not from joints.
- **Face:** dot/oval eyes + a small line mouth on the round head. Faces never morph. An expression change is a hard swap, usually on a cut or on a 2–3 frame blink. Expression change every 0.3–0.8 s in busy shots; darting eyes; mouth flaps on quoted lines.
- **Walk/run:** legs alternate in a simple 2-pose cycle, body bobs down on each step (squash). Arms swing opposite to legs. Marching crowds use the same cycle, offset per figure.
- **Anticipation (4–6 frames, slow):** wind up — arm goes back, body crouches, the hammer rises, the hand pulls back for the slap. The body gets SMALLER (squash) and the audience knows something is coming.
- **Strike (2–4 frames, fast):** the slap, the smash, the cover rip, the fuse lighting. Fast after a slow setup.
- **Settle:** props finish their motion after the character stops (rope keeps moving, fuse sparks continue, dust hangs).
- **The still hero:** when everyone panics, the hero stands still, arms at sides. Stillness after motion is the strongest reaction.
- **Hands:** the 8 hand poses (point, hold, pour, smash, count, wrap, slap, lift) are drawn big and clear. Evidence close-ups are hands only, face above reacting.
- **Parallax — character vs background:** foreground layer moves fastest, characters at camera speed, background slowest, sky locked. Crowd parallax: front rank crosses fast, back rank barely moves — that is how 100,000 soldiers are suggested with a dozen figures.
- **Common mistakes (reject and fix):** character slides without leg movement ("ice-skating"); hands cropped at the frame edge during a gesture; character and background zooming together (no parallax — add a foreground element that moves faster); captions covering the hands; faces morphing instead of swapping; hero redrawn per shot (face/body drifting — freeze the master sheet, copy, never redraw).

## Motion layers (every shot, at least 4)

- **A — story action:** the character does what the narrator just said, on that word.
- **B — face:** meaningful expression change every 0.3–0.8 s, darting eyes, mouth flaps on quoted lines.
- **C — body idle:** sway, fidget, props moving.
- **D — reactors:** others laugh, lean in, walk in, fall over.
- **E — props/FX:** sparks, glints, smoke, pours, glow-ups.
- **F — living environment:** water, weather, flames, clocks, birds and bugs, crowds.
- **G — parallax:** the camera glides past foreground objects.
- Every shot needs at least 4 layers, always A or D, plus F and G. Every noun and verb in the narration gets a visual. A procedural wiggle (tiny nods and hops) is NOT enough on its own — it reads as jitter, not acting. Keep blink, eye darts and expression changes; drop beat-pulse nods/hops; add real story actions, reactors, effects, environment and parallax.

## Before every delivery

Render one still from the middle of EVERY shot and check the whole contact sheet against the reference frame sheets in `assets/frame-sheets/`. A shot skipped in checking is how a bad shot ships. Compare: does this still look like the reference stills — clean vector lines, big head, thick outline, detailed world, hero at the right size, camera mid-move? If not, fix that shot before delivering.
