# CINEMATIC VIDEO LANGUAGE — fast cuts, close-ups, camera

For 30–60s vertical films (Shorts/Reels). Companion to CAMERA_DIRECTION.md
and SHOT_PLANNER.md: this file is the *rhythm and shot grammar* layer.

## Core rule

Every shot must answer: where is the character's attention right now, and
what is it feeling? If a wide shot cannot show the emotion, cut closer.
**Emotion unreadable at diorama distance = lifeless**, no matter how good
the wide framing is. Close-ups are not decoration; they are how acting
(definition: ANIMATION_BIBLE §7, FACIAL_ACTING.md) becomes visible.

## Shot sizes (vertical 9:16)

| Size | Use | Typical length |
|---|---|---|
| Extreme wide / wide | Establish place, time of day, theme light | 3–6 s (opening), 2–3 s (returns) |
| Medium wide | Character + environment relationship, walking, vehicles | 2–4 s |
| Medium | Action readable: reach, stop, turn, brake | 1.5–3 s |
| Close-up (face/hero prop) | Reaction: freeze, surprise, decision. Eyes lead (2–4 f), brows, mouth O | 1.5–2.5 s |
| Extreme close-up / insert | One telling detail: traffic light turning red, a hand, a screen flicker, headlight | 0.6–1.2 s |

## Rhythm curve for a 30s film

- **0–20%**: calm. Longer shots (3–5 s), slow push-in. The audience learns the place.
- **20–50%**: disruption. Cuts halve in length (1.5–2.5 s). First close-up on the freeze/reaction.
- **50–85%**: escalation montage. Parallel inserts of systems failing/changing
  (light, sign, car, lamp) at 0.8–1.5 s each, cut on action or on the beat.
- **85–100%**: final hold. One composed wide or slow push to the hero image,
  3–5 s, so the last frame can be read and remembered. Then fade.

Fast does not mean random: every cut lands on a beat (caption change, sound
hit, action peak, eyeline shift). If a cut has no beat, it is decoration.

## Cuts and transitions

- **Hard cut** is the default. Cut on action (mid-movement) hides the join.
- **Reaction cut**: wide event → close-up face → consequence wide.
- **Match cut**: window grid → screen grid → hologram grid (same shape, new meaning).
- **Smash cut**: calm wide → glitch close-up (only at the disruption beat).
- **Whip pan / snap zoom**: reserved for the turn point; overuse becomes noise.
- **Fade** only at bookends (fade in from black, final fade out). Never fade
  between story beats — that is what cuts are for.
- Keep the 180° line per sequence; change axis only via a neutral or moving shot.

## Camera angles and moves

| Angle/move | Story job |
|---|---|
| High diorama (30–45°) | World overview, control/pattern shots, finales |
| Low angle (near ground, looking up) | Hero scale: tower, hologram, drone arrival |
| Top-down (60–80°) | System view: traffic, lockdown pattern, "the board" moment |
| Street-level push-in | Entering the character's world before a reaction |
| Locked close-up | Freeze/reaction beats; stillness contrasts the moving hold (tremble, breath) |
| Tracking alongside a vehicle | Speed, then the brake-stop reads as a story event |
| Slow crane/push to hero subject | Final image; ends on the composed frame |
| Handheld micro-drift | Only after disruption; calm acts stay smooth |

One camera writer per shot. Hard cuts between shots, micro-drift inside a
shot, no accidental double-lerp.

## Faces at small scale (diorama characters)

Tiny figures cannot act with realistic faces — exaggerate in code parts:

- **Eyes**: separate meshes; scale up (wide) at surprise, pupils lock onto the
  stimulus first (eyes lead the head by 2–4 frames).
- **Brows**: thin boxes, asymmetric raise (one higher), shoot up 2–5 f after eyes.
- **Mouth**: small dark "O" that scales open *last* (8–12 f), per surprise recipe.
- **Head**: snap back/up 3–6 f, lagging the eyes; gaze drift during holds
  (moving hold, never a frozen frame; blink every 2–6 s, non-periodic).
- **Freeze beat**: 2 frames of total stillness before the snap = anticipation.
- Rule: if the face is not in frame, the *body* must tell it (recoil, step
  back, arms). Wide shots act with silhouette; close-ups act with the face.

## Shot list discipline (per film, before rendering)

Write the shot list like a contract (see SCENE_CONTRACT_AND_GATES.md):
`# · time in/out · size · angle/move · subject (named) · beat it lands on`.
Every beat (≈ every caption/story turn) gets its own gated camera. The
**ending beat is gated like a hero shot** — the final look-back/pull-back
frame is the most commonly shipped blank frame in agent-built scenes.

## Reference implementation

`three-js/3d/src/aiTakeover.js` — 30s film, 10-shot list:
wide dawn → street push → low intersection → **close-up freeze (face)** →
core/drone launch → dusk wide (cars stopped) → low spotlight intersection →
top-down control grid → hologram close-up → final wide bookend.
Hard cuts on caption beats; close-up carries the only human reaction.

## Anti-patterns

- One slow push-in for 30 s (no cuts = no pace, emotion unreadable).
- Close-up of a faceless head (build face parts first, or stay wide and act with body).
- Cutting mid-blink / mid-step without purpose.
- Bloom/fog used to hide unfinished boundaries (fix the set, then the grade).
- Shake on every shot (reserve handheld drift for disruption acts).
