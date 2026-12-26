# QC REPORT - V3.8 ANIMATION INTELLIGENCE

```
PROJECT:   Production Factory / Stickman Video Director
VIDEO:     v38-acceptance-final.mp4
DATE:      2026-12-19
DURATION / RESOLUTION / FPS: 17.17 s / 720x1280 / 30 FPS / H.264 + AAC

CHARACTER   (avg 4.1):  movement 4    acting 4.5  pose 4    mechanics 4.5  consistency 4
DIRECTOR    (avg 4.2):  shots 4.5     composition 4  storytelling 4.5  continuity 4  camera 4
CONTENT     (avg 4.2):  hook 4        clarity 4.5  pacing 4  progression 4.5  payoff 4
TECHNICAL   (avg 4.6):  frames 5      audio sync 5  captions 4.5  reliability 4.5  performance 4.5

OVERALL: PASS with caveats
```

## What changed

- Arm IK: two-bone 3D solve with a pole; the hand hits its target and the
  elbow follows the interaction.
- Seat contact measured: hip-to-seat 0.061 m, foot height 0.058 m.
- Partner director: timeline acting, emotional mirroring, listening nods,
  legacy cue support.
- Visual benchmark lab: suites + contact + loudness + baseline regression.
- Content planner: scarce scenes always reach the payoff beat.

## Evidence

- Video: `renders/v38-acceptance-final.mp4`, `.srt`, `-qc.md`.
- Collage: `renders/v38-acceptance-collage.jpg` (inspected: partner two-shot,
  seated, sip at the mouth, stand, celebrate).
- Benchmark lab: `history/BENCHMARKS.md` - PASS, 17 suites, no regressions.
- Contact metrics: hip_to_seat=0.061 foot_height=0.058 hand_error=0.000.
- Audio: -13.88 LUFS, peak -1.4 dB, no dead air - PASS.
- Render: 515 frames in 17 s on Intel UHD 730 (100% real-time).

## Confirmed defects

1. Arm IK applies only while gripping; the hand snaps back when the grip ends
   (no blend out).
2. The partner stays at its scene-start offset; no walk-in, turn or exit.
3. `measure_contacts.gd` hard-codes the 0.48 seat height instead of reading the stage.
4. The benchmark baseline is written once; no explicit update command.
5. Wrist alignment is positional only - the hand joint is a sphere.
6. Godot's shutdown RID warnings grow with each extra performer (not runtime leaks).

## Suspected defects

- Arm IK at extreme targets can fight the shoulder damping for one frame.

## Decision

Present for approval (no push per the V3.8 rules).
