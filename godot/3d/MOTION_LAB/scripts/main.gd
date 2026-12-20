extends Node3D

# =====================================================
# HYBRID CHARACTER BASE
# Natural body motion from a skinned character + clip,
# expressive cartoon face from our acting system.
# =====================================================

const FaceOverlay = preload("res://scripts/face_overlay.gd")

var time := 0.0

var _face
var _skeleton: Skeleton3D
var _head_bone := -1

func _ready() -> void:
	_setup_scene()

	var body := _spawn("res://assets/CesiumMan.glb", Vector3(0, 0, 0), "Animation0", 0.85)
	_skeleton = _find_skeleton(body)

	if _skeleton:
		_head_bone = _find_head_bone(_skeleton)

	_face = FaceOverlay.new()
	add_child(_face)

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
	camera.position = Vector3(0, 1.1, 3.4)
	camera.current = true
	add_child(camera)
	camera.look_at(Vector3(0, 0.75, 0))

func _spawn(path: String, pos: Vector3, clip: String, speed: float) -> Node3D:
	var packed = load(path)
	if packed == null:
		push_warning("Cannot load " + path)
		return null

	var inst: Node3D = packed.instantiate()
	inst.position = pos
	add_child(inst)

	var player := _find_anim(inst)
	if player:
		var names := player.get_animation_list()
		if not names.is_empty():
			var chosen: String = clip if names.has(clip) else str(names[0])
			var anim := player.get_animation(chosen)
			if anim:
				anim.loop_mode = Animation.LOOP_LINEAR
			player.speed_scale = speed
			player.play(chosen)

	return inst

func _find_anim(node: Node) -> AnimationPlayer:
	if node is AnimationPlayer:
		return node
	for child in node.get_children():
		var found := _find_anim(child)
		if found:
			return found
	return null

func _find_skeleton(node: Node) -> Skeleton3D:
	if node is Skeleton3D:
		return node
	for child in node.get_children():
		var found := _find_skeleton(child)
		if found:
			return found
	return null

func _find_head_bone(skeleton: Skeleton3D) -> int:
	var last_neck := -1
	for i in skeleton.get_bone_count():
		var n := skeleton.get_bone_name(i).to_lower()
		if n.contains("neck_joint_2"):
			return i
		if n.contains("neck"):
			last_neck = i
	if last_neck >= 0:
		return last_neck
	return skeleton.get_bone_count() - 1

func _expression_for(t: float) -> String:
	if t < 2.0:
		return "neutral"
	if t < 3.5:
		return "happy"
	if t < 4.5:
		return "surprised"
	if t < 6.0:
		return "sad"
	if t < 7.5:
		return "confused"
	return "laugh"

func _process(delta: float) -> void:
	time += delta

	if _face:
		_face.set_expression(_expression_for(time))
		if _skeleton and _head_bone >= 0:
			var head_pos: Vector3 = _skeleton.global_transform * _skeleton.get_bone_global_pose(_head_bone).origin
			_face.global_position = head_pos + Vector3(0, 0.12, 0.12)
