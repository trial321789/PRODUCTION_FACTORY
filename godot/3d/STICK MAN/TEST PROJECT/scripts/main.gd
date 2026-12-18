extends Node3D

# =====================================================
# STICK MAN VIDEO DIRECTOR
# JSON-driven scenes: action, emotion, caption, shot,
# camera move, environment, props and prop animation.
# Deterministic, no generative AI at render time.
# =====================================================

const Stickman = preload("res://scripts/stickman.gd")
const Stage = preload("res://scripts/stage.gd")
const Actions = preload("res://scripts/action_library.gd")

const DEFAULT_SCENE := "res://data/scenes/phone_trap_20s.json"
const BLEND_TIME := 0.3

const CAMERAS := {
	"wide": { "pos": Vector3(0, 1.8, 5.6), "look": Vector3(0, 1.3, 0) },
	"medium": { "pos": Vector3(0, 1.7, 4.4), "look": Vector3(0, 1.4, 0) },
	"close": { "pos": Vector3(0, 1.65, 3.0), "look": Vector3(0, 1.7, 0) },
	"reaction": { "pos": Vector3(0.5, 1.7, 2.8), "look": Vector3(0, 1.7, 0) },
	"ots": { "pos": Vector3(1.3, 1.8, 2.4), "look": Vector3(0, 1.5, 0) },
	"phone": { "pos": Vector3(0.95, 1.2, 0.8), "look": Vector3(1.4, 0.9, -0.5) },
	"clock": { "pos": Vector3(-0.4, 2.55, -1.2), "look": Vector3(-1.3, 2.7, -2.87) },
	"tasks": { "pos": Vector3(0.4, 1.5, 2.6), "look": Vector3(0.9, 0.8, 0.7) }
}

var time := 0.0

var stick: Stickman
var camera: Camera3D
var caption: RichTextLabel
var stage: Node3D

var _scenes: Array = []
var _scene_file := DEFAULT_SCENE
var _index := 0
var _scene_time := 0.0
var _prev_states := {}
var _blend := 0.0
var _active_index := -1
var _dip := 0.0
var _last_framing := "center"
var _fade: ColorRect

func _ready() -> void:
	var args := OS.get_cmdline_user_args()
	for i in args.size():
		if args[i] == "--scene" and i + 1 < args.size():
			_scene_file = args[i + 1]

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
	key.shadow_enabled = false
	add_child(key)

	var warm := OmniLight3D.new()
	warm.position = Vector3(0, 3.2, 1.5)
	warm.light_color = Color(1.0, 0.75, 0.45)
	warm.light_energy = 2.5
	warm.omni_range = 10.0
	add_child(warm)

func _setup_captions() -> void:
	var layer := CanvasLayer.new()

	var label := RichTextLabel.new()
	label.bbcode_enabled = true
	label.fit_content = true
	label.scroll_active = false
	label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART

	var system := SystemFont.new()
	system.font_names = PackedStringArray(["Georgia", "Times New Roman", "serif"])

	var variation := FontVariation.new()
	variation.base_font = system
	variation.spacing_glyph = 1

	label.add_theme_font_override("normal_font", variation)
	label.add_theme_font_size_override("normal_font_size", 30)
	label.add_theme_color_override("default_color", Color(1.0, 0.96, 0.88, 1.0))
	label.add_theme_color_override("font_outline_color", Color(0.02, 0.02, 0.03, 1.0))
	label.add_theme_constant_override("outline_size", 9)

	label.position = Vector2(60, 980)
	label.size = Vector2(600, 170)

	layer.add_child(label)
	add_child(layer)

	caption = label

	var fade := ColorRect.new()
	fade.color = Color(0, 0, 0, 0)
	fade.position = Vector2.ZERO
	fade.size = Vector2(720, 1280)
	fade.mouse_filter = Control.MOUSE_FILTER_IGNORE
	layer.add_child(fade)
	_fade = fade

func _load_scenes() -> void:
	var file := FileAccess.open(_scene_file, FileAccess.READ)
	if file == null:
		push_error("Cannot open " + _scene_file)
		return

	var data = JSON.parse_string(file.get_as_text())
	if typeof(data) != TYPE_DICTIONARY:
		push_error("Invalid scene JSON: " + _scene_file)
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
	stick.config.eye_scale = float(data.get("eye_scale", 1.0))
	stick.config.body = Color.from_string(str(data.get("body", "#1a171c")), Color(0.1, 0.09, 0.11))
	stick.config.overalls = Color.from_string(str(data.get("overalls", "#3d6fbf")), Color(0.2, 0.4, 0.75))
	stick.config.hat = Color.from_string(str(data.get("hat", "#c23a2f")), Color(0.75, 0.2, 0.18))
	stick.config.hat_enabled = bool(data.get("hat_enabled", true))
	stick.config.hat_style = str(data.get("hat_style", "cap"))

func _ease(u: float, mode: String) -> float:
	u = clampf(u, 0.0, 1.0)
	match mode:
		"in":
			return u * u * u
		"out":
			return 1.0 - pow(1.0 - u, 3.0)
		"snap":
			return 1.0 - pow(1.0 - u, 5.0)
		_:
			return u * u * (3.0 - 2.0 * u)

func _auto_camera(scene: Dictionary) -> String:
	var action := str(scene.get("action", "idle"))
	var emotion := str(scene.get("emotion", "neutral"))
	var props: Array = scene.get("props", [])

	if _index == 0:
		return "wide"
	if action == "scroll" and props.has("phone"):
		return "phone"
	if action == "clock_check" and props.has("clock"):
		return "clock"
	if action == "overwhelmed" and props.has("tasks"):
		return "tasks"
	if emotion in ["surprised", "fear"]:
		return "reaction"
	if emotion in ["happy", "laugh", "excited"]:
		return "close"
	return "medium"

func _apply_camera(scene: Dictionary) -> void:
	var cam = scene.get("camera", "auto")
	var preset_name := "auto"
	if typeof(cam) == TYPE_DICTIONARY:
		preset_name = str(cam.get("preset", "auto"))
	else:
		preset_name = str(cam)

	if preset_name.is_empty() or preset_name == "auto":
		preset_name = _auto_camera(scene)

	var preset: Dictionary = CAMERAS.get(preset_name, CAMERAS["medium"])
	var pos: Vector3 = preset.pos
	var look: Vector3 = preset.look

	# Framing continuity: keep the character on the same side of the frame
	# unless the scene explicitly asks for a change.
	var framing := str(scene.get("framing", ""))
	if framing.is_empty():
		if preset_name in ["wide", "medium", "close", "reaction"]:
			framing = _last_framing
	else:
		_last_framing = framing

	var fx := 0.0
	if framing == "left":
		fx = -0.35
	elif framing == "right":
		fx = 0.35
	look.x += fx
	pos.x += fx * 0.6

	var k := clampf(_scene_time / maxf(0.001, float(scene.duration)), 0.0, 1.0)
	var move := str(scene.get("camera_move", "static"))
	if move == "push":
		pos = pos.lerp(look, 0.1 * _ease(k, "out"))
	elif move == "pull":
		pos = pos.lerp(pos + (pos - look).normalized() * 1.2, 0.1 * _ease(k, "out"))
	elif move == "pan":
		pos.x += lerpf(-0.5, 0.5, _ease(k, "smooth"))
	elif move == "tilt":
		look.y += lerpf(-0.35, 0.45, _ease(k, "smooth"))
	elif move == "handheld":
		pos.x += sin(time * 2.1) * 0.02 + sin(time * 3.7) * 0.01
		pos.y += sin(time * 1.7) * 0.015

	camera.position = pos
	camera.look_at(look)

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
		if str(scene.get("transition", "cut")) == "dip":
			_dip = 1.0

	_dip = maxf(0.0, _dip - delta / 0.18)
	_fade.color.a = _dip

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

	stage.animate(_scene_time, time)

	# Caption with a short fade in/out.
	caption.text = "[center]" + str(scene.get("caption", "")) + "[/center]"
	var local: float = _scene_time
	var duration: float = float(scene.duration)
	caption.modulate.a = clampf(minf(local / 0.25, (duration - local) / 0.25), 0.0, 1.0)

	_apply_camera(scene)
