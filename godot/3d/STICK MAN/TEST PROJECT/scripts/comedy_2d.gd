extends Node2D

# =====================================================
# 2D STICKMAN COMEDY RENDERER
# Flat 2D cartoon: room background, stickman with a
# face, pose expressions and a caption. Same joke beats
# as the format-01 spec, drawn with Node2D primitives.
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

func _draw_scene(s: Dictionary, blink: float) -> void:
	pass

func _draw() -> void:
	# ---- room ----
	draw_rect(Rect2(0, 0, 720, 980), WALL)
	draw_rect(Rect2(0, 980, 720, 300), FLOOR)
	draw_rect(Rect2(0, 972, 720, 14), Color(0.3, 0.24, 0.2))

	# rug
	draw_set_transform(Vector2(360, 1120), 0.0, Vector2(2.6, 0.7))
	draw_circle(Vector2.ZERO, 150, RUG)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	# picture frame
	draw_rect(Rect2(90, 300, 130, 90), Color(0.24, 0.2, 0.28))
	draw_rect(Rect2(98, 308, 114, 74), Color(0.75, 0.62, 0.42))

	# desk
	draw_rect(Rect2(520, 900, 160, 12), Color(0.42, 0.26, 0.15))
	draw_rect(Rect2(528, 912, 10, 70), Color(0.34, 0.2, 0.12))
	draw_rect(Rect2(662, 912, 10, 70), Color(0.34, 0.2, 0.12))
	draw_rect(Rect2(590, 878, 36, 22), Color(0.1, 0.1, 0.13))

	# hanging lamp
	draw_line(Vector2(360, 0), Vector2(360, 120), Color(0.15, 0.13, 0.12), 3.0)
	draw_circle(Vector2(360, 140), 26, Color(1.0, 0.88, 0.55))

	var beat: Dictionary = BEATS[_index]
	var s := Actions.sample(beat.action, _scene_time)

	var breath := sin(time * TAU / 3.4) * 3.0
	var bounce: float = -s.bounce * absf(sin(time * 10.0)) * 10.0 - s.startle * 14.0
	var lean: float = -s.lean * 40.0

	var feet := Vector2(360, 1080)
	var hip := feet + Vector2(lean * 0.3, -160 + bounce * 0.5)
	var shoulder := hip + Vector2(lean, -150 + breath)
	var head := shoulder + Vector2(lean * 0.4 - s.look_x * 6.0, -55 - s.startle * 6.0)

	# ---- legs ----
	var leg_spread: float = 16.0 + absf(s.walk) * 0.0
	draw_line(hip, feet + Vector2(-leg_spread, 0), INK, 9.0, true)
	draw_line(hip, feet + Vector2(leg_spread, 0), INK, 9.0, true)
	draw_circle(feet + Vector2(-leg_spread, 0), 6, INK)
	draw_circle(feet + Vector2(leg_spread, 0), 6, INK)

	# ---- body ----
	draw_line(hip, shoulder, INK, 9.0, true)

	# ---- arms ----
	var arm_l: float = 0.35 - s.startle * 2.2 - s.shrug * 1.5 - s.laugh * 1.0
	var arm_r: float = -0.35 + s.startle * 2.2 + s.shrug * 1.5 + s.laugh * 1.0
	var elbow_l: float = 0.3 + s.shrug * 1.6 + s.laugh * 0.8
	var elbow_r: float = -0.3 - s.shrug * 1.6 - s.laugh * 0.8

	var elbow_pos_l := shoulder + Vector2(sin(arm_l), cos(arm_l)) * 70.0
	var hand_l := elbow_pos_l + Vector2(sin(arm_l + elbow_l), cos(arm_l + elbow_l)) * 65.0
	var elbow_pos_r := shoulder + Vector2(sin(arm_r), cos(arm_r)) * 70.0
	var hand_r := elbow_pos_r + Vector2(sin(arm_r + elbow_r), cos(arm_r + elbow_r)) * 65.0

	draw_line(shoulder, elbow_pos_l, INK, 8.0, true)
	draw_line(elbow_pos_l, hand_l, INK, 8.0, true)
	draw_line(shoulder, elbow_pos_r, INK, 8.0, true)
	draw_line(elbow_pos_r, hand_r, INK, 8.0, true)
	draw_circle(hand_l, 6, PAPER)
	draw_circle(hand_r, 6, PAPER)

	# ---- head ----
	var head_r := 48.0
	draw_circle(head, head_r, PAPER)
	draw_arc(head, head_r, 0.0, TAU, 40, INK, 5.0, true)

	# face follows the head
	var fx: float = head.x + s.look_x * 22.0
	var fy: float = head.y + s.look_y * 6.0
	var eye_y: float = head.y - 6.0

	# eyes
	for side in [-1, 1]:
		var ex: float = fx + side * 17.0
		if _blink > 0.45:
			draw_circle(Vector2(ex, eye_y), 11.0, Color.WHITE)
			draw_circle(Vector2(ex + s.eye_x * 5.0, eye_y + s.eye_y * -4.0), 5.5 * clampf(_cur.eye, 0.3, 1.3), INK)
		else:
			draw_line(Vector2(ex - 9, eye_y), Vector2(ex + 9, eye_y), INK, 4.0, true)

	# brows - asymmetric
	for side in [-1, 1]:
		var bx: float = fx + side * 17.0
		var by: float = head.y - 30.0 - _cur.lift * 40.0
		var ang: float = side * -_cur.brow * 14.0
		draw_line(Vector2(bx - 12, by + ang), Vector2(bx + 12, by - ang), Color(0.28, 0.16, 0.08), 5.0, true)

	# mouth
	var my: float = fy + 30.0
	if _cur.open > 0.35:
		draw_set_transform(Vector2(fx, my), 0.0, Vector2(1.0, 0.6 + _cur.open * 0.6))
		draw_circle(Vector2.ZERO, 9.0, INK)
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	elif _cur.curve >= 0.0:
		draw_arc(Vector2(fx, my - 8.0), 14.0 + _cur.curve * 6.0, 0.18 * PI, 0.82 * PI, 20, INK, 4.0 + _cur.curve, true)
	else:
		draw_arc(Vector2(fx, my + 8.0), 14.0 - _cur.curve * 6.0, 1.18 * PI, 1.82 * PI, 20, INK, 4.0 - _cur.curve, true)
