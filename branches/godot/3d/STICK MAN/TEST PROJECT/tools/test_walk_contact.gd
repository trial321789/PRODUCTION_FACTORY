extends SceneTree

# =====================================================
# WALK CONTACT INTEGRATION TEST
# Runs the real stickman while the body travels forward and
# measures the world position of each stance foot.
#   planted foot drift must be ~0 while walking
#   and exactly 0 after stopping
#   godot --headless --path . -s res://tools/test_walk_contact.gd
# =====================================================

const Stickman = preload("res://scripts/stickman.gd")
const Gait = preload("res://scripts/gait.gd")

const SPEED := 1.0
const WALK_FRAMES := 60
const STOP_FRAMES := 20
const PLANT_TOLERANCE := 0.02

var _stick
var _time := 0.0
var _frames := 0
var _last := {}
var _was_stance := {}
var _walk_drift := 0.0
var _stop_drift := 0.0

func _init() -> void:
	var root := Node3D.new()
	get_root().add_child(root)
	_stick = Stickman.new()
	root.add_child(_stick)

func _process(delta: float) -> bool:
	_frames += 1
	_time += delta
	_stick.state.walk = 1.0

	if _frames <= WALK_FRAMES:
		_stick.position.z += SPEED * delta
		_stick.travel += SPEED * delta
	_stick.update(_time, delta)

	var u := Gait.phase(_stick.travel)
	for side in [-1, 1]:
		var stance: bool = Gait.foot_target(u, side).stance
		var foot: Node3D = _stick._foot_l if side < 0 else _stick._foot_r
		var p := foot.global_position
		if stance and _was_stance.get(side, false) and _last.has(side):
			var previous: Vector3 = _last[side]
			var drift: float = (p - previous).length()
			if _frames <= WALK_FRAMES:
				_walk_drift = maxf(_walk_drift, drift)
			else:
				_stop_drift = maxf(_stop_drift, drift)
		if stance:
			_last[side] = p
		_was_stance[side] = stance

	if _frames >= WALK_FRAMES + STOP_FRAMES:
		var ok_walk := _walk_drift < PLANT_TOLERANCE
		var ok_stop := _stop_drift < 0.001
		print("WALK CONTACT TESTS: planted drift %.4f m (walk), %.4f m (stop) -> %s" % [_walk_drift, _stop_drift, "PASS" if ok_walk and ok_stop else "FAIL"])
		quit(0 if ok_walk and ok_stop else 1)
		return true
	return false
