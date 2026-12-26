extends SceneTree

# =====================================================
# PARTNER DIRECTOR SELF-TEST
#   godot --headless --path . -s res://tools/test_partner.gd
# =====================================================

const Partner = preload("res://scripts/partner_director.gd")

var _pass := 0
var _fail := 0

func _init() -> void:
	var cfg := {
		"action": "idle", "emotion": "neutral",
		"timeline": [[1.0, "surprise", "surprised"], [2.0, "laugh", "happy"], [3.0, "nod", "thinking"]]
	}
	_check("before the timeline uses the default", Partner.resolve(cfg, 0.5, "sad").action == "idle")
	_check("timeline step 1", Partner.resolve(cfg, 1.2, "sad").action == "surprise")
	_check("timeline step 2", Partner.resolve(cfg, 2.4, "sad").action == "laugh")
	_check("timeline step 3", Partner.resolve(cfg, 3.5, "sad").action == "nod")
	_check("timeline emotion", Partner.resolve(cfg, 2.4, "sad").emotion == "happy")

	# Mirroring overrides the timeline emotion, never the action.
	var mirror := { "timeline": [[1.0, "point", "angry"]], "mirror": true }
	var mirrored := Partner.resolve(mirror, 1.5, "happy")
	_check("mirror copies the main emotion", mirrored.emotion == "happy")
	_check("mirror keeps the action", mirrored.action == "point")

	# Legacy reaction cue still works.
	var legacy := { "action": "idle", "at": 1.0, "reaction_action": "surprise", "reaction_emotion": "surprised" }
	_check("legacy cue before", Partner.resolve(legacy, 0.5, "neutral").action == "idle")
	_check("legacy cue after", Partner.resolve(legacy, 1.5, "neutral").action == "surprise")

	# Malformed timeline entries are ignored.
	var broken := { "timeline": [["x"], 5, [1.0]] }
	_check("malformed keys are ignored", Partner.resolve(broken, 2.0, "neutral").action == "idle")

	# Listening nods just after the speaker's beat.
	_check("listens before the beat", Partner.listening_action(0.5, 1.0) == "idle")
	_check("nods after the beat", Partner.listening_action(1.1, 1.0) == "nod")
	_check("settles after the nod", Partner.listening_action(1.8, 1.0) == "idle")

	print("PARTNER TESTS: %d passed, %d failed" % [_pass, _fail])
	quit(1 if _fail > 0 else 0)

func _check(label: String, ok: bool) -> void:
	if ok:
		_pass += 1
	else:
		_fail += 1
		printerr("FAIL: ", label)
