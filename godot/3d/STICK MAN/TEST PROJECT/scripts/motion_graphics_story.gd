extends Node2D

# =====================================================
# MOTION GRAPHICS STORY - "THE BALLOON"
# Typography, flat shapes and color shifts, but with
# CONTINUOUS motion: the character walks the whole time,
# text crossfades, colors ease, nothing hard-cuts.
# 20 s, rendered to video.
# =====================================================

const BEATS := [
	{ "t": 0.0, "text": "A PERFECT DAY", "sub": "", "bg": Color(0.96, 0.91, 0.85), "fg": Color(0.1, 0.09, 0.12), "accent": Color(0.98, 0.78, 0.2) },
	{ "t": 3.0, "text": "OH NO!", "sub": "", "bg": Color(0.95, 0.76, 0.31), "fg": Color(0.15, 0.1, 0.08), "accent": Color(0.9, 0.25, 0.28) },
	{ "t": 6.0, "text": "COME BACK!", "sub": "", "bg": Color(0.1, 0.14, 0.19), "fg": Color(0.97, 0.95, 0.9), "accent": Color(0.3, 0.75, 0.72) },
	{ "t": 9.0, "text": "...", "sub": "", "bg": Color(0.91, 0.36, 0.29), "fg": Color(0.12, 0.08, 0.08), "accent": Color(0.98, 0.9, 0.7) },
	{ "t": 12.0, "text": "HUH?", "sub": "", "bg": Color(0.16, 0.62, 0.56), "fg": Color(0.98, 0.96, 0.9), "accent": Color(0.98, 0.78, 0.2) },
	{ "t": 14.0, "text": "GOT YOU.", "sub": "", "bg": Color(0.96, 0.91, 0.85), "fg": Color(0.1, 0.09, 0.12), "accent": Color(0.91, 0.36, 0.29) },
	{ "t": 17.0, "text": "NEVER AGAIN.", "sub": "PRODUCTION FACTORY", "bg": Color(0.1, 0.1, 0.18), "fg": Color(0.98, 0.96, 0.9), "accent": Color(0.98, 0.78, 0.2) }
]

var time := 0.0
var _title: Label
var _prev_title: Label
var _sub: Label
var _index := 0
var _bg := Color(0.96, 0.91, 0.85)
var _prev_fg := Color(0.1, 0.09, 0.12)

func _ready() -> void:
	_prev_title = _label(58)
	_title = _label(58)
	_sub = _label(22)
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
		"snap":
			return 1.0 - pow(1.0 - u, 6.0)
		_:
			return u * u * (3.0 - 2.0 * u)

func _process(delta: float) -> void:
	time += delta

	while _index + 1 < BEATS.size() and time >= float(BEATS[_index + 1].t):
		_prev_fg = BEATS[_index].fg
		_index += 1

	var beat: Dictionary = BEATS[_index]
	var local: float = time - float(beat.t)
	var p: float = clampf(local / 0.26, 0.0, 1.0)

	_title.text = str(beat.text)
	_title.add_theme_color_override("font_color", beat.fg)
	_title.modulate.a = p
	_title.position = Vector2(0, 430 + (1.0 - _ease(p, "out")) * 34)

	_prev_title.add_theme_color_override("font_color", _prev_fg)
	_prev_title.modulate.a = 1.0 - p
	_prev_title.position = Vector2(0, 430 - _ease(p, "out") * 26)

	_sub.text = str(beat.sub)
	_sub.add_theme_color_override("font_color", beat.fg)
	_sub.position = Vector2(0, 620)
	_sub.modulate.a = clampf((local - 0.4) / 0.6, 0.0, 1.0)

	_bg = _bg.lerp(beat.bg, 1.0 - exp(-2.2 * delta))
	queue_redraw()

func _char_pos() -> Vector2:
	var u: float = _ease(clampf(time / 20.0, 0.0, 1.0), "inOut")
	return Vector2(lerpf(210.0, 510.0, u), 1010.0)

func _reach_amount() -> float:
	if time >= 6.0 and time < 9.0:
		return _ease((time - 6.0) / 1.2, "out")
	if time >= 14.0:
		return 1.0
	return 0.0

func _balloon_pos(t: float, hand: Vector2) -> Vector2:
	if t < 3.0:
		return hand + Vector2(0, -105) + Vector2(0, sin(time * 2.0) * 8)
	if t < 6.0:
		var u: float = _ease((t - 3.0) / 3.0, "out")
		return (hand + Vector2(0, -105)).lerp(Vector2(440, 270), u) + Vector2(sin(time * 2.2) * 10, 0)
	if t < 9.0:
		var u: float = _ease((t - 6.0) / 3.0, "inOut")
		return Vector2(440, 270).lerp(Vector2(580, 150), u)
	if t < 12.0:
		return Vector2(580 + sin(time) * 6, 150)
	if t < 14.0:
		var u: float = _ease((t - 12.0) / 2.0, "inOut")
		return Vector2(580, 150).lerp(Vector2(380, 430), u)
	if t < 17.0:
		var u: float = _ease((t - 14.0) / 3.0, "out")
		return Vector2(380, 430).lerp(hand + Vector2(0, -105), u)
	return hand + Vector2(0, -105) + Vector2(0, sin(time * 2.4) * 5)

func _draw_balloon(pos: Vector2, color: Color, s: float) -> void:
	draw_line(pos + Vector2(0, 56 * s), pos + Vector2(sin(time * 2.0) * 8, 130 * s), Color(0.25, 0.2, 0.18, 0.7), 2.0)
	draw_set_transform(pos, 0.0, Vector2(s, s * 1.18))
	draw_circle(Vector2.ZERO, 56, color)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	draw_colored_polygon(PackedVector2Array([pos + Vector2(-8, 62) * s, pos + Vector2(8, 62) * s, pos + Vector2(0, 74) * s]), color)
	draw_circle(pos + Vector2(-20, -22) * s, 9 * s, Color(1, 1, 1, 0.3))

func _draw_character(pos: Vector2, ink: Color, reach: float) -> void:
	var step := time * 7.5
	var bob := absf(sin(step)) * 5.0
	var hip := pos + Vector2(0, -70 - bob * 0.2)
	var shoulder := pos + Vector2(0, -156 - bob)
	var head := shoulder + Vector2(0, -34)

	# Legs walk continuously.
	var swing := sin(step) * 22.0
	draw_line(hip, hip + Vector2(swing, 70), ink, 8.0, true)
	draw_line(hip, hip + Vector2(-swing, 70), ink, 8.0, true)
	draw_set_transform(hip + Vector2(swing, 70), 0.0, Vector2(1.5, 0.5))
	draw_circle(Vector2.ZERO, 8.0, ink)
	draw_set_transform(hip + Vector2(-swing, 70), 0.0, Vector2(1.5, 0.5))
	draw_circle(Vector2.ZERO, 8.0, ink)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	# Torso.
	draw_line(hip, shoulder, ink, 9.0, true)

	# Arms: left swings, right reaches or holds the balloon.
	var hand_r := shoulder + Vector2(46.0 + reach * 34.0, 40.0 - reach * 130.0 + sin(step) * 4.0)
	draw_line(shoulder, shoulder + Vector2(-34.0 - sin(step) * 12.0, 62.0), ink, 7.0, true)
	draw_line(shoulder, hand_r, ink, 7.0, true)
	draw_circle(hand_r, 6.0, Color(0.98, 0.96, 0.9))

	# Head.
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
	draw_rect(Rect2(0, 0, 720, 1280), _bg)

	var beat: Dictionary = BEATS[_index]
	var accent: Color = beat.accent

	# Graphic grid ticks.
	for i in 8:
		draw_rect(Rect2(40 + i * 82, 80, 10, 10), Color(accent.r, accent.g, accent.b, 0.5))

	var cpos := _char_pos()
	var reach := _reach_amount()
	var hand := cpos + Vector2(46.0 + reach * 34.0, -156.0 - 34.0 + 40.0 - reach * 130.0)

	# Balloon.
	var bpos := _balloon_pos(time, hand)
	var bs := 1.0
	if time >= 9.0 and time < 12.0:
		bs = 0.55
	elif time >= 17.0:
		bs = 0.8
	_draw_balloon(bpos, accent, bs)

	# Character is always present and always moving.
	_draw_character(cpos, beat.fg, reach)

	# Heart at the end.
	if time >= 17.6:
		var hp: float = _ease((time - 17.6) / 0.5, "back")
		draw_set_transform(Vector2(360, 800), 0.0, Vector2(hp * 0.8, hp * 0.8))
		draw_circle(Vector2(-18, -8), 26, accent)
		draw_circle(Vector2(18, -8), 26, accent)
		draw_colored_polygon(PackedVector2Array([Vector2(-42, 4), Vector2(42, 4), Vector2(0, 48)]), accent)
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	# Corner bars for the motion-graphics frame.
	draw_rect(Rect2(40, 1160, 220, 10), accent)
	draw_rect(Rect2(40, 1180, 130, 4), beat.fg)
