extends RefCounted

# =====================================================
# PARTNER DIRECTOR
# The second performer acts on a timeline instead of one cue.
# timeline = [[time, "action", "emotion"], ...]
# mirror = the partner echoes the main character's emotion.
# =====================================================

static func resolve(cfg: Dictionary, t: float, main_emotion: String) -> Dictionary:
	var action := str(cfg.get("action", "idle"))
	var emotion := str(cfg.get("emotion", "neutral"))

	# Legacy single reaction cue.
	var at := float(cfg.get("at", -1.0))
	if at >= 0.0 and t >= at:
		action = str(cfg.get("reaction_action", action))
		emotion = str(cfg.get("reaction_emotion", emotion))

	for key in cfg.get("timeline", []):
		if typeof(key) != TYPE_ARRAY or key.size() < 2:
			continue
		if t >= float(key[0]):
			action = str(key[1])
			if key.size() > 2:
				emotion = str(key[2])

	if bool(cfg.get("mirror", false)):
		emotion = main_emotion

	return { "action": action, "emotion": emotion }

# A listener answers on the speaker's beat: a nod just after it lands.
static func listening_action(t: float, speaker_beat: float) -> String:
	if speaker_beat > 0.0 and t >= speaker_beat and t - speaker_beat < 0.35:
		return "nod"
	return "idle"
