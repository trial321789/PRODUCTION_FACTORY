extends RefCounted

# =====================================================
# PERFORMANCE
# Pure acting helpers: emotion arcs, gaze mapping and
# reaction timing. No nodes, no rendering - testable.
# =====================================================

# emotion_keys = [[time, "sad"], [time, "happy"]].
# The last key at or before t wins; before the first key, the fallback.
static func emotion_at(keys: Array, t: float, fallback: String) -> String:
	var current := fallback
	for key in keys:
		if typeof(key) != TYPE_ARRAY or key.size() < 2:
			continue
		if t >= float(key[0]):
			current = str(key[1])
	return current

# Direction in head-local space -> eye channel values (-1..1).
# +X is the character's screen-right, +Y is up.
static func to_eye(dir_local: Vector3) -> Vector2:
	if dir_local.length() < 0.001:
		return Vector2.ZERO
	var d := dir_local.normalized()
	return Vector2(clampf(d.x * 2.0, -1.0, 1.0), clampf(d.y * 2.0, -1.0, 1.0))

# A strong expression earns a blink shortly after it lands.
# Returns -1 when no reaction blink is needed.
static func reaction_blink_delay(expression: String) -> float:
	match expression:
		"surprised", "fear", "angry":
			return 0.22
		"sad", "frustrated":
			return 0.45
		_:
			return -1.0

# Frame-rate independent approach toward a target, never overshooting.
static func approach(current: float, target: float, rate: float, delta: float) -> float:
	return move_toward(current, target, rate * delta)

# Finger curl for one finger: staggered so the hand closes
# like a hand, not like a clamp.
static func finger_curl(grip: float, index: int, side: int) -> float:
	var base := lerpf(0.12, 1.05, clampf(grip, 0.0, 1.0))
	var stagger := float(index) * 0.06
	return clampf(base + stagger * (1.0 if side > 0 else 0.9), 0.0, 1.4)

# Tiny seeded face offsets so a hold is never frozen.
# x = brow lift, y = mouth scale.
static func micro_offsets(seed: float) -> Vector2:
	var a := fmod(absf(sin(seed * 12.9898) * 43758.5453), 1.0)
	var b := fmod(absf(sin(seed * 78.233) * 43758.5453), 1.0)
	return Vector2((a - 0.5) * 0.02, (b - 0.5) * 0.04)

# How fast the face moves for each expression.
# eye/brow = damping rate, mouth = delay before the mouth changes.
const DEFAULT_TIMING := { "eye": 14.0, "brow": 8.0, "mouth": 0.10 }

const EXPRESSION_TIMING := {
	"surprised": { "eye": 24.0, "brow": 14.0, "mouth": 0.02 },
	"fear": { "eye": 26.0, "brow": 15.0, "mouth": 0.02 },
	"angry": { "eye": 18.0, "brow": 12.0, "mouth": 0.06 },
	"happy": { "eye": 16.0, "brow": 9.0, "mouth": 0.08 },
	"laugh": { "eye": 18.0, "brow": 10.0, "mouth": 0.05 },
	"excited": { "eye": 20.0, "brow": 11.0, "mouth": 0.05 },
	"sad": { "eye": 7.0, "brow": 4.5, "mouth": 0.16 },
	"frustrated": { "eye": 9.0, "brow": 5.5, "mouth": 0.14 },
	"thinking": { "eye": 8.0, "brow": 5.0, "mouth": 0.12 },
	"confused": { "eye": 10.0, "brow": 6.0, "mouth": 0.12 }
}

# Fast for reactions, slow for heavy emotions - never one rate for all.
static func timing_for(expression: String) -> Dictionary:
	var timing := DEFAULT_TIMING.duplicate()
	if EXPRESSION_TIMING.has(expression):
		for key in EXPRESSION_TIMING[expression]:
			timing[key] = EXPRESSION_TIMING[expression][key]
	return timing
