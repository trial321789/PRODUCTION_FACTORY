extends SceneTree

# =====================================================
# MOTION INTELLIGENCE SELF-TEST
#   godot --headless --path . -s res://tools/test_motion.gd
# =====================================================

const Motion = preload("res://scripts/motion_intelligence.gd")
const Actions = preload("res://scripts/action_library.gd")

var _pass := 0
var _fail := 0

func _init() -> void:
	for name in Motion.names():
		var id := str(name)
		_check("intent has duration: " + id, Motion.duration(id) > 0.5)
		for t in [0.1, Motion.duration(id) * 0.5, Motion.duration(id) - 0.05]:
			var state := Motion.sample(id, t)
			_check("all channels present: %s @ %.1f" % [id, t], state.size() == Actions.defaults().size())
			var bounded := true
			for key in state:
				if absf(float(state[key])) > 1.6:
					bounded = false
			_check("channels bounded: %s @ %.1f" % [id, t], bounded)

	# Eyes lead the reach in pick_up_phone.
	var early := Motion.sample("pick_up_phone", 0.3)
	var mid := Motion.sample("pick_up_phone", 1.6)
	_check("eyes lead before the arm", absf(early.eye_x) > 0.0 and absf(mid.reach) > absf(early.reach))

	# Grip window opens and closes.
	_check("grip active mid-intent", Motion.grips("pick_up_phone", 1.8).has("phone"))
	_check("grip released at the end", Motion.grips("pick_up_phone", 3.1).is_empty())

	# Marks target the chair while sitting.
	_check("sit mark active", Motion.marks("sit_down", 1.5).has("chair_seat"))
	_check("sit mark released", Motion.marks("sit_down", 3.5).is_empty())

	# Interaction phases run in order.
	var order := ["look", "reach", "grip", "release", "recover"]
	var last := -1
	for t in [0.2, 1.3, 1.8, 3.0, 3.15]:
		var ph := Motion.phase("pick_up_phone", t)
		var at := order.find(ph)
		_check("phase %s @ %.1f is ordered" % [ph, t], at >= last)
		last = at
	_check("put-down intent exists", Motion.has("put_down_phone"))
	_check("turn intent exists", Motion.has("turn_to_phone"))

	# Determinism.
	_check("deterministic", Motion.sample("celebrate", 1.1) == Motion.sample("celebrate", 1.1))

	# Unknown intent is a safe no-op.
	var empty := Motion.sample("nope", 1.0)
	_check("unknown intent is neutral", absf(empty.reach) < 0.001)

	print("MOTION TESTS: %d passed, %d failed" % [_pass, _fail])
	quit(1 if _fail > 0 else 0)

func _check(label: String, ok: bool) -> void:
	if ok:
		_pass += 1
	else:
		_fail += 1
		printerr("FAIL: ", label)
