# QC REPORT - V3.6 PROFESSIONAL AUDIO

```
PROJECT:   Production Factory / Stickman Video Director
VIDEO:     v36-audio-final.mp4
DATE:      2026-12-19
DURATION / RESOLUTION / FPS: 11.37 s / 720x1280 / 30 FPS / H.264 + AAC

CHARACTER   (avg 4.0):  movement 4    acting 4    pose 4    mechanics 4    consistency 4
DIRECTOR    (avg 4.0):  shots 4       composition 4  storytelling 4  continuity 4  camera 4
CONTENT     (avg 4.0):  hook 4        clarity 4  pacing 4  progression 4  payoff 4
TECHNICAL   (avg 4.6):  frames 5      audio sync 5  captions 5  reliability 4  performance 4.5

OVERALL: PASS with caveats
```

## What changed

- Voice casting by role (`narrator`, `warm`, `character`) with fallbacks.
- Two new original music beds (`tense-pulse`, `uplift`) and per-scene bed selection.
- Three new SFX (`ding`, `impact`, `rise`).
- Audio library metadata with licenses.
- Sentence-synced SRT cues, timed by caption length.
- Automatic audio QC inside `produce.ps1`.

## Evidence

- Video: `renders/v36-audio-final.mp4` + `.srt`.
- Collage: `renders/v36-audio-collage.jpg` (inspected).
- SRT: 4 cues from 3 scenes - the two-sentence caption split correctly.
- Audio check (automatic): peak -1.5 dB, -15.99 LUFS, no dead air - PASS.
- Tests: 15 suites - all pass.
- Render: 341 frames in 11 s on Intel UHD 730 (100% of real-time).

## Confirmed defects

1. -15.99 LUFS sits at the edge of the +/-2 tolerance around -14.
2. Bed changes rely on 0.3/0.4 s fades; no crossfade overlap.
3. The voice catalog only knows the voices installed on this PC.
4. Sentence cue timing is proportional to length, not to spoken onset.
5. Recorded voice files still bypass the drift check.

## Suspected defects

- Sidechain ducking with three different beds may pump on the quieter beds.

## Decision

Push per the established cycle. Next: V3.7 commercial production factory.
