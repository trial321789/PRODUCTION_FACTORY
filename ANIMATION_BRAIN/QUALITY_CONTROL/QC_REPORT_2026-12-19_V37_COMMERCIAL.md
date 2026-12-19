# QC REPORT - V3.7 COMMERCIAL PRODUCTION

```
PROJECT:   Production Factory / Stickman Video Director
VIDEO:     v36-audio-draft-final.mp4 (profile: draft)
DATE:      2026-12-19
DURATION / RESOLUTION / FPS: 11.37 s / 720x1280 / 30 FPS / H.264 + AAC

CHARACTER   (avg 4.0):  movement 4    acting 4    pose 4    mechanics 4    consistency 4
DIRECTOR    (avg 4.0):  shots 4       composition 4  storytelling 4  continuity 4  camera 4
CONTENT     (avg 4.0):  hook 4        clarity 4  pacing 4  progression 4  payoff 4
TECHNICAL   (avg 4.7):  frames 5      audio sync 5  captions 5  reliability 4.5  performance 4.5

OVERALL: PASS with caveats
```

## What changed

- Export profiles (`shorts`, `archive`, `draft`) control CRF, preset and the output suffix.
- Every finished render writes a `-qc.md` with duration, profile, wall time and audio result.
- Production history records profile, wall time and QC per job.
- Production report: time and estimated cost from history.
- Batch controller accepts multiple queues.
- Asset validator cross-checks audio assets against the license register.

## Evidence

- Video: `renders/v36-audio-draft-final.mp4` + `.srt` + `-qc.md`.
- History entry: profile `draft`, 11.367 s video, 21 s wall, audio QC line.
- Audio: -15.99 LUFS, peak -1.5 dB, no dead air - PASS.
- Asset check: 8 characters, 15 environments, 22 props, 9 audio licenses - PASS.
- Originality check correctly flagged the re-used script as 100% similar.
- Tests: 15 suites - all pass.

## Confirmed defects

1. The existing QC markdown has split lines from a PowerShell array quirk;
   fixed in code but the artifact was not re-rendered.
2. Profile width/height/fps are metadata only - not enforced against the
   engine's fixed 720x1280@30 output.
3. Wall time in the production report exists only for jobs recorded after V3.7.
4. Multi-queue mode was implemented but not exercised by a render.
5. The mix sits at -15.99 LUFS, near the +/-2 tolerance edge.

## Suspected defects

- Estimated cost is a placeholder rate ($0.15/h); real cost inputs are manual.

## Decision

Push per the established cycle. The V3.1-V3.7 roadmap is now implemented.
