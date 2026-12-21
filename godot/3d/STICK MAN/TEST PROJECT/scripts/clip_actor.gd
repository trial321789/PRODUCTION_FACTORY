extends Node3D

# =====================================================
# CLIP ACTOR
# Reusable skinned-character player. Maps our director
# action names to authored animation clips and blends
# between them.
# =====================================================

const ACTION_CLIPS := {
	"idle": "Idle",
	"notice_right": "Yes",
	"reach": "Wave",
	"surprise": "Jump",
	"shrug": "No",
	"laugh": "Dance",
	"point": "ThumbsUp",
	"jump": "Jump",
	"walk": "Walking",
	"run": "Running",
	"scroll": "Sitting",
	"clock_check": "Yes",
	"overwhelmed": "Sitting",
	"sit": "Sitting",
	"think": "No"
}

var player: AnimationPlayer
var current := ""
var clip_map := {}

func setup(model_path: String) -> Node3D:
	var packed = load(model_path)
	if packed == null:
		push_warning("Cannot load " + model_path)
		return null

	var inst: Node3D = packed.instantiate()
	add_child(inst)

	player = _find_anim(inst)
	if player:
		print("PLAYER ", player.name, " anims=", player.get_animation_list())
	return inst

func play_action(action: String, blend := 0.3) -> void:
	if player == null:
		return

	var table: Dictionary = clip_map if not clip_map.is_empty() else ACTION_CLIPS
	var clip: String = table.get(action, "Idle")
	if not player.has_animation(clip):
		return
	if clip == current:
		return

	player.play(clip, blend)
	current = clip

func _find_anim(node: Node) -> AnimationPlayer:
	if node is AnimationPlayer:
		return node
	for child in node.get_children():
		var found := _find_anim(child)
		if found:
			return found
	return null
