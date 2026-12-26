# QC REPORT - V2.1 SPATIAL ANIMATION INTELLIGENCE

```
PROJECT:   Production Factory / Stickman Video Director
VIDEO:     v21-acceptance-final.mp4
DATE:      2026-12-19
DURATION / RESOLUTION / FPS: 28.10 s / 720x1280 / 30 FPS / H.264 + AAC

CHARACTER   (avg 3.7):  movement 4    acting 3.5  pose 3    mechanics 4    consistency 4
DIRECTOR    (avg 4.1):  shots 4.5     composition 4  storytelling 4  continuity 4  camera 4
CONTENT     (avg 4.1):  hook 4        clarity 4  pacing 4.5  progression 4  payoff 4
TECHNICAL   (avg 4.6):  frames 5      audio sync 4.5  captions 4  reliability 4.5  performance 5

OVERALL: PASS with caveats
```

## Tested independently

| Test | Video | Length | Result |
|---|---|---|---|
| A - Walking | v21-test-a | 7.90 s | Planted-foot drift 14.8 mm (walk), 0.0 mm (stop) - PASS |
| B - Phone | v21-test-b | 14.73 s | Screen aligns to the eyes; grip follows the hand |
| C - Sitting | v21-test-c | 11.23 s | Seat contact approximate - weakest result |
| D - Camera | v21-test-d | 12.94 s | Prop orientation unchanged across front/side/three-quarter |
| Acceptance | v21-acceptance | 28.10 s | Walk -> stop -> turn -> phone -> side view -> put down -> leave |

Foot-slide is measured, not judged: `tools/test_walk_contact.gd` runs the real
rig while the body travels and compares the stance foot's world position.
Braking is measured separately (0.0000 m drift after stopping).

## Confirmed defects

1. Sitting: the body reads as hovering near the chair; the seat plane is a mark,
   not a contact. Cause: hips lower by a fixed 0.50, no seat constraint.
2. Side camera: half the frame is empty void. Cause: the set has a single wall.
3. Held phone stays at hip height: the screen faces the eyes geometrically, but
   the pose does not read as "looking at the phone". Cause: no arm pose for
   handheld viewing yet.
4. Lower-third captions overlap the feet in medium/close shots.
5. Prop orientation is implemented for the phone only; the computer, book and
   clock are still static world props.
6. Acceptance stop scene: narration 3.04 s in a 3.20 s locked scene (0.2 s
   margin rule) - no audible overflow.

## Suspected defects

- Walking stride is short because the hips sit near the leg's maximum reach;
  the reach-aware hip drop helps but the proportions still limit the stride.

## Evidence

- Collages: `renders/v21-*-collage.jpg`, `renders/v21-grip-collage.jpg`.
- Acceptance video: `renders/v21-acceptance-final.mp4` + `.srt`.
- Tests: 9 suites, 251 checks - all pass (`tools/test_all.ps1`).

## Decision

Present for approval. Sitting contact and the phone viewing pose are the next
targets (V2.2).
