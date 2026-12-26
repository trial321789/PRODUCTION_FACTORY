# QC REPORT - V3.8.1 GRIP BLEND AND DYNAMIC PARTNER

```
PROJECT:   Production Factory / Stickman Video Director
VIDEO:     v381-partner-final.mp4
DATE:      2026-12-19
DURATION / RESOLUTION / FPS: 8.27 s / 720x1280 / 30 FPS / H.264 + AAC

CHARACTER   (avg 4.2):  movement 4.5  acting 4    pose 4    mechanics 4.5  consistency 4
DIRECTOR    (avg 4.2):  shots 4.5     composition 4  storytelling 4  continuity 4  camera 4
CONTENT     (avg 4.0):  hook 4        clarity 4  pacing 4  progression 4  payoff 4
TECHNICAL   (avg 4.7):  frames 5      audio sync 5  captions 4.5  reliability 4.5  performance 4.5

OVERALL: PASS with caveats
```

## What changed

- Grip blend: arm-IK weight eases in and out (`approach`, 4/s) - no snap on release.
- Dynamic partner blocking: `enter_at` / `exit_at` walk the partner on and off stage
  with gait travel and facing; idle partner faces the main character.
- New benchmark: `v381_partner.json`.

## Evidence

- Video: `renders/v381-partner-final.mp4` + `.srt` + `-qc.md`.
- Strip: `renders/v381-strip.jpg` (17 frames, inspected) - partner walks in,
  acts, and the exit was confirmed by a temporary position trace
  (partner reaches the off-stage point by the end of scene 3).
- Audio: -14.13 LUFS, peak -1.5 dB, no dead air - PASS.
- Tests: 17 suites - all pass.

## Confirmed defects

1. The exit point is fixed relative to the main character's scene-start position;
   if the main moves, the exit point does not follow.
2. The partner has no turn-in-place anticipation before walking out.
3. Collage sampling at 0.3 FPS is too coarse to judge motion; strips are needed.
4. The partner keeps its timeline emotion while travelling.

## Suspected defects

- Walking the partner at a constant 1.1 m/s can look hurried in a slow scene.

## Decision

Present for approval (no push per the V3.8 rules).
