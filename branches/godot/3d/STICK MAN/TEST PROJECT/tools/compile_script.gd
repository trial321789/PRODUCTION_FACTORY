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
const Pacing = preload("res://scripts/pacing.gd")
const Motion = preload("res://scripts/motion_intelligence.gd")
const VFX = preload("res://scripts/vfx.gd")
const Formats = preload("res://scripts/format_library.gd")
const Spatial = preload("res://scripts/spatial_orientation.gd")
const Story = preload("res://scripts/story_structure.gd")
const Storytelling = preload("res://scripts/storytelling.gd")
const Content = preload("res://scripts/content_intelligence.gd")
const Lighting = preload("res://scripts/lighting_director.gd")

func _init() -> void:
	var input := "res://data/scripts/phone_trap_script.json"
	var output := "res://data/scenes/phone_trap_compiled.json"
	var timing_path := ""
	var format_id := ""
	var history_path := ""

	var args := OS.get_cmdline_user_args()
	for i in args.size():
		if args[i] == "--input" and i + 1 < args.size():
			input = args[i + 1]
		elif args[i] == "--output" and i + 1 < args.size():
			output = args[i + 1]
		elif args[i] == "--timing" and i + 1 < args.size():
			timing_path = args[i + 1]
		elif args[i] == "--format" and i + 1 < args.size():
			format_id = args[i + 1]
		elif args[i] == "--history" and i + 1 < args.size():
			history_path = args[i + 1]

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
	var plans: Array = []
	var total := 0.0

	var timing := _load_timing(timing_path)

	# Optional format grammar (data/formats/*.json).
	var format := {}
	var format_scale := 1.0
	if not format_id.is_empty():
		format = Formats.get_format(format_id)
		if format.is_empty():
			errors.append("unknown format '%s'" % format_id)
		else:
			for problem in Formats.validate(format):
				errors.append("format: " + str(problem))
			format_scale = float(format.get("pacing_scale", 1.0))

	var segments: Array = data.get("segments", [])
	if segments.is_empty():
		errors.append("script has no segments")

	for index in segments.size():
		var seg: Dictionary = segments[index]
		var action := str(seg.get("action", "idle"))
		var intent := str(seg.get("intent", ""))
		var env := str(seg.get("environment", "studio"))
		var emotion := str(seg.get("emotion", "neutral"))
		var props: Array = seg.get("props", [])

		# Adaptive pacing: the narration decides the scene length.
		# Measured timing (from measure_narration.ps1) wins; otherwise estimate.
		var narration := str(seg.get("narration", ""))
		var narration_s := float(timing.get(index, -1.0))
		if narration_s < 0.0:
			narration_s = Pacing.estimate_narration_s(narration)
		# A Motion Intelligence intent replaces the single action and owns its beat length.
		var natural := -1.0
		if not intent.is_empty():
			natural = Motion.duration(intent)
		var plan: Dictionary = Pacing.compute(seg, index, segments.size(), narration_s, natural, format_scale)
		plans.append(plan)
		var duration := float(plan["duration"])

		# Visual storytelling: technique, metaphor staging and reaction cuts.
		var directives: Dictionary = Storytelling.resolve(seg, index, segments.size(), duration)
		for metaphor_prop in directives["props"]:
			if not props.has(str(metaphor_prop)):
				props.append(str(metaphor_prop))
		var scene_vfx: Array = (seg.get("vfx", []) as Array).duplicate()
		scene_vfx.append_array(directives["vfx"])

		if not Actions.ACTIONS.has(action):
			errors.append("segment %d: unknown action '%s'" % [index, action])
		if not intent.is_empty() and not Motion.has(intent):
			errors.append("segment %d: unknown intent '%s'" % [index, intent])
		if not Stage.ENVIRONMENTS.has(env):
			errors.append("segment %d: unknown environment '%s'" % [index, env])
		for prop in props:
			if not Stage.PROPS.has(str(prop)):
				errors.append("segment %d: unknown prop '%s'" % [index, str(prop)])
		for cue in scene_vfx:
			var cue_type := str(cue) if typeof(cue) != TYPE_DICTIONARY else str(cue.get("type", ""))
			if not VFX.TYPES.has(cue_type):
				errors.append("segment %d: unknown vfx '%s'" % [index, cue_type])
		# Emotion arcs: [[time, "emotion"], ...] - structure only;
		# an unknown emotion falls back to neutral at runtime.
		for key in seg.get("emotion_keys", []):
			if typeof(key) != TYPE_ARRAY or key.size() < 2 or float(key[0]) < 0.0:
				errors.append("segment %d: bad emotion key %s" % [index, str(key)])
		var gaze := str(seg.get("gaze", ""))
		if not gaze.is_empty() and not gaze in ["camera", "partner"] and not Stage.PROPS.has(gaze):
			errors.append("segment %d: unknown gaze target '%s'" % [index, gaze])
		var lighting := str(seg.get("lighting", ""))
		if not lighting.is_empty():
			for problem in Lighting.validate(lighting):
				errors.append("segment %d: %s" % [index, str(problem)])

		var partner: Dictionary = seg.get("partner", {})
		for key in ["action", "reaction_action"]:
			var partner_action := str(partner.get(key, ""))
			if not partner_action.is_empty() and not Actions.ACTIONS.has(partner_action):
				errors.append("segment %d: unknown partner action '%s'" % [index, partner_action])

		var prop_anchors: Dictionary = seg.get("prop_anchor", {})
		for prop in prop_anchors:
			if not str(prop_anchors[prop]) in ["hand", "mouth", "eyes"]:
				errors.append("segment %d: unknown anchor '%s' for '%s'" % [index, str(prop_anchors[prop]), str(prop)])
		var orientations: Dictionary = seg.get("prop_orientation", {})
		for prop in orientations:
			if not Stage.PROPS.has(str(prop)):
				errors.append("segment %d: orientation for unknown prop '%s'" % [index, str(prop)])
			if not str(orientations[prop]) in ["character", "camera", "world", "interaction"]:
				errors.append("segment %d: unknown orientation '%s' for '%s'" % [index, str(orientations[prop]), str(prop)])
		if bool(seg.get("duration_lock", false)) and float(seg.get("duration", 0.0)) <= 0.0:
			errors.append("segment %d: duration_lock needs duration > 0" % index)
		if narration_s > duration - 0.2:
			warnings.append("segment %d: narration %.2fs may overflow the scene %.2fs" % [index, narration_s, duration])

		var camera := str(seg.get("camera", ""))
		var auto_camera := camera.is_empty()
		if auto_camera:
			camera = _pick_camera(index, action, emotion, props, intent)
			# A metaphor can suggest its own shot when the scene left it auto -
			# and that choice is deliberate, so the format must not override it.
			if not str(directives["camera"]).is_empty():
				camera = str(directives["camera"])
				auto_camera = false

		var move := str(seg.get("camera_move", ""))
		if move.is_empty():
			move = "push" if camera in ["phone", "clock", "tasks"] else "static"

		# A long scene gets a second shot so the frame changes during the hold.
		var cut_at := float(plan["cut_at"])
		var camera_after := str(plan["camera_after"])
		if cut_at > 0.0 and (camera_after.is_empty() or camera_after == camera):
			# Already tight? Pull back. Otherwise move in.
			camera_after = "wide" if camera in ["close", "reaction", "phone", "clock", "tasks"] else "close"
		# Reaction-driven editing: cut exactly when the emotion turns.
		if cut_at < 0.0 and float(directives["cut_at"]) > 0.0:
			cut_at = float(directives["cut_at"])
			camera_after = "reaction"

		# Metaphor props are placed relative to the body, not left where they were.
		var placements: Array = directives["placements"]
		var insert_prop := str(seg.get("insert_prop", ""))
		if camera == "insert" and insert_prop.is_empty() and not placements.is_empty():
			insert_prop = str(placements[0]["prop"])

		var object_arc: Dictionary = seg.get("object_arc", directives["object_arc"])
		# Parallel storytelling: the partner mirrors the main action.
		if bool(seg.get("parallel", false)) and not partner.is_empty():
			partner = partner.duplicate(true)
			partner["action"] = action

		scenes.append({
			"duration": duration,
			"action": action,
			"intent": intent,
			"emotion": emotion,
			"caption": str(seg.get("narration", "")),
			"camera": camera,
			"auto_camera": auto_camera,
			"framing": str(seg.get("framing", directives["framing"])),
			"technique": directives["technique"],
			"object_arc": object_arc,
			"prop_placement": placements,
			"insert_prop": insert_prop,
			"camera_move": move,
			"camera_cut_at": cut_at,
			"camera_after": camera_after,
			"environment": env,
			"props": props,
			"prop_orientation": seg.get("prop_orientation", {}),
			"prop_anchor": seg.get("prop_anchor", {}),
			"emotion_keys": seg.get("emotion_keys", []),
			"gaze": str(seg.get("gaze", "")),
			"lighting": str(seg.get("lighting", "")),
			"partner": seg.get("partner", {}),
			"sfx": seg.get("sfx", []),
			"vfx": scene_vfx,
			"music": str(seg.get("music", "")),
			"voice": str(seg.get("voice", "")),
			"voice_role": str(seg.get("voice_role", "")),
			"voice_name": str(seg.get("voice_name", "")),
			"pacing": {
				"category": plan["category"],
				"narration_s": plan["narration_s"],
				"natural_s": plan["natural_s"],
				"locked": plan["locked"]
			}
		})
		total += duration

	if total < 5.0:
		warnings.append("total duration is only %.1f s" % total)

	# The format's grammar owns camera habit and payoff palette.
	var format_applied := { "camera": 0, "vfx": 0 }
	if not format.is_empty():
		format_applied = Formats.apply_scenes(scenes, format)

	# Content intelligence: story beats, retention roles, originality.
	var beat_labels: Array = []
	if not format.is_empty():
		var treatment: Array = format.get("treatment", [])
		beat_labels = Content.beat_plan(treatment, scenes.size())
		var retention := Content.retention_plan(beat_labels)
		for i in scenes.size():
			scenes[i]["beat"] = beat_labels[i]
			scenes[i]["retention"] = retention[i]
		for issue in Content.validate_progression(beat_labels, treatment):
			warnings.append("content: " + str(issue))

	var narration_texts: Array = []
	for scene in scenes:
		narration_texts.append(str(scene.get("caption", "")))
	if not history_path.is_empty():
		var history := _load_history(history_path)
		if not history.is_empty():
			var dup: Dictionary = Content.duplicate_check(narration_texts, history)
			if bool(dup["duplicate"]):
				warnings.append("content: %.0f%% similar to a previous script (#%d)" % [float(dup["best"]) * 100.0, int(dup["match_index"])])
	for problem in Formats.check_scene_count(format, scenes.size()):
		warnings.append(str(problem))
	var story: Dictionary = Story.analyze(scenes)
	for issue in story["issues"]:
		warnings.append("story: " + str(issue))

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
	var stats: Dictionary = Pacing.summarize(plans)
	print("  pacing: min %.2f s   max %.2f s   avg %.2f s" % [stats["min"], stats["max"], stats["avg"]])
	var beat_parts: Array = []
	for key in stats["categories"]:
		beat_parts.append("%s:%d" % [key, stats["categories"][key]])
	print("  beats: ", "  ".join(beat_parts))
	if not format.is_empty():
		print("  format: %s (pacing x%.2f)" % [str(format.get("name", "")), format_scale])
	print("  story: %s (%d scenes, %.2f s)" % ["arc ok" if story["pass"] else "needs work", story["scenes"], story["total"]])
	if not format.is_empty():
		print("  format applied: camera x%d, vfx x%d" % [int(format_applied["camera"]), int(format_applied["vfx"])])
		print("  content: ", " > ".join(beat_labels))
		print("  hooks: ", Content.hook_variants(str(data.get("title", "")))[0])
	for w in warnings:
		print("  warning: ", w)
	quit(0)

# One JSON array of narration lines per line - written by produce.ps1.
func _load_history(path: String) -> Array:
	var history := []
	var file := FileAccess.open(path, FileAccess.READ)
	if file == null:
		return history
	while not file.eof_reached():
		var line := file.get_line().strip_edges()
		if line.is_empty():
			continue
		var entry = JSON.parse_string(line)
		if typeof(entry) == TYPE_ARRAY:
			history.append(entry)
	return history

# Timing sidecar written by tools/measure_narration.ps1:
# { "segments": [ { "index": 0, "narration_s": 2.71 }, ... ] }
func _load_timing(path: String) -> Dictionary:
	var timing := {}
	if path.is_empty():
		return timing
	var file := FileAccess.open(path, FileAccess.READ)
	if file == null:
		printerr("Cannot open timing file: ", path)
		return timing
	var data = JSON.parse_string(file.get_as_text())
	if typeof(data) != TYPE_DICTIONARY:
		printerr("Invalid timing JSON: ", path)
		return timing
	for entry in data.get("segments", []):
		if typeof(entry) == TYPE_DICTIONARY:
			timing[int(entry.get("index", -1))] = float(entry.get("narration_s", 0.0))
	return timing

# Deterministic shot selection from scene metadata.
func _pick_camera(index: int, action: String, emotion: String, props: Array, intent := "") -> String:
	if intent in ["pick_up_phone", "answer_phone"]:
		return "phone"
	if intent in ["sit_down", "stand_up"]:
		return "medium"
	if intent in ["walk_to_desk", "walk_to_chair"]:
		return "wide"
	if intent == "react_bad_news":
		return "reaction"
	if intent == "celebrate":
		return "close"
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
