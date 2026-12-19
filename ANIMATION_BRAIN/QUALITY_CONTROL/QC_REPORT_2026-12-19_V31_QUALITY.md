# QC REPORT - V3.1 PRODUCTION QUALITY

```
PROJECT:   Production Factory / Stickman Video Director
VIDEO:     v31-showreel.mp4 (3 distinct scripts, 3 formats)
DATE:      2026-12-19
DURATION / RESOLUTION / FPS: 32.19 s / 720x1280 / 30 FPS / H.264 + AAC

CHARACTER   (avg 3.9):  movement 4    acting 4    pose 3.5  mechanics 4    consistency 4
DIRECTOR    (avg 4.2):  shots 4.5     composition 4.5  storytelling 4  continuity 4  camera 4
CONTENT     (avg 4.2):  hook 4        clarity 4.5  pacing 4  progression 4.5  payoff 4
TECHNICAL   (avg 4.7):  frames 5      audio sync 5  captions 4.5  reliability 4.5  performance 5

OVERALL: PASS with caveats
```

## What changed

- Version state reconciled: `main` = `origin/main` at `3113309`; all V2.1-V3.0
  work pushed. Report defect and roadmap sections corrected.
- Caption safe zones: tight shots put captions at the top.
- Dip length follows scene duration and beat.
- Prop inserts are wider and higher.
- VFX can anchor to head, mouth, feet or a named prop.
- Facial micro-expressions: seeded, bounded, damped.
- Multi-format production uses three different scripts, not one repeated.

## Evidence

- Showreel: `renders/v31-showreel.mp4` + collage (`v31-showreel-collage.jpg`).
- Clips: psychology 12.70 s, comedy 7.63 s, science 11.83 s.
- Audio: -15.38 LUFS, peak -1.5 dB, no dead air - PASS.
- Tests: 12 suites, 371 checks - all pass.

## Confirmed defects still open

1. Sitting is stylized: the seat is a mark, not a hard contact.
2. The sip anchors the cup to the mouth but the elbow does not follow.
3. Captions can still overlap the feet in some medium shots.
4. Confetti is one colour per burst.
5. Lighting snaps on hard cuts.
6. Format scene budgets warn on short scripts.

## Decision

Push per user instruction. Next: V3.2 advanced performance.
