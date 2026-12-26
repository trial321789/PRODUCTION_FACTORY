extends SceneTree

# =====================================================
# ARM IK SELF-TEST
#   godot --headless --path . -s res://tools/test_arm_ik.gd
# =====================================================

const ArmIK = preload("res://scripts/arm_ik.gd")
const UPPER := 0.42
const FORE := 0.42

var _pass := 0
var _fail := 0

func _init() -> void:
	_reach(Vector3(0, 1.5, 0), Vector3(0.4, 1.1, 0.5), Vector3(1, 0.2, 0))
	_reach(Vector3(0, 1.5, 0), Vector3(-0.3, 1.8, 0.4), Vector3(-1, 0, 0.3))
	_reach(Vector3(1, 1.2, -1), Vector3(1.1, 1.1, -0.2), Vector3(0, 1, 0))

	# Unreachable target: the arm straightens toward it, no NaN.
	var far := ArmIK.solve(Vector3.ZERO, Vector3(5, 0, 0), UPPER, FORE, Vector3.UP)
	_check("far target is finite", (far["hand"] as Vector3).is_finite())
	_check("far target clamps", absf((far["hand"] as Vector3).length() - (UPPER + FORE)) < 0.01)
	_check("far target aims at it", (far["hand"] as Vector3).normalized().dot(Vector3.RIGHT) > 0.99)

	# Degenerate target: no crash.
	var zero := ArmIK.solve(Vector3(1, 1, 1), Vector3(1, 1, 1), UPPER, FORE, Vector3.UP)
	_check("degenerate target is finite", (zero["elbow"] as Vector3).is_finite())

	# Deterministic.
	var a := ArmIK.solve(Vector3.ZERO, Vector3(0.3, 0.4, 0.2), UPPER, FORE, Vector3.UP)
	var b := ArmIK.solve(Vector3.ZERO, Vector3(0.3, 0.4, 0.2), UPPER, FORE, Vector3.UP)
	_check("deterministic", a == b)

	print("ARM IK TESTS: %d passed, %d failed" % [_pass, _fail])
	quit(1 if _fail > 0 else 0)

func _reach(shoulder: Vector3, target: Vector3, pole: Vector3) -> void:
	var solved := ArmIK.solve(shoulder, target, UPPER, FORE, pole)
	var elbow: Vector3 = solved["elbow"]
	var hand: Vector3 = solved["hand"]
	_check("upper arm length", absf((elbow - shoulder).length() - UPPER) < 0.01)
	_check("forearm length", absf((hand - elbow).length() - FORE) < 0.01)
	_check("hand reaches target", (hand - target).length() < 0.02)
	# Elbow on the pole side.
	var pole_dir := (pole - shoulder)
	pole_dir -= (target - shoulder).normalized() * pole_dir.dot((target - shoulder).normalized())
	_check("elbow follows the pole", (elbow - shoulder).dot(pole_dir) > 0.0)

func _check(label: String, ok: bool) -> void:
	if ok:
		_pass += 1
	else:
		_fail += 1
		printerr("FAIL: ", label)
