extends RefCounted

# =====================================================
# ADAPTIVE STORY PACING
# A scene ends when its storytelling purpose is complete,
# not when a timer expires.
#
# Duration = max(action beat, narration window) x category scale,
# clamped, with manual overrides and a mid-scene visual change
# when a hold runs too long.
#
# Pure functions only: deterministic and testable headless.
# =====================================================

const Actions = preload("res://scripts/action_library.gd")

const MIN_SCENE := 1.2
const MAX_SCENE := 6.0
const MAX_HOLD := 4.2           # beyond this the shot must change
const WORDS_PER_SECOND := 2.55  # measured SAPI David at rate 0
const ESTIMATE_PAD := 0.35

# lead = quiet before narration, tail = reaction hold after it.
const CATEGORIES := {
	"hook":      { "lead": 0.10, "tail": 0.15, "scale": 0.90, "min": 1.2, "max": 3.0 },
	"explain":   { "lead": 0.20, "tail": 0.20, "scale": 0.90, "min": 1.4, "max": 4.0 },
	"action":    { "lead": 0.25, "tail": 0.35, "scale": 1.00, "min": 1.6, "max": 5.0 },
	"reaction":  { "lead": 0.20, "tail": 0.55, "scale": 1.05, "min": 1.6, "max": 4.5 },
	"emotional": { "lead": 0.30, "tail": 0.65, "scale": 1.15, "min": 2.2, "max": 6.0 },
	"payoff":    { "lead": 0.20, "tail": 0.80, "scale": 1.20, "min": 2.0, "max": 6.0 },
}

const REACTION_ACTIONS := ["surprise", "laugh", "overwhelmed", "jump"]
const EXPLAIN_ACTIONS := ["point", "think", "shrug", "clock_check", "scroll"]
const EMOTIONAL_EMOTIONS := ["sad", "angry", "confused", "thinking"]
const REACTION_EMOTIONS := ["surprised", "fear"]

# ~2.55 words per second measured from Windows SAPI at rate 0.
static func estimate_narration_s(text: String) -> float:
	var clean := _strip_markup(text)
	var words := clean.split(" ", false).size()
	if words == 0:
		return 0.0
	return float(words) / WORDS_PER_SECOND + ESTIMATE_PAD

static func _strip_markup(text: String) -> String:
	var out := text.replace("\n", " ").replace("\t", " ")
	for token in ["[b]", "[/b]", "[i]", "[/i]", "[center]", "[/center]"]:
		out = out.replace(token, " ")
	return out.strip_edges()

# One category per scene: hook > payoff > reaction > emotional > explain > action.
static func classify(seg: Dictionary, index: int, total: int) -> String:
	var explicit := str(seg.get("beat", ""))
	if CATEGORIES.has(explicit):
		return explicit
	if index == 0:
		return "hook"
	if index == total - 1:
		return "payoff"

	var action := str(seg.get("action", "idle"))
	var emotion := str(seg.get("emotion", "neutral"))

	if action in REACTION_ACTIONS or emotion in REACTION_EMOTIONS:
		return "reaction"
	if emotion in EMOTIONAL_EMOTIONS:
		return "emotional"
	if action in EXPLAIN_ACTIONS:
		return "explain"
	return "action"

# Returns the full pacing decision for one segment.
# Keys: duration, category, narration_s, natural_s, cut_at, camera_after, locked.
static func compute(seg: Dictionary, index: int, total: int, narration_s: float, natural_override := -1.0, format_scale := 1.0) -> Dictionary:
	var category := classify(seg, index, total)
	var rules: Dictionary = CATEGORIES[category]
	var action := str(seg.get("action", "idle"))
	var natural := natural_override
	if natural <= 0.0:
		natural = float(Actions.NATURAL_LENGTH.get(action, 2.4))
	var narration := maxf(narration_s, 0.0)

	# Manual override: a locked duration is kept exactly.
	var lock := bool(seg.get("duration_lock", false))
	var hinted := float(seg.get("duration", 0.0))
	if lock and hinted > 0.0:
		return {
			"duration": snappedf(hinted, 0.01),
			"category": category,
			"narration_s": snappedf(narration, 0.01),
			"natural_s": natural,
			"cut_at": -1.0,
			"camera_after": "",
			"locked": true
		}

	var narration_window := float(rules.lead) + narration + float(rules.tail)
	var base := maxf(natural, narration_window) * float(rules.scale)

	# Escalation: explanatory beats tighten, the payoff breathes.
	if category == "explain" and index < int(total * 0.6):
		base *= 0.94

	# The format's grammar scales the whole video (comedy tighter, history slower).
	base *= format_scale

	# Optional director hint per segment.
	match str(seg.get("pacing", "")):
		"fast":
			base *= 0.80
		"slow":
			base *= 1.20
		"hold":
			base *= 1.35

	var duration := clampf(base, maxf(MIN_SCENE, float(rules.min)), minf(MAX_SCENE, float(rules.max)))

	# Never cut the narration off: the cap yields to the spoken line,
	# keeping the lead-in, the whole line and a small breath.
	if narration > 0.0:
		duration = maxf(duration, float(rules.lead) + narration + minf(0.15, float(rules.tail)))

	# A long hold needs a second visual change to keep the frame alive.
	var cut := -1.0
	var after := ""
	if duration > MAX_HOLD:
		cut = clampf(duration * 0.55, 1.5, duration - 1.0)
		after = _second_camera(seg, category)

	return {
		"duration": snappedf(duration, 0.01),
		"category": category,
		"narration_s": snappedf(narration, 0.01),
		"natural_s": natural,
		"cut_at": snappedf(cut, 0.01),
		"camera_after": after,
		"locked": false
	}

static func _second_camera(seg: Dictionary, category: String) -> String:
	if category == "emotional":
		return "reaction"
	if category == "reaction":
		return "close"
	var action := str(seg.get("action", "idle"))
	if action in ["scroll", "clock_check", "reach"]:
		return "close"
	return "close"

# Aggregate stats for the compile report.
static func summarize(plans: Array) -> Dictionary:
	var total := 0.0
	var shortest := 999.0
	var longest := 0.0
	var counts := {}
	for plan in plans:
		var d := float(plan["duration"])
		total += d
		shortest = minf(shortest, d)
		longest = maxf(longest, d)
		var c := str(plan["category"])
		counts[c] = int(counts.get(c, 0)) + 1
	return {
		"total": snappedf(total, 0.01),
		"min": shortest if not plans.is_empty() else 0.0,
		"max": longest,
		"avg": snappedf(total / maxf(1.0, float(plans.size())), 0.01),
		"categories": counts
	}
