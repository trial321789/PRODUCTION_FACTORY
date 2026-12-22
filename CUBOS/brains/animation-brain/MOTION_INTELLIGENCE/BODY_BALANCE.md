# BODY BALANCE

Balance is where the weight is, not where the hips are drawn.

## Principles

- The center of gravity leads the move: shift before a step, before a push,
  before a turn.
- Hips travel over the support foot during a walk.
- The chest counter-rotates against the hips.
- The head stabilizes: it is the last thing to move and the first to settle.
- Sitting is a weight transfer, not a squat: the hips go back and down onto
  the seat, the feet stay planted.

## In the rig

- `_hips.position.x` carries the weight shift (`stickman.gd`).
- `_chest.rotation` carries the counter-rotation.
- Leg IK keeps the support foot honest while the hips move.

## Checks

- Cover the character with a hand: can you still tell where the weight is?
- On a step, does the body fall onto the foot or glide over it?
- On a sit, do the feet stay on the floor?
