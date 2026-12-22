# BODY MECHANICS

How a character moves like it has weight.

## Center of gravity and support

- The center of gravity must stay over the support foot (or fall - intentionally).
- Shift the hips BEFORE a step, reach or turn.
- Lean into a push, drop on impact, rise on effort.

## Contact and weight

- Feet stay planted during a turn unless a step is animated.
- No sliding, no floating.
- On landing: hips drop, knees bend, chest compresses, then recover.

## Staggered body chain

Movement propagates, it does not happen everywhere at once:

```
hips -> chest -> shoulders -> head
```

At 30 FPS, offset each part by 1-4 frames.

## Counter-rotation

- Hips rotate one way, shoulders counter slightly, head stabilizes.
- Walking: opposite arm and leg.

## Arms

1. Shoulder prepares.
2. Upper arm moves.
3. Elbow follows.
4. Wrist and hand settle last.

## Squash and stretch

- Anticipation: stretch up / compress down.
- Impact: squash (wider, lower).
- Recovery: overshoot slightly, then settle.

## Checklist

- [ ] Weight shifts before the action.
- [ ] Feet stay in contact.
- [ ] Torso participates.
- [ ] Landing has a squash and a recovery.
- [ ] Everything settles, nothing stops dead.
