extends SceneTree

# =====================================================
# COMPOSITION SELF-TEST
#   godot --headless --path . -s res://tools/test_composition.gd
# =====================================================

const Comp = preload("res://scripts/composition.gd")

var _pass := 0
var _fail := 0

func _init() -> void:
	_check("center has no offset", Comp.subject_offset("center") == Vector3.ZERO)
	_check("left pushes negative", Comp.subject_offset("left").x < 0.0)
	_check("right pushes positive", Comp.subject_offset("right").x > 0.0)
	_check("strength scales", absf(Comp.subject_offset("left", 0.5).x) < absf(Comp.subject_offset("left").x))

	_check("near subject is a reaction", Comp.shot_size(1.5) == "reaction")
	_check("mid subject is a close", Comp.shot_size(2.5) == "close")
	_check("far subject is wide", Comp.shot_size(6.0) == "wide")

	_check("continuity keeps the side", Comp.continuity("left", "") == "left")
	_check("continuity honors an explicit change", Comp.continuity("left", "right") == "right")
	_check("flip reverses the side", Comp.continuity("left", "flip") == "right")

	_check("payoff dips", Comp.transition_for("payoff") == "dip")
	_check("hook cuts", Comp.transition_for("hook") == "cut")

	# Caption safe zones: tight shots keep the caption off the feet.
	_check("close caption is at the top", Comp.caption_position("close") == Comp.CAPTION_TOP)
	_check("reaction caption is at the top", Comp.caption_position("reaction") == Comp.CAPTION_TOP)
	_check("wide caption is at the bottom", Comp.caption_position("wide") == Comp.CAPTION_BOTTOM)
	_check("medium caption is at the bottom", Comp.caption_position("medium") == Comp.CAPTION_BOTTOM)

	# Dip length scales with the scene and the beat.
	_check("long scene dips longer", Comp.dip_seconds(4.0, "action") > Comp.dip_seconds(2.0, "action"))
	_check("payoff dips longer than action", Comp.dip_seconds(3.0, "payoff") > Comp.dip_seconds(3.0, "action"))
	_check("dip is bounded", Comp.dip_seconds(60.0, "payoff") <= 0.43 and Comp.dip_seconds(0.1, "action") >= 0.12)

	_check("rug moves most", Comp.parallax_factor("rug") > Comp.parallax_factor("wall"))
	_check("floor moves least", Comp.parallax_factor("floor") < Comp.parallax_factor("wall"))

	print("COMPOSITION TESTS: %d passed, %d failed" % [_pass, _fail])
	quit(1 if _fail > 0 else 0)

func _check(label: String, ok: bool) -> void:
	if ok:
		_pass += 1
	else:
		_fail += 1
		printerr("FAIL: ", label)
