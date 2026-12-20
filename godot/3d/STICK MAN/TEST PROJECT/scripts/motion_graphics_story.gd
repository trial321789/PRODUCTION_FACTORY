extends Node2D

# =====================================================
# MOTION GRAPHICS STORY - "THE BALLOON"
# Told with typography, flat shapes, color shifts and
# wipes (motion-graphics language), not a character rig.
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
var _sub: Label
var _index := 0
var _bg := Color(0.96, 0.91, 0.85)

func _ready() -> void:
	_title = _label(58)
	_sub = _label(22)
	add_child(_title)
	add_child(_sub)

func _label(size: int) -> Label:
	var label := Label.new()
	label.position = Vector2(0, 0)
	label.size = Vector2(720, 140)
	label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	var font := SystemFont.new()
	font.font_names = PackedStringArray(["Arial Black", "Arial", "sans-serif"])
	label.add_theme_font_override("font", font)
	label.add_theme_font_size_override("font_size", size)
	label.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0.25))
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

func _beat() -> Dictionary:
	return BEATS[_index]

func _process(delta: float) -> void:
	time += delta

	while _index + 1 < BEATS.size() and time >= float(BEATS[_index + 1].t):
		_index += 1

	var beat := _beat()
	var local: float = time - float(beat.t)
	var p: float = _ease(local / 0.45, "back")
	var alpha: float = clampf(local / 0.3, 0.0, 1.0)

	_title.text = str(beat.text)
	_title.add_theme_color_override("font_color", beat.fg)
	_title.add_theme_font_size_override("font_size", int(58 + 60 * (1.0 - _ease(local / 0.5, "out"))))
	_title.position = Vector2(0, 430 + (1.0 - p) * 60)
	_title.modulate.a = alpha

	_sub.text = str(beat.sub)
	_sub.add_theme_color_override("font_color", beat.fg)
	_sub.position = Vector2(0, 620)
	_sub.modulate.a = clampf((local - 0.3) / 0.5, 0.0, 1.0)

	_bg = _bg.lerp(beat.bg, 1.0 - exp(-6.0 * delta))
	queue_redraw()

func _balloon_pos(t: float) -> Vector2:
	if t < 3.0:
		return Vector2(330, 700) + Vector2(0, sin(time * 2.0) * 8)
	if t < 6.0:
		var u: float = _ease((t - 3.0) / 3.0, "out")
		return Vector2(330, 700).lerp(Vector2(440, 270), u) + Vector2(sin(time * 2.2) * 10, 0)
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
		return Vector2(380, 430).lerp(Vector2(330, 640), u)
	return Vector2(330, 620) + Vector2(0, sin(time * 2.4) * 5)

func _draw_balloon(pos: Vector2, color: Color, s: float) -> void:
	draw_line(pos + Vector2(0, 56 * s), pos + Vector2(sin(time * 2.0) * 8, 130 * s), Color(0.25, 0.2, 0.18, 0.7), 2.0)
	draw_set_transform(pos, 0.0, Vector2(s, s * 1.18))
	draw_circle(Vector2.ZERO, 56, color)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	draw_colored_polygon(PackedVector2Array([pos + Vector2(-8, 62) * s, pos + Vector2(8, 62) * s, pos + Vector2(0, 74) * s]), color)
	draw_circle(pos + Vector2(-20, -22) * s, 9 * s, Color(1, 1, 1, 0.3))

func _draw_character(pos: Vector2, ink: Color, reach: float) -> void:
	var head := pos + Vector2(0, -190)
	draw_circle(head, 34, Color(0.98, 0.96, 0.9))
	draw_arc(head, 34, 0.0, TAU, 28, ink, 4.0, true)
	draw_circle(head + Vector2(-11, -4), 4, ink)
	draw_circle(head + Vector2(11, -4), 4, ink)
	draw_arc(head + Vector2(0, 10), 10, 0.18 * PI, 0.82 * PI, 14, ink, 3.0, true)

	draw_line(pos + Vector2(0, -156), pos + Vector2(0, -60), ink, 8.0, true)
	draw_line(pos + Vector2(0, -60), pos + Vector2(-26, 0), ink, 8.0, true)
	draw_line(pos + Vector2(0, -60), pos + Vector2(26, 0), ink, 8.0, true)
	draw_line(pos + Vector2(0, -140), pos + Vector2(-40, -100 + reach * 10), ink, 7.0, true)
	draw_line(pos + Vector2(0, -140), pos + Vector2(36 + reach * 30, -120 - reach * 90), ink, 7.0, true)
	draw_circle(pos + Vector2(36 + reach * 30, -120 - reach * 90), 6, Color(0.98, 0.96, 0.9))

func _draw() -> void:
	draw_rect(Rect2(0, 0, 720, 1280), _bg)

	var beat := _beat()
	var local: float = time - float(beat.t)
	var accent: Color = beat.accent

	# Beat transition wipe.
	if local < 0.28:
		var w: float = 720.0 * (1.0 - _ease(local / 0.28, "out"))
		draw_rect(Rect2(0, 0, w, 1280), beat.fg)

	# Graphic grid ticks.
	for i in 8:
		draw_rect(Rect2(40 + i * 82, 80, 10, 10), Color(accent.r, accent.g, accent.b, 0.5))

	# Balloon.
	var bpos := _balloon_pos(time)
	var bs := 1.0
	if time >= 9.0 and time < 12.0:
		bs = 0.55
	elif time >= 17.0:
		bs = 0.8
	_draw_balloon(bpos, accent, bs)

	# Character appears when the balloon is near.
	var show_char := time < 3.0 or (time >= 6.0 and time < 9.0) or time >= 14.0
	if show_char:
		var reach: float = 0.0
		if time >= 6.0 and time < 9.0:
			reach = _ease((time - 6.0) / 1.2, "out")
		elif time >= 14.0:
			reach = 1.0
		_draw_character(Vector2(360, 1010), beat.fg, reach)

	# Heart at the end.
	if time >= 17.6:
		var hp: float = _ease((time - 17.6) / 0.5, "back")
		draw_set_transform(Vector2(360, 850), 0.0, Vector2(hp, hp))
		draw_circle(Vector2(-18, -8), 26, accent)
		draw_circle(Vector2(18, -8), 26, accent)
		draw_colored_polygon(PackedVector2Array([Vector2(-42, 4), Vector2(42, 4), Vector2(0, 48)]), accent)
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	# Corner bars for the motion-graphics frame.
	draw_rect(Rect2(40, 1160, 220, 10), accent)
	draw_rect(Rect2(40, 1180, 130, 4), beat.fg)
