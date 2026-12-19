extends SceneTree

# =====================================================
# CONTENT INTELLIGENCE SELF-TEST
#   godot --headless --path . -s res://tools/test_content.gd
# =====================================================

const Content = preload("res://scripts/content_intelligence.gd")
const Formats = preload("res://scripts/format_library.gd")

var _pass := 0
var _fail := 0

func _init() -> void:
	# Hooks: several, distinct, about the topic.
	var hooks := Content.hook_variants("procrastination")
	_check("five hook variants", hooks.size() == 5)
	_check("hooks mention the topic", str(hooks[0]).contains("procrastination"))
	var unique := {}
	for h in hooks:
		unique[str(h)] = true
	_check("hooks are distinct", unique.size() == hooks.size())
	_check("hook styles documented", Content.HOOK_STYLES.size() == hooks.size())

	# Beat planning: exact and scaled.
	var treatment := ["setup", "turn", "payoff"]
	_check("exact plan", Content.beat_plan(treatment, 3) == ["setup", "turn", "payoff"])
	_check("scaled plan starts at setup", Content.beat_plan(treatment, 6)[0] == "setup")
	_check("scaled plan ends at payoff", Content.beat_plan(treatment, 6)[5] == "payoff")
	_check("scarce scenes still reach payoff", Content.beat_plan(treatment, 2)[1] == "payoff")
	_check("empty treatment", Content.beat_plan([], 4).is_empty())

	# Progression.
	_check("good progression passes", Content.validate_progression(["setup", "turn", "payoff"], treatment).is_empty())
	_check("missing payoff is caught", not Content.validate_progression(["setup", "turn", "turn"], treatment).is_empty())
	_check("repeated beat is caught", not Content.validate_progression(["setup", "setup", "setup", "payoff"], treatment).is_empty())

	# Retention.
	var retention := Content.retention_plan(["setup", "escalation", "payoff"])
	_check("opens a loop", retention[0] == "open_loop")
	_check("ends on the payoff", retention[2] == "payoff")
	_check("escalation recognized", retention[1] == "escalation")

	# Originality.
	var a := ["The phone steals two hours.", "You notice too late."]
	var b := ["The phone steals two hours.", "You notice too late."]
	var c := ["Ice floats because water expands.", "The lake freezes from the top."]
	_check("fingerprint is deterministic", Content.fingerprint(a) == Content.fingerprint(a))
	_check("fingerprint changes with text", Content.fingerprint(a) != Content.fingerprint(c))
	_check("identical similarity is 1", is_equal_approx(Content.similarity(a, b), 1.0))
	_check("unrelated similarity is low", Content.similarity(a, c) < 0.3)
	var dup := Content.duplicate_check(a, [c, b])
	_check("duplicate detected", bool(dup["duplicate"]))
	_check("duplicate match index", int(dup["match_index"]) == 1)
	_check("clean text is not a duplicate", not bool(Content.duplicate_check(c, [a])["duplicate"]))

	# Same topic, different formats -> genuinely different treatments.
	var psych: Array = Formats.get_format("psychology").get("treatment", [])
	var comedy: Array = Formats.get_format("comedy").get("treatment", [])
	var science: Array = Formats.get_format("science").get("treatment", [])
	_check("psychology has a treatment", not psych.is_empty())
	_check("comedy has a treatment", not comedy.is_empty())
	_check("science has a treatment", not science.is_empty())
	_check("treatments differ", psych != comedy and comedy != science and psych != science)
	var p6 := Content.beat_plan(psych, 6)
	var c6 := Content.beat_plan(comedy, 6)
	var s6 := Content.beat_plan(science, 6)
	_check("planned beats differ", p6 != c6 and c6 != s6 and p6 != s6)

	print("CONTENT TESTS: %d passed, %d failed" % [_pass, _fail])
	quit(1 if _fail > 0 else 0)

func _check(label: String, ok: bool) -> void:
	if ok:
		_pass += 1
	else:
		_fail += 1
		printerr("FAIL: ", label)
