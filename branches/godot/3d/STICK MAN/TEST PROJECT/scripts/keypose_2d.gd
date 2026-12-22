extends Node2D

# =====================================================
# KEYPOSE 2D RIG - "THE BANANA PEEL" (Format 08)
# A real bone hierarchy posed frame by frame:
#   hip -> torso -> neck -> head
#   shoulder -> upper arm -> forearm -> hand
#   hip -> thigh -> shin -> foot
# Animation = key poses at times, interpolated with
# per-segment easing (the way an animator works).
# Angles in degrees: 0 = down, 90 = right, -90 = left.
# Silent gag: no words.
# =====================================================

const INK := Color(0.08, 0.07, 0.09)
const PAPER := Color(0.98, 0.96, 0.9)

const BASE_POSE := {
	"T": 0.0, "H": 0.0,
	"uaL": -14.0, "faL": -8.0, "uaR": 14.0, "faR": 8.0,
	"thL": -7.0, "shL": 3.0, "thR": 7.0, "shR": -3.0,
	"hipX": 0.0, "hipY": 0.0
}

const DURATION := 14.0

# ---------------- "The Balloon" (20 s story) ----------------
const BALLOON_DURATION := 20.0

const BALLOON_CLIP := [
	{ "t": 0.0, "ease": "inOut", "pose": {} },
	{ "t": 1.5, "ease": "inOut", "pose": { "H": -10.0, "uaR": 150.0, "faR": -60.0, "T": 2.0 } },
	{ "t": 2.8, "ease": "inOut", "pose": { "H": -12.0, "uaR": 152.0, "faR": -64.0, "T": 2.0 } },
	{ "t": 3.2, "ease": "snap", "pose": { "T": -12.0, "H": -18.0, "uaL": -150.0, "uaR": 150.0, "thL": 30.0, "shL": -10.0 } },
	{ "t": 4.2, "ease": "out", "pose": { "T": -8.0, "H": -22.0, "uaL": -160.0, "uaR": 160.0, "hipY": -12.0 } },
	{ "t": 5.2, "ease": "snap", "pose": { "T": 6.0, "H": 10.0, "uaL": -40.0, "uaR": 40.0, "thL": 20.0, "shL": 10.0, "hipY": 6.0 } },
	{ "t": 6.4, "ease": "inOut", "pose": { "T": 12.0, "H": 20.0, "uaL": -20.0, "uaR": 20.0, "hipY": 22.0 } },
	{ "t": 8.0, "ease": "inOut", "pose": { "T": 10.0, "H": 16.0, "uaL": -16.0, "uaR": 16.0, "hipY": 28.0 } },
	{ "t": 9.5, "ease": "inOut", "pose": { "T": 6.0, "H": 2.0, "uaL": -14.0, "uaR": 14.0, "hipY": 22.0 } },
	{ "t": 10.6, "ease": "snap", "pose": { "H": -22.0, "T": 0.0, "uaL": -30.0, "uaR": 30.0, "hipY": 6.0 } },
	{ "t": 11.6, "ease": "out", "pose": { "H": -26.0, "T": -2.0, "uaL": -80.0, "uaR": 80.0, "hipY": 0.0 } },
	{ "t": 12.8, "ease": "back", "pose": { "H": -6.0, "T": 0.0, "uaL": -30.0, "uaR": 150.0, "faR": -70.0 } },
	{ "t": 14.2, "ease": "inOut", "pose": { "T": 2.0, "H": 6.0, "uaL": 30.0, "faL": 40.0, "uaR": -30.0, "faR": -40.0 } },
	{ "t": 16.2, "ease": "inOut", "pose": { "T": 0.0, "H": -12.0, "uaL": -100.0, "uaR": 100.0, "faL": -40.0, "faR": 40.0 } },
	{ "t": 18.0, "ease": "inOut", "pose": { "H": -8.0, "uaR": 150.0, "faR": -60.0 } },
	{ "t": 20.0, "ease": "inOut", "pose": { "H": -8.0, "uaR": 150.0, "faR": -60.0 } }
]

const BALLOON_CAPTIONS := [
	{ "t": 0.0, "text": "A perfect day." },
	{ "t": 3.0, "text": "Oh no!" },
	{ "t": 4.2, "text": "Come back!" },
	{ "t": 7.0, "text": "..." },
	{ "t": 10.5, "text": "Huh?" },
	{ "t": 12.8, "text": "Got you." },
	{ "t": 16.0, "text": "Never again." }
]

# 0 eat -> toss -> slip (catch) -> relief -> slip again -> fall -> dizzy -> peel on head -> shrug
const CLIP := [
	{ "t": 0.0, "ease": "inOut", "pose": {} },
	{ "t": 0.8, "ease": "out", "pose": { "H": -8.0, "uaR": 150.0, "faR": -70.0, "T": 2.0 } },
	{ "t": 1.3, "ease": "inOut", "pose": { "H": -12.0, "uaR": 158.0, "faR": -84.0, "T": 3.0 } },
	{ "t": 1.8, "ease": "inOut", "pose": { "H": -4.0, "uaR": 150.0, "faR": -66.0, "T": 1.0 } },
	{ "t": 2.3, "ease": "inOut", "pose": { "H": -12.0, "uaR": 158.0, "faR": -84.0, "T": 3.0 } },
	{ "t": 2.8, "ease": "snap", "pose": { "T": 10.0, "H": 6.0, "uaR": 96.0, "faR": 20.0 } },
	{ "t": 3.3, "ease": "inOut", "pose": { "T": 0.0, "H": 0.0, "uaL": -40.0, "uaR": 40.0, "faL": -20.0, "faR": 20.0 } },
	{ "t": 4.0, "ease": "inOut", "pose": { "hipX": 40.0, "thL": 22.0, "shL": -8.0, "thR": -16.0, "shR": 12.0, "uaL": -24.0, "uaR": 24.0 } },
	{ "t": 4.6, "ease": "snap", "pose": { "T": -24.0, "H": -8.0, "thL": 68.0, "shL": -28.0, "uaL": -140.0, "uaR": 140.0, "hipY": -20.0, "hipX": 40.0 } },
	{ "t": 5.0, "ease": "out", "pose": { "T": -34.0, "H": -14.0, "thL": 82.0, "shL": -34.0, "uaL": -156.0, "uaR": 156.0, "hipY": -52.0, "hipX": 44.0 } },
	{ "t": 5.4, "ease": "inOut", "pose": { "T": -10.0, "H": 4.0, "thL": 10.0, "shL": 6.0, "thR": -8.0, "uaL": -120.0, "uaR": 120.0, "hipY": -14.0, "hipX": 48.0 } },
	{ "t": 6.0, "ease": "inOut", "pose": { "T": 3.0, "H": -6.0, "uaL": -30.0, "uaR": 150.0, "faR": -70.0, "hipX": 48.0 } },
	{ "t": 6.8, "ease": "inOut", "pose": { "T": 0.0, "H": 0.0, "uaL": -14.0, "uaR": 14.0, "hipX": 48.0 } },
	{ "t": 7.6, "ease": "inOut", "pose": { "T": 6.0, "H": 6.0, "thL": 24.0, "shL": -8.0, "uaL": -30.0, "uaR": 30.0, "hipX": 56.0 } },
	{ "t": 8.1, "ease": "snap", "pose": { "T": -30.0, "H": -12.0, "thL": 78.0, "shL": -32.0, "uaL": -150.0, "uaR": 150.0, "hipY": -34.0, "hipX": 58.0 } },
	{ "t": 8.6, "ease": "out", "pose": { "T": -62.0, "H": -20.0, "thL": 96.0, "shL": -42.0, "uaL": -166.0, "uaR": 166.0, "hipY": -104.0, "hipX": 62.0 } },
	{ "t": 9.3, "ease": "in", "pose": { "T": -76.0, "H": -10.0, "thL": 84.0, "shL": -20.0, "uaL": -128.0, "uaR": 128.0, "hipY": -120.0, "hipX": 64.0 } },
	{ "t": 10.0, "ease": "inOut", "pose": { "T": -30.0, "H": 10.0, "thL": 44.0, "shL": 20.0, "uaL": -64.0, "uaR": 64.0, "hipY": -92.0, "hipX": 62.0 } },
	{ "t": 10.8, "ease": "inOut", "pose": { "T": -6.0, "H": 14.0, "thL": 18.0, "shL": 8.0, "uaL": -40.0, "uaR": 40.0, "hipY": -60.0, "hipX": 60.0 } },
	{ "t": 11.4, "ease": "snap", "pose": { "T": -4.0, "H": -16.0, "uaL": -26.0, "uaR": 26.0, "hipY": -58.0, "hipX": 60.0 } },
	{ "t": 12.2, "ease": "inOut", "pose": { "T": 0.0, "H": 8.0, "uaR": 150.0, "faR": -80.0, "hipY": -58.0, "hipX": 60.0 } },
	{ "t": 13.0, "ease": "back", "pose": { "T": 0.0, "H": -8.0, "uaL": -88.0, "uaR": 88.0, "faL": -38.0, "faR": 38.0, "hipY": -58.0, "hipX": 60.0 } },
	{ "t": 14.0, "ease": "inOut", "pose": { "T": 0.0, "H": 0.0, "uaL": -60.0, "uaR": 60.0, "faL": -30.0, "faR": 30.0, "hipY": -58.0, "hipX": 60.0 } }
]

var time := 0.0
var _pose := BASE_POSE.duplicate()
var _clip: Array = CLIP
var _duration := DURATION
var _story := "banana"
var _caption: Label

func _ready() -> void:
	var args := OS.get_cmdline_user_args()
	for i in args.size():
		if args[i] == "--story" and i + 1 < args.size():
			_story = args[i + 1]

	if _story == "balloon":
		_clip = BALLOON_CLIP
		_duration = BALLOON_DURATION

	_caption = Label.new()
	_caption.position = Vector2(60, 1170)
	_caption.size = Vector2(600, 80)
	_caption.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_caption.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	var font := SystemFont.new()
	font.font_names = PackedStringArray(["Georgia", "Times New Roman", "serif"])
	_caption.add_theme_font_override("font", font)
	_caption.add_theme_font_size_override("font_size", 30)
	_caption.add_theme_color_override("font_color", Color(1.0, 0.96, 0.88))
	_caption.add_theme_color_override("font_outline_color", Color(0.05, 0.04, 0.06))
	_caption.add_theme_constant_override("outline_size", 9)
	add_child(_caption)

func _process(delta: float) -> void:
	time += delta
	var clip_time: float = fmod(time, _duration)
	_pose = _sample(clip_time)
	_caption.text = _caption_for(clip_time)
	queue_redraw()

func _caption_for(t: float) -> String:
	if _story != "balloon":
		return ""
	var text := ""
	for entry in BALLOON_CAPTIONS:
		if t >= float(entry.t):
			text = str(entry.text)
	return text

func _ease(u: float, mode: String) -> float:
	u = clampf(u, 0.0, 1.0)
	match mode:
		"in":
			return u * u * u
		"out":
			return 1.0 - pow(1.0 - u, 3.0)
		"snap":
			return 1.0 - pow(1.0 - u, 6.0)
		"back":
			return 1.0 + 1.7 * pow(u - 1.0, 3.0) + 0.8 * pow(u - 1.0, 2.0)
		_:
			return u * u * (3.0 - 2.0 * u)

func _sample(t: float) -> Dictionary:
	if t <= float(_clip[0].t):
		return _merged(_clip[0].pose)

	for i in range(1, _clip.size()):
		if t <= float(_clip[i].t):
			var a: Dictionary = _clip[i - 1]
			var b: Dictionary = _clip[i]
			var u: float = (t - float(a.t)) / maxf(0.0001, float(b.t) - float(a.t))
			u = _ease(u, str(a.ease))

			var pa := _merged(a.pose)
			var pb := _merged(b.pose)
			var out := {}
			for key in pb:
				out[key] = lerpf(float(pa[key]), float(pb[key]), u)
			return out

	return _merged(_clip[_clip.size() - 1].pose)

func _merged(pose: Dictionary) -> Dictionary:
	var out := BASE_POSE.duplicate()
	for key in pose:
		out[key] = float(pose[key])
	return out

func _dir(deg: float) -> Vector2:
	var a := deg_to_rad(deg)
	return Vector2(sin(a), cos(a))

func _banana(pos: Vector2, rot: float) -> void:
	draw_set_transform(pos, rot, Vector2.ONE)
	draw_colored_polygon(PackedVector2Array([Vector2(-18, 0), Vector2(-6, -10), Vector2(10, -12), Vector2(20, -4), Vector2(10, 2), Vector2(-6, 6)]), Color(0.98, 0.86, 0.25))
	draw_line(Vector2(-18, 0), Vector2(-24, -4), Color(0.4, 0.3, 0.12), 4.0)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

func _peel(pos: Vector2) -> void:
	draw_set_transform(pos, 0.0, Vector2.ONE)
	draw_colored_polygon(PackedVector2Array([Vector2(-24, 0), Vector2(0, -16), Vector2(6, 0)]), Color(0.95, 0.85, 0.3))
	draw_colored_polygon(PackedVector2Array([Vector2(-2, 0), Vector2(16, -14), Vector2(26, 0)]), Color(0.9, 0.8, 0.25))
	draw_colored_polygon(PackedVector2Array([Vector2(8, 0), Vector2(30, -8), Vector2(34, 4)]), Color(0.98, 0.9, 0.35))
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

func _balloon(pos: Vector2, color: Color) -> void:
	var sway := sin(time * 1.8) * 6.0
	draw_line(pos + Vector2(0, 42), pos + Vector2(sway, 110), Color(0.35, 0.28, 0.22), 2.0)
	draw_set_transform(pos, 0.0, Vector2(1.0, 1.2))
	draw_circle(Vector2.ZERO, 34, color)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	draw_colored_polygon(PackedVector2Array([pos + Vector2(-6, 40), pos + Vector2(6, 40), pos + Vector2(0, 48)]), color)
	draw_circle(pos + Vector2(-12, -14), 6, Color(1, 1, 1, 0.35))

func _draw_balloon_prop(t: float, hand_l: Vector2, hand_r: Vector2, head: Vector2) -> void:
	var red := Color(0.88, 0.25, 0.28)
	var pos := Vector2.ZERO

	if t < 3.0:
		pos = hand_r + Vector2(0, -110)
	elif t < 8.0:
		var u: float = _ease((t - 3.0) / 5.0, "out")
		pos = (hand_r + Vector2(0, -110)).lerp(Vector2(520, 170), u) + Vector2(sin(time * 1.8) * 12, 0)
	elif t < 11.5:
		var u: float = _ease((t - 8.0) / 3.5, "inOut")
		pos = Vector2(520, 170).lerp(head + Vector2(0, -74), u)
	elif t < 13.0:
		pos = head + Vector2(0, -74 + sin(time * 3.0) * 4.0)
	elif t < 14.2:
		pos = hand_r + Vector2(0, -100)
	elif t < 18.0:
		pos = (hand_l + hand_r) * 0.5 + Vector2(0, -70 + sin(time * 4.0) * 6.0)
	else:
		pos = hand_r + Vector2(0, -110)

	_balloon(pos, red)

func _draw() -> void:
	# ---- room ----
	draw_rect(Rect2(0, 0, 720, 900), Color(0.52, 0.43, 0.58))
	draw_rect(Rect2(0, 900, 720, 380), Color(0.82, 0.68, 0.5))
	draw_rect(Rect2(0, 890, 720, 16), Color(0.4, 0.3, 0.24))

	draw_rect(Rect2(100, 220, 140, 100), Color(0.35, 0.26, 0.2))
	draw_rect(Rect2(110, 230, 120, 80), Color(0.82, 0.88, 0.78))

	# Rug.
	draw_set_transform(Vector2(380, 1130), 0.0, Vector2(2.8, 0.7))
	draw_circle(Vector2.ZERO, 130, Color(0.62, 0.3, 0.28))
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	# Plant.
	draw_rect(Rect2(600, 830, 50, 70), Color(0.6, 0.34, 0.2))
	for i in 5:
		draw_set_transform(Vector2(625, 830), (i - 2) * 0.25, Vector2.ONE)
		draw_colored_polygon(PackedVector2Array([Vector2(-10, 0), Vector2(10, 0), Vector2(0, -70)]), Color(0.22, 0.42, 0.26))
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	var p := _pose
	var clip_time: float = fmod(time, _duration)
	var hip := Vector2(300 + float(p.hipX), 900 + float(p.hipY))
	var torso := float(p.T)
	var head_ang := torso + float(p.H)

	var neck := hip + _dir(torso) * -150.0
	var shoulder := hip + _dir(torso) * -120.0
	var head := neck + _dir(head_ang) * -66.0

	# ---- legs ----
	var knee_l := hip + _dir(float(p.thL)) * 90.0
	var foot_l := knee_l + _dir(float(p.thL) + float(p.shL)) * 88.0
	var knee_r := hip + _dir(float(p.thR)) * 90.0
	var foot_r := knee_r + _dir(float(p.thR) + float(p.shR)) * 88.0

	draw_line(hip, knee_l, INK, 10.0, true)
	draw_line(knee_l, foot_l, INK, 10.0, true)
	draw_line(hip, knee_r, INK, 10.0, true)
	draw_line(knee_r, foot_r, INK, 10.0, true)
	draw_circle(knee_l, 5.0, INK)
	draw_circle(knee_r, 5.0, INK)
	draw_set_transform(foot_l, 0.0, Vector2(1.5, 0.5))
	draw_circle(Vector2.ZERO, 9.0, INK)
	draw_set_transform(foot_r, 0.0, Vector2(1.5, 0.5))
	draw_circle(Vector2.ZERO, 9.0, INK)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	# ---- torso ----
	draw_line(hip, neck, Color(0.95, 0.75, 0.15), 20.0, true)
	draw_line(hip, neck, INK, 4.0, true)

	# ---- arms ----
	var elbow_l := shoulder + _dir(float(p.uaL)) * 78.0
	var hand_l := elbow_l + _dir(float(p.uaL) + float(p.faL)) * 74.0
	var elbow_r := shoulder + _dir(float(p.uaR)) * 78.0
	var hand_r := elbow_r + _dir(float(p.uaR) + float(p.faR)) * 74.0

	draw_line(shoulder, elbow_l, INK, 8.0, true)
	draw_line(elbow_l, hand_l, INK, 8.0, true)
	draw_line(shoulder, elbow_r, INK, 8.0, true)
	draw_line(elbow_r, hand_r, INK, 8.0, true)
	draw_circle(hand_l, 7.0, PAPER)
	draw_circle(hand_r, 7.0, PAPER)

	# ---- props ----
	if _story == "balloon":
		_draw_balloon_prop(clip_time, hand_l, hand_r, head)
	elif clip_time < 2.9:
		_banana(hand_r, -0.4)
	elif clip_time < 11.4:
		_peel(Vector2(300, 972))
	elif clip_time < 12.2:
		_peel(Vector2(head.x, head.y - 52))
	elif clip_time < 13.0:
		_peel(hand_r)

	# ---- head ----
	draw_circle(head, 56.0, PAPER)
	draw_arc(head, 56.0, 0.0, TAU, 40, INK, 5.0, true)

	var look := Vector2(clampf(head_ang / 45.0, -1.0, 1.0) * 10.0, 0.0)
	var dizzy: float = 1.0 if float(p.hipY) < -70.0 else 0.0

	for side in [-1, 1]:
		var ex: Vector2 = head + Vector2(side * 20.0 + look.x, -10.0)
		draw_circle(ex, 12.0, Color.WHITE)
		if dizzy > 0.5:
			draw_line(ex + Vector2(-8, -8), ex + Vector2(8, 8), INK, 4.0, true)
			draw_line(ex + Vector2(8, -8), ex + Vector2(-8, 8), INK, 4.0, true)
		else:
			draw_circle(ex + look * 0.4, 6.0, INK)

	for side in [-1, 1]:
		var by: Vector2 = head + Vector2(side * 20.0, -38.0)
		var ang: float = side * (-0.2 if dizzy < 0.5 else 0.5)
		draw_line(by + Vector2(-12, -ang * 8.0), by + Vector2(12, ang * 8.0), Color(0.28, 0.16, 0.08), 5.0, true)

	if dizzy > 0.5:
		draw_arc(head + Vector2(0, 38), 12.0, 0.0, TAU, 20, INK, 4.0, true)
		for i in 3:
			var a: float = time * 5.0 + i * TAU / 3.0
			draw_circle(head + Vector2(cos(a), sin(a)) * 84.0 + Vector2(0, -10), 5.0, Color(0.98, 0.86, 0.25))
	else:
		draw_arc(head + Vector2(0, 26), 14.0, 0.18 * PI, 0.82 * PI, 20, INK, 4.0, true)
