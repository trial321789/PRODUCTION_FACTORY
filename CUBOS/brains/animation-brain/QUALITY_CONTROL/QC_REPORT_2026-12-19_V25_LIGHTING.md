# QC REPORT - V2.5 LIGHTING AND MOOD

```
PROJECT:   Production Factory / Stickman Video Director
VIDEO:     v25-acceptance-final.mp4
DATE:      2026-12-19
DURATION / RESOLUTION / FPS: 15.27 s / 720x1280 / 30 FPS / H.264 + AAC

CHARACTER   (avg 3.9):  movement 4    acting 4    pose 3.5  mechanics 4    consistency 4
DIRECTOR    (avg 4.0):  shots 4       composition 4  storytelling 4  continuity 4  camera 4
CONTENT     (avg 4.0):  hook 4        clarity 4  pacing 4  progression 4  payoff 4
TECHNICAL   (avg 4.7):  frames 5      audio sync 5  captions 4  reliability 4.5  performance 5

OVERALL: PASS with caveats
```

## What changed

- `lighting_director.gd`: six mood presets (studio, day, dusk, night, warm
  room, cold lab) with key/fill/rim, ambient, fog and background.
- Every stage environment maps to a default mood; a scene can override.
- Rim light added for character/backdrop separation.
- Two new VFX: confetti and smoke.

## Evidence

- Video: `renders/v25-acceptance-final.mp4` + `.srt`.
- Collage: `renders/v25-acceptance-collage.jpg` - five visibly different moods
  inspected (night blue, warm office, cold lab, green park, studio red).
- Audio: -14.33 LUFS, peak -1.5 dB, no dead air - PASS.
- Tests: 12 suites, 345 checks - all pass.
- Render: 458 frames in 14 s on Intel UHD 730 (107% of real-time).

## Confirmed defects

1. Smoke spawned gold (VFX default). Fixed in code to per-effect colours;
   the re-render to confirm it visually is pending.
2. Confetti uses one colour per burst; multi-colour reads better.
3. Effects spawn at the character, not at the event (impact point, prop).
4. Lighting changes instantly at a hard cut; only dip transitions soften it.
5. Lower-third captions can overlap the feet.

## Suspected defects

- Environment fog may be ignored by the GL Compatibility renderer; the mood
  still reads through light and background colour.

## Decision

Present for approval. Next: V3.0 multi-format production.
