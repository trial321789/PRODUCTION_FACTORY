extends SceneTree

# =====================================================
# CONTACT METRICS
# Measures what a video cannot easily show:
#  - hips relative to the seat plane
#  - foot height above the floor while seated
#  - hand error against the arm-IK target
#   godot --headless --path . -s res://tools/measure_contacts.gd
# =====================================================

const Stickman = preload("res://scripts/stickman.gd")

const SEAT := 0.48
const HIP_MIN := 0.02
const HIP_MAX := 0.16
const FOOT_MAX := 0.10
const ARM_MAX := 0.03

var _stick
var _frames := 0
var _time := 0.0

func _init() -> void:
	var root := Node3D.new()
	get_root().add_child(root)
	_stick = Stickman.new()
	root.add_child(_stick)

func _process(delta: float) -> bool:
	_frames += 1
	_time += delta
	_stick.state.sit = 1.0
	_stick.update(_time, delta)

	if _frames < 20:
		return false

	var hip: float = _stick._hips.global_position.y - SEAT
	var foot: float = maxf(_stick._foot_l.global_position.y, _stick._foot_r.global_position.y)

	# Arm solve: the hand must land on its target.
	var target: Vector3 = _stick.mouth_point()
	_stick.arm_target = target
	_stick.update(_time, delta)
	var hand: float = (_stick._hand_r.global_position - target).length()

	var ok := hip >= HIP_MIN and hip <= HIP_MAX and foot <= FOOT_MAX and hand <= ARM_MAX
	print("CONTACT METRICS: hip_to_seat=%.3f foot_height=%.3f hand_error=%.3f -> %s" % [hip, foot, hand, "PASS" if ok else "FAIL"])
	quit(0 if ok else 1)
	return true
