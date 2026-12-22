# QC REPORT - V3.2 ADVANCED PERFORMANCE

```
PROJECT:   Production Factory / Stickman Video Director
VIDEO:     v32-two-char-final.mp4
DATE:      2026-12-19
DURATION / RESOLUTION / FPS: 9.37 s / 720x1280 / 30 FPS / H.264 + AAC

CHARACTER   (avg 4.0):  movement 4    acting 4    pose 4    mechanics 4    consistency 4
DIRECTOR    (avg 4.2):  shots 4.5     composition 4.5  storytelling 4  continuity 4  camera 4
CONTENT     (avg 4.0):  hook 4        clarity 4  pacing 4  progression 4  payoff 4
TECHNICAL   (avg 4.5):  frames 5      audio sync 5  captions 4  reliability 4  performance 4.5

OVERALL: PASS with caveats
```

## What changed

- Walking variation: seeded +/-6% stride and lift per step, deterministic.
- Finger articulation: staggered curl per finger instead of one clamp.
- Eye/head coordination: eyes lead, the head follows about 45% of the gaze.
- Stand action: weight forward, then push and straighten; used by stand_up.
- Prop weight: held props follow the hand through a damped spring.
- External-event reaction: a VFX cue with reaction=true shakes the body.
- Two-character staging: partner performer with its own state, expression and
  gaze; two_shot and over_shoulder cameras; gaze: partner.

## Evidence

- Video: `renders/v32-two-char-final.mp4` + `.srt`.
- Collage: `renders/v32-two-char-collage.jpg` - inspected twice: the first
  two-shot cropped the heads, the fixed cameras frame both performers.
- Tests: 12 suites, 383 checks - all pass.
- Render: 281 frames in 9 s on Intel UHD 730 (100% of real-time).

## Confirmed defects

1. The partner is static: no walk-in, turn or exit.
2. The partner reaction is one cue, not an exchange of timing.
3. The prop-weight spring is not exercised by this benchmark.
4. Head-follow can fight an action's explicit look values in extreme poses.
5. Godot reports more RID leaks at exit with the second character (shutdown only).

## Suspected defects

- Two-shot composition is fixed; no dynamic re-staging if a performer moves.

## Decision

Push per user instruction. Next: V3.3 asset production studio.
