extends SceneTree

# =====================================================
# PACING SELF-TEST
# Headless invariants for the adaptive pacing brain.
#   godot --headless --path . -s res://tools/test_pacing.gd
# =====================================================

const Pacing = preload("res://scripts/pacing.gd")
const Actions = preload("res://scripts/action_library.gd")

var _pass := 0
var _fail := 0

func _init() -> void:
	_check("hook is shorter than a normal beat", _d("idle", "neutral", 0, 14, 2.0) < _d("idle", "neutral", 5, 14, 2.0))
	_check("emotional breathes longer than explain", _d("think", "sad", 6, 14, 2.0) > _d("point", "neutral", 6, 14, 2.0))
	_check("long narration lengthens the scene", _d("idle", "neutral", 4, 14, 6.0) > _d("idle", "neutral", 4, 14, 1.0))
	_check("narration always fits", _d("jump", "happy", 4, 14, 5.0) >= 5.0)
	_check("payoff is the longest category", _plan("idle", "happy", 13, 14, 1.0)["duration"] >= _plan("idle", "happy", 4, 14, 1.0)["duration"])
	_check("hard cap is respected when silent", _d("sit", "sad", 6, 14, 0.0) <= Pacing.MAX_SCENE)
	_check("cap yields to a long narration", _d("sit", "sad", 6, 14, 30.0) >= 30.0)
	_check("floor is respected", _d("jump", "happy", 4, 14, 0.0) >= Pacing.MIN_SCENE)
	_check("duration_lock is respected", _locked())
	_check("long scene gets a second shot", _plan("idle", "neutral", 4, 14, 6.0)["cut_at"] > 0.0)
	_check("short scene has no second shot", _plan("jump", "happy", 4, 14, 0.0)["cut_at"] < 0.0)
	_check("estimate grows with words", Pacing.estimate_narration_s("one two three") < Pacing.estimate_narration_s("one two three four five six"))
	_check("markup is ignored in estimate", is_equal_approx(Pacing.estimate_narration_s("[b]hello[/b] there"), Pacing.estimate_narration_s("hello there")))
	_check("explicit beat wins", Pacing.classify({ "beat": "emotional", "action": "jump", "emotion": "happy" }, 3, 14) == "emotional")
	_check("format scale tightens", Pacing.compute({ "action": "think", "emotion": "thinking" }, 5, 14, 2.0, -1.0, 0.9)["duration"] < Pacing.compute({ "action": "think", "emotion": "thinking" }, 5, 14, 2.0)["duration"])

	for action in Actions.ACTIONS:
		_check("natural length exists for " + action, Actions.NATURAL_LENGTH.has(action))

	print("PACING TESTS: %d passed, %d failed" % [_pass, _fail])
	quit(1 if _fail > 0 else 0)

func _plan(action: String, emotion: String, index: int, total: int, narration: float) -> Dictionary:
	return Pacing.compute({ "action": action, "emotion": emotion }, index, total, narration)

func _d(action: String, emotion: String, index: int, total: int, narration: float) -> float:
	return float(_plan(action, emotion, index, total, narration)["duration"])

func _locked() -> bool:
	var plan := Pacing.compute({ "action": "idle", "emotion": "neutral", "duration": 7.25, "duration_lock": true }, 4, 14, 0.5)
	return is_equal_approx(float(plan["duration"]), 7.25)

func _check(label: String, ok: bool) -> void:
	if ok:
		_pass += 1
	else:
		_fail += 1
		printerr("FAIL: ", label)
