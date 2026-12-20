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
	add_child(_actor)

	var body = _actor.setup("res://assets/characters/RobotExpressive.glb")
	if body:
		_fit_character(body, 1.8)

	_skeleton = _find_skeleton(body)
	if _skeleton:
		_head_bone = _find_bone(_skeleton, "Head")

	_face = FaceOverlay.new()
	add_child(_face)
	_face.set_world_size(0.35)

func set_expression(name: String) -> void:
	if _face:
		_face.set_expression(name)

func eye_point() -> Vector3:
	if _skeleton and _head_bone >= 0:
		return _skeleton.global_transform * _skeleton.get_bone_global_pose(_head_bone).origin
	return global_position + Vector3(0, 1.5, 0)

func mouth_point() -> Vector3:
	return eye_point() + Vector3(0, -0.12, 0.12)

func grip_point() -> Node3D:
	return self

func update(_time: float, _delta: float) -> void:
	_actor.play_action(_pick_action(), 0.25)

	if _skeleton and _head_bone >= 0:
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
