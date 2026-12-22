extends RefCounted

# =====================================================
# STORYTELLING DIRECTOR
# Chooses the visual technique for a beat and resolves
# metaphors into staging directives. Pure functions.
#
# Techniques: literal, metaphor, comparison, reaction,
# escalation, punchline.
# =====================================================

const METAPHORS := {
	# A deadline pressing in: the clock takes the frame, tasks pile up.
	"time_pressure": {
		"props": ["clock", "tasks"],
		"camera": "clock",
		"vfx": [{ "type": "speed_lines", "at": 0.3, "anchor": "head" }]
	},
	# Value draining away: the money shrinks while the character watches.
	"money_drain": {
		"props": ["money"],
		"camera": "insert",
		"placements": [{ "prop": "money", "offset": [0.55, 1.05, 0.65] }],
		"object_arc": { "prop": "money", "from": 1.0, "to": 0.25 },
		"vfx": [{ "type": "arrow", "at": 0.2, "anchor": "prop:money" }]
	},
	# Small effort compounding: the plant grows through the shot.
	"growth": {
		"props": ["plant"],
		"camera": "wide",
		"placements": [{ "prop": "plant", "offset": [0.9, 0.0, 0.45] }],
		"object_arc": { "prop": "plant", "from": 0.3, "to": 1.4 },
		"vfx": [{ "type": "highlight", "at": 0.2, "anchor": "prop:plant" }]
	},
	# Two choices on screen at once, subject pushed to one third.
	"two_paths": {
		"props": ["money", "ball"],
		"camera": "front",
		"framing": "right",
		"placements": [
			{ "prop": "money", "offset": [-0.8, 0.1, 0.4] },
			{ "prop": "ball", "offset": [0.8, 0.1, 0.4] }
		],
		"vfx": [{ "type": "arrow", "at": 0.2 }]
	}
}

static func has_metaphor(name: String) -> bool:
	return METAPHORS.has(name)

static func metaphor_names() -> Array:
	return METAPHORS.keys()

static func technique_for(seg: Dictionary, index: int, total: int) -> String:
	if seg.has("metaphor") and METAPHORS.has(str(seg["metaphor"])):
		return "metaphor"
	if bool(seg.get("before_after", false)):
		return "comparison"
	if index == total - 1:
		return "punchline"
	if not (seg.get("emotion_keys", []) as Array).is_empty():
		return "reaction"
	return "literal"

# A reaction shot lands ON the emotion turn, not after it.
static func reaction_cut(emotion_keys: Array, duration: float) -> float:
	for key in emotion_keys:
		if typeof(key) != TYPE_ARRAY or key.size() < 2:
			continue
		var t := float(key[0])
		if t > 0.4 and t < duration - 0.4:
			return snappedf(t, 0.01)
	return -1.0

static func arc_value(arc: Dictionary, k: float) -> float:
	if arc.is_empty():
		return 1.0
	return lerpf(float(arc.get("from", 1.0)), float(arc.get("to", 1.0)), clampf(k, 0.0, 1.0))

# Resolves a segment into directives; the compiler decides what to merge.
static func resolve(seg: Dictionary, index: int, total: int, duration: float) -> Dictionary:
	var out := {
		"technique": technique_for(seg, index, total),
		"props": [],
		"camera": "",
		"framing": "",
		"vfx": [],
		"placements": [],
		"object_arc": {},
		"cut_at": -1.0
	}

	var name := str(seg.get("metaphor", ""))
	if METAPHORS.has(name):
		var m: Dictionary = METAPHORS[name]
		out["props"] = (m.get("props", []) as Array).duplicate()
		out["camera"] = str(m.get("camera", ""))
		out["framing"] = str(m.get("framing", ""))
		out["vfx"] = (m.get("vfx", []) as Array).duplicate()
		out["placements"] = (m.get("placements", []) as Array).duplicate(true)
		if m.has("object_arc"):
			var arc: Dictionary = m["object_arc"]
			out["object_arc"] = {
				str(arc.get("prop", "prop")): {
					"from": float(arc.get("from", 1.0)),
					"to": float(arc.get("to", 1.0))
				}
			}

	var keys: Array = seg.get("emotion_keys", [])
	if not keys.is_empty():
		out["cut_at"] = reaction_cut(keys, duration)

	return out
