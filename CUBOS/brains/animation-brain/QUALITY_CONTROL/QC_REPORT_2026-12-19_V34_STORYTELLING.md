# QC REPORT - V3.4 VISUAL STORYTELLING

```
PROJECT:   Production Factory / Stickman Video Director
VIDEO:     v34-storytelling-final.mp4
DATE:      2026-12-19
DURATION / RESOLUTION / FPS: 17.03 s / 720x1280 / 30 FPS / H.264 + AAC

CHARACTER   (avg 4.0):  movement 4    acting 4    pose 4    mechanics 4    consistency 4
DIRECTOR    (avg 4.3):  shots 4.5     composition 4  storytelling 5  continuity 4  camera 4.5
CONTENT     (avg 4.3):  hook 4        clarity 4.5  pacing 4  progression 4.5  payoff 4.5
TECHNICAL   (avg 4.5):  frames 5      audio sync 5  captions 4  reliability 4  performance 4.5

OVERALL: PASS with caveats
```

## What changed

- `storytelling.gd`: technique selection and four stageable metaphors
  (time pressure, money drain, growth, two paths).
- Metaphors add props, suggest a camera, inject VFX and object arcs.
- Prop placements relative to the character; insert shots anchor to the prop.
- Reaction-driven editing: the camera cuts at the emotion turn.
- Object-based storytelling: props shrink or grow through the shot.
- Parallel storytelling: the partner can mirror the main action.

## Evidence

- Video: `renders/v34-storytelling-final.mp4` + `.srt`.
- Collage: `renders/v34-storytelling-collage.jpg` and a per-scene strip
  `renders/v34-detail-collage.jpg` (inspected after two fix iterations).
- Compiled: `data/scenes/v34_storytelling_compiled.json` -
  camera `clock`, `insert`, `wide`, `front`; placements and arcs present.
- Tests: 14 suites - all pass.
- Render: 511 frames in 16 s on Intel UHD 730 (106% of real-time).

## Confirmed defects

1. `two_paths`: the money prop is hidden behind the character at the sampled frame.
2. The money insert puts the character's torso across half the frame.
3. A reaction cut can replace the metaphor insert in the second half (intended,
   but it hides the object).
4. `object_arc` only animates scale - no position or rotation arc.
5. The metaphor catalog is small (four).

## Suspected defects

- Prop placement offsets are tuned for the default character size; larger
  characters (kid, head 1.3) may crowd the prop.

## Decision

Present for approval. Next: V3.5 content intelligence and originality.
