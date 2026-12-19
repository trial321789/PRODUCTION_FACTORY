extends RefCounted

# =====================================================
# FORMAT LIBRARY
# A format is the production grammar of a video type:
# pacing, camera habit, VFX palette, scene budget.
# Data lives in res://data/formats/*.json.
# =====================================================

const DIR := "res://data/formats"
const REQUIRED := ["id", "name", "pacing_scale", "camera_style", "vfx_palette", "min_scenes", "max_scenes"]

static func load_all() -> Dictionary:
	var out := {}
	var dir := DirAccess.open(DIR)
	if dir == null:
		return out
	dir.list_dir_begin()
	var file := dir.get_next()
	while not file.is_empty():
		if not dir.current_is_dir() and file.ends_with(".json"):
			var data := _read(DIR + "/" + file)
			if not data.is_empty():
				out[str(data.get("id", file.get_basename()))] = data
		file = dir.get_next()
	dir.list_dir_end()
	return out

static func get_format(id: String) -> Dictionary:
	return load_all().get(id, {})

# Returns a list of human-readable problems; empty = valid.
static func validate(data: Dictionary) -> Array:
	var errors := []
	for key in REQUIRED:
		if not data.has(key):
			errors.append("missing field: " + str(key))
	if data.has("pacing_scale") and (float(data["pacing_scale"]) < 0.5 or float(data["pacing_scale"]) > 2.0):
		errors.append("pacing_scale out of range 0.5-2.0")
	if data.has("min_scenes") and data.has("max_scenes") and int(data["min_scenes"]) > int(data["max_scenes"]):
		errors.append("min_scenes > max_scenes")
	if data.has("vfx_palette") and typeof(data["vfx_palette"]) != TYPE_ARRAY:
		errors.append("vfx_palette must be an array")
	return errors

# Validates a compiled script against a format's scene budget.
static func check_scene_count(data: Dictionary, scene_count: int) -> Array:
	var warnings := []
	if not data.is_empty() and scene_count < int(data.get("min_scenes", 0)):
		warnings.append("format wants at least %d scenes, got %d" % [int(data["min_scenes"]), scene_count])
	if not data.is_empty() and scene_count > int(data.get("max_scenes", 999)):
		warnings.append("format wants at most %d scenes, got %d" % [int(data["max_scenes"]), scene_count])
	return warnings

static func _read(path: String) -> Dictionary:
	var file := FileAccess.open(path, FileAccess.READ)
	if file == null:
		return {}
	var data = JSON.parse_string(file.get_as_text())
	return data if typeof(data) == TYPE_DICTIONARY else {}
