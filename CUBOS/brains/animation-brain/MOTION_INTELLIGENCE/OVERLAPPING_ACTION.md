# OVERLAPPING ACTION

Nothing in a body moves at the same time as the rest of it.

## The chain

```
eyes -> head -> neck -> chest -> shoulders -> arms -> hands -> props
```

- Offset each part by 1-4 frames (0.03-0.13 s at 30 FPS).
- The lighter the part, the earlier it leads or the later it settles.
- Overlap is what makes a pose feel like a decision instead of a switch.

## In the code

- `motion_intelligence.gd` envelopes each beat (`FADE = 0.18 s`) so beats
  overlap instead of popping.
- `stickman.gd` damps each joint with its own rate: eyes 20, head 8-10,
  chest 5-7, arms 9-12, hands 8.

## Check

List when each part starts and stops. If two lists are identical, they are one
rigid part, not two.
