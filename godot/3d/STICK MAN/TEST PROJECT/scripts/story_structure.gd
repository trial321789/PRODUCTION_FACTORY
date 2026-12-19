extends RefCounted

# =====================================================
# STORY STRUCTURE
# Checks that a scene list has an arc - hook, escalation,
# turn, payoff - before a frame is rendered.
# Pure functions, no nodes.
# =====================================================

const MIN_SCENES := 3

# scenes: compiled scene dictionaries (duration + pacing.category).
static func analyze(scenes: Array) -> Dictionary:
	var issues := []
	var categories := []
	var total := 0.0

	for scene in scenes:
		total += float(scene.get("duration", 0.0))
		var pacing: Dictionary = scene.get("pacing", {})
		categories.append(str(pacing.get("category", "action")))

	if scenes.size() < MIN_SCENES:
		issues.append("too few scenes (%d < %d)" % [scenes.size(), MIN_SCENES])
	if not categories.has("hook") and not categories.has("action"):
		issues.append("no hook: the first scene should grab attention")
	if not categories.has("payoff") and not categories.has("emotional"):
		issues.append("no payoff: end on a strong beat")

	# Escalation: the middle must change beat at least once.
	var middle := categories.slice(1, max(1, categories.size() - 1))
	var unique := {}
	for category in middle:
		unique[category] = true
	if middle.size() >= 3 and unique.size() < 2:
		issues.append("flat middle: every scene is the same beat")

	if not scenes.is_empty() and float(scenes[0].get("duration", 0.0)) > 5.0:
		issues.append("hook is too long (%.1fs)" % float(scenes[0]["duration"]))

	return {
		"scenes": scenes.size(),
		"total": snappedf(total, 0.01),
		"categories": categories,
		"issues": issues,
		"pass": issues.is_empty()
	}
