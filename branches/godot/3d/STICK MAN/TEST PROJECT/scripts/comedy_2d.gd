extends Node2D

# =====================================================
# 2D STICKMAN COMEDY RENDERER
# Flat 2D cartoon: room background, stickman with a
# face, two-bone IK arms and legs, weight shift,
# overlapping action and a caption.
# =====================================================

const Actions = preload("res://scripts/action_library.gd")

const BEATS := [
	{ "duration": 2.0, "action": "idle", "emotion": "neutral", "caption": "We need to talk." },
	{ "duration": 2.0, "action": "surprise", "emotion": "surprised", "caption": "Me? What did I do?" },
	{ "duration": 2.0, "action": "think", "emotion": "thinking", "caption": "Every mistake I ever made." },
	{ "duration": 2.0, "action": "shrug", "emotion": "confused", "caption": "It was the group chat." },
	{ "duration": 2.0, "action": "laugh", "emotion": "laugh", "caption": "Never mind." }
]

const EXPRESSIONS := {
	"neutral": { "eye": 1.0, "brow": 0.0, "lift": 0.0, "curve": 0.0, "open": 0.0 },
	"happy": { "eye": 0.95, "brow": -0.1, "lift": 0.03, "curve": 0.8, "open": 0.15 },
	"surprised": { "eye": 1.3, "brow": 0.0, "lift": 0.08, "curve": 0.0, "open": 1.0 },
	"sad": { "eye": 1.0, "brow": 0.35, "lift": -0.02, "curve": -0.8, "open": 0.0 },
	"angry": { "eye": 1.0, "brow": -0.55, "lift": -0.03, "curve": -0.6, "open": 0.1 },
	"confused": { "eye": 0.9, "brow": 0.25, "lift": 0.04, "curve": -0.2, "open": 0.2 },
	"laugh": { "eye": 0.35, "brow": -0.2, "lift": 0.05, "curve": 1.0, "open": 0.6 },
	"thinking": { "eye": 0.9, "brow": 0.15, "lift": 0.03, "curve": -0.1, "open": 0.0 }
}

const INK := Color(0.08, 0.07, 0.09)
const PAPER := Color(0.98, 0.96, 0.9)
const WALL := Color(0.42, 0.35, 0.5)
const FLOOR := Color(0.78, 0.62, 0.45)
const RUG := Color(0.62, 0.26, 0.22)

var time := 0.0
var _index := 0
var _scene_time := 0.0
var _caption: Label

var _cur := { "eye": 1.0, "brow": 0.0, "lift": 0.0, "curve": 0.0, "open": 0.0 }
var _target := { "eye": 1.0, "brow": 0.0, "lift": 0.0, "curve": 0.0, "open": 0.0 }
var _blink_phase := -1.0
var _blink_timer := 1.2
var _blink := 1.0

func _ready() -> void:
	_caption = Label.new()
	_caption.position = Vector2(60, 1140)
	_caption.size = Vector2(600, 90)
	_caption.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_caption.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART

	var font := SystemFont.new()
	font.font_names = PackedStringArray(["Arial Black", "Arial", "sans-serif"])
	_caption.add_theme_font_override("font", font)
	_caption.add_theme_font_size_override("font_size", 34)
	_caption.add_theme_color_override("font_color", Color(1, 1, 1))
	_caption.add_theme_color_override("font_outline_color", Color(0.05, 0.04, 0.06))
	_caption.add_theme_constant_override("outline_size", 10)
	add_child(_caption)

func _process(delta: float) -> void:
	time += delta
	_scene_time += delta

	var beat: Dictionary = BEATS[_index]
	while _scene_time > float(beat.duration):
		_scene_time -= float(beat.duration)
		_index = (_index + 1) % BEATS.size()
		beat = BEATS[_index]

	var preset: Dictionary = EXPRESSIONS.get(beat.emotion, EXPRESSIONS["neutral"])
	_target.eye = preset.eye
	_target.brow = preset.brow
	_target.lift = preset.lift
	_target.curve = preset.curve
	_target.open = preset.open
	for key in _cur:
		_cur[key] = lerpf(_cur[key], _target[key], 1.0 - exp(-12.0 * delta))

	# Irregular blink.
	_blink_timer -= delta
	if _blink_timer <= 0.0 and _blink_phase < 0.0:
		_blink_phase = 0.0
	if _blink_phase >= 0.0:
		_blink_phase += delta / 0.14
		if _blink_phase >= 1.0:
			_blink_phase = -1.0
			_blink_timer = 1.6 + absf(sin(time * 7.3)) * 3.5
	var blink := 1.0
	if _blink_phase >= 0.0:
		blink = 1.0 - sin(PI * clampf(_blink_phase, 0.0, 1.0)) * 0.95
	_blink = blink

	_caption.text = beat.caption
	_caption.modulate.a = clampf(minf(_scene_time / 0.2, (float(beat.duration) - _scene_time) / 0.2), 0.0, 1.0)

	queue_redraw()

# Two-bone IK: returns the joint position between a and b.
func _ik2(a: Vector2, b: Vector2, l1: float, l2: float, bend: float) -> Vector2:
	var d := a.distance_to(b)
	d = clampf(d, absf(l1 - l2) + 0.01, l1 + l2 - 0.01)
	var dir := (b - a).normalized()
	var x := (l1 * l1 - l2 * l2 + d * d) / (2.0 * d)
	var y := sqrt(maxf(0.0, l1 * l1 - x * x))
	var perp := Vector2(-dir.y, dir.x)
	return a + dir * x + perp * y * bend

func _draw_foot(pos: Vector2) -> void:
	draw_set_transform(pos, 0.0, Vector2(1.7, 0.55))
	draw_circle(Vector2.ZERO, 8.0, INK)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

func _draw() -> void:
	# ---- room ----
	draw_rect(Rect2(0, 0, 720, 980), WALL)
	draw_rect(Rect2(0, 980, 720, 300), FLOOR)
	draw_rect(Rect2(0, 972, 720, 14), Color(0.3, 0.24, 0.2))

	draw_set_transform(Vector2(360, 1120), 0.0, Vector2(2.6, 0.7))
	draw_circle(Vector2.ZERO, 150, RUG)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	draw_rect(Rect2(90, 300, 130, 90), Color(0.24, 0.2, 0.28))
	draw_rect(Rect2(98, 308, 114, 74), Color(0.75, 0.62, 0.42))

	draw_rect(Rect2(520, 900, 160, 12), Color(0.42, 0.26, 0.15))
	draw_rect(Rect2(528, 912, 10, 70), Color(0.34, 0.2, 0.12))
	draw_rect(Rect2(662, 912, 10, 70), Color(0.34, 0.2, 0.12))
	draw_rect(Rect2(590, 878, 36, 22), Color(0.1, 0.1, 0.13))

	draw_line(Vector2(360, 0), Vector2(360, 120), Color(0.15, 0.13, 0.12), 3.0)
	draw_circle(Vector2(360, 140), 26, Color(1.0, 0.88, 0.55))

	# ---- character ----
	var beat: Dictionary = BEATS[_index]
	var s := Actions.sample(beat.action, _scene_time)

	var breath := sin(time * TAU / 3.4) * 3.0
	var weight := sin(time * TAU / 7.3)
	var hop: float = absf(sin(time * 10.0)) * 12.0 * s.bounce

	var feet := Vector2(360, 1080)
	var hip := feet + Vector2(weight * 5.0 + s.look_x * 8.0, -165 + breath - hop - s.startle * 8.0)
	var shoulder := hip + Vector2(-s.lean * 30.0, -155)
	var head := shoulder + Vector2(s.look_x * 12.0 - s.lean * 10.0 + sin(time * 45.0) * 2.5 * s.startle, -62 - s.startle * 8.0)

	# Legs: two-bone IK with planted feet; the right foot steps back on surprise.
	var foot_l := feet + Vector2(-20, 0)
	var foot_r := feet + Vector2(20 + s.startle * 28.0, -s.startle * 4.0)
	var hip_l := hip + Vector2(-8, 0)
	var hip_r := hip + Vector2(8, 0)
	var knee_l := _ik2(hip_l, foot_l, 85.0, 85.0, -1.0)
	var knee_r := _ik2(hip_r, foot_r, 85.0, 85.0, 1.0)
	draw_polyline(PackedVector2Array([hip_l, knee_l, foot_l]), INK, 9.0, true)
	draw_polyline(PackedVector2Array([hip_r, knee_r, foot_r]), INK, 9.0, true)
	_draw_foot(foot_l)
	_draw_foot(foot_r)

	# Torso: two segments so it can bend.
	var mid := (hip + shoulder) * 0.5 + Vector2(-s.lean * 12.0, 0.0)
	draw_polyline(PackedVector2Array([hip, mid, shoulder]), INK, 10.0, true)

	# Arms: IK to acting hand targets.
	var hand_l: Vector2 = feet + Vector2(-46, -100) + Vector2(-80, -170) * s.startle + Vector2(-72, -55) * s.shrug + Vector2(-18, -105) * s.laugh
	var hand_r: Vector2 = feet + Vector2(46, -100) + Vector2(80, -170) * s.startle + Vector2(72, -55) * s.shrug + Vector2(18, -105) * s.laugh + Vector2(-22, -230) * s.hold
	var elbow_l := _ik2(shoulder, hand_l, 75.0, 70.0, -1.0)
	var elbow_r := _ik2(shoulder, hand_r, 75.0, 70.0, 1.0)
	draw_polyline(PackedVector2Array([shoulder, elbow_l, hand_l]), INK, 8.0, true)
	draw_polyline(PackedVector2Array([shoulder, elbow_r, hand_r]), INK, 8.0, true)
	draw_circle(hand_l, 7.0, PAPER)
	draw_circle(hand_r, 7.0, PAPER)

	# ---- head ----
	draw_circle(head, 50.0, PAPER)
	draw_arc(head, 50.0, 0.0, TAU, 40, INK, 5.0, true)

	var fx: float = head.x + s.look_x * 12.0
	var fy: float = head.y + s.look_y * 6.0
	var eye_y: float = head.y - 8.0

	# Eyes.
	for side in [-1, 1]:
		var ex: float = fx + side * 18.0
		if _blink > 0.45:
			draw_circle(Vector2(ex, eye_y), 11.0, Color.WHITE)
			draw_circle(Vector2(ex + s.eye_x * 5.0, eye_y - s.eye_y * 4.0), 5.5 * clampf(_cur.eye, 0.3, 1.3), INK)
		else:
			draw_line(Vector2(ex - 9, eye_y), Vector2(ex + 9, eye_y), INK, 4.0, true)

	# Brows - asymmetric.
	for side in [-1, 1]:
		var bx: float = fx + side * 18.0
		var by: float = head.y - 32.0 - _cur.lift * 40.0
		var ang: float = side * -_cur.brow * 14.0
		draw_line(Vector2(bx - 12, by + ang), Vector2(bx + 12, by - ang), Color(0.28, 0.16, 0.08), 5.0, true)

	# Mouth.
	var my: float = fy + 32.0
	if _cur.open > 0.35:
		var wide: float = 1.0 + _cur.curve * 0.9
		draw_set_transform(Vector2(fx, my), 0.0, Vector2(wide, 0.6 + _cur.open * 0.6))
		draw_circle(Vector2.ZERO, 9.0, INK)
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	elif _cur.curve >= 0.0:
		draw_arc(Vector2(fx, my - 8.0), 14.0 + _cur.curve * 6.0, 0.18 * PI, 0.82 * PI, 20, INK, 4.0 + _cur.curve, true)
	else:
		draw_arc(Vector2(fx, my + 8.0), 14.0 - _cur.curve * 6.0, 1.18 * PI, 1.82 * PI, 20, INK, 4.0 - _cur.curve, true)
