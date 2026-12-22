# QC REPORT - V2.2 SEATED INTERACTION

```
PROJECT:   Production Factory / Stickman Video Director
VIDEO:     v22-acceptance-final.mp4
DATE:      2026-12-19
DURATION / RESOLUTION / FPS: 24.23 s / 720x1280 / 30 FPS / H.264 + AAC

CHARACTER   (avg 3.8):  movement 4    acting 3.5  pose 3.5  mechanics 4    consistency 4
DIRECTOR    (avg 4.0):  shots 4       composition 4  storytelling 4  continuity 4  camera 4
CONTENT     (avg 4.0):  hook 4        clarity 4  pacing 4  progression 4  payoff 4
TECHNICAL   (avg 4.7):  frames 5      audio sync 5  captions 4  reliability 4.5  performance 5

OVERALL: PASS with caveats
```

## What changed

- Seat constraint: hips land on the seat plane (0.48 + 0.06), feet forward so the
  thighs read horizontal, torso leans back slightly.
- Handheld viewing pose: `view_phone` raises the hand to face height; the screen
  still faces the eyes.
- Prop interaction generalized: cup, book and computer have prop roots; flat props
  face up, screens face forward; grips work for any rooted prop.
- Interaction anchors: hand (default), mouth (sip), eyes (closer look).

## Evidence

- Video: `renders/v22-acceptance-final.mp4` + `.srt`.
- Collages: `renders/v22-acceptance-collage.jpg`, `renders/v22-detail-collage.jpg`.
- Audio: -13.81 LUFS, peak -1.5 dB, no dead air - PASS.
- Project check: character ok, 8 scenes, 24.21 s - PASS.
- Tests: 9 suites, 271 checks - all pass.
- Render: 727 frames in 21 s on Intel UHD 730 (114% of real-time).

## Confirmed defects

1. Sip: the cup is anchored to the mouth while the elbow stays out; the arm does
   not fully follow the prop. Stylized anchor, not a solved arm.
2. Side camera: half the frame is empty void (single-wall set).
3. Captions overlap the feet in medium shots.
4. Hands are spheres: no finger grip, so "holding" is proximity + orientation.
5. Computer/book orientations are implemented but not exercised by a benchmark.

## Suspected defects

- Sit still sits slightly forward of the seat back; the chair is hidden by the torso.

## Post-review fixes (V2.2.1)

- Side view backdrop: a lit curved shell now encloses the set - the void is
  gone. Verified in the re-rendered Test D collage
  (`renders/v22-test-d-camera-collage.jpg`, 389 frames, 12.9 s, inspected).
- Finger grip: three fingers per hand curl around a held prop
  (`grip_amount`), driven by the active grip windows.
- All 9 test suites still pass.

## Decision

Present for approval. Next: V2.3 cinematic acting.
