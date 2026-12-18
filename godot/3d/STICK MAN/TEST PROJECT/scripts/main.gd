extends Node3D

# =====================================================
# STICK MAN VIDEO DIRECTOR
# Reads data/scenes/*.json and directs the stickman
# through scenes: action, emotion, caption, camera.
# Deterministic, no generative AI at render time.
# =====================================================

const Stickman = preload("res://scripts/stickman.gd")
const Stage = preload("res://scripts/stage.gd")
const Actions = preload("res://scripts/action_library.gd")

const SCENE_FILE := "res://data/scenes/phone_trap_20s.json"
const BLEND_TIME := 0.3

var time := 0.0

var stick: Stickman
var camera: Camera3D
var caption: Label
var stage: Node3D

var _scenes: Array = []
var _index := 0
var _scene_time := 0.0
var _prev_states := {}
var _blend := 0.0
var _cam_push := 0.0
var _active_index := -1

func _ready() -> void:
	_setup_environment()
	_setup_lights()

	stage = Stage.new()
	add_child(stage)

	stick = Stickman.new()
	_load_scenes()
	add_child(stick)

	camera = Camera3D.new()
	camera.fov = 50.0
	camera.current = true
	add_child(camera)

	_setup_captions()

func _setup_environment() -> void:
	var world := WorldEnvironment.new()
	var env := Environment.new()

	env.background_mode = Environment.BG_COLOR
	env.background_color = Color(0.05, 0.07, 0.09)

	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color(0.55, 0.62, 0.75)
	env.ambient_light_energy = 0.55

	env.tonemap_mode = Environment.TONE_MAPPER_ACES

	env.glow_enabled = true
	env.glow_intensity = 0.5
	env.glow_bloom = 0.05

	env.fog_enabled = true
	env.fog_light_color = Color(0.05, 0.08, 0.1)
	env.fog_density = 0.012

	world.environment = env
	add_child(world)

func _setup_lights() -> void:
	var key := DirectionalLight3D.new()
	key.rotation_degrees = Vector3(-42, 24, 0)
	key.light_color = Color(1.0, 0.93, 0.82)
	key.light_energy = 1.5
	key.shadow_enabled = true
	add_child(key)

	var warm := OmniLight3D.new()
	warm.position = Vector3(0, 3.2, 1.5)
	warm.light_color = Color(1.0, 0.75, 0.45)
	warm.light_energy = 2.5
	warm.omni_range = 10.0
	add_child(warm)

func _setup_captions() -> void:
	var layer := CanvasLayer.new()

	var label := Label.new()
	label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER

	var system := SystemFont.new()
	system.font_names = PackedStringArray(["Georgia", "Times New Roman", "serif"])

	var variation := FontVariation.new()
	variation.base_font = system
	variation.spacing_glyph = 2

	label.add_theme_font_override("font", variation)
	label.add_theme_font_size_override("font_size", 24)
	label.add_theme_color_override("font_color", Color(0.96, 0.9, 0.8, 0.95))
	label.add_theme_color_override("font_outline_color", Color(0.02, 0.02, 0.03, 0.9))
	label.add_theme_constant_override("outline_size", 7)

	label.position = Vector2(40, 1120)
	label.size = Vector2(640, 80)

	layer.add_child(label)
	add_child(layer)

	caption = label

func _load_scenes() -> void:
	var file := FileAccess.open(SCENE_FILE, FileAccess.READ)
	if file == null:
		push_error("Cannot open " + SCENE_FILE)
		return

	var data = JSON.parse_string(file.get_as_text())
	if typeof(data) != TYPE_DICTIONARY:
		push_error("Invalid scene JSON: " + SCENE_FILE)
		return

	_scenes = data.get("scenes", []) as Array
	_load_character(str(data.get("character", "")))

func _load_character(path: String) -> void:
	if path.is_empty():
		return

	var file := FileAccess.open(path, FileAccess.READ)
	if file == null:
		push_warning("Cannot open character config " + path)
		return

	var data = JSON.parse_string(file.get_as_text())
	if typeof(data) != TYPE_DICTIONARY:
		return

	stick.config.head_scale = float(data.get("head_scale", 1.0))
	stick.config.body = Color.from_string(str(data.get("body", "#1a171c")), Color(0.1, 0.09, 0.11))
	stick.config.overalls = Color.from_string(str(data.get("overalls", "#3d6fbf")), Color(0.2, 0.4, 0.75))
	stick.config.hat = Color.from_string(str(data.get("hat", "#c23a2f")), Color(0.75, 0.2, 0.18))
	stick.config.hat_enabled = bool(data.get("hat_enabled", true))

func _process(delta: float) -> void:
	time += delta
	if _scenes.is_empty():
		return

	_scene_time += delta
	var scene: Dictionary = _scenes[_index]

	while _scene_time > float(scene.duration):
		_scene_time -= float(scene.duration)
		_prev_states = Actions.sample(scene.action, float(scene.duration))
		_index = (_index + 1) % _scenes.size()
		_blend = BLEND_TIME
		scene = _scenes[_index]

	if _active_index != _index:
		_active_index = _index
		stage.setup(scene)

	_blend = maxf(0.0, _blend - delta)

	var states := Actions.sample(scene.action, _scene_time)
	if _blend > 0.0 and not _prev_states.is_empty():
		var k := 1.0 - _blend / BLEND_TIME
		for key in states:
			states[key] = lerpf(float(_prev_states.get(key, 0.0)), float(states[key]), k)

	for key in states:
		stick.state[key] = states[key]

	stick.set_expression(scene.get("emotion", "neutral"))
	stick.update(time, delta)

	# Caption with a short fade in/out.
	caption.text = scene.get("caption", "")
	var local: float = _scene_time
	var duration: float = float(scene.duration)
	caption.modulate.a = clampf(minf(local / 0.25, (duration - local) / 0.25), 0.0, 1.0)

	# Camera preset with a damped push.
	var presets := { "wide": 0.0, "medium": 0.3, "close": 0.55, "low": 0.35 }
	var target: float = presets.get(scene.get("camera", "medium"), 0.3)
	_cam_push = lerpf(_cam_push, target, 1.0 - exp(-4.0 * delta))
	camera.position = Vector3(0, lerpf(1.75, 1.63, _cam_push), lerpf(5.8, 4.95, _cam_push))
	camera.look_at(Vector3(0, 1.35, 0))
