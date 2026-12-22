extends Node3D

# =====================================================
# PROCEDURAL VFX
# Lightweight, deterministic, reusable effects.
# Spawn one, call advance(delta); it frees itself.
# =====================================================

const TYPES := {
	"speed_lines": { "life": 0.8 },
	"shockwave": { "life": 0.7 },
	"dust": { "life": 0.9 },
	"sparks": { "life": 0.8 },
	"highlight": { "life": 1.2 },
	"arrow": { "life": 1.0 },
	"notification": { "life": 0.9 },
	"confetti": { "life": 1.4 },
	"smoke": { "life": 1.6 }
}

# Each effect has a colour that makes sense for it; a cue can override.
const DEFAULT_COLORS := {
	"speed_lines": Color(0.80, 0.90, 1.0),
	"shockwave": Color(0.70, 0.85, 1.0),
	"dust": Color(0.75, 0.65, 0.50),
	"sparks": Color(1.0, 0.70, 0.30),
	"highlight": Color(1.0, 0.85, 0.40),
	"arrow": Color(0.50, 1.0, 0.60),
	"notification": Color(0.40, 0.80, 1.0),
	"confetti": Color(1.0, 0.45, 0.70),
	"smoke": Color(0.55, 0.55, 0.60)
}

var kind := ""
var life := 1.0
var _parts: Array = []
var _elapsed := 0.0
var _mat: StandardMaterial3D

# color = null means "use this effect's default".
func setup(type: String, color = null) -> void:
	kind = type
	life = float(TYPES.get(type, {}).get("life", 1.0))
	var chosen: Color = DEFAULT_COLORS.get(type, Color(1.0, 0.85, 0.4)) if color == null else color
	_mat = StandardMaterial3D.new()
	_mat.albedo_color = chosen
	_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	_build()

func _build() -> void:
	match kind:
		"speed_lines":
			for i in 7:
				var node := _box(Vector3(0.02, 0.02, 0.6), Vector3((i - 3) * 0.16, 0.2 + (i % 3) * 0.28, -0.4))
				_parts.append({ "node": node, "seed": float(i) * 1.7 })
		"shockwave":
			var ring := _torus(0.22, 0.02)
			_parts.append({ "node": ring })
		"dust":
			for i in 6:
				var puff := _sphere(0.06, Vector3((i - 2.5) * 0.08, 0.05, 0.0))
				_parts.append({ "node": puff, "seed": float(i) * 0.9 })
		"sparks":
			for i in 8:
				var spark := _sphere(0.025, Vector3.ZERO)
				var angle := TAU * float(i) / 8.0
				_parts.append({ "node": spark, "dir": Vector3(cos(angle), 0.6 + 0.4 * sin(angle * 3.0), sin(angle)) })
		"highlight":
			var halo := _torus(0.55, 0.015)
			halo.rotation.x = PI / 2.0
			_parts.append({ "node": halo })
		"arrow":
			var shaft := _box(Vector3(0.03, 0.03, 0.5), Vector3(0, 0, -0.25))
			var head := _box(Vector3(0.12, 0.12, 0.12), Vector3(0, 0, -0.55))
			head.rotation.x = PI / 4.0
			_parts.append({ "node": shaft })
			_parts.append({ "node": head })
		"notification":
			for i in 3:
				var dot := _sphere(0.05, Vector3(0.0, 0.5 + i * 0.18, 0.0))
				_parts.append({ "node": dot, "seed": float(i) * 0.6 })
		"confetti":
			for i in 10:
				var bit := _box(Vector3(0.04, 0.02, 0.06), Vector3((i % 5 - 2) * 0.08, 0.4, (i / 5) * 0.06))
				_parts.append({ "node": bit, "seed": float(i) * 0.7 })
		"smoke":
			for i in 5:
				var puff := _sphere(0.12, Vector3((i - 2) * 0.06, 0.1, 0.0))
				_parts.append({ "node": puff, "seed": float(i) * 0.5 })
		_:
			var fallback := _sphere(0.1, Vector3.ZERO)
			_parts.append({ "node": fallback })

func advance(delta: float) -> bool:
	_elapsed += delta
	var k := clampf(_elapsed / life, 0.0, 1.0)

	for p in _parts:
		var node: Node3D = p.node
		match kind:
			"speed_lines":
				node.position.z += delta * 3.5
				node.scale = Vector3.ONE * (1.0 - k)
			"shockwave":
				node.scale = Vector3(0.3 + k * 3.2, 0.3 + k * 3.2, 0.05)
			"dust":
				node.position.y += delta * 0.5
				node.position.x += sin(_elapsed * 6.0 + float(p.seed)) * delta * 0.05
				node.scale = Vector3.ONE * (1.0 - k)
			"sparks":
				node.position += (p.dir as Vector3) * delta * 1.4
				node.position.y -= delta * delta * 2.0
				node.scale = Vector3.ONE * maxf(0.01, 1.0 - k)
			"highlight":
				node.scale = Vector3.ONE * (1.0 + 0.15 * sin(_elapsed * 8.0))
				node.visible = int(_elapsed * 10.0) % 2 == 0
			"arrow":
				node.position.y += delta * 0.3
			"notification":
				var pop := clampf((_elapsed - float(p.seed) * 0.12) / 0.2, 0.0, 1.0)
				node.scale = Vector3.ONE * pop * (1.0 - k * 0.5)
			"confetti":
				node.position.y -= delta * 0.9
				node.position.x += sin(_elapsed * 5.0 + float(p.seed)) * delta * 0.15
				node.rotation.x += delta * 4.0
				node.rotation.z += delta * 6.0
			"smoke":
				node.position.y += delta * 0.35
				node.position.x += sin(_elapsed * 2.0 + float(p.seed)) * delta * 0.05
				node.scale = Vector3.ONE * (0.4 + k * 1.6)

	if k >= 1.0:
		queue_free()
		return true
	return false

func _process(delta: float) -> void:
	advance(delta)

func _box(size: Vector3, pos: Vector3) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var mesh := BoxMesh.new()
	mesh.size = size
	mi.mesh = mesh
	mi.position = pos
	mi.material_override = _mat
	add_child(mi)
	return mi

func _sphere(radius: float, pos: Vector3) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var mesh := SphereMesh.new()
	mesh.radius = radius
	mesh.height = radius * 2.0
	mesh.radial_segments = 10
	mesh.rings = 5
	mi.mesh = mesh
	mi.position = pos
	mi.material_override = _mat
	add_child(mi)
	return mi

func _torus(radius: float, thickness: float) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var mesh := TorusMesh.new()
	mesh.inner_radius = radius
	mesh.outer_radius = radius + thickness
	mi.mesh = mesh
	mi.material_override = _mat
	add_child(mi)
	return mi
