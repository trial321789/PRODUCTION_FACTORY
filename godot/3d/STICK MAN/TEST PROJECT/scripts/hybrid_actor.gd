extends Node3D

# =====================================================
# HYBRID ACTOR
# Skinned body from authored clips + our expressive face.
# Exposes the same interface as the stickman rig:
#   state (Dictionary), set_expression(), update().
# =====================================================

const ClipActor = preload("res://scripts/clip_actor.gd")
const FaceOverlay = preload("res://scripts/face_overlay.gd")

var state := {
	"walk": 0.0,
	"wave": 0.0,
	"shrug": 0.0,
	"point": 0.0,
	"laugh": 0.0,
	"bounce": 0.0,
	"look_x": 0.0,
	"look_y": 0.0,
	"eye_x": 0.0,
	"eye_y": 0.0,
	"lean": 0.0,
	"twist": 0.0,
	"startle": 0.0,
	"reach": 0.0,
	"jump": 0.0,
	"hold": 0.0,
	"sit": 0.0
}

var config := {}

# Model and clip mapping are data-driven per project.
var model_path := "res://assets/characters/RobotExpressive.glb"
var clip_map := {}
var face_enabled := true

# Director interface (same surface as the stickman rig).
var travel := 0.0
var gaze_target := Vector3.ZERO
var grip_amount := 0.0
var arm_target := Vector3.ZERO

var _actor
var _face
var _skeleton: Skeleton3D
var _head_bone := -1

func _ready() -> void:
	_actor = ClipActor.new()
	_actor.clip_map = clip_map
	add_child(_actor)

	var body = _actor.setup(model_path)
	if body:
		_fit_character(body, 2.0)
		_fix_culling(body)

	_skeleton = _find_skeleton(body)
	if _skeleton:
		_head_bone = _find_bone(_skeleton, "Head")

	if face_enabled:
		_face = FaceOverlay.new()
		add_child(_face)
		_face.set_world_size(0.35)

func set_expression(name: String) -> void:
	if _face:
		_face.set_expression(name)

func eye_point() -> Vector3:
	if _face and _skeleton and _head_bone >= 0:
		return _skeleton.global_transform * _skeleton.get_bone_global_pose(_head_bone).origin
	return global_position + Vector3(0, 1.5, 0)

func mouth_point() -> Vector3:
	return eye_point() + Vector3(0, -0.12, 0.12)

func grip_point() -> Node3D:
	return self

func update(_time: float, _delta: float) -> void:
	_actor.play_action(_pick_action(), 0.25)

	if _face and _skeleton and _head_bone >= 0:
		var head_pos: Vector3 = _skeleton.global_transform * _skeleton.get_bone_global_pose(_head_bone).origin
		_face.global_position = head_pos + Vector3(0, 0.05, 0.25)

# Priority: the strongest active acting state wins the body clip.
func _pick_action() -> String:
	if state.laugh > 0.5:
		return "laugh"
	if state.startle > 0.5:
		return "surprise"
	if state.sit > 0.5:
		return "sit"
	if state.jump > 0.2:
		return "jump"
	if state.reach > 0.5:
		return "reach"
	if state.point > 0.5:
		return "point"
	if state.shrug > 0.5:
		return "shrug"
	if state.walk > 0.5:
		return "walk"
	if state.hold > 0.5:
		return "scroll"
	return "idle"

func _fit_character(inst: Node3D, target_height: float) -> void:
	var skeleton := _find_skeleton(inst)
	if skeleton == null:
		return

	# Bone span (robust for most rigs).
	var min_y := INF
	var max_y := -INF
	var min_x := INF
	var max_x := -INF
	for i in skeleton.get_bone_count():
		var p: Vector3 = skeleton.global_transform * skeleton.get_bone_global_pose(i).origin
		min_y = minf(min_y, p.y)
		max_y = maxf(max_y, p.y)
		min_x = minf(min_x, p.x)
		max_x = maxf(max_x, p.x)

	var h := max_y - min_y

	# If the bone-based scale is implausible, fall back to mesh bounds.
	if h > 0.01:
		var s_test := target_height / h
		if s_test < 0.1 or s_test > 10.0:
			h = _mesh_height(inst)

	if h > 0.01:
		var s := target_height / h
		print("FIT ", inst.name, " bones=", skeleton.get_bone_count(), " h=", h, " scale=", s, " head_y=", max_y)
		inst.scale *= s
		inst.position.y = -min_y * s
		inst.position.x = -(min_x + max_x) * 0.5 * s

func _fix_culling(inst: Node3D) -> void:
	var meshes: Array = []
	_collect_meshes(inst, meshes)
	for mi in meshes:
		var mesh: MeshInstance3D = mi
		mesh.extra_cull_margin = 100.0

func _mesh_height(inst: Node3D) -> float:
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
	return box.size.y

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
	var contains := -1
	for i in skeleton.get_bone_count():
		var n := skeleton.get_bone_name(i).to_lower()
		if n == wanted.to_lower():
			return i
		if contains < 0 and n.contains(wanted.to_lower()):
			contains = i
	if contains >= 0:
		return contains
	return skeleton.get_bone_count() - 1
