extends SceneTree

# =====================================================
# STORYTELLING SELF-TEST
#   godot --headless --path . -s res://tools/test_storytelling.gd
# =====================================================

const Story = preload("res://scripts/storytelling.gd")
const Stage = preload("res://scripts/stage.gd")
const Vfx = preload("res://scripts/vfx.gd")

var _pass := 0
var _fail := 0

func _init() -> void:
	# Every metaphor is stageable.
	for name in Story.metaphor_names():
		var m: Dictionary = Story.METAPHORS[name]
		var props_ok := true
		for p in m.get("props", []):
			if not Stage.PROPS.has(str(p)):
				props_ok = false
		_check("props exist: " + str(name), props_ok)
		var vfx_ok := true
		for cue in m.get("vfx", []):
			if not Vfx.TYPES.has(str(cue.get("type", ""))):
				vfx_ok = false
		_check("vfx exist: " + str(name), vfx_ok)

	# Technique selection.
	_check("metaphor wins", Story.technique_for({ "metaphor": "growth" }, 1, 5) == "metaphor")
	_check("payoff is a punchline", Story.technique_for({}, 4, 5) == "punchline")
	_check("emotion arc is a reaction", Story.technique_for({ "emotion_keys": [[1.0, "sad"]] }, 2, 5) == "reaction")
	_check("plain is literal", Story.technique_for({}, 2, 5) == "literal")
	_check("before/after is a comparison", Story.technique_for({ "before_after": true }, 2, 5) == "comparison")

	# Reaction cut lands on the turn, inside the scene.
	_check("cut at the turn", is_equal_approx(Story.reaction_cut([[0.2, "a"], [1.6, "b"]], 4.0), 1.6))
	_check("early key is ignored", Story.reaction_cut([[0.1, "a"]], 4.0) < 0.0)
	_check("late key is ignored", Story.reaction_cut([[3.9, "a"]], 4.0) < 0.0)
	_check("no keys means no cut", Story.reaction_cut([], 4.0) < 0.0)

	# Object arc interpolation.
	var arc := { "from": 1.0, "to": 0.2 }
	_check("arc starts at from", is_equal_approx(Story.arc_value(arc, 0.0), 1.0))
	_check("arc ends at to", is_equal_approx(Story.arc_value(arc, 1.0), 0.2))
	_check("arc is clamped", is_equal_approx(Story.arc_value(arc, 2.0), 0.2))
	_check("empty arc is 1", is_equal_approx(Story.arc_value({}, 0.5), 1.0))

	# Resolve keeps explicit data and adds metaphor staging.
	var resolved := Story.resolve({ "metaphor": "money_drain", "props": ["desk"] }, 1, 4, 3.0)
	_check("metaphor props resolved", resolved.props.has("money"))
	_check("metaphor camera resolved", resolved.camera == "insert")
	_check("object arc resolved", resolved.object_arc.has("money"))
	_check("placement resolved", resolved.placements.size() == 1 and resolved.placements[0].prop == "money")
	_check("resolve does not touch explicit props", not resolved.props.has("desk"))

	print("STORYTELLING TESTS: %d passed, %d failed" % [_pass, _fail])
	quit(1 if _fail > 0 else 0)

func _check(label: String, ok: bool) -> void:
	if ok:
		_pass += 1
	else:
		_fail += 1
		printerr("FAIL: ", label)
