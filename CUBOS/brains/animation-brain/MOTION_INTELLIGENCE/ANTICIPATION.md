# ANTICIPATION

Nothing moves without a preparation. Anticipation is the body disagreeing with
the action for a moment before it commits.

## Six-beat model

```
INTENTION -> ANTICIPATION -> ACTION -> FOLLOW-THROUGH -> RECOVERY -> REACTION
```

## Rules

- Anticipation goes opposite the action: down before up, back before forward.
- Eyes anticipate first, then the head, then the torso.
- Timing: anticipation is slower than the action, the action is the fastest part.
- Tiny actions can skip beats. They can never skip intention.

## In the plans

Motion Intelligence beats start the look 0.2-0.5 s before the body beat.
`action_library.gd` bakes anticipation into each action's keyframes.

## Check

Pause one frame before the main move: is the body already leaning the wrong way?
If not, there is no anticipation.
