# CHARACTER LIFE

The always-alive layer. A character is never truly static.

## The seven layers

1. **Breathing** - chest/shoulders rise and fall, 2.5-4 s, irregular.
2. **Blinking** - every 2-6 s, occasional double blink, never periodic.
3. **Gaze** - eyes dart to targets (saccades), then drift while thinking.
4. **Head micro-motion** - small tilts and nods layered on different periods.
5. **Weight shift** - hips drift over one foot, then the other, 5-8 s.
6. **Hand / posture micro** - fingers settle, shoulders adjust.
7. **Moving holds** - every "pause" still contains a little motion.

## Rules

- Never use one constant sine wave for everything. Layer 2-3 irregular
  signals with different periods and seeds.
- Amplitudes stay small: head <= 3 degrees, hips <= 1 cm, breath <= 1 cm.
- Reactions override the idle layer, then the idle resumes with a moving hold.
- Idle must be reproducible for testing: use a seeded pseudo-random function,
  not wall-clock randomness.
- A frozen segment longer than 0.5 s is a defect.

## Godot implementation

- Drive from `_process(delta)` with a deterministic noise function of time.
- Keep one `state` dictionary for acting values; the life layer adds itself on
  top before applying poses.
- Prefer damped follow (`lerp(a, b, 1 - exp(-rate * delta))`) over direct sets.

## Acceptance

Watch 5 seconds of idle with no action. You must see at least three distinct
behaviours (breath, blink, weight/gaze shift) and no frozen stretch.
