extends RefCounted

# =====================================================
# COMPOSITION
# Framing rules for the director: put the subject on a
# third, keep screen direction across cuts, and choose a
# transition because of the story beat - not for decoration.
# =====================================================

const SIDE_OFFSET := 0.35

static func subject_offset(screen_side: String, strength := 1.0) -> Vector3:
	if screen_side == "left":
		return Vector3(-SIDE_OFFSET, 0.0, 0.0) * strength
	if screen_side == "right":
		return Vector3(SIDE_OFFSET, 0.0, 0.0) * strength
	return Vector3.ZERO

static func shot_size(distance: float) -> String:
	if distance >= 5.0:
		return "wide"
	if distance >= 3.5:
		return "medium"
	if distance >= 2.2:
		return "close"
	return "reaction"

# Keep the subject on the same side of the frame across a cut
# unless the scene explicitly motivates a change.
static func continuity(prev_side: String, requested: String) -> String:
	if requested.is_empty():
		return prev_side
	if requested == "flip":
		return "right" if prev_side != "right" else "left"
	return requested

# A transition is chosen by what the beat means.
static func transition_for(category: String) -> String:
	match category:
		"payoff", "emotional":
			return "dip"
		"hook", "reaction":
			return "cut"
		_:
			return "cut"

const CAPTION_BOTTOM := Vector2(60, 980)
const CAPTION_TOP := Vector2(60, 80)

# Tight shots push the caption to the top so it never covers the feet.
static func caption_position(preset: String) -> Vector2:
	if preset in ["close", "reaction", "phone", "insert", "clock", "tasks"]:
		return CAPTION_TOP
	return CAPTION_BOTTOM

# A dip's length follows the scene: longer beats and emotional payoffs
# get a slower fade, quick cuts stay quick.
static func dip_seconds(scene_duration: float, category: String) -> float:
	var seconds := clampf(scene_duration * 0.08, 0.12, 0.35)
	if category in ["payoff", "emotional"]:
		seconds += 0.08
	return snappedf(seconds, 0.01)

# Depth factor per layer: how far a layer moves against the camera.
static func parallax_factor(layer: String) -> float:
	match layer:
		"floor":
			return 0.04
		"wall":
			return 0.12
		"stripe":
			return 0.14
		"rug":
			return 0.26
		_:
			return 0.10
