# QC REPORT - V3.5 CONTENT INTELLIGENCE

```
PROJECT:   Production Factory / Stickman Video Director
VIDEO:     v35-content-final.mp4
DATE:      2026-12-19
DURATION / RESOLUTION / FPS: 12.13 s / 720x1280 / 30 FPS / H.264 + AAC

CHARACTER   (avg 4.0):  movement 4    acting 4    pose 4    mechanics 4    consistency 4
DIRECTOR    (avg 4.0):  shots 4       composition 4  storytelling 4.5  continuity 4  camera 4
CONTENT     (avg 4.2):  hook 4.5      clarity 4  pacing 4  progression 4.5  payoff 4
TECHNICAL   (avg 4.5):  frames 5      audio sync 5  captions 4  reliability 4  performance 4.5

OVERALL: PASS with caveats
```

## What changed

- Nine format story treatments (each format has its own beat grammar).
- Beat and retention labels on every compiled scene.
- Progression validation: missing payoff, bad opening, repeated beats.
- Hook variants per topic (five styles).
- Script fingerprints, word-set similarity and duplicate detection.
- Production history feeds the originality check on the next compile.

## Acceptance

Same topic through three formats:
- psychology: `hook > hidden_cause > reframe`
- comedy: `setup > misdirection > payoff`
- science: `question > demo > comparison`

Three genuinely different treatments - PASS. The validator correctly warns
that a 3-scene psychology script never reaches its payoff beat.

## Evidence

- Video: `renders/v35-content-final.mp4` + `.srt`.
- Collage: `renders/v35-content-collage.jpg` (inspected).
- Compiles: `data/scenes/demo_psychology.json`, `demo_comedy.json`, `demo_science.json`.
- Tests: 15 suites - all pass (26 new content checks).

## Confirmed defects

1. Treatment beats are advisory labels; visuals do not change per beat yet.
2. Hook variants are generic templates - no topic understanding.
3. Similarity is word-set Jaccard: word order and meaning are ignored.
4. Fewer scenes than treatment beats skips beats (warned, not blocked).
5. Duplicate checking only sees scripts produced through produce.ps1.

## Suspected defects

- Fingerprint uses GDScript's string hash, not a cryptographic digest.

## Decision

Push per the established cycle. Next: V3.6 professional audio and editing.
