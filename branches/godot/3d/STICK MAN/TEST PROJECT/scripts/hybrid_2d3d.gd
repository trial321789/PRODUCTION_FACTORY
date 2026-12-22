extends Node3D

# =====================================================
# HYBRID 2D/3D SCENE
# A flat 2D stickman (SubViewport) as a cutout inside
# the 3D room, directed with a cinematic 3D camera.
# =====================================================

const Stage = preload("res://scripts/stage.gd")
const HybridStickman = preload("res://scripts/hybrid_stickman.gd")

var time := 0.0

var _vp: SubViewport
var _char
var _sprite: Sprite3D
var _camera: Camera3D
var _caption: Label

func _ready() -> void:
	_setup_environment()
	_setup_lights()

	var stage := Stage.new()
	add_child(stage)
	stage.setup({ "environment": "bedroom", "props": ["bed", "lamp", "desk", "clock"] })

	_vp = SubViewport.new()
	_vp.size = Vector2i(400, 600)
	_vp.transparent_bg = true
	_vp.disable_3d = true
	_vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS

	_char = HybridStickman.new()
	_vp.add_child(_char)
	add_child(_vp)

	_sprite = Sprite3D.new()
	_sprite.texture = _vp.get_texture()
	_sprite.pixel_size = 0.0045
	_sprite.billboard = BaseMaterial3D.BILLBOARD_DISABLED
	_sprite.position = Vector3(0, 1.35, 0.2)
	add_child(_sprite)

	_camera = Camera3D.new()
	_camera.fov = 42.0
	_camera.current = true
	add_child(_camera)

	_caption = Label.new()
	_caption.position = Vector2(60, 1160)
	_caption.size = Vector2(600, 70)
	_caption.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	var font := SystemFont.new()
	font.font_names = PackedStringArray(["Georgia", "Times New Roman", "serif"])
	_caption.add_theme_font_override("font", font)
	_caption.add_theme_font_size_override("font_size", 30)
	_caption.add_theme_color_override("font_color", Color(1.0, 0.96, 0.88))
	_caption.add_theme_color_override("font_outline_color", Color(0.03, 0.02, 0.04))
	_caption.add_theme_constant_override("outline_size", 9)
	add_child(_caption)

func _setup_environment() -> void:
	var world := WorldEnvironment.new()
	var env := Environment.new()
	env.background_mode = Environment.BG_COLOR
	env.background_color = Color(0.05, 0.07, 0.09)
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color(0.6, 0.65, 0.75)
	env.ambient_light_energy = 0.8
	env.tonemap_mode = Environment.TONE_MAPPER_ACES
	world.environment = env
	add_child(world)

func _setup_lights() -> void:
	var key := DirectionalLight3D.new()
	key.rotation_degrees = Vector3(-42, 28, 0)
	key.light_color = Color(1.0, 0.94, 0.84)
	key.light_energy = 1.5
	add_child(key)

	var warm := OmniLight3D.new()
	warm.position = Vector3(-1.2, 2.6, 1.2)
	warm.light_color = Color(1.0, 0.8, 0.55)
	warm.light_energy = 3.0
	warm.omni_range = 8.0
	add_child(warm)

func _mood_for(t: float) -> String:
	if t < 2.0:
		return "neutral"
	if t < 4.0:
		return "wave"
	if t < 6.0:
		return "surprised"
	if t < 8.0:
		return "happy"
	return "laugh"

func _caption_for(t: float) -> String:
	if t < 2.0:
		return "A quiet room."
	if t < 4.0:
		return "Hello there!"
	if t < 6.0:
		return "What was that?"
	if t < 8.0:
		return "Nice."
	return "Ha!"

func _process(delta: float) -> void:
	time += delta

	_char.set_mood(_mood_for(time))
	_caption.text = _caption_for(time)

	var k := clampf(time / 10.0, 0.0, 1.0)
	var ease_k: float = 1.0 - pow(1.0 - k, 2.0)
	var pos := Vector3(0.9, 1.75, 5.4).lerp(Vector3(0.15, 1.4, 3.5), ease_k)
	pos.x += sin(time * 0.6) * 0.08
	_camera.position = pos
	_camera.look_at(Vector3(0, 1.15, 0))
