extends SceneTree

# =====================================================
# PERFORMANCE SELF-TEST
#   godot --headless --path . -s res://tools/test_performance.gd
# =====================================================

const Performance = preload("res://scripts/performance.gd")

var _pass := 0
var _fail := 0

func _init() -> void:
	var keys := [[0.5, "surprised"], [1.5, "sad"], [2.5, "happy"]]
	_check("fallback before the first key", Performance.emotion_at(keys, 0.1, "neutral") == "neutral")
	_check("first key applies", Performance.emotion_at(keys, 0.6, "neutral") == "surprised")
	_check("last key wins", Performance.emotion_at(keys, 2.0, "neutral") == "sad")
	_check("arc ends happy", Performance.emotion_at(keys, 9.0, "neutral") == "happy")
	_check("empty arc keeps fallback", Performance.emotion_at([], 1.0, "thinking") == "thinking")
	_check("malformed keys are ignored", Performance.emotion_at([["x"], 5], 1.0, "neutral") == "neutral")

	_check("straight ahead is centered", Performance.to_eye(Vector3(0, 0, -1)).is_equal_approx(Vector2.ZERO))
	_check("right target looks right", Performance.to_eye(Vector3(1, 0, -0.2)).x > 0.5)
	_check("up target looks up", Performance.to_eye(Vector3(0, 1, -0.2)).y > 0.5)
	var extreme := Performance.to_eye(Vector3(50, -50, -0.1))
	_check("eye values are bounded", absf(extreme.x) <= 1.0 and absf(extreme.y) <= 1.0)
	_check("zero direction is neutral", Performance.to_eye(Vector3.ZERO) == Vector2.ZERO)

	_check("surprise blinks fast", Performance.reaction_blink_delay("surprised") > 0.0)
	_check("sad blinks slower", Performance.reaction_blink_delay("sad") > Performance.reaction_blink_delay("surprised"))
	_check("neutral has no reaction blink", Performance.reaction_blink_delay("neutral") < 0.0)

	print("PERFORMANCE TESTS: %d passed, %d failed" % [_pass, _fail])
	quit(1 if _fail > 0 else 0)

func _check(label: String, ok: bool) -> void:
	if ok:
		_pass += 1
	else:
		_fail += 1
		printerr("FAIL: ", label)
