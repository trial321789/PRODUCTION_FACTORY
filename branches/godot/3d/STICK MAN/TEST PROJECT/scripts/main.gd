extends Node3D

# =====================================================
# STICK MAN VIDEO DIRECTOR
# JSON-driven scenes: action, emotion, caption, shot,
# camera move, environment, props and prop animation.
# Deterministic, no generative AI at render time.
# =====================================================

const Stickman = preload("res://scripts/stickman.gd")
const HybridActor = preload("res://scripts/hybrid_actor.gd")
const Stage = preload("res://scripts/stage.gd")
const Actions = preload("res://scripts/action_library.gd")
const Motion = preload("res://scripts/motion_intelligence.gd")
const Composition = preload("res://scripts/composition.gd")
const VFX = preload("res://scripts/vfx.gd")
const Spatial = preload("res://scripts/spatial_orientation.gd")
const Acting = preload("res://scripts/performance.gd")
const PartnerDirector = preload("res://scripts/partner_director.gd")
const Lighting = preload("res://scripts/lighting_director.gd")

const DEFAULT_SCENE := "res://data/scenes/phone_trap_20s.json"
const BLEND_TIME := 0.3

const CAMERAS := {
	"wide": { "pos": Vector3(0, 1.8, 5.6), "look": Vector3(0, 1.3, 0) },
	"medium": { "pos": Vector3(0, 1.7, 4.4), "look": Vector3(0, 1.4, 0) },
	"close": { "pos": Vector3(0, 1.9, 3.6), "look": Vector3(0, 2.0, 0) },
	"reaction": { "pos": Vector3(0.45, 2.0, 3.4), "look": Vector3(0, 2.0, 0) },
	"ots": { "pos": Vector3(1.3, 1.8, 2.4), "look": Vector3(0, 1.5, 0) },
	"phone": { "pos": Vector3(0.95, 1.2, 0.8), "look": Vector3(1.4, 0.9, -0.5) },
	"clock": { "pos": Vector3(-0.4, 2.55, -1.2), "look": Vector3(-1.3, 2.7, -2.87) },
	"tasks": { "pos": Vector3(0.4, 1.5, 2.6), "look": Vector3(0.9, 0.8, 0.7) },
	# Spatial views: the same interaction must survive a camera change.
	"front": { "pos": Vector3(0, 1.7, 5.0), "look": Vector3(0, 1.25, 0) },
	"side": { "pos": Vector3(4.8, 1.7, 0.15), "look": Vector3(0, 1.25, 0) },
	"three_quarter": { "pos": Vector3(3.3, 1.8, 3.4), "look": Vector3(0, 1.3, 0) },
	"insert": { "pos": Vector3(1.4, 1.5, 1.1), "look": Vector3(1.4, 0.8, -0.55) },
	# Conversation staging: both performers must fit with headroom.
	"two_shot": { "pos": Vector3(0.0, 2.2, 7.2), "look": Vector3(-0.35, 1.55, 0) },
	"over_shoulder": { "pos": Vector3(-1.5, 2.1, 4.2), "look": Vector3(0.8, 1.7, 0.2) },
	# Angle language: height, roll and profile carry emotion.
	"low_angle": { "pos": Vector3(0, 0.6, 5.6), "look": Vector3(0, 1.9, 0) },
	"high_angle": { "pos": Vector3(0, 3.8, 5.8), "look": Vector3(0, 1.4, 0) },
	"dutch": { "pos": Vector3(0, 1.9, 4.2), "look": Vector3(0, 1.9, 0), "roll": 0.2 },
	"profile_l": { "pos": Vector3(-4.0, 1.9, 1.0), "look": Vector3(0, 1.8, 0) },
	"profile_r": { "pos": Vector3(4.0, 1.9, 1.0), "look": Vector3(0, 1.8, 0) },
	"coin": { "pos": Vector3(-2.6, 0.7, 1.0), "look": Vector3(-1.4, 0.05, -0.5) }
}

var time := 0.0

var stick
var camera: Camera3D
var caption: RichTextLabel
var stage: Node3D

var _scenes: Array = []
var _scene_file := DEFAULT_SCENE
var _actor_type := "stickman"
var _character_path := ""
var _model_path := ""
var _clip_map := {}
var _face_overlay := true
var _index := 0
var _scene_time := 0.0
var _prev_states := {}
var _blend := 0.0
var _active_index := -1
var _last_dbg := -1
var _dip := 0.0
var _last_framing := "center"
var _fade: ColorRect
var _prop_home := {}
var _vfx_layer: Node3D
var _spawned_vfx := {}
var _move_velocity := 0.0
var _dip_length := 0.18
var _partner: Stickman
var _partner_cfg := {}
var _partner_rest := Vector3.ZERO
var _partner_off := Vector3.ZERO
var _current_emotion := "neutral"
var _reaction_pulse := 0.0
var _prop_velocity := {}
var _world_env: Environment
var _key_light: DirectionalLight3D
var _fill_light: OmniLight3D
var _rim_light: DirectionalLight3D

func _ready() -> void:
	var args := OS.get_cmdline_user_args()
	for i in args.size():
		if args[i] == "--scene" and i + 1 < args.size():
			_scene_file = args[i + 1]

	_setup_environment()
	_setup_lights()

	stage = Stage.new()
	add_child(stage)

	_vfx_layer = Node3D.new()
	add_child(_vfx_layer)

	_load_scenes()

	if _actor_type == "hybrid":
		stick = HybridActor.new()
		if not _model_path.is_empty():
			stick.model_path = _model_path
		if not _clip_map.is_empty():
			stick.clip_map = _clip_map
		stick.face_enabled = _face_overlay
	else:
		stick = Stickman.new()
		_load_character(_character_path)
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
	_world_env = env
	add_child(world)

func _setup_lights() -> void:
	_key_light = DirectionalLight3D.new()
	_key_light.rotation_degrees = Vector3(-42, 24, 0)
	_key_light.shadow_enabled = false
	add_child(_key_light)

	_fill_light = OmniLight3D.new()
	_fill_light.position = Vector3(0, 3.2, 1.5)
	_fill_light.omni_range = 10.0
	add_child(_fill_light)

	# Rim from behind separates the character from the backdrop.
	_rim_light = DirectionalLight3D.new()
	_rim_light.rotation_degrees = Vector3(-25, 160, 0)
	_rim_light.shadow_enabled = false
	add_child(_rim_light)

# Mood per scene: explicit "lighting" wins, else the environment's default.
func _apply_lighting(scene: Dictionary) -> void:
	var preset_name := str(scene.get("lighting", ""))
	if preset_name.is_empty():
		preset_name = Lighting.for_environment(str(scene.get("environment", "studio")))
	var p: Dictionary = Lighting.get_preset(preset_name)

	_key_light.light_color = p["key"]
	_key_light.light_energy = float(p["key_energy"])
	_fill_light.light_color = p["fill"]
	_fill_light.light_energy = float(p["fill_energy"])
	_rim_light.light_color = p["rim"]
	_rim_light.light_energy = float(p["rim_energy"])

	if _world_env:
		_world_env.ambient_light_energy = float(p["ambient"])
		_world_env.fog_enabled = float(p["fog"]) > 0.0
		_world_env.fog_density = float(p["fog"])
		_world_env.fog_light_color = p["fog_color"]
		_world_env.background_color = p["bg"]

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
	_actor_type = str(data.get("actor", "stickman"))
	_character_path = str(data.get("character", ""))
	_model_path = str(data.get("model", ""))
	_clip_map = data.get("clip_map", {}) as Dictionary
	_face_overlay = bool(data.get("face_overlay", true))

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
	var intent := str(scene.get("intent", ""))
	if intent in ["pick_up_phone", "answer_phone"]:
		return "phone"
	if intent in ["sit_down", "stand_up"]:
		return "medium"
	if intent in ["walk_to_desk", "walk_to_chair"]:
		return "wide"
	if intent == "react_bad_news":
		return "reaction"
	if intent == "celebrate":
		return "close"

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
	if emotion == "fear":
		return "low_angle"
	if emotion == "sad":
		return "high_angle"
	if emotion == "thinking":
		return "profile_l"
	if emotion == "frustrated":
		return "dutch"
	if emotion == "surprised":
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

	# Adaptive pacing: a long hold gets a second shot so the frame
	# changes while the performance settles.
	var cut_at := float(scene.get("camera_cut_at", -1.0))
	var after := str(scene.get("camera_after", ""))
	if cut_at > 0.0 and _scene_time >= cut_at and not after.is_empty():
		preset_name = after

	var preset: Dictionary = CAMERAS.get(preset_name, CAMERAS["medium"])
	var pos: Vector3 = preset.pos
	var look: Vector3 = preset.look
	# Prop shots are anchored to the prop and placed on the far side of it
	# from the character, so the body can never block the insert.
	if preset_name in ["insert", "phone"]:
		var prop_name := str(scene.get("insert_prop", "phone")) if preset_name == "insert" else "phone"
		var target_prop: Node3D = stage.get_prop(prop_name)
		if target_prop:
			var anchor := target_prop.global_position
			var away: Vector3 = stick.position - anchor
			away.y = 0.0
			if away.length() < 0.01:
				away = Vector3.BACK
			pos = anchor - away.normalized() * 1.6 + Vector3(0, 0.70, 0)
			look = anchor + Vector3(0, 0.08, 0)

	# Framing continuity: keep the character on the same side of the frame
	# unless the scene explicitly motivates a change.
	var framing := Composition.continuity(_last_framing, str(scene.get("framing", "")))
	_last_framing = framing
	var offset := Composition.subject_offset(framing)
	look += offset
	pos += offset * 0.6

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

	# Character shots follow the subject when blocking has moved it;
	# prop shots (phone, clock, tasks, insert) stay aimed at the prop.
	if preset_name in ["wide", "medium", "close", "reaction", "ots", "front", "side", "three_quarter"]:
		pos += stick.position
		look += stick.position

	# Caption safe zone follows the shot size.
	if caption:
		caption.position = Composition.caption_position(preset_name)

	# Per-shot pull-back so different characters fit the same language.
	var cam_zoom: float = float(scene.get("camera_zoom", 1.0))
	if cam_zoom != 1.0:
		pos = look + (pos - look) * cam_zoom

	camera.position = pos
	camera.look_at(look)
	var roll: float = float(preset.get("roll", 0.0))
	if roll != 0.0:
		camera.rotate_object_local(Vector3(0, 0, 1), roll)

func _process(delta: float) -> void:
	time += delta
	if _scenes.is_empty():
		return

	_scene_time += delta
	var scene: Dictionary = _scenes[_index]

	while _scene_time > float(scene.duration):
		_scene_time -= float(scene.duration)
		_prev_states = _sample_scene(scene, float(scene.duration))
		_index = (_index + 1) % _scenes.size()
		_blend = BLEND_TIME
		scene = _scenes[_index]

	if _active_index != _index:
		_active_index = _index
		stage.setup(scene)
		_place_props(scene)
		_apply_lighting(scene)
		_setup_partner(scene)
		_prop_home = {}
		_prop_velocity = {}
		_spawned_vfx = {}
		for child in _vfx_layer.get_children():
			child.queue_free()
		# The beat decides the transition; a scene can still override it.
		var transition := str(scene.get("transition", ""))
		if transition.is_empty():
			var pacing: Dictionary = scene.get("pacing", {})
			transition = Composition.transition_for(str(pacing.get("category", "action")))
		if transition == "dip":
			var pacing: Dictionary = scene.get("pacing", {})
			_dip_length = Composition.dip_seconds(float(scene.duration), str(pacing.get("category", "action")))
			_dip = 1.0

	_dip = maxf(0.0, _dip - delta / maxf(0.05, _dip_length))
	_fade.color.a = _dip

	_blend = maxf(0.0, _blend - delta)

	var states := _sample_scene(scene, _scene_time)
	if _blend > 0.0 and not _prev_states.is_empty():
		var k := 1.0 - _blend / BLEND_TIME
		for key in states:
			states[key] = lerpf(float(_prev_states.get(key, 0.0)), float(states[key]), k)

	# External events shake the body, not just the face.
	if _reaction_pulse > 0.0:
		states["startle"] = maxf(float(states.get("startle", 0.0)), _reaction_pulse)
		_reaction_pulse = maxf(0.0, _reaction_pulse - delta * 4.0)

	for key in states:
		stick.state[key] = states[key]

	# Gaze is resolved BEFORE the pose so the eyes can use it this frame.
	_update_gaze(scene)

	# Emotional arc: a scene can act several emotions in order.
	var emotion := str(scene.get("emotion", "neutral"))
	var emotion_keys: Array = scene.get("emotion_keys", [])
	if not emotion_keys.is_empty():
		emotion = Acting.emotion_at(emotion_keys, _scene_time, emotion)
	_current_emotion = emotion
	stick.set_expression(emotion)
	stick.update(time, delta)

	_update_blocking(scene, delta)
	_update_contacts(scene, delta)
	_update_partner(delta)
	_update_vfx(scene)
	stage.animate(_scene_time, time)

	# Caption with a short fade in/out.
	caption.text = "[center]" + str(scene.get("caption", "")) + "[/center]"
	var local: float = _scene_time
	var duration: float = float(scene.duration)
	caption.modulate.a = clampf(minf(local / 0.25, (duration - local) / 0.25), 0.0, 1.0)

	_apply_camera(scene)

	if int(time) != _last_dbg:
		_last_dbg = int(time)
		print("DBG t=", int(time), " stick=", stick.position, " cam=", camera.position)
	stage.set_parallax(camera.position.x)

# Motion Intelligence intents replace a single action with a coordinated plan.
func _sample_scene(scene: Dictionary, t: float) -> Dictionary:
	var intent := str(scene.get("intent", ""))
	if not intent.is_empty() and Motion.has(intent):
		return Motion.sample(intent, t)
	return Actions.sample(str(scene.get("action", "idle")), t)

# Blocking: walk the body to the mark that the prop interaction needs.
# The body accelerates, brakes and turns; the gait follows the real distance.
func _update_blocking(scene: Dictionary, delta: float) -> void:
	var intent := str(scene.get("intent", ""))
	var walking := str(scene.get("action", "")) == "walk" or intent.begins_with("walk") or intent in ["sit_down", "stand_up"]
	var before: Vector3 = stick.position
	var target := Vector3.ZERO
	var has_target := false

	if not intent.is_empty() and Motion.has(intent):
		var marks := Motion.marks(intent, _scene_time)
		if not marks.is_empty():
			target = stage.get_mark(str(marks[0]))
			has_target = target != Vector3.ZERO

	var desired := 0.0
	if has_target and stick.position.distance_to(target) > 0.02:
		desired = 1.1
	_move_velocity = move_toward(_move_velocity, desired, 2.2 * delta)

	if has_target:
		stick.position = stick.position.move_toward(target, _move_velocity * delta)

	# Acting beats face the viewer; travel beats face where they are going.
	var face: float = stick.rotation.y
	var face_camera := intent in ["sit_down", "stand_up", "react_bad_news", "celebrate", "hold_phone", "sip_seated", "put_down_phone"]
	if face_camera:
		face = 0.0
	elif has_target:
		var dir: Vector3 = target - stick.position
		if dir.length() > 0.1:
			face = atan2(dir.x, dir.z)
	if face_camera or has_target:
		stick.rotation.y = lerp_angle(stick.rotation.y, face, clampf(delta * 3.0, 0.0, 1.0))

	# Gait distance = distance actually travelled, so a stance foot stays put.
	var moved: float = before.distance_to(stick.position)
	stick.travel += moved
	if walking and moved < delta * 0.05:
		# Walking in place still cycles at a nominal cadence.
		stick.travel += delta * 0.9

# Storytelling placement: metaphor props sit near the body that reads them.
func _place_props(scene: Dictionary) -> void:
	for placement in scene.get("prop_placement", []):
		var node: Node3D = stage.get_prop(str(placement.get("prop", "")))
		if node == null:
			continue
		var offset: Array = placement.get("offset", [0, 0, 0])
		node.position = stick.position + Vector3(float(offset[0]), float(offset[1]), float(offset[2]))

# A second performer for conversations.
func _setup_partner(scene: Dictionary) -> void:
	if _partner:
		_partner.queue_free()
		_partner = null
	_partner_cfg = scene.get("partner", {})
	if _partner_cfg.is_empty():
		return

	_partner = Stickman.new()
	_partner.config = stick.config.duplicate(true)
	var offset: Array = _partner_cfg.get("offset", [-1.4, 0, 0.4])
	_partner_rest = stick.position + Vector3(float(offset[0]), float(offset[1]), float(offset[2]))
	# Enter and exit on the partner's own side - never through the main character.
	var away := -1.0 if float(offset[0]) >= 0.0 else 1.0
	_partner_off = _partner_rest + Vector3(2.4 * away, 0.0, -0.6)
	# A walk-in scene starts off stage.
	_partner.position = _partner_off if float(_partner_cfg.get("enter_at", -1.0)) >= 0.0 else _partner_rest
	add_child(_partner)

	# Stage them facing each other.
	var to_main: Vector3 = stick.position - _partner.position
	_partner.rotation.y = atan2(to_main.x, to_main.z)
	stick.rotation.y = atan2(-to_main.x, -to_main.z)

func _update_partner(delta: float) -> void:
	if _partner == null:
		return
	# Timeline acting, optional mirroring, legacy reaction cue.
	var resolved: Dictionary = PartnerDirector.resolve(_partner_cfg, _scene_time, _current_emotion)
	var action := str(resolved["action"])
	var emotion := str(resolved["emotion"])

	# Dynamic blocking: enter, exit, travel. Movement owns the action while it lasts.
	var target := _partner_rest
	var enter := float(_partner_cfg.get("enter_at", -1.0))
	var exit := float(_partner_cfg.get("exit_at", -1.0))
	if enter >= 0.0 and _scene_time < enter:
		target = _partner_off
	elif exit >= 0.0 and _scene_time >= exit:
		target = _partner_off

	if _partner.position.distance_to(target) > 0.03:
		_partner.position = _partner.position.move_toward(target, 1.1 * delta)
		_partner.travel += 1.1 * delta
		action = "walk"
		var dir := target - _partner.position
		if dir.length() > 0.1:
			_partner.rotation.y = lerp_angle(_partner.rotation.y, atan2(dir.x, dir.z), clampf(delta * 4.0, 0.0, 1.0))
	else:
		var to_main: Vector3 = stick.position - _partner.position
		if to_main.length() > 0.1:
			_partner.rotation.y = lerp_angle(_partner.rotation.y, atan2(to_main.x, to_main.z), clampf(delta * 2.0, 0.0, 1.0))

	var states := Actions.sample(action, _scene_time)
	for key in states:
		_partner.state[key] = states[key]
	_partner.gaze_target = stick.eye_point()
	_partner.set_expression(emotion)
	_partner.update(time, delta)

# Gaze: eyes find the held prop first, then an explicit target.
func _update_gaze(scene: Dictionary) -> void:
	var intent := str(scene.get("intent", ""))
	var held: Array = []
	if not intent.is_empty() and Motion.has(intent):
		held = Motion.grips(intent, _scene_time)
	if not held.is_empty():
		var node: Node3D = stage.get_prop(str(held[0]))
		if node:
			stick.gaze_target = node.global_position
			return

	var gaze := str(scene.get("gaze", ""))
	if gaze == "partner" and _partner:
		stick.gaze_target = _partner.eye_point()
	elif gaze == "camera":
		stick.gaze_target = camera.global_position
	elif not gaze.is_empty() and stage.get_prop(gaze) != null:
		stick.gaze_target = stage.get_prop(gaze).global_position
	else:
		stick.gaze_target = Vector3.ZERO

# VFX cues: [{ "type": "shockwave", "at": 0.4 }] spawn once per scene.
func _update_vfx(scene: Dictionary) -> void:
	var cues: Array = scene.get("vfx", [])
	for i in cues.size():
		if _spawned_vfx.has(i):
			continue
		var cue = cues[i]
		var type := ""
		var at := 0.0
		var color = null
		if typeof(cue) == TYPE_DICTIONARY:
			type = str(cue.get("type", ""))
			at = float(cue.get("at", 0.0))
			if cue.has("color"):
				color = Color.from_string(str(cue["color"]), Color.WHITE)
		else:
			type = str(cue)
		if type.is_empty() or not VFX.TYPES.has(type):
			continue
		if _scene_time < at:
			continue
		_spawned_vfx[i] = true
		if typeof(cue) == TYPE_DICTIONARY and bool(cue.get("reaction", false)):
			_reaction_pulse = 1.0
		var fx := VFX.new()
		fx.setup(type, color)
		fx.position = _vfx_origin(cue)
		_vfx_layer.add_child(fx)

# Effects belong to the event, not always to the character's chest.
func _vfx_origin(cue) -> Vector3:
	var anchor := "character"
	if typeof(cue) == TYPE_DICTIONARY:
		anchor = str(cue.get("anchor", "character"))
	match anchor:
		"feet":
			return stick.position + Vector3(0, 0.1, 0)
		"mouth":
			return stick.mouth_point()
		"head":
			return stick.eye_point()
		_:
			if anchor.begins_with("prop:"):
				var node: Node3D = stage.get_prop(anchor.substr(5))
				if node:
					return node.global_position
			return Vector3(stick.position.x, 1.0, stick.position.z)

# Contacts: a gripped prop follows the hand, then returns home.
func _update_contacts(scene: Dictionary, delta: float) -> void:
	var intent := str(scene.get("intent", ""))
	var grips: Array = []
	if not intent.is_empty() and Motion.has(intent):
		grips = Motion.grips(intent, _scene_time)

	var modes: Dictionary = scene.get("prop_orientation", {})
	var anchors: Dictionary = scene.get("prop_anchor", {})

	# Every prop with a root participates: phone, cup, book, computer...
	stick.grip_amount = 0.0 if grips.is_empty() else 1.0
	stick.arm_target = Vector3.ZERO

	for prop in stage.get_prop_names():
		var node: Node3D = stage.get_prop(prop)
		if node == null:
			continue
		if not _prop_home.has(prop):
			_prop_home[prop] = node.position
		if grips.has(prop):
			var hand: Node3D = stick.grip_point()
			# The interaction anchor decides where the prop is held:
			# hand by default, mouth for a sip, eyes for a closer look.
			var anchor := str(anchors.get(prop, "hand"))
			var grip_pos := hand.global_position + Vector3(0, -0.04, 0.05)
			if anchor == "mouth":
				grip_pos = stick.mouth_point() + Vector3(0.0, -0.02, 0.12)
			elif anchor == "eyes":
				grip_pos = stick.eye_point() + Vector3(0.0, -0.18, 0.28)
			# Character-facing by default; the camera never silently owns it.
			var mode := Spatial.mode_from_string(str(modes.get(prop, "character")))
			var normal := Spatial.resolve_normal(mode, grip_pos, stick.eye_point(), camera.position, hand.global_position)
			var basis := Spatial.align_up(normal)
			if stage.get_prop_normal(prop) == "forward":
				basis = Spatial.align_forward(normal)
			# Weight: the prop lags the hand with a damped spring.
			var vel: Vector3 = _prop_velocity.get(prop, Vector3.ZERO)
			vel += (grip_pos - node.global_position) * 40.0 * delta
			vel *= exp(-10.0 * delta)
			node.global_transform = Transform3D(basis, node.global_position + vel * delta)
			_prop_velocity[prop] = vel
			# The hand solves toward the prop - the elbow follows the interaction.
			stick.arm_target = grip_pos
		else:
			node.position = _prop_home[prop]
			node.rotation = Vector3.ZERO
			_prop_velocity.erase(prop)

		# Object-based storytelling: a prop can shrink or grow through the shot.
		var arc: Dictionary = (scene.get("object_arc", {}) as Dictionary).get(prop, {})
		if not arc.is_empty():
			var k := clampf(_scene_time / maxf(0.001, float(scene.duration)), 0.0, 1.0)
			node.scale = Vector3.ONE * lerpf(float(arc.get("from", 1.0)), float(arc.get("to", 1.0)), k)
		else:
			node.scale = Vector3.ONE
