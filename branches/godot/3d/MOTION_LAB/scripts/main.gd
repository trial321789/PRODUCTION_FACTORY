extends Node3D

# =====================================================
# HYBRID CHARACTER BASE
# Natural body motion from a skinned character + clip
# library, expressive cartoon face from our acting
# system, blended between director actions.
# =====================================================

const ClipActor = preload("res://scripts/clip_actor.gd")
const FaceOverlay = preload("res://scripts/face_overlay.gd")

const BEATS := [
	{ "t": 0.0, "action": "idle", "emotion": "neutral" },
	{ "t": 2.5, "action": "reach", "emotion": "happy" },
	{ "t": 5.0, "action": "surprise", "emotion": "surprised" },
	{ "t": 7.0, "action": "sit", "emotion": "thinking" },
	{ "t": 9.5, "action": "shrug", "emotion": "confused" },
	{ "t": 12.0, "action": "laugh", "emotion": "laugh" }
]

var time := 0.0

var _actor
var _face
var _skeleton: Skeleton3D
var _head_bone := -1

func _ready() -> void:
	_setup_scene()

	_actor = ClipActor.new()
	add_child(_actor)
	var body = _actor.setup("res://assets/RobotExpressive.glb")
	if body:
		_fit_character(body, 1.8)

	_skeleton = _find_skeleton(body)
	if _skeleton:
		_head_bone = _find_bone(_skeleton, "Head")

	_face = FaceOverlay.new()
	add_child(_face)
	_face.set_world_size(0.35)

func _setup_scene() -> void:
	var world := WorldEnvironment.new()
	var env := Environment.new()
	env.background_mode = Environment.BG_COLOR
	env.background_color = Color(0.05, 0.07, 0.09)
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color(0.6, 0.65, 0.75)
	env.ambient_light_energy = 0.8
	world.environment = env
	add_child(world)

	var key := DirectionalLight3D.new()
	key.rotation_degrees = Vector3(-45, 30, 0)
	key.light_energy = 1.4
	add_child(key)

	var floor_mesh := MeshInstance3D.new()
	var plane := PlaneMesh.new()
	plane.size = Vector2(20, 20)
	floor_mesh.mesh = plane
	var mat := StandardMaterial3D.new()
	mat.albedo_color = Color(0.2, 0.22, 0.25)
	floor_mesh.material_override = mat
	add_child(floor_mesh)

	var camera := Camera3D.new()
	camera.position = Vector3(0, 1.15, 2.9)
	camera.current = true
	add_child(camera)
	camera.look_at(Vector3(0, 0.95, 0))

func _fit_character(inst: Node3D, target_height: float) -> void:
	var meshes: Array = []
	_collect_meshes(inst, meshes)

	var box := AABB()
	var first := true
	for mi in meshes:
		var mesh: MeshInstance3D = mi
		var b: AABB = mesh.global_transform * mesh.get_aabb()
		if first:
			box = b
			first = false
		else:
			box = box.merge(b)

	var h := box.size.y
	if h > 0.01:
		var s := target_height / h
		inst.scale = Vector3.ONE * s
		inst.position.y = -box.position.y * s
		inst.position.x = -box.get_center().x * s

func _collect_meshes(node: Node, out: Array) -> void:
	if node is MeshInstance3D:
		out.append(node)
	for child in node.get_children():
		_collect_meshes(child, out)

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

func _find_bone(skeleton: Skeleton3D, wanted: String) -> int:
	for i in skeleton.get_bone_count():
		if skeleton.get_bone_name(i).to_lower() == wanted.to_lower():
			return i
	return skeleton.get_bone_count() - 1

func _beat_for(t: float) -> Dictionary:
	var current: Dictionary = BEATS[0]
	for beat in BEATS:
		if t >= float(beat.t):
			current = beat
	return current

func _process(delta: float) -> void:
	time += delta

	var beat := _beat_for(time)
	_actor.play_action(beat.action, 0.3)
	_face.set_expression(beat.emotion)

	if _skeleton and _head_bone >= 0:
		var head_pos: Vector3 = _skeleton.global_transform * _skeleton.get_bone_global_pose(_head_bone).origin
		_face.global_position = head_pos + Vector3(0, 0.05, 0.25)
