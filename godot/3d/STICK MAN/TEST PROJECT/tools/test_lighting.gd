extends SceneTree

# =====================================================
# LIGHTING SELF-TEST
#   godot --headless --path . -s res://tools/test_lighting.gd
# =====================================================

const Lighting = preload("res://scripts/lighting_director.gd")
const Stage = preload("res://scripts/stage.gd")

var _pass := 0
var _fail := 0

func _init() -> void:
	for name in Lighting.names():
		_check("preset valid: " + str(name), Lighting.validate(str(name)).is_empty())
		var p := Lighting.get_preset(str(name))
		_check("energy in range: " + str(name), float(p["key_energy"]) > 0.0 and float(p["key_energy"]) <= 3.0)
		_check("fog in range: " + str(name), float(p["fog"]) >= 0.0 and float(p["fog"]) <= 0.05)

	# Every stage environment has a mood.
	for env in Stage.ENVIRONMENTS:
		var preset := Lighting.for_environment(str(env))
		_check("environment mapped: " + str(env), Lighting.PRESETS.has(preset))

	_check("unknown lighting falls back to studio", Lighting.get_preset("nope") == Lighting.get_preset("studio"))
	_check("unknown environment falls back", Lighting.for_environment("nope") == "studio")

	# A returned preset is a copy, not the shared constant.
	var copy := Lighting.get_preset("night")
	copy["key_energy"] = 99.0
	_check("presets are isolated copies", float(Lighting.get_preset("night")["key_energy"]) != 99.0)

	_check("moods differ", Lighting.get_preset("day")["key"] != Lighting.get_preset("night")["key"])
	_check("unknown preset is reported", not Lighting.validate("nope").is_empty())

	print("LIGHTING TESTS: %d passed, %d failed" % [_pass, _fail])
	quit(1 if _fail > 0 else 0)

func _check(label: String, ok: bool) -> void:
	if ok:
		_pass += 1
	else:
		_fail += 1
		printerr("FAIL: ", label)
