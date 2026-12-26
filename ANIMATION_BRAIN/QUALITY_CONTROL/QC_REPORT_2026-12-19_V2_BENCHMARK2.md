# QC REPORT - BENCHMARK 2 "THE MISSED OPPORTUNITY" (V2)

```
PROJECT:   Production Factory / Stickman Video Director
VIDEO:     benchmark2-missed-opportunity-final.mp4
DATE:      2026-12-19
DURATION / RESOLUTION / FPS: 25.83 s / 720x1280 / 30 FPS / H.264 + AAC

CHARACTER   (avg 3.7):  movement 4   acting 3.5  pose 3.5  mechanics 3.5  consistency 4
DIRECTOR    (avg 4.1):  shots 4.5    composition 4  storytelling 4  continuity 4  camera 4
CONTENT     (avg 4.1):  hook 4       clarity 4   pacing 4.5   progression 4   payoff 4
TECHNICAL   (avg 4.7):  frames 5     audio sync 5  captions 4  reliability 4.5  performance 5

OVERALL: PASS with caveats
```

## What this benchmark tests

Walking with planted feet, sitting, phone grip, reaction, stand-up,
format pacing, VFX cues, ducked audio, batch production - the V2 stack.

## Evidence

- Script: `data/scripts/benchmark2_missed_opportunity.json` (7 segments).
- Compiled: `data/scenes/benchmark2_compiled.json` - 25.82 s,
  min 2.76 s / max 5.40 s / avg 3.69 s, format "Psychology Explainer" x1.08.
- Video: `renders/benchmark2-missed-opportunity-final.mp4` (25.83 s).
- Collage: `renders/benchmark2-missed-opportunity-collage.jpg`.
- Subtitles: `renders/benchmark2-missed-opportunity-final.srt`.
- Audio check: peak -1.5 dB, -13.13 LUFS, no dead air - PASS.
- Render: 775 frames in 22 s on Intel UHD 730 (113% of real-time).
- Tests: 188 checks across 6 suites - all pass.
- Batch: queue row `benchmark2` completed and marked done.

## Top defects

1. ~9-11 s, sit - the chair contact is not fully sold; the body sits slightly
   in front of the chair back and the chair is hidden behind the torso.
   Cause: the seat mark is a point, not a seat plane. Fix: seat offset +
   chair visible at the side.
2. Whole video - lower-third captions can overlap the feet in medium shots.
   Fix: push the caption to the safe area when the character is centered low.
3. ~21 s, stand-up - residual knee bend at the end of the sit -> idle blend.
   Fix: lengthen the idle beat or clamp the IK target height.
4. Whole video - narration is still Windows SAPI placeholder, not licensed
   production voice (registered in `ASSETS_LIBRARY/AUDIO_LICENSES.md`).
5. Walk stride is short - the hips are near the leg's max reach. Fix: a
   per-phase hip drop curve instead of a fixed 0.05 crouch.

## Defect found and fixed during this benchmark

- Blocking moved the character to the chair while the camera stayed at the
  origin: scenes 4-7 were empty or cut off. Fixed by making character shots
  track the subject (prop shots stay aimed at the prop). Re-rendered and
  inspected.

## Decision

Approve as the V2 baseline. Next: fix defects 1-3, then continue the roadmap
(audio library, format templates, batch queue expansion).
