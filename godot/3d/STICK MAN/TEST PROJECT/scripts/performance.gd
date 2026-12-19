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
	return Vector2(clampf(d.x * 2.0, -1.0, 1.0), clampf(-d.y * 2.0, -1.0, 1.0))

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
