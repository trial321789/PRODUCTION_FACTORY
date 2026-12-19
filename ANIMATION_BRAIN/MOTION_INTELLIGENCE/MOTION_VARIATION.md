# MOTION VARIATION

The same action twice must not look like the same action twice.

## Sources of variation

- Different timing per beat (never one easing curve for everything).
- Uneven spacing: fast action, long settle.
- Asymmetry: one brow, one shoulder, one side of the mouth.
- Seeded noise for idle layers (breath, gaze drift, weight micro-shift).
- Different anticipation lengths per repetition.

## Rules

- Variation is seeded, never wall-clock random: a render must be reproducible.
- Variation stays small in the acting layer and larger in the life layer.
- Never vary the intention - only the execution.

## In the code

`stickman.gd` -> `_noise(t, seed)` and `_rand01()`: deterministic value noise.
`pacing.gd` -> per-category timing so no two beats share a duration by default.

## Check

Render the same scene twice. The two videos must be identical. Render two
similar scenes: they must not be.
