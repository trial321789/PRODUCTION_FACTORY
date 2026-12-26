extends SceneTree

# =====================================================
# PERFORMANCE SELF-TEST
#   godot --headless --path . -s res://tools/test_performance.gd
# =====================================================

const Acting = preload("res://scripts/performance.gd")

var _pass := 0
var _fail := 0

func _init() -> void:
	var keys := [[0.5, "surprised"], [1.5, "sad"], [2.5, "happy"]]
	_check("fallback before the first key", Acting.emotion_at(keys, 0.1, "neutral") == "neutral")
	_check("first key applies", Acting.emotion_at(keys, 0.6, "neutral") == "surprised")
	_check("last key wins", Acting.emotion_at(keys, 2.0, "neutral") == "sad")
	_check("arc ends happy", Acting.emotion_at(keys, 9.0, "neutral") == "happy")
	_check("empty arc keeps fallback", Acting.emotion_at([], 1.0, "thinking") == "thinking")
	_check("malformed keys are ignored", Acting.emotion_at([["x"], 5], 1.0, "neutral") == "neutral")

	_check("straight ahead is centered", Acting.to_eye(Vector3(0, 0, -1)).is_equal_approx(Vector2.ZERO))
	_check("right target looks right", Acting.to_eye(Vector3(1, 0, -0.2)).x > 0.5)
	_check("up target looks up", Acting.to_eye(Vector3(0, 1, -0.2)).y > 0.5)
	var extreme: Vector2 = Acting.to_eye(Vector3(50, -50, -0.1))
	_check("eye values are bounded", absf(extreme.x) <= 1.0 and absf(extreme.y) <= 1.0)
	_check("zero direction is neutral", Acting.to_eye(Vector3.ZERO) == Vector2.ZERO)

	_check("surprise blinks fast", Acting.reaction_blink_delay("surprised") > 0.0)
	_check("sad blinks slower", Acting.reaction_blink_delay("sad") > Acting.reaction_blink_delay("surprised"))
	_check("neutral has no reaction blink", Acting.reaction_blink_delay("neutral") < 0.0)

	# Per-emotion timing: reactions snap, heavy emotions settle.
	var fast := Acting.timing_for("surprised")
	var slow := Acting.timing_for("sad")
	_check("surprise eyes are faster than sad", float(fast["eye"]) > float(slow["eye"]))
	_check("surprise brow is faster than sad", float(fast["brow"]) > float(slow["brow"]))
	_check("surprise mouth reacts first", float(fast["mouth"]) < float(slow["mouth"]))
	var unknown := Acting.timing_for("neutral")
	_check("unknown uses defaults", unknown["eye"] == Acting.DEFAULT_TIMING["eye"] and unknown["mouth"] == Acting.DEFAULT_TIMING["mouth"])
	_check("timing is complete", fast.has("eye") and fast.has("brow") and fast.has("mouth"))

	# Micro-expressions: deterministic, bounded, varied.
	var m1 := Acting.micro_offsets(3.7)
	_check("micro is deterministic", m1 == Acting.micro_offsets(3.7))
	_check("micro is bounded", absf(m1.x) <= 0.02 and absf(m1.y) <= 0.04)
	_check("micro varies", Acting.micro_offsets(3.7) != Acting.micro_offsets(9.1))

	# Approach: monotonic, clamped, frame-rate independent.
	_check("approach moves toward the target", Acting.approach(0.0, 1.0, 4.0, 0.1) > 0.0)
	_check("approach never overshoots", Acting.approach(0.9, 1.0, 4.0, 0.5) <= 1.0)
	_check("approach reaches exactly", is_equal_approx(Acting.approach(0.95, 1.0, 4.0, 1.0), 1.0))
	_check("approach is symmetric", is_equal_approx(Acting.approach(1.0, 0.0, 4.0, 1.0), 0.0))

	# Finger articulation: staggered, bounded, grip-driven.
	_check("fingers open when released", Acting.finger_curl(0.0, 0, 1) < 0.2)
	_check("fingers close on grip", Acting.finger_curl(1.0, 0, 1) > 0.9)
	_check("fingers are staggered", Acting.finger_curl(1.0, 2, 1) > Acting.finger_curl(1.0, 0, 1))
	_check("fingers are bounded", Acting.finger_curl(2.0, 5, 1) <= 1.4)

	print("PERFORMANCE TESTS: %d passed, %d failed" % [_pass, _fail])
	quit(1 if _fail > 0 else 0)

func _check(label: String, ok: bool) -> void:
	if ok:
		_pass += 1
	else:
		_fail += 1
		printerr("FAIL: ", label)
