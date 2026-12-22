# QC REPORT - V3.3 ASSET PRODUCTION

```
PROJECT:   Production Factory / Stickman Video Director
VIDEO:     v33-assets-final.mp4
DATE:      2026-12-19
DURATION / RESOLUTION / FPS: 13.57 s / 720x1280 / 30 FPS / H.264 + AAC

CHARACTER   (avg 4.0):  movement 4    acting 4    pose 4    mechanics 4    consistency 4
DIRECTOR    (avg 4.0):  shots 4       composition 4  storytelling 4  continuity 4  camera 4
CONTENT     (avg 4.0):  hook 4        clarity 4  pacing 4  progression 4  payoff 4
TECHNICAL   (avg 4.5):  frames 5      audio sync 5  captions 4  reliability 4  performance 4.5

OVERALL: PASS with caveats
```

## What changed

- 6 new character configs (8 total) with metadata.
- 4 new environments (15 total), each mapped to a lighting mood.
- 6 new props (22 total) with front axes and interactivity flags.
- 5 new gestures (23 actions).
- Machine-readable `ASSETS_LIBRARY/registry.json`.
- Registry validator cross-checking the engine sources and files.
- In-project asset self-test (98 checks).

## Evidence

- Registry: `ASSETS_LIBRARY/registry.json` - 8 characters, 15 environments, 22 props.
- Validator: `tools/validate_assets.ps1` - PASS.
- Video: `renders/v33-assets-final.mp4` + `.srt`.
- Collage: `renders/v33-assets-collage.jpg` - inspected: artist character in
  cafe, library, rooftop and studio; bottle prop and confetti visible.
- Tests: 13 suites - all pass.
- Render: 407 frames in 12 s on Intel UHD 730 (108% of real-time).

## Confirmed defects

1. Counts are below the proposed targets (8/15/22 vs 20/15/50).
2. Character metadata outside the loader's fields is documentation only.
3. The registry lives outside res://, so it is validated at tool time, not runtime.
4. Some new props (sofa, TV, backpack) are not framed in this benchmark.
5. There is no material-variant system yet - the proposal lists it, the code does not have it.

## Suspected defects

- New environments reuse the same wall/floor/rug geometry; they differ by
  colour and mood, not by layout.

## Decision

Present for approval. Next: V3.4 visual storytelling director.
