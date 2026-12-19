extends SceneTree

# =====================================================
# ASSET LIBRARY SELF-TEST (in-project side)
#   godot --headless --path . -s res://tools/test_assets.gd
# =====================================================

const Actions = preload("res://scripts/action_library.gd")
const Stage = preload("res://scripts/stage.gd")
const Lighting = preload("res://scripts/lighting_director.gd")
const Vfx = preload("res://scripts/vfx.gd")

const CHARACTER_DIR := "res://data/characters"

var _pass := 0
var _fail := 0

func _init() -> void:
	# Every character file loads, has an id matching its name and sane values.
	var dir := DirAccess.open(CHARACTER_DIR)
	var count := 0
	if dir:
		dir.list_dir_begin()
		var file := dir.get_next()
		while not file.is_empty():
			if not dir.current_is_dir() and file.ends_with(".json"):
				count += 1
				var data = JSON.parse_string(FileAccess.get_file_as_string(CHARACTER_DIR + "/" + file))
				var id := file.get_basename()
				_check("character parses: " + id, typeof(data) == TYPE_DICTIONARY)
				if typeof(data) == TYPE_DICTIONARY:
					_check("character id: " + id, str(data.get("id", "")) == id)
					_check("character head scale: " + id, float(data.get("head_scale", 0.0)) > 0.0)
					_check("character color: " + id, Color.from_string(str(data.get("overalls", "")), Color.BLACK) != Color.BLACK)
			file = dir.get_next()
		dir.list_dir_end()
	_check("at least 8 characters", count >= 8)

	# Engine libraries grew.
	_check("at least 15 environments", Stage.ENVIRONMENTS.size() >= 15)
	_check("at least 22 props", Stage.PROPS.size() >= 22)
	_check("at least 23 actions", Actions.ACTIONS.size() >= 23)
	_check("at least 9 vfx", Vfx.TYPES.size() >= 9)

	# Every action has beat metadata and samples without errors.
	for action in Actions.ACTIONS:
		_check("natural length: " + action, Actions.NATURAL_LENGTH.has(action))
		_check("samples: " + action, Actions.sample(action, 0.4).size() == Actions.defaults().size())

	# Every environment has a valid mood.
	for env in Stage.ENVIRONMENTS:
		_check("mood for " + str(env), Lighting.validate(Lighting.for_environment(str(env))).is_empty())

	print("ASSET TESTS: %d passed, %d failed" % [_pass, _fail])
	quit(1 if _fail > 0 else 0)

func _check(label: String, ok: bool) -> void:
	if ok:
		_pass += 1
	else:
		_fail += 1
		printerr("FAIL: ", label)
