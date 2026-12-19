extends SceneTree

# =====================================================
# FORMAT LIBRARY SELF-TEST
#   godot --headless --path . -s res://tools/test_formats.gd
# =====================================================

const Formats = preload("res://scripts/format_library.gd")
const Vfx = preload("res://scripts/vfx.gd")

var _pass := 0
var _fail := 0

func _init() -> void:
	var all := Formats.load_all()
	_check("nine formats load", all.size() == 9)

	for id in all:
		var data: Dictionary = all[id]
		_check("valid: " + str(id), Formats.validate(data).is_empty())
		_check("id matches file: " + str(id), str(data["id"]) == str(id))
		_check("pacing in range: " + str(id), float(data["pacing_scale"]) >= 0.5 and float(data["pacing_scale"]) <= 2.0)
		var palette_ok := true
		for effect in data["vfx_palette"]:
			if not Vfx.TYPES.has(str(effect)):
				palette_ok = false
		_check("vfx palette known: " + str(id), palette_ok)

	_check("single lookup", not Formats.get_format("psychology").is_empty())
	_check("unknown format is empty", Formats.get_format("nope").is_empty())
	_check("missing field is reported", not Formats.validate({ "id": "x" }).is_empty())
	_check("bad range is reported", not Formats.validate({ "id": "x", "name": "x", "pacing_scale": 9.0, "camera_style": "wide", "vfx_palette": [], "min_scenes": 5, "max_scenes": 2 }).is_empty())
	_check("scene budget warns", Formats.check_scene_count(Formats.get_format("explainer"), 1).size() > 0)
	_check("scene budget is quiet inside range", Formats.check_scene_count(Formats.get_format("explainer"), 8).is_empty())

	# Format grammar applied to compiled scenes.
	var scenes := [
		{ "camera": "medium", "auto_camera": true, "pacing": { "category": "hook" }, "vfx": [] },
		{ "camera": "close", "auto_camera": false, "pacing": { "category": "payoff" }, "vfx": [] },
		{ "camera": "medium", "auto_camera": true, "pacing": { "category": "payoff" }, "vfx": [{ "type": "arrow" }] }
	]
	var applied := Formats.apply_scenes(scenes, Formats.get_format("psychology"))
	_check("auto camera takes the format habit", scenes[0].camera == "reaction")
	_check("an explicit camera is kept", scenes[1].camera == "close")
	_check("the payoff gets a palette effect", scenes[1].vfx.size() == 1)
	_check("existing vfx is kept", scenes[2].vfx.size() == 1 and scenes[2].vfx[0].type == "arrow")
	_check("changes are counted", int(applied["camera"]) == 2 and int(applied["vfx"]) == 1)
	_check("an empty format changes nothing", Formats.apply_scenes(scenes, {}).camera == 0)

	print("FORMAT TESTS: %d passed, %d failed" % [_pass, _fail])
	quit(1 if _fail > 0 else 0)

func _check(label: String, ok: bool) -> void:
	if ok:
		_pass += 1
	else:
		_fail += 1
		printerr("FAIL: ", label)
