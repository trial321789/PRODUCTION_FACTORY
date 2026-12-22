extends SceneTree

# =====================================================
# GAIT SELF-TEST
# The core invariant: a stance foot does not move in world space.
#   godot --headless --path . -s res://tools/test_gait.gd
# =====================================================

const Gait = preload("res://scripts/gait.gd")

var _pass := 0
var _fail := 0

func _init() -> void:
	_check("phase wraps", is_equal_approx(Gait.phase(0.0), 0.0) and is_equal_approx(Gait.phase(Gait.cycle_length()), 0.0))
	_check("phase advances with distance", Gait.phase(0.1) > 0.0)
	_check("deterministic", Gait.foot_target(0.33, -1) == Gait.foot_target(0.33, -1))

	# Feet alternate: never both in swing.
	var both_swing := 0
	var slide := 0.0
	var max_slide := 0.0
	for i in 200:
		var u := float(i) / 200.0
		var l := Gait.foot_target(u, -1)
		var r := Gait.foot_target(u, 1)
		if not l.stance and not r.stance:
			both_swing += 1
		# World position of a stance foot = root distance + local z.
		if l.stance:
			slide = u * Gait.cycle_length() + float(l.z)
	_check("at least one foot planted", both_swing == 0)

	# No-slide invariant for one full stance window.
	var first := Gait.foot_target(0.0, -1)
	var last := Gait.foot_target(Gait.STANCE_RATIO - 0.001, -1)
	var root_travel := (Gait.STANCE_RATIO - 0.001) * Gait.cycle_length()
	var foot_travel := float(last.z) - float(first.z)
	_check("stance foot cancels root motion", absf(root_travel + foot_travel) < 0.01)

	# Swing only lifts, stance never does.
	var stance_lift := 0.0
	var swing_peak := 0.0
	for i in 100:
		var u := float(i) / 100.0
		var f := Gait.foot_target(u, -1)
		if f.stance:
			stance_lift = maxf(stance_lift, float(f.y))
		else:
			swing_peak = maxf(swing_peak, float(f.y))
	_check("stance foot stays on the ground", stance_lift < 0.001)
	_check("swing foot lifts", swing_peak > 0.05)

	# Heel strike -> toe off.
	_check("heel at contact", float(Gait.foot_target(0.0, -1).roll) < 0.0)
	_check("toe at push-off", float(Gait.foot_target(Gait.STANCE_RATIO - 0.01, -1).roll) > 0.0)

	# Arms oppose the same-side leg.
	_check("arms opposite", Gait.arm_swing(0.0, -1) > 0.0 and Gait.arm_swing(0.0, 1) < 0.0)

	# Step variation: deterministic, bounded, different per step.
	var s0 := Gait.step_scale(0.0)
	var s1 := Gait.step_scale(Gait.STEP_LENGTH * 1.2)
	_check("step scale is deterministic", is_equal_approx(s0, Gait.step_scale(0.0)))
	_check("step scale is bounded", s0 >= 0.94 and s0 <= 1.06)
	_check("steps differ", not is_equal_approx(s0, s1))

	# Pelvis is symmetric over a full cycle.
	_check("pelvis symmetric", is_equal_approx(Gait.pelvis(0.0).yaw, Gait.pelvis(0.5).yaw))
	_check("pelvis bobs", Gait.pelvis(0.25).bob > Gait.pelvis(0.0).bob)

	print("GAIT TESTS: %d passed, %d failed" % [_pass, _fail])
	quit(1 if _fail > 0 else 0)

func _check(label: String, ok: bool) -> void:
	if ok:
		_pass += 1
	else:
		_fail += 1
		printerr("FAIL: ", label)
