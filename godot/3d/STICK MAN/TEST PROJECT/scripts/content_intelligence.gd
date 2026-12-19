extends RefCounted

# =====================================================
# CONTENT INTELLIGENCE
# A format is a story grammar, not a camera setting.
# Beats, retention roles, hook variants and originality
# checks - all pure functions.
# =====================================================

const HOOK_STYLES := ["question", "confession", "stakes", "contrarian", "demo"]

static func hook_variants(topic: String) -> Array:
	var t := topic.strip_edges()
	return [
		"What if %s is not what you think?" % t,
		"I ignored %s for years - here is what changed." % t,
		"Most people get %s wrong. Here is the one rule." % t,
		"Everyone says %s. The opposite is true." % t,
		"Watch what happens when %s:" % t
	]

# Spread the treatment beats over the actual scene count.
static func beat_plan(treatment: Array, scene_count: int) -> Array:
	var out := []
	if treatment.is_empty() or scene_count <= 0:
		return out
	for i in scene_count:
		var index := int(float(i) * treatment.size() / float(scene_count))
		# The last scene always carries the payoff, even when scenes are scarce.
		if i == scene_count - 1:
			index = treatment.size() - 1
		out.append(str(treatment[index]))
	return out

# Structural problems: no payoff, wrong opening, a beat stuck on repeat.
static func validate_progression(beats: Array, treatment: Array) -> Array:
	var issues := []
	if beats.is_empty():
		issues.append("no beats")
		return issues
	if not treatment.is_empty() and not treatment.has(str(beats[0])):
		issues.append("first beat '%s' is not in the treatment" % beats[0])
	if not treatment.is_empty():
		var payoff := str(treatment[treatment.size() - 1])
		if not beats.has(payoff):
			issues.append("payoff beat '%s' never appears" % payoff)
	var run := 1
	for i in range(1, beats.size()):
		if beats[i] == beats[i - 1]:
			run += 1
			if run >= 3:
				issues.append("beat '%s' repeats %d times in a row" % [beats[i], run])
				break
		else:
			run = 1
	return issues

# What each beat does for retention.
static func retention_plan(beats: Array) -> Array:
	var out := []
	for i in beats.size():
		var beat := str(beats[i])
		if i == 0:
			out.append("open_loop")
		elif i == beats.size() - 1:
			out.append("payoff")
		elif beat in ["escalation", "stakes", "twist", "pattern"]:
			out.append("escalation")
		else:
			out.append("pattern_interrupt")
	return out

static func fingerprint(texts: Array) -> String:
	return str(hash(_normalize(texts)))

# Word-set overlap: 1.0 = same words, 0.0 = nothing shared.
static func similarity(a: Array, b: Array) -> float:
	var wa := _words(a)
	var wb := _words(b)
	var union := {}
	for w in wa:
		union[w] = true
	for w in wb:
		union[w] = true
	if union.is_empty():
		return 1.0
	var shared := 0
	for w in wa:
		if wb.has(w):
			shared += 1
	return float(shared) / float(union.size())

# history: array of past narration arrays.
static func duplicate_check(texts: Array, history: Array, threshold := 0.8) -> Dictionary:
	var best := 0.0
	var match_index := -1
	for i in history.size():
		var score := similarity(texts, history[i])
		if score > best:
			best = score
			match_index = i
	return { "duplicate": best >= threshold, "best": snappedf(best, 0.01), "match_index": match_index }

static func _normalize(texts: Array) -> String:
	var parts := []
	for t in texts:
		var s := str(t).to_lower()
		for token in ["[b]", "[/b]", "[i]", "[/i]", "[center]", "[/center]"]:
			s = s.replace(token, " ")
		var cleaned := ""
		for ch in s:
			if (ch >= "a" and ch <= "z") or (ch >= "0" and ch <= "9") or ch == " ":
				cleaned += ch
		parts.append(cleaned.strip_edges())
	return " ".join(parts)

static func _words(texts: Array) -> Dictionary:
	var set := {}
	for w in _normalize(texts).split(" ", false):
		set[w] = true
	return set
