# FOLLOW-THROUGH

The action is over before the body is. Loose parts keep going and settle.

## Rules

- The fastest parts stop first; the heaviest parts settle last.
- Overshoot, then settle back - never snap to the final value.
- Recovery is slower than the action.
- A hold is never frozen: add breath, drift or a micro-move.

## In the rig

- Damped follow everywhere: `lerp(a, b, 1 - exp(-rate * delta))`.
- The hat lags the head with a spring (`_hat_vel`, `_hat_rot`).
- The hands settle after the forearms; the mouth reacts after the eyes.

## Check

Does anything stop on the same frame as something else? If yes, offset it.
