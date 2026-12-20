extends Node2D

# =====================================================
# MOTION GRAPHICS STORY - "THE LOST COIN" (30 s)
# Pure motion graphics: flat shapes, bold type, color
# shifts, a continuous walking graphic character and an
# animated camera (zoom / focus / shake). No 3D actor.
# =====================================================

const DURATION := 30.0

const BEATS := [
	{ "t": 0.0, "text": "A NORMAL DAY.", "sub": "", "bg": Color(0.96, 0.91, 0.85), "fg": Color(0.1, 0.09, 0.12), "accent": Color(0.98, 0.78, 0.2), "zoom": 1.0, "focus": Vector2(360, 640) },
	{ "t": 3.75, "text": "THEN SOMETHING SHINY.", "sub": "", "bg": Color(0.95, 0.76, 0.31), "fg": Color(0.15, 0.1, 0.08), "accent": Color(0.9, 0.25, 0.28), "zoom": 1.25, "focus": Vector2(440, 700) },
	{ "t": 7.5, "text": "A COIN!", "sub": "", "bg": Color(0.1, 0.14, 0.19), "fg": Color(0.97, 0.95, 0.9), "accent": Color(0.3, 0.75, 0.72), "zoom": 1.35, "focus": Vector2(440, 720) },
	{ "t": 11.25, "text": "BUT IT SLIPPED.", "sub": "", "bg": Color(0.91, 0.36, 0.29), "fg": Color(0.12, 0.08, 0.08), "accent": Color(0.98, 0.9, 0.7), "zoom": 1.15, "focus": Vector2(380, 800) },
	{ "t": 15.0, "text": "GONE.", "sub": "", "bg": Color(0.16, 0.62, 0.56), "fg": Color(0.98, 0.96, 0.9), "accent": Color(0.98, 0.78, 0.2), "zoom": 0.9, "focus": Vector2(360, 700) },
	{ "t": 18.75, "text": "NO... WAIT.", "sub": "", "bg": Color(0.96, 0.91, 0.85), "fg": Color(0.1, 0.09, 0.12), "accent": Color(0.91, 0.36, 0.29), "zoom": 1.05, "focus": Vector2(420, 700) },
	{ "t": 22.5, "text": "THERE IT IS!", "sub": "", "bg": Color(0.1, 0.1, 0.18), "fg": Color(0.98, 0.96, 0.9), "accent": Color(0.98, 0.78, 0.2), "zoom": 1.3, "focus": Vector2(500, 820) },
	{ "t": 26.25, "text": "MINE AGAIN.", "sub": "PRODUCTION FACTORY", "bg": Color(0.96, 0.91, 0.85), "fg": Color(0.1, 0.09, 0.12), "accent": Color(0.98, 0.78, 0.2), "zoom": 0.95, "focus": Vector2(360, 640) }
]

var time := 0.0
var _title: Label
var _prev_title: Label
var _sub: Label
var _index := 0
var _bg := Color(0.96, 0.91, 0.85)
var _prev_fg := Color(0.1, 0.09, 0.12)
var _cam_zoom := 1.0
var _cam_focus := Vector2(360, 640)
var _shake := 0.0

func _ready() -> void:
	_prev_title = _label(44)
	_title = _label(44)
	_sub = _label(20)
	add_child(_prev_title)
	add_child(_title)
	add_child(_sub)

func _label(size: int) -> Label:
	var label := Label.new()
	label.position = Vector2(0, 430)
	label.size = Vector2(720, 150)
	label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	var font := SystemFont.new()
	font.font_names = PackedStringArray(["Arial Black", "Arial", "sans-serif"])
	label.add_theme_font_override("font", font)
	label.add_theme_font_size_override("font_size", size)
	label.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0.2))
	label.add_theme_constant_override("outline_size", 4)
	return label

func _ease(u: float, mode: String) -> float:
	u = clampf(u, 0.0, 1.0)
	match mode:
		"out":
			return 1.0 - pow(1.0 - u, 3.0)
		"back":
			return 1.0 + 1.9 * pow(u - 1.0, 3.0) + 0.9 * pow(u - 1.0, 2.0)
		_:
			return u * u * (3.0 - 2.0 * u)

func _process(delta: float) -> void:
	time += delta

	while _index + 1 < BEATS.size() and time >= float(BEATS[_index + 1].t):
		_prev_fg = BEATS[_index].fg
		_index += 1
		if _index == 3:
			_shake = 1.0

	var beat: Dictionary = BEATS[_index]
	var local: float = time - float(beat.t)
	var p: float = clampf(local / 0.26, 0.0, 1.0)

	_title.text = str(beat.text)
	_title.add_theme_color_override("font_color", beat.fg)
	_title.modulate.a = p
	_title.position = Vector2(0, 430 + (1.0 - _ease(p, "out")) * 30)

	_prev_title.add_theme_color_override("font_color", _prev_fg)
	_prev_title.modulate.a = 1.0 - p
	_prev_title.position = Vector2(0, 430 - _ease(p, "out") * 24)

	_sub.text = str(beat.sub)
	_sub.add_theme_color_override("font_color", beat.fg)
	_sub.position = Vector2(0, 620)
	_sub.modulate.a = clampf((local - 0.5) / 0.6, 0.0, 1.0)

	_bg = _bg.lerp(beat.bg, 1.0 - exp(-2.2 * delta))
	_cam_zoom = lerpf(_cam_zoom, float(beat.zoom), 1.0 - exp(-2.0 * delta))
	_cam_focus = _cam_focus.lerp(beat.focus, 1.0 - exp(-2.0 * delta))
	_shake = maxf(0.0, _shake - delta * 2.5)
	queue_redraw()

func _reset_cam() -> void:
	var shake := Vector2(sin(time * 47.0), cos(time * 39.0)) * _shake * 14.0
	draw_set_transform(Vector2(360, 640) - _cam_focus * _cam_zoom + shake, 0.0, Vector2(_cam_zoom, _cam_zoom))

func _char_pos() -> Vector2:
	var u: float = _ease(clampf(time / DURATION, 0.0, 1.0), "inOut")
	return Vector2(lerpf(200.0, 520.0, u), 1010.0)

func _coin_pos(t: float) -> Vector2:
	if t < 7.5:
		return Vector2(440, 760) + Vector2(0, sin(time * 2.0) * 6)
	if t < 11.25:
		return Vector2(440, 760).lerp(Vector2(360, 900), _ease((t - 7.5) / 3.75, "in"))
	if t < 15.0:
		return Vector2(360, 900).lerp(Vector2(300, 980), _ease((t - 11.25) / 3.75, "out"))
	if t < 22.5:
		return Vector2(-200, -200)
	if t < 26.25:
		return Vector2(500, 820) + Vector2(0, sin(time * 3.0) * 4)
	return Vector2(500, 820).lerp(_char_pos() + Vector2(60, -160), _ease((t - 26.25) / 3.75, "out"))

func _draw_coin(pos: Vector2, color: Color, s: float) -> void:
	var spin: float = maxf(0.25, absf(sin(time * 3.0)))
	draw_set_transform(pos, 0.0, Vector2(spin * s, s))
	draw_circle(Vector2.ZERO, 30, color)
	draw_circle(Vector2.ZERO, 21, color.darkened(0.28))
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	draw_line(pos + Vector2(-14, -18) * s, pos + Vector2(4, -26) * s, Color(1, 1, 1, 0.5), 4.0)
	_reset_cam()

func _draw_character(pos: Vector2, ink: Color) -> void:
	var step := time * 7.5
	var bob := absf(sin(step)) * 5.0
	var hip := pos + Vector2(0, -70 - bob * 0.2)
	var shoulder := pos + Vector2(0, -156 - bob)
	var head := shoulder + Vector2(0, -34)

	var swing := sin(step) * 22.0
	draw_line(hip, hip + Vector2(swing, 70), ink, 8.0, true)
	draw_line(hip, hip + Vector2(-swing, 70), ink, 8.0, true)
	draw_line(hip, shoulder, ink, 9.0, true)
	draw_line(shoulder, shoulder + Vector2(-34.0 - sin(step) * 12.0, 62.0), ink, 7.0, true)
	draw_line(shoulder, shoulder + Vector2(40.0 + sin(step) * 8.0, 46.0), ink, 7.0, true)
	draw_circle(shoulder + Vector2(40.0 + sin(step) * 8.0, 46.0), 6.0, Color(0.98, 0.96, 0.9))

	draw_circle(head, 34, Color(0.98, 0.96, 0.9))
	draw_arc(head, 34, 0.0, TAU, 28, ink, 4.0, true)

	var blink := fmod(time, 3.1) < 0.12
	if blink:
		draw_line(head + Vector2(-16, -4), head + Vector2(-6, -4), ink, 3.0, true)
		draw_line(head + Vector2(6, -4), head + Vector2(16, -4), ink, 3.0, true)
	else:
		draw_circle(head + Vector2(-11, -4), 4, ink)
		draw_circle(head + Vector2(11, -4), 4, ink)
	draw_arc(head + Vector2(0, 10), 10, 0.18 * PI, 0.82 * PI, 14, ink, 3.0, true)

func _draw() -> void:
	# Screen-space background.
	draw_rect(Rect2(0, 0, 720, 1280), _bg)

	var beat: Dictionary = BEATS[_index]
	var accent: Color = beat.accent

	# Camera-space world.
	_reset_cam()

	# Big accent shape.
	var shape_u: float = _ease(clampf((time - float(beat.t)) / 0.6, 0.0, 1.0), "back")
	draw_set_transform(Vector2(560, 760), time * 0.25, Vector2(shape_u, shape_u))
	draw_rect(Rect2(-110, -110, 220, 220), Color(accent.r, accent.g, accent.b, 0.18))
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	_reset_cam()

	# Ground line.
	draw_line(Vector2(40, 1050), Vector2(680, 1050), Color(beat.fg.r, beat.fg.g, beat.fg.b, 0.4), 4.0)

	# Coin.
	var coin := _coin_pos(time)
	if coin.x > -100:
		_draw_coin(coin, accent, 1.0)

	# Character - always walking.
	_draw_character(_char_pos(), beat.fg)

	# Sparkle when the coin is found.
	if time >= 22.5 and time < 26.25:
		var sp: float = 0.6 + absf(sin(time * 6.0)) * 0.6
		var cp := _coin_pos(time)
		draw_line(cp + Vector2(-50, -50) * sp, cp + Vector2(-20, -20) * sp, accent, 3.0, true)
		draw_line(cp + Vector2(50, -50) * sp, cp + Vector2(20, -20) * sp, accent, 3.0, true)

	# Screen-space frame furniture.
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	for i in 8:
		draw_rect(Rect2(40 + i * 82, 80, 10, 10), Color(accent.r, accent.g, accent.b, 0.5))
	draw_rect(Rect2(40, 1160, 220, 10), accent)
	draw_rect(Rect2(40, 1180, 130, 4), beat.fg)
