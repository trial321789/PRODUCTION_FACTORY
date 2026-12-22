# FOOT PLANTING

A foot on the ground is a lock. It does not slide, float or skate.

## Walk cycle

- Stance: the foot stays at the same ground contact while the hips pass over it.
- Swing: the foot lifts and travels forward.
- Lift is timed to the swing (forward motion), never to the stance.
- The sole stays level: foot rotation cancels thigh + knee.

Implemented in `stickman.gd` -> `_plant_leg()` using `leg_ik.gd`.

## Sitting and standing

- The hips lower to the seat; the feet stay on the floor and move forward.
- Standing reverses it: hips rise first, then the feet take the weight.
- The seat mark (`chair_seat`) is the body target; the chair does not move.

## Checks

- Freeze a frame mid-stance: is the foot in the same place as the frame before?
- Is the knee bend believable, or is the leg locked straight?
- Does the sole stay parallel to the floor?

If it slides, the problem is contact ownership or hip travel, not speed.
