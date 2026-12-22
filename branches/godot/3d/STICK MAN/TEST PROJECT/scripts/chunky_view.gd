extends Node3D

# Turnaround view of the Blender-made chunky character.

var time := 0.0
var _camera: Camera3D

func _ready() -> void:
	var world := WorldEnvironment.new()
	var env := Environment.new()
	env.background_mode = Environment.BG_COLOR
	env.background_color = Color(0.08, 0.1, 0.15)
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color(0.7, 0.72, 0.8)
	env.ambient_light_energy = 0.9
	world.environment = env
	add_child(world)

	var key := DirectionalLight3D.new()
	key.rotation_degrees = Vector3(-40, 30, 0)
	key.light_energy = 1.4
	add_child(key)

	var floor_mesh := MeshInstance3D.new()
	var plane := PlaneMesh.new()
	plane.size = Vector2(20, 20)
	floor_mesh.mesh = plane
	var mat := StandardMaterial3D.new()
	mat.albedo_color = Color(0.2, 0.22, 0.26)
	floor_mesh.material_override = mat
	add_child(floor_mesh)

	var packed = load("res://assets/characters/chunky.glb")
	if packed:
		add_child(packed.instantiate())

	_camera = Camera3D.new()
	_camera.fov = 38.0
	_camera.current = true
	add_child(_camera)

func _process(delta: float) -> void:
	time += delta
	var a := time * 0.55
	_camera.position = Vector3(sin(a) * 3.3, 1.15, cos(a) * 3.3)
	_camera.look_at(Vector3(0, 0.85, 0))
