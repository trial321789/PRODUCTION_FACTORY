# SECONDARY MOTION

Motion caused by the main action, delayed and damped.

## Targets

- Hat / cap brim (pivot at the base of the hat).
- Hands and wrists.
- Head overshoot after a turn.
- Torso settle after a lean.
- Loosely attached accessories.

## Spring-damper (Godot, simple)

```gdscript
# per part
var velocity := 0.0
var value := 0.0

func _spring(target: float, stiffness: float, damping: float, delta: float) -> void:
	velocity += (target - value) * stiffness * delta
	velocity *= exp(-damping * delta)
	value += velocity * delta
```

Typical: `stiffness 40-90`, `damping 8-14`.

## Rules

- Secondary is 5-15% of the primary motion. If you notice it first, it is too much.
- Delay 2-5 frames behind the parent.
- It must settle; never oscillate forever.
- It supports the action - no decoration.

## Acceptance

Turn the head quickly. The hat should react a beat later and settle.
If the hat is welded to the head, add it; if it flies away, reduce stiffness.
