# QC REPORT - ADAPTIVE STORY PACING (PHASE 10)

```
PROJECT:   Production Factory / Stickman Video Director
VIDEO:     final-explainer-paced-final.mp4
DATE:      2026-12-19
DURATION / RESOLUTION / FPS: 47.70 s / 720x1280 / 30 FPS / H.264 + AAC

CHARACTER   (avg 3.6):  movement 3.5  acting 3.5  pose 4  mechanics 3  consistency 4
DIRECTOR    (avg 4.0):  shots 4  composition 4  storytelling 4  continuity 4  camera 4
CONTENT     (avg 4.0):  hook 4  clarity 4  pacing 4  progression 4  payoff 4
TECHNICAL   (avg 4.4):  frames 5  audio sync 4  captions 4  reliability 4  performance 5

OVERALL: PASS with caveats
```

## What changed

- Scene duration is now story-driven: `max(action beat, measured narration window)`
  scaled per category (hook / explain / action / reaction / emotional / payoff),
  clamped, with manual overrides (`duration_lock`, `beat`, `pacing`).
- Narration is synthesized with SAPI first and measured, so timing matches the
  spoken line instead of a fixed 3.5 s.
- Scenes longer than 4.2 s get a second camera shot mid-hold
  (`camera_cut_at` / `camera_after`).
- The orchestrator derives the frame count from the compiled scenes; no fixed
  1470-frame dependency.

## Evidence

- Timing: `data/timing/procrastination_49s.timing.json` (14 measured segments).
- Compiled: `data/scenes/procrastination_49s_paced.json`.
- Video: `renders/final-explainer-paced-final.mp4` (47.70 s, video + audio).
- Collage: `renders/final-explainer-paced-collage.jpg`.
- Subtitles: `renders/final-explainer-paced-final.srt`, first cue 0:00-2.96.
- Pacing spread: min 2.41 s, max 5.06 s, avg 3.41 s, total 47.67 s
  (previous: 14 x 3.5 s = 49.0 s).
- Render: 1431 frames in 39 s on Intel UHD 730 (120% of real-time speed).
- Tests: `tools/test_pacing.gd` - 29 passed, 0 failed.

## Top defects

1. Whole video - Godot exits non-zero after a successful render (RID leak
   reports at shutdown). The orchestrator now validates the AVI, but the leak
   itself is still open.
2. ~45.7 s, payoff - cut from close to wide is a hard geometry jump; a short
   dip would hide the teleport.
3. Whole video - narration is synthesized twice (timing pass, then audio
   pass); a different voice or rate in either pass would desync the timing.
4. Whole video - no foot IK or object contact yet (Phase 12-13 scope);
   seated contact remains the weakest mechanics score.
5. Close shots - lower-third caption can overlap the character's feet.

## Decision

Present for approval. Defect 1 is mitigated in the pipeline; defect 2 is the
next one-line fix if approved.
