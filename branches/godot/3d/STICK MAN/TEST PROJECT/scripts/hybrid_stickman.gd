extends Node2D

# =====================================================
# HYBRID STICKMAN (2D cutout)
# Drawn flat into a SubViewport, then placed in the 3D
# world as a Sprite3D. Keeps the cartoon face and
# two-bone IK limbs of the 2D pipeline.
# =====================================================

const EXPRESSIONS := {
	"neutral": { "eye": 1.0, "brow": 0.0, "lift": 0.0, "curve": 0.0, "open": 0.0 },
	"happy": { "eye": 0.95, "brow": -0.1, "lift": 0.03, "curve": 0.8, "open": 0.15 },
	"surprised": { "eye": 1.3, "brow": 0.0, "lift": 0.08, "curve": 0.0, "open": 1.0 },
	"sad": { "eye": 1.0, "brow": 0.35, "lift": -0.02, "curve": -0.8, "open": 0.0 },
	"laugh": { "eye": 0.35, "brow": -0.2, "lift": 0.05, "curve": 1.0, "open": 0.6 },
	"thinking": { "eye": 0.9, "brow": 0.15, "lift": 0.03, "curve": -0.1, "open": 0.0 }
}

const INK := Color(0.08, 0.07, 0.09)
const PAPER := Color(0.98, 0.96, 0.9)

var time := 0.0
var mood := "neutral"

var _cur := { "eye": 1.0, "brow": 0.0, "lift": 0.0, "curve": 0.0, "open": 0.0 }
var _target := { "eye": 1.0, "brow": 0.0, "lift": 0.0, "curve": 0.0, "open": 0.0 }
var _blink_phase := -1.0
var _blink_timer := 1.0

func set_mood(name: String) -> void:
	mood = name

func _process(delta: float) -> void:
	time += delta

	var preset: Dictionary = EXPRESSIONS.get(mood, EXPRESSIONS["neutral"])
	_target.eye = preset.eye
	_target.brow = preset.brow
	_target.lift = preset.lift
	_target.curve = preset.curve
	_target.open = preset.open
	for key in _cur:
		_cur[key] = lerpf(_cur[key], _target[key], 1.0 - exp(-10.0 * delta))

	_blink_timer -= delta
	if _blink_timer <= 0.0 and _blink_phase < 0.0:
		_blink_phase = 0.0
	if _blink_phase >= 0.0:
		_blink_phase += delta / 0.14
		if _blink_phase >= 1.0:
			_blink_phase = -1.0
			_blink_timer = 1.8 + absf(sin(time * 5.7)) * 3.2

	queue_redraw()

func _ik2(a: Vector2, b: Vector2, l1: float, l2: float, bend: float) -> Vector2:
	var d := a.distance_to(b)
	d = clampf(d, absf(l1 - l2) + 0.01, l1 + l2 - 0.01)
	var dir := (b - a).normalized()
	var x := (l1 * l1 - l2 * l2 + d * d) / (2.0 * d)
	var y := sqrt(maxf(0.0, l1 * l1 - x * x))
	return a + dir * x + Vector2(-dir.y, dir.x) * y * bend

func _draw() -> void:
	var breath: float = sin(time * TAU / 3.4) * 3.0
	var blink := 1.0
	if _blink_phase >= 0.0:
		blink = 1.0 - sin(PI * clampf(_blink_phase, 0.0, 1.0)) * 0.95

	var feet := Vector2(200, 600)
	var hip := feet + Vector2(0, -140 + breath)
	var shoulder := hip + Vector2(0, -150)
	var head := shoulder + Vector2(0, -78)

	# Legs.
	var foot_l := feet + Vector2(-24, 0)
	var foot_r := feet + Vector2(24, 0)
	var knee_l := _ik2(hip + Vector2(-8, 0), foot_l, 82.0, 82.0, 0.55)
	var knee_r := _ik2(hip + Vector2(8, 0), foot_r, 82.0, 82.0, -0.55)
	draw_polyline(PackedVector2Array([hip + Vector2(-8, 0), knee_l, foot_l]), INK, 9.0, true)
	draw_polyline(PackedVector2Array([hip + Vector2(8, 0), knee_r, foot_r]), INK, 9.0, true)
	draw_set_transform(foot_l, 0.0, Vector2(1.6, 0.5))
	draw_circle(Vector2.ZERO, 8.0, INK)
	draw_set_transform(foot_r, 0.0, Vector2(1.6, 0.5))
	draw_circle(Vector2.ZERO, 8.0, INK)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	# Body.
	draw_polyline(PackedVector2Array([hip, (hip + shoulder) * 0.5, shoulder]), Color(0.95, 0.75, 0.15), 19.0, true)

	# Arms per mood.
	var hand_l := hip + Vector2(-44, 18)
	var hand_r := hip + Vector2(44, 18)
	match mood:
		"wave":
			hand_r = shoulder + Vector2(86, -92 + sin(time * 12.0) * 14.0)
		"surprised":
			hand_l = shoulder + Vector2(-100, 40)
			hand_r = shoulder + Vector2(100, 40)
		"happy":
			hand_l = shoulder + Vector2(-74, -34)
			hand_r = shoulder + Vector2(74, -34)
		"sad":
			hand_l = hip + Vector2(-34, 44)
			hand_r = hip + Vector2(34, 44)
		"laugh":
			hand_l = hip + Vector2(-58, -24 + sin(time * 10.0) * 8.0)
			hand_r = hip + Vector2(58, -24 + sin(time * 10.0) * 8.0)
		"thinking":
			hand_r = shoulder + Vector2(40, -30)
			hand_l = hip + Vector2(-40, 10)

	var sl := shoulder + Vector2(-20, 6)
	var sr := shoulder + Vector2(20, 6)
	var el_l := _ik2(sl, hand_l, 92.0, 88.0, 0.8)
	var er_r := _ik2(sr, hand_r, 92.0, 88.0, -0.8)
	draw_polyline(PackedVector2Array([sl, el_l, hand_l]), INK, 8.0, true)
	draw_polyline(PackedVector2Array([sr, er_r, hand_r]), INK, 8.0, true)
	draw_circle(hand_l, 7.0, PAPER)
	draw_circle(hand_r, 7.0, PAPER)

	# Head.
	draw_circle(head, 56.0, PAPER)
	draw_arc(head, 56.0, 0.0, TAU, 40, INK, 5.0, true)

	var fx := head.x
	var fy := head.y
	var eye_y := head.y - 10.0

	for side in [-1, 1]:
		var ex: float = fx + side * 20.0
		if blink > 0.45:
			draw_circle(Vector2(ex, eye_y), 12.0, Color.WHITE)
			draw_circle(Vector2(ex, eye_y), 6.0 * clampf(_cur.eye, 0.3, 1.3), INK)
		else:
			draw_line(Vector2(ex - 10, eye_y), Vector2(ex + 10, eye_y), INK, 4.0, true)

	for side in [-1, 1]:
		var bx: float = fx + side * 20.0
		var by: float = head.y - 36.0 - _cur.lift * 38.0
		var ang: float = side * -_cur.brow * 15.0
		draw_line(Vector2(bx - 13, by + ang), Vector2(bx + 13, by - ang), Color(0.28, 0.16, 0.08), 5.0, true)

	var my := fy + 34.0
	if _cur.open > 0.35:
		var wide: float = 1.0 + _cur.curve * 0.8
		draw_set_transform(Vector2(fx, my), 0.0, Vector2(wide, 0.6 + _cur.open * 0.5))
		draw_circle(Vector2.ZERO, 10.0, INK)
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	elif _cur.curve >= 0.0:
		draw_arc(Vector2(fx, my - 8.0), 15.0 + _cur.curve * 6.0, 0.18 * PI, 0.82 * PI, 20, INK, 4.5 + _cur.curve, true)
	else:
		draw_arc(Vector2(fx, my + 8.0), 15.0 - _cur.curve * 6.0, 1.18 * PI, 1.82 * PI, 20, INK, 4.5 - _cur.curve, true)
