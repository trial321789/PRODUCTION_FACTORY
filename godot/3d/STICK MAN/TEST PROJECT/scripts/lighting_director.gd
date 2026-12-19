extends RefCounted

# =====================================================
# LIGHTING DIRECTOR
# Mood is data: key / fill / rim colours, ambient, fog and
# background per preset. Environments pick a default mood
# and a scene can override it with "lighting".
# =====================================================

const PRESETS := {
	"studio": {
		"key": Color(1.0, 0.95, 0.88), "key_energy": 1.3,
		"fill": Color(0.70, 0.80, 1.0), "fill_energy": 0.50,
		"rim": Color(1.0, 0.85, 0.60), "rim_energy": 1.0,
		"ambient": 0.55, "fog": 0.006, "fog_color": Color(0.72, 0.80, 0.88),
		"bg": Color(0.09, 0.16, 0.20)
	},
	"day": {
		"key": Color(1.0, 0.96, 0.85), "key_energy": 1.5,
		"fill": Color(0.75, 0.85, 1.0), "fill_energy": 0.60,
		"rim": Color(1.0, 0.90, 0.70), "rim_energy": 0.8,
		"ambient": 0.75, "fog": 0.003, "fog_color": Color(0.78, 0.85, 0.92),
		"bg": Color(0.18, 0.30, 0.20)
	},
	"dusk": {
		"key": Color(1.0, 0.70, 0.45), "key_energy": 1.2,
		"fill": Color(0.55, 0.60, 0.90), "fill_energy": 0.45,
		"rim": Color(1.0, 0.55, 0.30), "rim_energy": 1.1,
		"ambient": 0.45, "fog": 0.008, "fog_color": Color(0.45, 0.35, 0.40),
		"bg": Color(0.12, 0.14, 0.20)
	},
	"night": {
		"key": Color(0.60, 0.72, 1.0), "key_energy": 0.9,
		"fill": Color(0.40, 0.50, 0.90), "fill_energy": 0.35,
		"rim": Color(0.70, 0.80, 1.0), "rim_energy": 0.9,
		"ambient": 0.35, "fog": 0.010, "fog_color": Color(0.05, 0.08, 0.15),
		"bg": Color(0.17, 0.13, 0.22)
	},
	"warm_room": {
		"key": Color(1.0, 0.90, 0.75), "key_energy": 1.1,
		"fill": Color(1.0, 0.75, 0.50), "fill_energy": 0.55,
		"rim": Color(1.0, 0.80, 0.55), "rim_energy": 0.9,
		"ambient": 0.50, "fog": 0.005, "fog_color": Color(0.40, 0.32, 0.28),
		"bg": Color(0.10, 0.14, 0.18)
	},
	"cold_lab": {
		"key": Color(0.85, 0.95, 1.0), "key_energy": 1.2,
		"fill": Color(0.50, 0.80, 1.0), "fill_energy": 0.60,
		"rim": Color(0.40, 0.70, 1.0), "rim_energy": 1.0,
		"ambient": 0.50, "fog": 0.004, "fog_color": Color(0.30, 0.45, 0.50),
		"bg": Color(0.13, 0.18, 0.24)
	}
}

const ENVIRONMENT_PRESET := {
	"studio": "studio", "bedroom": "night", "office": "warm_room",
	"school": "day", "hospital": "cold_lab", "street": "dusk",
	"park": "day", "shop": "warm_room", "factory": "dusk",
	"lab": "cold_lab", "abstract": "studio",
	"cafe": "warm_room", "gym": "cold_lab", "library": "warm_room", "rooftop": "night"
}

static func names() -> Array:
	return PRESETS.keys()

# Always returns a copy - callers can tune one scene without leaking.
static func get_preset(name: String) -> Dictionary:
	return (PRESETS.get(name, PRESETS["studio"]) as Dictionary).duplicate()

static func for_environment(env: String) -> String:
	return str(ENVIRONMENT_PRESET.get(env, "studio"))

static func validate(name: String) -> Array:
	var errors := []
	if not PRESETS.has(name):
		errors.append("unknown lighting preset: " + name)
		return errors
	for key in ["key", "key_energy", "fill", "fill_energy", "rim", "rim_energy", "ambient", "fog", "fog_color", "bg"]:
		if not (PRESETS[name] as Dictionary).has(key):
			errors.append("preset %s missing %s" % [name, key])
	return errors
