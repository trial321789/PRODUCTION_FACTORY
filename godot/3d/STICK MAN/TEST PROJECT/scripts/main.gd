extends Node3D

# =====================================================
# STICK MAN - LAMP TEST (acting sequence)
# Notice -> reach -> jump -> miss -> shrug -> laugh -> point -> settle.
# 10 seconds at 30 FPS, built on the ANIMATION_BRAIN:
# intention, anticipation, overlap, follow-through, settle.
# =====================================================

const Stickman = preload("res://scripts/stickman.gd")
const Stage = preload("res://scripts/stage.gd")

var time := 0.0

var stick: Stickman
var camera: Camera3D
var caption: Label

func _ready() -> void:
	_setup_environment()
	_setup_lights()

	var stage := Stage.new()
	add_child(stage)

	stick = Stickman.new()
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
	label.add_theme_font_size_override("font_size", 22)
	label.add_theme_color_override("font_color", Color(0.96, 0.9, 0.8, 0.85))
	label.add_theme_color_override("font_outline_color", Color(0.02, 0.02, 0.03, 0.9))
	label.add_theme_constant_override("outline_size", 7)

	label.position = Vector2(40, 1160)
	label.size = Vector2(640, 60)

	layer.add_child(label)
	add_child(layer)

	caption = label

# --- Timing helpers: every segment gets its own easing. ---

func _ease(u: float, mode: String) -> float:
	u = clampf(u, 0.0, 1.0)
	match mode:
		"in":
			return u * u * u
		"out":
			return 1.0 - pow(1.0 - u, 3.0)
		"snap":
			return 1.0 - pow(1.0 - u, 5.0)
		"back":
			return 1.0 + 1.9 * pow(u - 1.0, 3.0) + 0.9 * pow(u - 1.0, 2.0)
		_:
			return u * u * (3.0 - 2.0 * u)

func _track(t: float, keys: Array) -> float:
	if t <= keys[0][0]:
		return keys[0][1]

	for i in range(1, keys.size()):
		if t <= keys[i][0]:
			var a: Array = keys[i - 1]
			var b: Array = keys[i]
			var u: float = (t - a[0]) / maxf(0.0001, b[0] - a[0])
			var mode: String = a[2] if a.size() > 2 else "smooth"
			return lerpf(a[1], b[1], _ease(u, mode))

	return keys[keys.size() - 1][1]

func _process(delta: float) -> void:
	time += delta

	# ===== ACTING TRACK =====
	# Eyes lead, head follows, chest lags, arms settle last.
	var eye_y := _track(time, [
		[0.0, 0.0], [1.4, 0.0, "snap"], [1.65, 0.95],
		[3.8, 0.95, "snap"], [3.95, 0.1],
		[4.6, 0.1, "smooth"], [5.1, 0.0],
		[7.25, 0.0, "snap"], [7.5, 0.5],
		[8.2, 0.5, "smooth"], [8.7, 0.0]
	])

	var look_y := _track(time, [
		[0.0, 0.0], [1.55, 0.0, "out"], [1.95, -0.5],
		[3.8, -0.5, "snap"], [3.95, 0.05],
		[4.4, 0.05, "smooth"], [4.9, 0.0],
		[7.3, 0.0, "out"], [7.6, -0.4],
		[8.2, -0.4, "smooth"], [8.8, 0.0]
	])

	var lean := _track(time, [
		[0.0, 0.0], [1.8, 0.0, "out"], [2.4, -0.06],
		[3.2, -0.1, "snap"], [3.38, -0.12],
		[3.5, -0.12, "in"], [3.62, 0.08],
		[3.85, 0.08, "snap"], [4.05, -0.12],
		[4.5, -0.12, "smooth"], [4.7, 0.03],
		[5.5, 0.03, "in"], [6.0, -0.04],
		[7.0, -0.04, "smooth"], [7.3, 0.02],
		[8.3, 0.02, "smooth"], [9.0, 0.0]
	])

	var startle := _track(time, [
		[0.0, 0.0], [3.82, 0.0, "snap"], [3.95, 1.0],
		[4.4, 1.0, "smooth"], [4.7, 0.0], [10.0, 0.0]
	])

	var reach := _track(time, [
		[0.0, 0.0], [1.9, 0.0, "out"], [2.5, 1.0],
		[3.75, 1.0, "snap"], [3.9, 0.0], [10.0, 0.0]
	])

	var jump := _track(time, [
		[0.0, 0.0], [3.2, 0.0, "snap"], [3.33, 1.0],
		[3.48, 1.0, "in"], [3.58, 0.0],
		[3.58, 0.0, "snap"], [3.72, -0.22],
		[3.95, 0.0], [10.0, 0.0]
	])

	var shrug := _track(time, [
		[0.0, 0.0], [4.5, 0.0, "out"], [4.75, 1.0],
		[5.4, 1.0, "smooth"], [5.7, 0.0], [10.0, 0.0]
	])

	var laugh := _track(time, [
		[0.0, 0.0], [5.85, 0.0, "snap"], [6.05, 1.0],
		[7.0, 1.0, "smooth"], [7.3, 0.0], [10.0, 0.0]
	])

	var point := _track(time, [
		[0.0, 0.0], [7.35, 0.0, "snap"], [7.55, 1.0],
		[8.1, 1.0, "smooth"], [8.4, 0.0], [10.0, 0.0]
	])

	stick.state.eye_x = 0.0
	stick.state.eye_y = eye_y
	stick.state.look_x = 0.0
	stick.state.look_y = look_y
	stick.state.lean = lean
	stick.state.twist = 0.0
	stick.state.startle = startle
	stick.state.reach = reach
	stick.state.jump = jump
	stick.state.shrug = shrug
	stick.state.laugh = laugh
	stick.state.point = point
	stick.state.bounce = laugh
	stick.state.walk = 0.0
	stick.state.wave = 0.0

	# Expression changes: eyes/brows blend first, the mouth follows.
	if time < 3.85:
		stick.set_expression("neutral")
	elif time < 4.5:
		stick.set_expression("surprised")
	elif time < 5.8:
		stick.set_expression("neutral")
	elif time < 7.3:
		stick.set_expression("laugh")
	elif time < 8.3:
		stick.set_expression("happy")
	else:
		stick.set_expression("neutral")

	stick.update(time, delta)

	# The failed jump pushes him back a little.
	stick.position.z = _track(time, [
		[0.0, 0.0], [3.6, 0.0, "snap"], [3.8, -0.1],
		[5.5, -0.1, "smooth"], [6.2, 0.0], [10.0, 0.0]
	])

	# Motivated camera: push while reaching, react on the miss, relax.
	var push := _track(time, [
		[0.0, 0.0], [1.5, 0.0, "in"], [3.3, 0.35],
		[3.85, 0.35, "snap"], [4.1, 0.55],
		[4.8, 0.55, "smooth"], [5.6, 0.45],
		[6.0, 0.5], [7.2, 0.5, "smooth"], [8.5, 0.3], [10.0, 0.3]
	])
	camera.position = Vector3(0, lerpf(1.75, 1.63, push), lerpf(5.8, 4.95, push))
	camera.look_at(Vector3(0, 1.35 - look_y * 0.18, 0))

	if time < 1.4:
		caption.text = "IDLE"
	elif time < 2.0:
		caption.text = "NOTICE"
	elif time < 3.2:
		caption.text = "REACH"
	elif time < 3.8:
		caption.text = "JUMP"
	elif time < 4.5:
		caption.text = "MISS"
	elif time < 5.8:
		caption.text = "SHRUG"
	elif time < 7.3:
		caption.text = "LAUGH"
	elif time < 8.3:
		caption.text = "POINT"
	else:
		caption.text = "SETTLE"
