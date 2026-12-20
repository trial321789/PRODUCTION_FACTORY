extends Node3D

# =====================================================
# MOTION LAB
# Tests real skeletal animation clips from free sample
# characters against the procedural stickman approach.
# =====================================================

var time := 0.0

func _ready() -> void:
	_setup_scene()

	_spawn("res://assets/CesiumMan.glb", Vector3(-0.9, 0, 0), "Animation0", 0.85, 1.0)
	_spawn("res://assets/Fox.glb", Vector3(1.0, 0, -0.3), "Walk", 1.6, 0.02)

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
	floor_mesh.material_override = _mat(Color(0.2, 0.22, 0.25))
	add_child(floor_mesh)

	var camera := Camera3D.new()
	camera.position = Vector3(0, 1.1, 3.4)
	camera.current = true
	add_child(camera)
	camera.look_at(Vector3(0, 0.75, 0))

func _mat(color: Color) -> StandardMaterial3D:
	var mat := StandardMaterial3D.new()
	mat.albedo_color = color
	return mat

func _spawn(path: String, pos: Vector3, clip: String, speed: float, scl: float) -> void:
	var packed = load(path)
	if packed == null:
		push_warning("Cannot load " + path)
		return

	var inst = packed.instantiate()
	inst.position = pos
	inst.scale = Vector3.ONE * scl
	add_child(inst)

	var player := _find_anim(inst)
	if player == null:
		push_warning("No AnimationPlayer in " + path)
		return

	var names := player.get_animation_list()
	if names.is_empty():
		return

	var chosen := clip
	if not names.has(chosen):
		chosen = names[0]

	var anim := player.get_animation(chosen)
	if anim:
		anim.loop_mode = Animation.LOOP_LINEAR
	player.speed_scale = speed
	player.play(chosen)

func _find_anim(node: Node) -> AnimationPlayer:
	if node is AnimationPlayer:
		return node
	for child in node.get_children():
		var found := _find_anim(child)
		if found:
			return found
	return null

func _process(delta: float) -> void:
	time += delta
