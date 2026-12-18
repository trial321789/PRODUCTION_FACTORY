extends SceneTree

# =====================================================
# SCRIPT-TO-SCENE COMPILER
# Deterministic: structured script -> directed scenes.
# Validates actions, environments, props and timing,
# and auto-selects cameras from scene metadata.
#
# Usage (from the Godot project folder):
#   godot --headless -s res://tools/compile_script.gd -- \
#     --input res://data/scripts/phone_trap_script.json \
#     --output res://data/scenes/phone_trap_compiled.json
# =====================================================

const Actions = preload("res://scripts/action_library.gd")
const Stage = preload("res://scripts/stage.gd")

func _init() -> void:
	var input := "res://data/scripts/phone_trap_script.json"
	var output := "res://data/scenes/phone_trap_compiled.json"

	var args := OS.get_cmdline_user_args()
	for i in args.size():
		if args[i] == "--input" and i + 1 < args.size():
			input = args[i + 1]
		elif args[i] == "--output" and i + 1 < args.size():
			output = args[i + 1]

	var file := FileAccess.open(input, FileAccess.READ)
	if file == null:
		printerr("Cannot open input: ", input)
		quit(1)
		return

	var data = JSON.parse_string(file.get_as_text())
	if typeof(data) != TYPE_DICTIONARY:
		printerr("Invalid script JSON: ", input)
		quit(1)
		return

	var errors: Array = []
	var warnings: Array = []
	var scenes: Array = []
	var total := 0.0

	var segments: Array = data.get("segments", [])
	if segments.is_empty():
		errors.append("script has no segments")

	for index in segments.size():
		var seg: Dictionary = segments[index]
		var action := str(seg.get("action", "idle"))
		var env := str(seg.get("environment", "studio"))
		var emotion := str(seg.get("emotion", "neutral"))
		var duration := float(seg.get("duration", 2.5))
		var props: Array = seg.get("props", [])

		if not Actions.ACTIONS.has(action):
			errors.append("segment %d: unknown action '%s'" % [index, action])
		if not Stage.ENVIRONMENTS.has(env):
			errors.append("segment %d: unknown environment '%s'" % [index, env])
		for prop in props:
			if not Stage.PROPS.has(str(prop)):
				errors.append("segment %d: unknown prop '%s'" % [index, str(prop)])
		if duration <= 0.0:
			errors.append("segment %d: duration must be > 0" % index)

		var camera := str(seg.get("camera", ""))
		if camera.is_empty():
			camera = _pick_camera(index, action, emotion, props)

		var move := str(seg.get("camera_move", ""))
		if move.is_empty():
			move = "push" if camera in ["phone", "clock", "tasks"] else "static"

		scenes.append({
			"duration": duration,
			"action": action,
			"emotion": emotion,
			"caption": str(seg.get("narration", "")),
			"camera": camera,
			"camera_move": move,
			"environment": env,
			"props": props,
			"sfx": seg.get("sfx", []),
			"voice": str(seg.get("voice", ""))
		})
		total += duration

	if total < 5.0:
		warnings.append("total duration is only %.1f s" % total)

	if not errors.is_empty():
		printerr("VALIDATION FAILED (%d errors)" % errors.size())
		for e in errors:
			printerr("  - ", e)
		quit(1)
		return

	var out := {
		"title": str(data.get("title", "Untitled")),
		"fps": 30,
		"resolution": [720, 1280],
		"character": str(data.get("character", "res://data/characters/worker_01.json")),
		"scenes": scenes
	}

	var out_file := FileAccess.open(output, FileAccess.WRITE)
	if out_file == null:
		printerr("Cannot write output: ", output)
		quit(1)
		return
	out_file.store_string(JSON.stringify(out, "  "))
	out_file.close()

	print("COMPILED: %s" % output)
	print("  scenes: %d   total: %.2f s" % [scenes.size(), total])
	for w in warnings:
		print("  warning: ", w)
	quit(0)

# Deterministic shot selection from scene metadata.
func _pick_camera(index: int, action: String, emotion: String, props: Array) -> String:
	if index == 0:
		return "wide"
	if action == "scroll" and props.has("phone"):
		return "phone"
	if action == "clock_check" and props.has("clock"):
		return "clock"
	if props.has("tasks") and action == "overwhelmed":
		return "tasks"
	if emotion in ["surprised", "fear"]:
		return "reaction"
	if emotion in ["happy", "laugh", "excited"]:
		return "close"
	return "medium"
