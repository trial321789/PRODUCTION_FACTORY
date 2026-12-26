# MOTION COORDINATION

One action is a chain, not isolated parts.

## The chain

```
eyes -> head -> neck -> chest -> shoulder -> upper arm -> elbow -> wrist -> recovery
```

Adapt the order to the action, but always stagger it.

## Frame offsets at 30 FPS

| Part | Lead/lag |
|---|---|
| Eyes | 0 (first) |
| Head | +2 to +4 frames after eyes |
| Chest | +3 to +5 after head |
| Arm | +2 after chest |
| Elbow / wrist | +2 after arm |
| Settle | 6-12 frames after the action |

## Damping rates (Godot, per second)

Use `lerp(a, b, 1 - exp(-rate * delta))`:

| Part | Rate |
|---|---|
| Eyes | 18-22 |
| Brows | 8-12 |
| Head | 8-10 |
| Chest | 5-7 |
| Upper arm | 10-12 |
| Forearm / hand | 8-10 |
| Hat / accessory | 6-8 |

Higher rate = snappier, lower = heavier.

## Rules

- One target per part per moment.
- Do not animate every part at full strength; support parts stay subtle.
- Anticipation goes opposite to the action.
- Recovery is part of the action, not dead time.
- If two parts start on the same frame, offset one.

## Acceptance

Freeze mid-action: can you tell which part leads and which follows?
If everything arrives together, it is a pose switch, not animation.
