extends SceneTree

# =====================================================
# LEG IK SELF-TEST
#   godot --headless --path . -s res://tools/test_leg_ik.gd
# =====================================================

const IK = preload("res://scripts/leg_ik.gd")
const THIGH := 0.48
const SHIN := 0.46

var _pass := 0
var _fail := 0

func _init() -> void:
	_round_trip(0.90, 0.0, 0.0)
	_round_trip(0.85, 0.0, 0.20)
	_round_trip(0.85, 0.0, -0.18)
	_round_trip(0.70, 0.0, 0.15)
	_round_trip(0.55, 0.0, 0.22)
	_round_trip(0.90, 0.06, 0.10)

	# Unreachable target: clamps to the longest honest leg instead of exploding.
	var far := IK.solve(1.5, 0.0, 0.0, THIGH, SHIN)
	var far_pos := IK.foot_position(1.5, THIGH, SHIN, far)
	_check("far target clamps to max reach", absf(far_pos.x - (1.5 - (THIGH + SHIN))) < 0.03 and absf(far_pos.y) < 0.03)

	# Knee bends when the hips drop.
	var low := IK.solve(0.55, 0.0, 0.15, THIGH, SHIN)
	_check("low hips bend the knee", low.y > 0.6)

	# Sitting helper stays inside the reachable range.
	var seat := IK.hip_height_for_seat(0.45, THIGH, SHIN)
	_check("seat height is reachable", seat > 0.05 and seat < THIGH + SHIN)

	print("LEG IK TESTS: %d passed, %d failed" % [_pass, _fail])
	quit(1 if _fail > 0 else 0)

func _round_trip(hip_y: float, foot_y: float, foot_z: float) -> void:
	var angles := IK.solve(hip_y, foot_y, foot_z, THIGH, SHIN)
	var back := IK.foot_position(hip_y, THIGH, SHIN, angles)
	_check(
		"round trip hip=%.2f foot=(%.2f, %.2f) -> (%.3f, %.3f)" % [hip_y, foot_y, foot_z, back.x, back.y],
		absf(back.x - foot_y) < 0.02 and absf(back.y - foot_z) < 0.02
	)

func _check(label: String, ok: bool) -> void:
	if ok:
		_pass += 1
	else:
		_fail += 1
		printerr("FAIL: ", label)
