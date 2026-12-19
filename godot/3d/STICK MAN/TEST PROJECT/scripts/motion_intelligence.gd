extends RefCounted

# =====================================================
# MOTION INTELLIGENCE
# An intent is not one animation - it is a coordinated
# plan: who leads, who follows, when a prop is gripped,
# where the body must stand.
#
# Beats overlap; each beat is enveloped so there are no
# pops. The strongest active beat owns each channel.
# =====================================================

const Actions = preload("res://scripts/action_library.gd")

const FADE := 0.18

# beat = [action, start, end, weight]
# grips / marks = [{ prop|mark, start, end }]
const INTENTS := {
	"notice": {
		"duration": 1.8,
		"beats": [["notice_right", 0.0, 1.8, 1.0]]
	},
	"pick_up_phone": {
		"duration": 3.2,
		"beats": [
			["notice_right", 0.0, 1.0, 1.0],
			["reach", 0.55, 2.2, 1.0],
			["scroll", 1.9, 3.2, 0.9]
		],
		"grips": [{ "prop": "phone", "start": 1.5, "end": 2.7 }],
		"marks": [{ "mark": "phone_front", "start": 0.0, "end": 3.2 }]
	},
	"put_down_phone": {
		"duration": 2.6,
		"beats": [
			["reach", 0.0, 1.0, 1.0],
			["scroll", 0.1, 0.8, 0.5],
			["idle", 0.9, 2.6, 1.0]
		],
		"grips": [{ "prop": "phone", "start": 0.0, "end": 0.9 }],
		"marks": [{ "mark": "phone_front", "start": 0.0, "end": 2.6 }]
	},
	"turn_to_phone": {
		"duration": 1.4,
		"beats": [["notice_right", 0.0, 1.4, 1.0]],
		"marks": [{ "mark": "phone_front", "start": 0.0, "end": 1.4 }]
	},
	"hold_phone": {
		"duration": 3.0,
		"beats": [["view_phone", 0.0, 3.0, 1.0]],
		"grips": [{ "prop": "phone", "start": 0.0, "end": 3.0 }],
		"marks": [{ "mark": "phone_front", "start": 0.0, "end": 3.0 }]
	},
	"walk_home": {
		"duration": 2.8,
		"beats": [["walk", 0.0, 2.2, 1.0], ["idle", 2.0, 2.8, 1.0]],
		"marks": [{ "mark": "home", "start": 0.0, "end": 2.8 }]
	},
	"drink": {
		"duration": 2.6,
		"beats": [["reach", 0.0, 1.2, 1.0], ["hold", 1.0, 1.9, 0.8], ["idle", 1.9, 2.6, 1.0]],
		"grips": [{ "prop": "cup", "start": 0.7, "end": 1.9 }],
		"marks": [{ "mark": "cup_front", "start": 0.0, "end": 2.6 }]
	},
	"sip_seated": {
		# Stays on the chair: the sit channel holds while the arm acts.
		"duration": 2.8,
		"beats": [
			["sit", 0.0, 2.8, 1.0],
			["reach", 0.0, 1.0, 1.0],
			["sip", 0.8, 2.2, 1.0],
			["idle", 2.2, 2.8, 1.0]
		],
		"grips": [{ "prop": "cup", "start": 0.7, "end": 2.1 }]
	},
	"answer_phone": {
		"duration": 2.8,
		"beats": [
			["surprise", 0.0, 0.7, 0.8],
			["reach", 0.35, 1.5, 1.0],
			["point", 1.2, 2.8, 0.7]
		],
		"grips": [{ "prop": "phone", "start": 0.6, "end": 2.2 }]
	},
	"sit_down": {
		"duration": 3.4,
		"beats": [
			["walk", 0.0, 1.1, 1.0],
			["sit", 0.8, 3.4, 1.0]
		],
		"marks": [{ "mark": "chair_seat", "start": 0.6, "end": 3.4 }]
	},
	"stand_up": {
		"duration": 2.6,
		"beats": [
			["sit", 0.0, 0.6, 1.0],
			["reach", 0.4, 1.1, 0.6],
			["idle", 0.9, 2.6, 1.0]
		]
	},
	"walk_to_desk": {
		"duration": 3.0,
		"beats": [
			["walk", 0.0, 2.2, 1.0],
			["idle", 2.0, 3.0, 1.0]
		],
		"marks": [{ "mark": "desk_front", "start": 0.0, "end": 3.0 }]
	},
	"walk_to_chair": {
		"duration": 2.6,
		"beats": [["walk", 0.0, 2.0, 1.0], ["idle", 1.8, 2.6, 1.0]],
		"marks": [{ "mark": "chair_seat", "start": 0.0, "end": 2.6 }]
	},
	"react_bad_news": {
		"duration": 2.2,
		"beats": [
			["surprise", 0.0, 0.9, 1.0],
			["overwhelmed", 0.7, 2.2, 1.0]
		]
	},
	"celebrate": {
		"duration": 2.4,
		"beats": [
			["jump", 0.0, 0.8, 0.9],
			["laugh", 0.5, 2.4, 1.0]
		]
	}
}

static func has(name: String) -> bool:
	return INTENTS.has(name)

static func names() -> Array:
	return INTENTS.keys()

static func duration(name: String) -> float:
	if not INTENTS.has(name):
		return 0.0
	return float(INTENTS[name]["duration"])

# Composite state at time t: the strongest active beat owns each channel.
static func sample(name: String, t: float) -> Dictionary:
	var out := Actions.defaults()
	if not INTENTS.has(name):
		return out

	var strongest := {}
	for beat in INTENTS[name]["beats"]:
		var action := str(beat[0])
		var start := float(beat[1])
		var end := float(beat[2])
		var weight := float(beat[3])
		if t < start or t > end:
			continue
		var w := weight * _envelope(t, start, end)
		if w <= 0.0:
			continue
		var state := Actions.sample(action, t - start)
		for key in state:
			var value := float(state[key]) * w
			if not strongest.has(key) or absf(value) > absf(float(strongest[key])):
				strongest[key] = value

	for key in strongest:
		out[key] = strongest[key]
	return out

static func grips(name: String, t: float) -> Array:
	var out := []
	if not INTENTS.has(name):
		return out
	for grip in INTENTS[name].get("grips", []):
		if t >= float(grip["start"]) and t <= float(grip["end"]):
			out.append(str(grip["prop"]))
	return out

static func marks(name: String, t: float) -> Array:
	var out := []
	if not INTENTS.has(name):
		return out
	for mark in INTENTS[name].get("marks", []):
		if t >= float(mark["start"]) and t <= float(mark["end"]):
			out.append(str(mark["mark"]))
	return out

# Named stage of the interaction, for QC and captions:
# look -> anticipate/reach -> grip -> release -> recover.
static func phase(name: String, t: float) -> String:
	if not INTENTS.has(name):
		return "none"
	var data: Dictionary = INTENTS[name]
	var grips: Array = data.get("grips", [])
	if grips.is_empty():
		var d := float(data["duration"])
		if t < d * 0.25:
			return "look"
		if t < d * 0.55:
			return "anticipate"
		return "action"

	var g0 := float(grips[0]["start"])
	var g1 := float(grips[0]["end"])
	if t < g0 - 0.35:
		return "look"
	if t < g0:
		return "reach"
	if t <= g1:
		return "grip"
	if t < g1 + 0.4:
		return "release"
	return "recover"

static func _envelope(t: float, start: float, end: float) -> float:
	var fade_in := clampf((t - start) / FADE, 0.0, 1.0)
	var fade_out := clampf((end - t) / FADE, 0.0, 1.0)
	return minf(fade_in, fade_out)
