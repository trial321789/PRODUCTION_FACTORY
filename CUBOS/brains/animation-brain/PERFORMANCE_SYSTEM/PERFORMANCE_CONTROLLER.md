# PERFORMANCE CONTROLLER

One owner per transform. The character performs; the parts obey.

## Ownership

| Layer | Owns |
|---|---|
| Acting track (scene) | Intention and timing: what happens, when |
| Performance controller | Coordination: who leads, who follows, how much |
| Life layer | Breath, blink, gaze drift, weight micro-shift |
| Emotion posture | Full-body attitude driven by the facial/emotional state |
| Rig solver | Applies final rotations to nodes |

No two layers write the same value directly. The controller computes a target,
the rig damps toward it.

## Motion relationships

```
TURN:    eyes -> head -> chest -> shoulders -> arms -> settle
SURPRISE: eyes widen -> head recoils -> chest recoils -> shoulders rise
          -> arms fly -> knees bend -> hold -> settle
RECOVER: head settles -> shoulders relax -> arms settle -> torso balances
          -> legs return
```

Relationships are defaults, not laws. Adapt per action.

## Emotion drives posture

One emotional state feeds face AND body:

| Emotion | Chest | Head | Knees | Arms |
|---|---|---|---|---|
| neutral | 0 | 0 | soft | rest |
| surprised | recoil | back/up | bend | open |
| happy / excited | lift | tilt up | soft | open |
| sad | slump | down | bend | close |
| confused | small tilt | tilt | soft | half |
| angry | forward | down | bend | tense |

Facial presets only set the face channels; the controller reads the same
state and applies the matching posture.

## Blending rules

- Damped follow: `lerp(a, b, 1 - exp(-rate * delta))`.
- One target per part per frame.
- Emotion posture is additive but capped.
- Life layer is smaller than acting; never overrides a gesture.
- Recovery always ends in a slower settle, not a snap to zero.

## Determinism

All variation uses seeded value noise (`_noise(t, seed)`), so a render is
reproducible.
