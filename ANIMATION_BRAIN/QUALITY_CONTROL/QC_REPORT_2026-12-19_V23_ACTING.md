# QC REPORT - V2.3 CINEMATIC ACTING

```
PROJECT:   Production Factory / Stickman Video Director
VIDEO:     v23-acceptance-final.mp4
DATE:      2026-12-19
DURATION / RESOLUTION / FPS: 23.27 s / 720x1280 / 30 FPS / H.264 + AAC

CHARACTER   (avg 3.9):  movement 4    acting 4    pose 3.5  mechanics 4    consistency 4
DIRECTOR    (avg 4.2):  shots 4.5     composition 4.5  storytelling 4  continuity 4  camera 4
CONTENT     (avg 4.1):  hook 4        clarity 4  pacing 4  progression 4.5  payoff 4
TECHNICAL   (avg 4.7):  frames 5      audio sync 5  captions 4  reliability 4.5  performance 5

OVERALL: PASS with caveats
```

## What changed

- Emotion arcs: `emotion_keys` lets one scene act several emotions in order.
- Gaze targets: the eyes find a real world point - a held prop, a prop or the camera.
- Reaction blink: a strong expression earns a blink shortly after it lands.
- Prop shots are placed on the far side of the prop from the character, so the
  body can never block an insert.
- Acting beats face the viewer; travel beats face the destination.

## Evidence

- Video: `renders/v23-acceptance-final.mp4` + `.srt`.
- Collage: `renders/v23-acceptance-collage.jpg` (inspected: 7 beats).
- Audio: -14.02 LUFS, peak -1.4 dB, no dead air - PASS.
- Tests: 10 suites, all pass (`tools/test_all.ps1`).
- Render: 698 frames in 21 s on Intel UHD 730 (109% of real-time).

## Confirmed defects

1. Gaze is computed after the pose update, so it lands one frame late.
2. The phone insert is unobstructed but very tight; the prop can fill the frame.
3. Expression transitions share one damping rate for every emotion; no
   per-emotion timing yet.
4. Lower-third captions can overlap the feet.
5. The side backdrop is a flat shell - no depth cue.

## Suspected defects

- Reaction framing is now correct, but the head still crops at the hat brim in
  the tightest shots.

## Post-review fixes (V2.3.1)

- Gaze is now resolved before the pose, so the eyes use this frame's target.
- Per-emotion face timing: reactions snap (surprise 24 eye / 14 brow / 0.02 s
  mouth), heavy emotions settle (sad 7 / 4.5 / 0.16 s).
- V2.4 story arc validation added to the compiler (`story: arc ok`).
- Re-rendered and inspected: 7 beats unchanged, no regressions.
- Audio re-checked: -14.02 LUFS, peak -1.4 dB, no dead air.

## Decision

Present for approval. Next: V2.5 lighting and environment depth, then V3.0
multi-format production.
