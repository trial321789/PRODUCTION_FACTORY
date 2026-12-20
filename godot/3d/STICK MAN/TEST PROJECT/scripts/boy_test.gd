extends Node3D

# =====================================================
# BOY CHARACTER TEST
# Blender-generated character: plays Idle / Walk / Turn /
# React, drives facial blend shapes per emotion, blinks,
# and directs the camera.
# =====================================================

const EXPRESSIONS := {
	"happy": { "Brow.L": { "Up": 0.6 }, "Brow.R": { "Up": 0.6 }, "Mouth": { "Smile": 1.0 } },
	"surprised": { "Brow.L": { "Up": 1.0 }, "Brow.R": { "Up": 1.0 }, "Eye.L": { "Wide": 1.0 }, "Eye.R": { "Wide": 1.0 }, "Mouth": { "Open": 1.0 } },
	"fear": { "Brow.L": { "Up": 0.8 }, "Brow.R": { "Up": 0.8 }, "Eye.L": { "Wide": 1.0 }, "Eye.R": { "Wide": 1.0 }, "Mouth": { "Open": 0.8 } },
	"laugh": { "Brow.L": { "Up": 0.5 }, "Brow.R": { "Up": 0.5 }, "Eye.L": { "Blink": 1.0 }, "Eye.R": { "Blink": 1.0 }, "Mouth": { "Open": 1.0, "Smile": 0.6 } },
	"neutral": {}
}

const SHOTS := [
	{ "pos": Vector3(0.0, 1.2, 4.2), "look": Vector3(0.0, 0.9, 0.0) },
	{ "pos": Vector3(1.3, 1.1, 3.4), "look": Vector3(0.0, 0.9, 0.0) },
	{ "pos": Vector3(-1.5, 1.0, 3.2), "look": Vector3(0.0, 1.0, 0.0) },
	{ "pos": Vector3(0.0, 0.4, 3.0), "look": Vector3(0.0, 1.0, 0.0) }
]

const CLIPS := ["Idle", "Walk", "Turn", "React"]
const EMOTIONS := ["happy", "surprised", "fear", "laugh"]

var time := 0.0

var _player: AnimationPlayer
var _camera: Camera3D
var _morphs := {}
var _current := {}
var _cam_pos := Vector3(0, 1.2, 4.2)
var _cam_look := Vector3(0, 0.9, 0)
var _blink_timer := 2.0

func _ready() -> void:
	_setup_scene()

	var packed = load("res://assets/characters/boy.glb")
	if packed == null:
		push_error("boy.glb not imported")
		return

	var boy = packed.instantiate()
	add_child(boy)
	_fit_character(boy, 1.6)

	_player = _find_anim(boy)
	_collect_morphs(boy)

	if _player:
		_player.play("Idle")

func _setup_scene() -> void:
	var world := WorldEnvironment.new()
	var env := Environment.new()
	env.background_mode = Environment.BG_COLOR
	env.background_color = Color(0.09, 0.1, 0.14)
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color(0.65, 0.68, 0.78)
	env.ambient_light_energy = 0.9
	env.tonemap_mode = Environment.TONE_MAPPER_ACES
	world.environment = env
	add_child(world)

	var key := DirectionalLight3D.new()
	key.rotation_degrees = Vector3(-42, 28, 0)
	key.light_energy = 1.5
	add_child(key)

	var rim := OmniLight3D.new()
	rim.position = Vector3(-1.5, 2.2, -1.2)
	rim.light_color = Color(0.6, 0.75, 1.0)
	rim.light_energy = 2.0
	add_child(rim)

	var floor_mesh := MeshInstance3D.new()
	var plane := PlaneMesh.new()
	plane.size = Vector2(20, 20)
	floor_mesh.mesh = plane
	var mat := StandardMaterial3D.new()
	mat.albedo_color = Color(0.24, 0.24, 0.28)
	floor_mesh.material_override = mat
	add_child(floor_mesh)

	_camera = Camera3D.new()
	_camera.fov = 45.0
	_camera.current = true
	add_child(_camera)

func _fit_character(inst: Node3D, target_height: float) -> void:
	var skel := _find_skeleton(inst)
	if skel == null:
		return
	var min_y := INF
	var max_y := -INF
	for i in skel.get_bone_count():
		var p: Vector3 = skel.global_transform * skel.get_bone_global_pose(i).origin
		min_y = minf(min_y, p.y)
		max_y = maxf(max_y, p.y)
	var h := max_y - min_y
	if h > 0.01:
		var s := target_height / h
		inst.scale *= s
		inst.position.y = -min_y * s

func _find_skeleton(node: Node) -> Skeleton3D:
	if node == null:
		return null
	if node is Skeleton3D:
		return node
	for child in node.get_children():
		var found := _find_skeleton(child)
		if found:
			return found
	return null

func _find_anim(node: Node) -> AnimationPlayer:
	if node is AnimationPlayer:
		return node
	for child in node.get_children():
		var found := _find_anim(child)
		if found:
			return found
	return null

func _collect_morphs(node: Node) -> void:
	if node is MeshInstance3D and node.mesh:
		var count: int = node.mesh.get_blend_shape_count()
		if count > 0:
			var names := []
			for i in count:
				names.append(node.mesh.get_blend_shape_name(i))
			_morphs[node.name] = { "node": node, "names": names }
	for child in node.get_children():
		_collect_morphs(child)

func _set_morph(mesh_name: String, key: String, value: float, delta: float) -> void:
	if not _morphs.has(mesh_name):
		return
	var entry: Dictionary = _morphs[mesh_name]
	var names: Array = entry.names
	if not names.has(key):
		return
	var idx: int = names.find(key)
	var id := mesh_name + ":" + key
	var cur: float = float(_current.get(id, 0.0))
	cur = lerpf(cur, value, 1.0 - exp(-14.0 * delta))
	_current[id] = cur
	var node: MeshInstance3D = entry.node
	node.set_blend_shape_value(idx, cur)

func _process(delta: float) -> void:
	time += delta

	var phase: int = int(time / 3.0) % 4
	if _player and _player.current_animation != CLIPS[phase]:
		_player.play(CLIPS[phase], 0.3)

	# Blink on top of the expression.
	_blink_timer -= delta
	var blink := 0.0
	if _blink_timer < 0.12:
		blink = 1.0
	if _blink_timer <= 0.0:
		_blink_timer = 2.0 + absf(sin(time * 3.7)) * 3.0

	var preset: Dictionary = EXPRESSIONS[EMOTIONS[phase]]
	for mesh_name in ["Brow.L", "Brow.R", "Eye.L", "Eye.R", "Eyelid.L", "Eyelid.R", "Mouth"]:
		for key in ["Up", "Down", "Angry", "Wide", "Blink", "Smile", "Frown", "Open"]:
			var target := 0.0
			if preset.has(mesh_name) and preset[mesh_name].has(key):
				target = float(preset[mesh_name][key])
			if key == "Blink" and (mesh_name.begins_with("Eye") or mesh_name.begins_with("Eyelid")):
				target = maxf(target, blink)
			_set_morph(mesh_name, key, target, delta)

	# Camera direction per phase.
	var shot: Dictionary = SHOTS[phase]
	_cam_pos = _cam_pos.lerp(shot.pos, 1.0 - exp(-2.2 * delta))
	_cam_look = _cam_look.lerp(shot.look, 1.0 - exp(-2.2 * delta))
	_camera.position = _cam_pos
	_camera.look_at(_cam_look)
