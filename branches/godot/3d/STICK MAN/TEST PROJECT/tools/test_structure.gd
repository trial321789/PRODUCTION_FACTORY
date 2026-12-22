extends SceneTree

# =====================================================
# STORY STRUCTURE SELF-TEST
#   godot --headless --path . -s res://tools/test_structure.gd
# =====================================================

const Story = preload("res://scripts/story_structure.gd")

var _pass := 0
var _fail := 0

func _init() -> void:
	var good := [
		_scene(2.5, "hook"), _scene(3.0, "action"), _scene(3.0, "explain"),
		_scene(3.5, "emotional"), _scene(4.0, "payoff")
	]
	_check("a real arc passes", Story.analyze(good).pass)

	_check("a short list fails", not Story.analyze([_scene(2.0, "hook")]).pass)

	var flat := [
		_scene(3.0, "hook"), _scene(3.0, "action"), _scene(3.0, "action"),
		_scene(3.0, "action"), _scene(3.0, "payoff")
	]
	_check("a flat middle fails", not Story.analyze(flat).pass)

	var long_hook := [_scene(9.0, "hook"), _scene(3.0, "action"), _scene(3.0, "payoff")]
	_check("a long hook fails", not Story.analyze(long_hook).pass)

	var no_payoff := [_scene(2.0, "hook"), _scene(3.0, "action"), _scene(3.0, "explain")]
	_check("no payoff fails", not Story.analyze(no_payoff).pass)

	var summary := Story.analyze(good)
	_check("total is summed", is_equal_approx(float(summary.total), 16.0))
	_check("categories are reported", summary.categories.size() == 5)

	print("STRUCTURE TESTS: %d passed, %d failed" % [_pass, _fail])
	quit(1 if _fail > 0 else 0)

func _scene(duration: float, category: String) -> Dictionary:
	return { "duration": duration, "pacing": { "category": category } }

func _check(label: String, ok: bool) -> void:
	if ok:
		_pass += 1
	else:
		_fail += 1
		printerr("FAIL: ", label)
