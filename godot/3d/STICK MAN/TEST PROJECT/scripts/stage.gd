extends Node3D

# =====================================================
# STAGE + PROP LIBRARY
# Data-driven set: the director calls setup(scene) and
# the stage rebuilds environment and props.
# =====================================================

const Gfx = preload("res://scripts/gfx.gd")
const Composition = preload("res://scripts/composition.gd")

const ENVIRONMENTS := {
	"studio": {
		"wall": Color(0.09, 0.16, 0.2),
		"floor": Color(0.63, 0.53, 0.4),
		"rug": Color(0.33, 0.12, 0.12),
		"stripe": Color(0.55, 0.33, 0.16)
	},
	"bedroom": {
		"wall": Color(0.17, 0.13, 0.22),
		"floor": Color(0.44, 0.34, 0.27),
		"rug": Color(0.22, 0.27, 0.4),
		"stripe": Color(0.38, 0.27, 0.2)
	},
	"office": {
		"wall": Color(0.1, 0.14, 0.18),
		"floor": Color(0.5, 0.48, 0.45),
		"rug": Color(0.18, 0.18, 0.2),
		"stripe": Color(0.35, 0.35, 0.38)
	},
	"school": {
		"wall": Color(0.16, 0.2, 0.16),
		"floor": Color(0.55, 0.45, 0.32),
		"rug": Color(0.3, 0.35, 0.25),
		"stripe": Color(0.45, 0.5, 0.3)
	},
	"hospital": {
		"wall": Color(0.2, 0.3, 0.32),
		"floor": Color(0.6, 0.62, 0.6),
		"rug": Color(0.35, 0.5, 0.5),
		"stripe": Color(0.5, 0.65, 0.65)
	},
	"street": {
		"wall": Color(0.12, 0.14, 0.2),
		"floor": Color(0.3, 0.3, 0.32),
		"rug": Color(0.2, 0.2, 0.22),
		"stripe": Color(0.5, 0.45, 0.3)
	},
	"park": {
		"wall": Color(0.18, 0.3, 0.2),
		"floor": Color(0.32, 0.42, 0.24),
		"rug": Color(0.25, 0.35, 0.2),
		"stripe": Color(0.4, 0.5, 0.3)
	},
	"shop": {
		"wall": Color(0.22, 0.17, 0.18),
		"floor": Color(0.5, 0.42, 0.35),
		"rug": Color(0.4, 0.2, 0.2),
		"stripe": Color(0.6, 0.45, 0.2)
	},
	"factory": {
		"wall": Color(0.14, 0.16, 0.18),
		"floor": Color(0.4, 0.4, 0.42),
		"rug": Color(0.3, 0.3, 0.32),
		"stripe": Color(0.55, 0.4, 0.2)
	},
	"lab": {
		"wall": Color(0.13, 0.18, 0.24),
		"floor": Color(0.55, 0.58, 0.62),
		"rug": Color(0.2, 0.35, 0.45),
		"stripe": Color(0.3, 0.6, 0.7)
	},
	"abstract": {
		"wall": Color(0.1, 0.08, 0.18),
		"floor": Color(0.2, 0.16, 0.3),
		"rug": Color(0.3, 0.2, 0.4),
		"stripe": Color(0.6, 0.3, 0.6)
	},
	"cafe": {
		"wall": Color(0.16, 0.12, 0.10),
		"floor": Color(0.42, 0.29, 0.20),
		"rug": Color(0.23, 0.16, 0.13),
		"stripe": Color(0.54, 0.35, 0.23)
	},
	"gym": {
		"wall": Color(0.10, 0.13, 0.15),
		"floor": Color(0.23, 0.25, 0.27),
		"rug": Color(0.13, 0.19, 0.23),
		"stripe": Color(0.29, 0.42, 0.48)
	},
	"library": {
		"wall": Color(0.14, 0.11, 0.09),
		"floor": Color(0.35, 0.27, 0.20),
		"rug": Color(0.18, 0.14, 0.09),
		"stripe": Color(0.48, 0.35, 0.23)
	},
	"rooftop": {
		"wall": Color(0.08, 0.10, 0.14),
		"floor": Color(0.23, 0.25, 0.28),
		"rug": Color(0.13, 0.14, 0.17),
		"stripe": Color(0.29, 0.35, 0.42)
	}
}

var _clock_hour: Node3D
var _clock_minute: Node3D
var _clock_speed := 0.5
var _notify: Array = []
var _task_boxes: Array = []
var _prop_nodes := {}
var _parallax := []

const PROPS := [
	"lamp", "plant", "crate", "desk", "phone", "clock", "book", "bed",
	"tasks", "chair", "computer", "money", "car", "wrench", "cup", "ball",
	"door", "window", "sofa", "tv", "bottle", "backpack"
]

# Blocking marks: where the body stands to use a prop.
const MARKS := {
	"chair_seat": Vector3(-1.3, 0.0, -0.10),
	"desk_front": Vector3(0.75, 0.0, 0.25),
	"phone_front": Vector3(0.95, 0.0, -0.10),
	"cup_front": Vector3(-0.90, 0.0, 0.10),
	"home": Vector3(0.0, 0.0, 0.80)
}

# Which local axis is the "front" of a prop: flat props face up,
# screens face forward.
const PROP_NORMALS := {
	"phone": "up",
	"cup": "up",
	"book": "up",
	"computer": "forward"
}

func get_prop_normal(name: String) -> String:
	return str(PROP_NORMALS.get(name, "up"))

func get_prop_names() -> Array:
	return _prop_nodes.keys()

# Plane, not just a point: the body must sit ON the chair.
func get_seat_height() -> float:
	return 0.48

func get_prop(name: String) -> Node3D:
	return _prop_nodes.get(name)

func get_mark(name: String) -> Vector3:
	return MARKS.get(name, Vector3.ZERO)

func setup(scene: Dictionary) -> void:
	_clock_hour = null
	_clock_minute = null
	_clock_speed = float(scene.get("clock_speed", 0.5))
	_notify = []
	_task_boxes = []
	_prop_nodes = {}
	_parallax = []

	for child in get_children():
		remove_child(child)
		child.queue_free()

	var env_name: String = scene.get("environment", "studio")
	var env: Dictionary = ENVIRONMENTS.get(env_name, ENVIRONMENTS["studio"])
	_build_base(env)

	for prop in scene.get("props", []):
		_build_prop(str(prop))

func _build_base(env: Dictionary) -> void:
	var floor_mesh := MeshInstance3D.new()
	var plane := PlaneMesh.new()
	plane.size = Vector2(20, 20)
	floor_mesh.mesh = plane
	floor_mesh.material_override = Gfx.standard(env.floor, 1.0)
	add_child(floor_mesh)
	_register_parallax(floor_mesh, "floor")

	var wall := MeshInstance3D.new()
	var wall_box := BoxMesh.new()
	wall_box.size = Vector3(18, 9, 0.2)
	wall.mesh = wall_box
	wall.position = Vector3(0, 4.5, -3.0)
	wall.material_override = Gfx.standard(env.wall, 1.0)
	add_child(wall)
	_register_parallax(wall, "wall")

	var stripe := MeshInstance3D.new()
	var stripe_box := BoxMesh.new()
	stripe_box.size = Vector3(18, 0.3, 0.05)
	stripe.mesh = stripe_box
	stripe.position = Vector3(0, 2.4, -2.88)
	stripe.material_override = Gfx.standard(env.stripe, 0.9)
	add_child(stripe)
	_register_parallax(stripe, "stripe")

	var rug := MeshInstance3D.new()
	var rug_mesh := CylinderMesh.new()
	rug_mesh.top_radius = 1.7
	rug_mesh.bottom_radius = 1.7
	rug_mesh.height = 0.02
	rug.mesh = rug_mesh
	rug.position = Vector3(0, 0.011, 0.6)
	rug.scale = Vector3(1, 1, 0.72)
	rug.material_override = Gfx.standard(env.rug, 1.0)
	add_child(rug)
	_register_parallax(rug, "rug")

	# Curved backdrop: side and three-quarter views never see the void.
	var backdrop := MeshInstance3D.new()
	var shell := CylinderMesh.new()
	shell.top_radius = 8.0
	shell.bottom_radius = 8.0
	shell.height = 12.0
	shell.radial_segments = 48
	shell.rings = 4
	shell.cap_top = false
	shell.cap_bottom = false
	backdrop.mesh = shell
	backdrop.position = Vector3(0, 5.0, 0)
	var shell_mat := StandardMaterial3D.new()
	shell_mat.albedo_color = Color(0.16, 0.17, 0.22)
	shell_mat.roughness = 1.0
	shell_mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	backdrop.material_override = shell_mat
	add_child(backdrop)

# Depth: layers slide against the camera, so a camera move reveals space.
func _register_parallax(node: Node3D, layer: String) -> void:
	_parallax.append({ "node": node, "base": node.position, "factor": Composition.parallax_factor(layer) })

func set_parallax(camera_x: float) -> void:
	for entry in _parallax:
		var node: Node3D = entry.node
		node.position.x = entry.base.x - camera_x * float(entry.factor)

func _box(parent: Node3D, size: Vector3, pos: Vector3, mat: Material, rot := Vector3.ZERO) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var mesh := BoxMesh.new()
	mesh.size = size
	mi.mesh = mesh
	mi.position = pos
	mi.rotation = rot
	mi.material_override = mat
	parent.add_child(mi)
	return mi

func _sphere(pos: Vector3, scl: Vector3, mat: Material, parent: Node3D = null) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var mesh := SphereMesh.new()
	mesh.radius = 1.0
	mesh.height = 2.0
	mi.mesh = mesh
	mi.position = pos
	mi.scale = scl
	mi.material_override = mat
	if parent == null:
		parent = self
	parent.add_child(mi)
	return mi

func _build_prop(name: String) -> void:
	match name:
		"lamp":
			_sphere(Vector3(0, 3.9, 0), Vector3(0.22, 0.22, 0.22), Gfx.standard(Color(1.0, 0.85, 0.5), 0.4, Color(1.0, 0.8, 0.4), 1.5))
			var cord := MeshInstance3D.new()
			var cord_mesh := CylinderMesh.new()
			cord_mesh.top_radius = 0.01
			cord_mesh.bottom_radius = 0.01
			cord_mesh.height = 2.0
			cord.mesh = cord_mesh
			cord.position = Vector3(0, 5.0, 0)
			cord.material_override = Gfx.standard(Color(0.05, 0.05, 0.05), 0.8)
			add_child(cord)
		"plant":
			var plant_root := Node3D.new()
			plant_root.position = Vector3(-1.9, 0.0, -0.95)
			add_child(plant_root)
			_prop_nodes["plant"] = plant_root
			var pot := MeshInstance3D.new()
			var pot_mesh := CylinderMesh.new()
			pot_mesh.top_radius = 0.22
			pot_mesh.bottom_radius = 0.16
			pot_mesh.height = 0.36
			pot.mesh = pot_mesh
			pot.position = Vector3(0, 0.18, 0)
			pot.material_override = Gfx.standard(Color(0.6, 0.32, 0.2), 0.9)
			plant_root.add_child(pot)
			var leaf_mat := Gfx.standard(Color(0.18, 0.38, 0.24), 0.9)
			for i in 5:
				var leaf := _sphere(
					Vector3(sin(i * 1.3) * 0.12, 0.6 + (i % 3) * 0.12, cos(i * 1.7) * 0.1),
					Vector3(0.07, 0.3, 0.05), leaf_mat, plant_root
				)
				leaf.rotation.z = (i - 2) * 0.25
		"crate":
			_box(self, Vector3(0.75, 0.75, 0.75), Vector3(1.9, 0.375, -0.9), Gfx.standard(Color(0.45, 0.29, 0.15), 0.9), Vector3(0, 0.4, 0))
		"desk":
			var wood := Gfx.standard(Color(0.4, 0.25, 0.13), 0.9)
			_box(self, Vector3(1.3, 0.07, 0.65), Vector3(1.55, 0.72, -0.7), wood)
			for dx in [-0.55, 0.55]:
				for dz in [-0.25, 0.25]:
					_box(self, Vector3(0.06, 0.72, 0.06), Vector3(1.55 + dx, 0.36, -0.7 + dz), wood)
		"phone":
			# One root so the phone can be gripped and carried.
			var phone_root := Node3D.new()
			phone_root.position = Vector3(1.4, 0.78, -0.55)
			add_child(phone_root)
			_prop_nodes["phone"] = phone_root
			_box(phone_root, Vector3(0.2, 0.03, 0.34), Vector3.ZERO, Gfx.standard(Color(0.02, 0.02, 0.03), 0.4))
			_box(phone_root, Vector3(0.17, 0.01, 0.28), Vector3(0, 0.02, 0), Gfx.standard(Color(0.05, 0.08, 0.12), 0.3, Color(0.3, 0.7, 1.0), 1.2))
			for i in 3:
				var n := _sphere(Vector3((i - 1) * 0.12, 0.22 + i * 0.1, 0.10), Vector3(0.05, 0.05, 0.05), Gfx.standard(Color(0.3, 0.8, 1.0), 0.3, Color(0.3, 0.8, 1.0), 2.0), phone_root)
				n.visible = false
				_notify.append(n)
		"clock":
			var face := MeshInstance3D.new()
			var disc := CylinderMesh.new()
			disc.top_radius = 0.28
			disc.bottom_radius = 0.28
			disc.height = 0.05
			face.mesh = disc
			face.position = Vector3(-1.3, 2.7, -2.87)
			face.rotation.x = PI / 2.0
			face.material_override = Gfx.standard(Color(0.95, 0.93, 0.88), 0.6)
			add_child(face)

			_clock_hour = Node3D.new()
			_clock_hour.position = Vector3(-1.3, 2.7, -2.8)
			add_child(_clock_hour)

			_clock_minute = Node3D.new()
			_clock_minute.position = Vector3(-1.3, 2.7, -2.79)
			add_child(_clock_minute)

			var hand_mat := Gfx.standard(Color(0.08, 0.08, 0.1), 0.5)
			_box(_clock_hour, Vector3(0.02, 0.12, 0.02), Vector3(0, 0.06, 0), hand_mat)
			_box(_clock_minute, Vector3(0.016, 0.2, 0.016), Vector3(0, 0.1, 0), hand_mat)
		"tasks":
			for i in 5:
				var box := _box(self, Vector3(0.35, 0.22, 0.3), Vector3(0.9, 0.11 + i * 0.22, 0.7), Gfx.standard(Color(0.55, 0.35, 0.2), 0.9), Vector3(0, i * 0.15, 0))
				box.visible = false
				_task_boxes.append(box)
		"book":
			var book_root := Node3D.new()
			book_root.position = Vector3(1.7, 0.78, -0.6)
			add_child(book_root)
			_prop_nodes["book"] = book_root
			_box(book_root, Vector3(0.3, 0.04, 0.22), Vector3.ZERO, Gfx.standard(Color(0.5, 0.15, 0.15), 0.8), Vector3(0, 0.2, 0))
			_box(book_root, Vector3(0.28, 0.03, 0.2), Vector3(0, 0.03, 0), Gfx.standard(Color(0.9, 0.88, 0.8), 0.8), Vector3(0, 0.15, 0))
		"bed":
			_box(self, Vector3(1.7, 0.35, 1.0), Vector3(-1.7, 0.18, -1.35), Gfx.standard(Color(0.35, 0.25, 0.18), 0.9))
			_box(self, Vector3(1.6, 0.18, 0.9), Vector3(-1.7, 0.44, -1.35), Gfx.standard(Color(0.35, 0.2, 0.3), 0.9))
			_box(self, Vector3(0.5, 0.12, 0.7), Vector3(-2.2, 0.55, -1.35), Gfx.standard(Color(0.9, 0.86, 0.8), 0.9))
		"chair":
			var chair_wood := Gfx.standard(Color(0.42, 0.27, 0.15), 0.9)
			_box(self, Vector3(0.5, 0.06, 0.5), Vector3(-1.3, 0.45, -0.3), chair_wood)
			_box(self, Vector3(0.5, 0.5, 0.06), Vector3(-1.3, 0.7, -0.55), chair_wood)
			for dx in [-0.2, 0.2]:
				for dz in [-0.2, 0.2]:
					_box(self, Vector3(0.05, 0.45, 0.05), Vector3(-1.3 + dx, 0.225, -0.3 + dz), chair_wood)
		"computer":
			var pc_root := Node3D.new()
			pc_root.position = Vector3(1.5, 0.95, -0.6)
			add_child(pc_root)
			_prop_nodes["computer"] = pc_root
			_box(pc_root, Vector3(0.6, 0.38, 0.05), Vector3.ZERO, Gfx.standard(Color(0.05, 0.05, 0.06), 0.4))
			_box(pc_root, Vector3(0.54, 0.32, 0.01), Vector3(0, 0, 0.03), Gfx.standard(Color(0.06, 0.1, 0.14), 0.2, Color(0.2, 0.6, 1.0), 1.0))
			_box(pc_root, Vector3(0.1, 0.2, 0.08), Vector3(0, -0.29, 0), Gfx.standard(Color(0.1, 0.1, 0.12), 0.5))
			_box(pc_root, Vector3(0.5, 0.04, 0.25), Vector3(0, -0.40, 0.15), Gfx.standard(Color(0.1, 0.1, 0.12), 0.5))
		"money":
			var money_root := Node3D.new()
			money_root.position = Vector3(-1.2, 0.0, -0.5)
			add_child(money_root)
			_prop_nodes["money"] = money_root
			var gold := Gfx.standard(Color(0.9, 0.7, 0.15), 0.4)
			for i in 4:
				var coin := MeshInstance3D.new()
				var coin_mesh := CylinderMesh.new()
				coin_mesh.top_radius = 0.09
				coin_mesh.bottom_radius = 0.09
				coin_mesh.height = 0.03
				coin.mesh = coin_mesh
				coin.position = Vector3(-0.2, 0.02 + i * 0.03, 0)
				coin.material_override = gold
				money_root.add_child(coin)
			_box(money_root, Vector3(0.3, 0.02, 0.16), Vector3(0, 0.02, 0), Gfx.standard(Color(0.3, 0.6, 0.35), 0.7))
		"car":
			var car_body := Gfx.standard(Color(0.75, 0.2, 0.18), 0.5)
			_box(self, Vector3(1.6, 0.35, 0.8), Vector3(1.3, 0.35, 0.8), car_body)
			_box(self, Vector3(0.9, 0.3, 0.7), Vector3(1.2, 0.62, 0.8), Gfx.standard(Color(0.7, 0.15, 0.15), 0.5))
			for dx in [-0.5, 0.5]:
				for dz in [-0.35, 0.35]:
					var wheel := MeshInstance3D.new()
					var wheel_mesh := CylinderMesh.new()
					wheel_mesh.top_radius = 0.18
					wheel_mesh.bottom_radius = 0.18
					wheel_mesh.height = 0.12
					wheel.mesh = wheel_mesh
					wheel.position = Vector3(1.3 + dx, 0.18, 0.8 + dz)
					wheel.rotation.z = PI / 2.0
					wheel.material_override = Gfx.standard(Color(0.05, 0.05, 0.06), 0.6)
					add_child(wheel)
		"wrench":
			var steel := Gfx.standard(Color(0.6, 0.62, 0.66), 0.4)
			_box(self, Vector3(0.06, 0.5, 0.06), Vector3(1.6, 0.35, -0.4), steel, Vector3(0, 0, 0.6))
			_box(self, Vector3(0.18, 0.1, 0.08), Vector3(1.72, 0.56, -0.4), steel)
		"cup":
			var cup_root := Node3D.new()
			cup_root.position = Vector3(-1.2, 0.09, -0.2)
			add_child(cup_root)
			_prop_nodes["cup"] = cup_root
			var cup := MeshInstance3D.new()
			var cup_mesh := CylinderMesh.new()
			cup_mesh.top_radius = 0.09
			cup_mesh.bottom_radius = 0.07
			cup_mesh.height = 0.18
			cup.mesh = cup_mesh
			cup.material_override = Gfx.standard(Color(0.9, 0.9, 0.92), 0.5)
			cup_root.add_child(cup)
		"ball":
			_sphere(Vector3(1.1, 0.16, 0.3), Vector3(0.16, 0.16, 0.16), Gfx.standard(Color(0.85, 0.6, 0.1), 0.6))
		"door":
			var wood := Gfx.standard(Color(0.42, 0.26, 0.14), 0.9)
			_box(self, Vector3(0.9, 2.0, 0.08), Vector3(-2.6, 1.0, -2.85), wood)
			_sphere(Vector3(-2.2, 1.0, -2.76), Vector3(0.04, 0.04, 0.04), Gfx.standard(Color(0.9, 0.75, 0.3), 0.3))
		"window":
			var frame := Gfx.standard(Color(0.55, 0.45, 0.32), 0.9)
			_box(self, Vector3(1.4, 1.1, 0.06), Vector3(2.4, 2.2, -2.86), frame)
			_box(self, Vector3(1.3, 1.0, 0.02), Vector3(2.4, 2.2, -2.80), Gfx.standard(Color(0.35, 0.55, 0.8), 0.2, Color(0.3, 0.5, 0.9), 0.8))
			_box(self, Vector3(0.04, 1.0, 0.03), Vector3(2.4, 2.2, -2.79), frame)
			_box(self, Vector3(1.3, 0.04, 0.03), Vector3(2.4, 2.2, -2.79), frame)
		"sofa":
			var fabric := Gfx.standard(Color(0.30, 0.32, 0.42), 1.0)
			_box(self, Vector3(1.6, 0.35, 0.6), Vector3(-1.6, 0.18, 0.9), fabric)
			_box(self, Vector3(1.6, 0.6, 0.15), Vector3(-1.6, 0.5, 1.15), fabric)
			_box(self, Vector3(0.15, 0.5, 0.6), Vector3(-2.35, 0.3, 0.9), fabric)
			_box(self, Vector3(0.15, 0.5, 0.6), Vector3(-0.85, 0.3, 0.9), fabric)
		"tv":
			_box(self, Vector3(0.7, 0.5, 0.06), Vector3(2.0, 1.15, -2.6), Gfx.standard(Color(0.05, 0.05, 0.06), 0.4))
			_box(self, Vector3(0.62, 0.42, 0.02), Vector3(2.0, 1.15, -2.56), Gfx.standard(Color(0.08, 0.12, 0.18), 0.2, Color(0.3, 0.6, 1.0), 0.9))
			_box(self, Vector3(0.3, 0.05, 0.2), Vector3(2.0, 0.88, -2.55), Gfx.standard(Color(0.1, 0.1, 0.12), 0.5))
		"bottle":
			var glass := Gfx.standard(Color(0.35, 0.6, 0.45), 0.3)
			var body := MeshInstance3D.new()
			var body_mesh := CylinderMesh.new()
			body_mesh.top_radius = 0.05
			body_mesh.bottom_radius = 0.06
			body_mesh.height = 0.24
			body.mesh = body_mesh
			body.position = Vector3(0.5, 0.12, 0.5)
			body.material_override = glass
			add_child(body)
			_box(self, Vector3(0.03, 0.08, 0.03), Vector3(0.5, 0.28, 0.5), glass)
		"backpack":
			var bag := Gfx.standard(Color(0.45, 0.22, 0.18), 1.0)
			_box(self, Vector3(0.35, 0.45, 0.18), Vector3(-2.2, 0.22, 0.6), bag)
			_box(self, Vector3(0.06, 0.4, 0.04), Vector3(-2.3, 0.22, 0.7), bag)
			_box(self, Vector3(0.06, 0.4, 0.04), Vector3(-2.1, 0.22, 0.7), bag)

# Props that act: clock hands, phone notifications, piling tasks.
func animate(scene_time: float, story_time: float) -> void:
	if _clock_minute:
		# Minute: 1 turn per simulated hour. Hour: 1 turn per 12 hours.
		var hours := story_time * _clock_speed
		_clock_minute.rotation.z = -hours * TAU
		_clock_hour.rotation.z = -hours * TAU / 12.0

	for i in _notify.size():
		var n: MeshInstance3D = _notify[i]
		var k := clampf((scene_time - 0.2 - i * 0.45) / 0.15, 0.0, 1.0)
		n.visible = k > 0.0
		n.scale = Vector3.ONE * 0.05 * (0.2 + 0.8 * k)

	for i in _task_boxes.size():
		var b: MeshInstance3D = _task_boxes[i]
		var k := clampf((scene_time - 0.15 - i * 0.3) / 0.2, 0.0, 1.0)
		b.visible = k > 0.0
		b.scale = Vector3.ONE * k
