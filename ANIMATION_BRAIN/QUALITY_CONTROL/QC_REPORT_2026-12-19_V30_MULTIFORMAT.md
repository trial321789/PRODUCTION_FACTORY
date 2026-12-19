# QC REPORT - V3.0 MULTI-FORMAT PRODUCTION

```
PROJECT:   Production Factory / Stickman Video Director
VIDEO:     v30-showreel.mp4 (3 format clips)
DATE:      2026-12-19
DURATION / RESOLUTION / FPS: 34.42 s / 720x1280 / 30 FPS / H.264 + AAC

CHARACTER   (avg 3.9):  movement 4    acting 4    pose 3.5  mechanics 4    consistency 4
DIRECTOR    (avg 4.0):  shots 4       composition 4  storytelling 4  continuity 4  camera 4
CONTENT     (avg 3.8):  hook 4        clarity 4  pacing 4  progression 3.5  payoff 3.5
TECHNICAL   (avg 4.7):  frames 5      audio sync 5  captions 4  reliability 4.5  performance 5

OVERALL: PASS with caveats
```

## What changed

- Formats now shape compiled scenes: camera habit on auto shots, one palette
  VFX on the payoff.
- Queue-driven multi-format production: one base script, three formats
  (psychology, comedy, science), rendered by the batch controller.
- Showreel assembly: FFmpeg concatenates the finished clips in queue order.

## Evidence

- Showreel: `renders/v30-showreel.mp4` (34.42 s, video + audio).
- Format clips: `renders/v30-psychology-final.mp4` (12.13 s),
  `v30-comedy-final.mp4` (10.63 s), `v30-science-final.mp4` (11.63 s).
- Collage: `renders/v30-showreel-collage.jpg` (inspected).
- Per-clip pacing: psychology 12.11 s / comedy 10.62 s / science 11.62 s from
  the same script - the grammar changes the cut.
- Batch: 3 completed, 0 failed; queue statuses persisted.
- Tests: 12 suites, 352 checks - all pass.

## Confirmed defects

1. The reel repeats one base script per format; only the grammar differs.
2. Transition dip is short (0.18 s); one sampled frame sits mid-fade.
3. Format scene-budget warnings: the 3-scene reel is under the 4-6 minimum.
4. Lower-third captions can overlap the feet.

## Suspected defects

- Format camera habit overrides the smart auto pick on every auto scene;
  a per-format weight would be gentler.

## Decision

Present for approval. Roadmap V2.1-V3.0 is now implemented end to end.
