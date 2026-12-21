extends Node2D

# =====================================================
# PHYSICS ANIMATION DEMO
# A ball with real gravity + restitution bounces on the
# floor; the stickman reacts through spring-dampers
# (hips, head, arms) with squash/stretch on impact.
# =====================================================

const GROUND := 1010.0
const BALL_R := 26.0
const GRAVITY := 1100.0
const INK := Color(0.08, 0.07, 0.09)
const PAPER := Color(0.98, 0.96, 0.9)

class Spring:
	var value := 0.0
	var vel := 0.0
	var stiffness := 120.0
	var damping := 12.0

	func _init(v := 0.0):
		value = v

	func update(dt: float) -> float:
		vel += -value * stiffness * dt
		vel *= exp(-damping * dt)
		value += vel * dt
		return value

var time := 0.0
var _hip: Spring
var _head: Spring
var _arm_l: Spring
var _arm_r: Spring

var _ball_x := 500.0
var _ball_y := 260.0
var _ball_v := 0.0
var _ball_squash := 0.0
var _rest_timer := 0.0
var _rings: Array = []
var _squash := 0.0
var _blink_timer := 1.4
var _blink := 1.0
var _blink_phase := -1.0

func _ready() -> void:
	_hip = Spring.new()
	_hip.stiffness = 95.0
	_hip.damping = 9.0
	_head = Spring.new()
	_head.stiffness = 150.0
	_head.damping = 10.0
	_arm_l = Spring.new()
	_arm_l.stiffness = 105.0
	_arm_l.damping = 8.0
	_arm_r = Spring.new()
	_arm_r.stiffness = 105.0
	_arm_r.damping = 8.0

func _process(delta: float) -> void:
	time += delta

	# ---- ball: gravity + restitution ----
	_ball_v += GRAVITY * delta
	_ball_y += _ball_v * delta

	if _ball_y > GROUND - BALL_R:
		_ball_y = GROUND - BALL_R
		var impact: float = absf(_ball_v)
		_ball_v = -_ball_v * 0.62
		if absf(_ball_v) < 60.0:
			_ball_v = 0.0
			_rest_timer += delta
		if impact > 120.0:
			_ball_squash = clampf(impact / 700.0, 0.0, 1.0)
			_squash = _ball_squash
			_hip.vel -= impact * 0.10
			_head.vel -= impact * 0.14
			_arm_l.vel += impact * 0.07
			_arm_r.vel -= impact * 0.07
			_rings.append({ "y": GROUND - 6.0, "life": 1.0 })

	# Drop again after a short rest.
	if _rest_timer > 1.1:
		_rest_timer = 0.0
		_ball_y = 240.0
		_ball_v = 0.0
		_ball_x = 380.0 + fmod(time * 71.0, 240.0)

	_ball_squash = maxf(0.0, _ball_squash - delta * 3.5)
	_squash = maxf(0.0, _squash - delta * 2.4)

	_hip.update(delta)
	_head.update(delta)
	_arm_l.update(delta)
	_arm_r.update(delta)

	for ring in _rings:
		ring.life -= delta * 2.2
	_rings = _rings.filter(func(r): return r.life > 0.0)

	# ---- blink ----
	_blink_timer -= delta
	if _blink_timer <= 0.0 and _blink_phase < 0.0:
		_blink_phase = 0.0
	if _blink_phase >= 0.0:
		_blink_phase += delta / 0.14
		if _blink_phase >= 1.0:
			_blink_phase = -1.0
			_blink_timer = 1.8 + absf(sin(time * 5.3)) * 3.0
	_blink = 1.0
	if _blink_phase >= 0.0:
		_blink = 1.0 - sin(PI * clampf(_blink_phase, 0.0, 1.0)) * 0.95

	queue_redraw()

func _draw() -> void:
	# Room.
	draw_rect(Rect2(0, 0, 720, 1000), Color(0.62, 0.7, 0.58))
	draw_rect(Rect2(0, 1000, 720, 280), Color(0.78, 0.64, 0.46))
	draw_rect(Rect2(0, 992, 720, 12), Color(0.35, 0.27, 0.2))
	draw_rect(Rect2(90, 240, 150, 100), Color(0.35, 0.27, 0.2))
	draw_rect(Rect2(100, 250, 130, 80), Color(0.82, 0.88, 0.8))

	# Impact rings.
	for ring in _rings:
		var r: float = (1.0 - ring.life) * 90.0 + 10.0
		draw_arc(Vector2(540, ring.y), r, PI, TAU, 24, Color(0.2, 0.16, 0.12, ring.life * 0.6), 3.0, true)

	# ---- character ----
	var feet := Vector2(300, GROUND)
	var squash: float = _squash
	var hip := feet + Vector2(0, -170 + _hip.value * 0.5)
	var shoulder := hip + Vector2(0, -150 - _hip.value * 0.25)
	var head := shoulder + Vector2(_head.value * 0.4, -72 + _head.value * 0.5)

	# Legs (bend with the hip spring).
	var knee_l := (hip + feet) * 0.5 + Vector2(-22 - _hip.value * 0.15, 0)
	var knee_r := (hip + feet) * 0.5 + Vector2(22 + _hip.value * 0.15, 0)
	draw_line(hip, knee_l, INK, 10.0, true)
	draw_line(knee_l, feet + Vector2(-16, 0), INK, 10.0, true)
	draw_line(hip, knee_r, INK, 10.0, true)
	draw_line(knee_r, feet + Vector2(16, 0), INK, 10.0, true)

	# Torso with squash/stretch.
	draw_line(hip, shoulder, Color(0.95, 0.75, 0.15), 20.0 * (1.0 + squash * 0.15), true)
	draw_line(hip, shoulder, INK, 5.0, true)

	# Arms driven by springs.
	var sl := shoulder + Vector2(-22, 6)
	var sr := shoulder + Vector2(22, 6)
	var elbow_l := sl + Vector2(-40, 70 + _arm_l.value * 0.8)
	var hand_l := elbow_l + Vector2(-16, 62 + _arm_l.value * 0.6)
	var elbow_r := sr + Vector2(40, 70 - _arm_r.value * 0.8)
	var hand_r := elbow_r + Vector2(16, 62 - _arm_r.value * 0.6)
	draw_line(sl, elbow_l, INK, 8.0, true)
	draw_line(elbow_l, hand_l, INK, 8.0, true)
	draw_line(sr, elbow_r, INK, 8.0, true)
	draw_line(elbow_r, hand_r, INK, 8.0, true)
	draw_circle(hand_l, 7.0, PAPER)
	draw_circle(hand_r, 7.0, PAPER)

	# Head with squash.
	draw_set_transform(head, 0.0, Vector2(1.0 + squash * 0.1, 1.0 - squash * 0.12))
	draw_circle(Vector2.ZERO, 58.0, PAPER)
	draw_arc(Vector2.ZERO, 58.0, 0.0, TAU, 40, INK, 5.0, true)

	for side in [-1, 1]:
		var ex := Vector2(side * 20.0, -8.0)
		if _blink > 0.45:
			draw_circle(ex, 13.0, Color.WHITE)
			draw_circle(ex, 6.5, INK)
		else:
			draw_line(ex + Vector2(-9, 0), ex + Vector2(9, 0), INK, 4.0, true)

	for side in [-1, 1]:
		var by := Vector2(side * 20.0, -36.0 - squash * 6.0)
		var ang: float = side * (0.2 if _squash < 0.3 else -0.4)
		draw_line(by + Vector2(-12, ang * 6.0), by + Vector2(12, -ang * 6.0), Color(0.28, 0.16, 0.08), 5.0, true)

	var mouth_w: float = 16.0 + squash * 10.0
	draw_arc(Vector2(0, 28), mouth_w, 0.18 * PI, 0.82 * PI, 20, INK, 4.0 + squash * 2.0, true)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	# ---- ball ----
	var sq: float = _ball_squash
	draw_set_transform(Vector2(_ball_x, _ball_y + BALL_R * sq * 0.5), 0.0, Vector2(1.0 + sq * 0.35, 1.0 - sq * 0.35))
	draw_circle(Vector2.ZERO, BALL_R, Color(0.9, 0.3, 0.28))
	draw_arc(Vector2.ZERO, BALL_R, 0.0, TAU, 28, Color(0.55, 0.12, 0.12), 4.0, true)
	draw_circle(Vector2(-9, -9), 7.0, Color(1, 1, 1, 0.35))
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
