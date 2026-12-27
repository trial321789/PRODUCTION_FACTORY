# Camera Recipes — the full camera system

Merged from the two reference packages' camera files (`camera-recipes.md` in both, plus `zack-d-camera-speed.md`). Where the two sources differ, the strictest value wins. No outside app or tool is named anywhere in this skill — the rig is described by what it does, not by what software runs it.

## Rig

Use three animated controls, keyframed together from word timings:

- `Camera` location: where the camera is.
- `CamTarget`: where the camera looks.
- `FocusTarget`: where depth of field is sharp.

Keyframe all three from word timings. Smooth with ease-in-out / Bezier. Avoid linear moves unless the subject is mechanical. Keep turns at or below about 2° per frame. Orbits interpolate in spherical coordinates so they arc around the subject instead of cutting through it.

## Speed gates (strictest win — these govern everywhere)

- Simple emphasis move: **0.55–0.95 s**.
- Snap reframe: **0.35–0.60 s**.
- Normal reframe: **0.25–0.60 s**.
- Complex reveal: **0.9–1.4 s**.
- Reject a simple dolly / punch-in over **1.2 s**, a complex reveal over **1.6 s**, or any dead hold over **0.35 s** (never exceed 0.4 s) unless subject action fills the hold.
- No fully static hold ≥ 4 frames. No continuous visible handheld shake (tiny drift only on tracking shots + decaying impact shake).
- Every beat gets a **different** move; no single move lasts longer than 2.5 s — if a beat is longer, add a second move.
- A shot every 2–4 s (avg ~2.3 s); ~6 moves per 10 s; camera moving in ≥ 65% of frames.
- A meaningful visual change every 1.5–2.5 s. Camera is already moving at frame 1; first problem area visibly larger within 0.5–0.9 s.

## Shot sizes for vertical Shorts

- **Extreme wide / establish:** whole stage readable. Hook and final payoff only.
- **Wide:** stage + hero area. When a new problem begins.
- **Medium:** hero part + immediate surroundings. Default build shot.
- **Close-up:** contact point fills frame: bolt, seal, pump, crack, water entry.
- **Insert:** extreme detail for proof: gauge needle, switch, bubble, spark, drip.
- **Top-down plan:** layout only: pipe route, drainage path, room plan. Short; return to the stage. Do not stay overhead — vertical Shorts need depth.

Hero size target: 35–65% of frame height during a build beat, 60–70% for a close-up. Under 25% = camera too far. Over 80% for a build beat = context lost. Long thin heroes shrink in 9:16 — prefer chunky objects or shorter proportions; a hero whose length is more than ~3× its height fills only a quarter of frame height.

## Lens rules

- 28–35 mm feel: establishing, stage geography, slight depth exaggeration.
- 35–50 mm feel: default build beats; natural, clean.
- 50–85 mm feel: inserts, calm close-ups, compressed detail.
- 100–135 mm feel: macro detail (low distortion).
- Avoid ultra-wide distortion on rooms / walls; it makes architecture look toy-like.
- Physical dolly changes perspective; zoom only changes framing. Prefer dolly for build beats.
- Lens shift places the subject off-centre without changing perspective.

## Move recipes

### Establish push
- Use: hook. Start: whole stage readable. End: first problem area larger.
- Timing: start on first spoken noun / verb; settle as first problem word lands. Focus: stage centre → problem point.

### Problem push
- Use: crack, flood, tilt, smoke, pressure, collapse. Start: medium wide. End: closer on failure.
- Timing: 0.6–1.0 s, beginning 2–4 frames before the problem word and landing as the failure becomes readable. Focus: failure point stays sharp.

### Fix dolly
- Use: part builds in. Start: problem visible. End: fix part large and settled.
- Timing: 0.7–1.2 s, tracking the install path; the part and camera arrive together. Focus: fix part.

### Orbit reveal
- Use: show thickness / depth of wall, room, pipe, machine. Angle: 15–35° only (max 35–55° only when revealing a hidden side).
- Timing: 0.8–1.5 s, during build-in or just after the name. Focus: hero part; background softens.
- Slow orbit alternative for hero shots: 10–22° per shot, push ≤ 0.15, elevation 7–16° (low, heroic); neighbouring shots differ by ≥ 8° azimuth so every cut reads as a new angle. Use the fast gates above when the beat is short; use this orbit range for the angle, not the duration.

### Insert punch-in
- Use: proof detail (switch, gauge, seal, crack tip, water entry, bolt lock, bubble).
- Timing: 0.15–0.35 s; arrive exactly when the contact hits. Focus: contact point only.

### Focus pull
- Use: cause → effect in the same frame. Camera nearly still, slow drift only.
- Timing: 0.2–0.45 s; pull begins on the fix verb; new hero sharp on its spoken name.

### Whip / pan
- Use: fast reframe between two subjects. 6–10 frames. Max 1 whip per Short.

### Macro plunge (through matter)
- Use: the signature interior moment — camera starts in a medium exterior shot and plunges straight through solid matter (skin, skull, door, glass) into a microscopic cross-section without cutting.
- Timing: one continuous fast move; land on the internal mechanism as the narration names it. Keep the hero's size stable through the plunge so the viewer keeps orientation.

### Micro-tracking lock
- Use: lock onto a tiny moving particle (a nerve impulse, a bubble, a falling gear, a droplet) and track it at high speed. Hero stays in the same part of frame; camera moves at the particle's speed.

### Slicing reveal plane
- Use: an invisible vertical or horizontal cross-section plane moves through the object, revealing internal mechanisms in real time. Camera holds a clean side / oblique angle while the plane travels.

### Pull-back payoff
- Use: after the fix works. Start: close on fix. End: wider system holding.
- Timing: 0.8–1.4 s, pull back as narration confirms the result. Focus: fix → system centre.

### Inside push
- Use: enter room / tunnel / pipe. Start: outside / cutaway. End: interior proof.
- Timing: push through the opening as narration enters the space. Focus: interior hero.

### Final wide
- Use: finish. Start: last fix close. End: complete stage.
- Timing: pull back during final proof; hold with micro-motion. Focus: whole build centre.

### Tracking shot
- Use: hero moves (hop, run, swim, fall). Camera moves at the same speed — hero stays in the same part of frame. Low angle for danger, eye level for neutral.

## Dolly-zoom

- Use for danger scale, pressure reveal, hidden enemy, or final size shock. At least **once per video**, at most twice.
- Move the camera physically while changing focal length in the opposite direction. Duration **0.7–1.1 s**.
- Keep hero height change < ~8%; let walls, soil layers, or background compress / stretch behind it.
- Keyframe `Camera`, `CamTarget`, `FocusTarget`, and focal length on the same beat. Strength 1.5–1.6, on the realisation beat.
- Check with two frames 1 s apart: hero same size, background visibly warped.
- Danger reveal: dolly in + zoom out. The hero stays framed while soil / walls feel like they stretch away.
- Scale shock: dolly out + zoom in. The stage compresses behind the hero and the system feels bigger.
- Keyframe focal length smoothly; no stepped zoom.

## Timing law

- Move start = trigger word (2–4 frames before it).
- Move settle = part name or result word.
- Hold after settle = micro-motion only, never frozen stillness.
- Next move begins when the next problem word begins.
- No static camera over 2 seconds in any reading; the governing gate is the 0.35 s dead-hold limit above.

## Easing and motion blur

- Build-ins: ease-out with small settle. Camera pushes: ease-in-out (symmetric smootherstep; glide peaks ≤ 25 px / frame). Problem growth: ease-in for danger acceleration.
- 2–4% overshoot on mechanical locks, pours, pump starts, switch hits; overshoot then settle.
- Counters: linear tick while spoken, ease-out at final value.
- Focus pulls: smooth ease-in-out; never snap unless shock beat.
- Motion blur shutter: about 0.35–0.5 for fast moves.
- Impact kick: 7-frame sign-flip kick on hard contacts, decaying — not a wobble.
- Hold creep: 0.15–0.35% / frame drift on holds so the frame never freezes.
- If a move reads slow in preview, shorten it by 25–40% before changing the scene.

## Composition

- Hero near centre or thirds intersection; hero eyes on a thirds intersection where the style allows.
- Leave headroom above hero; keep the bottom band clear.
- Use leading lines: pipe, wall edge, shaft, route, water flow. Foreground may frame the shot softly; it must not become a second hero.
- Foreground / midground / background in every shot — parallax is what separates "film" from "viewer". Keep something in the foreground and something in the background at every scale.
- Negative space is allowed. Empty space makes the hero clearer.
- Rack focus between subjects on purpose (nearest hero → next subject as it enters).
- Shot size = emotional distance: wide = geography / vulnerable; medium = workhorse; close-up = emotion / detail; extreme close-up = interruption, powerful once.
- Angle = power: eye level neutral; low angle dominant / threatening; high angle vulnerable / diminished.
- Depth of field as emphasis: shallow depth of field isolates the hero; deep focus keeps the environment readable.
