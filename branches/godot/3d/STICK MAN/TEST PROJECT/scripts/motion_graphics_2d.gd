extends Node2D

# =====================================================
# MOTION GRAPHICS TEST
# Kinetic type + shape accents, 6 s, rendered to video.
# The style Friction/After Effects would be used for.
# =====================================================

const BG := Color(0.07, 0.09, 0.16)
const CREAM := Color(0.98, 0.94, 0.86)
const YELLOW := Color(0.98, 0.78, 0.2)
const CORAL := Color(0.92, 0.36, 0.32)
const TEAL := Color(0.3, 0.75, 0.72)

var time := 0.0
var _l1: Label
var _l2: Label
var _l3: Label

func _ready() -> void:
	_l1 = _label("MOTION", 76, CREAM)
	_l2 = _label("GRAPHICS", 76, YELLOW)
	_l3 = _label("PRODUCTION FACTORY", 24, CREAM)
	add_child(_l1)
	add_child(_l2)
	add_child(_l3)

func _label(text: String, size: int, color: Color) -> Label:
	var label := Label.new()
	label.text = text
	label.position = Vector2(0, 0)
	label.size = Vector2(720, 120)
	label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	var font := SystemFont.new()
	font.font_names = PackedStringArray(["Arial Black", "Arial", "sans-serif"])
	label.add_theme_font_override("font", font)
	label.add_theme_font_size_override("font_size", size)
	label.add_theme_color_override("font_color", color)
	return label

func _ease(u: float, mode: String) -> float:
	u = clampf(u, 0.0, 1.0)
	match mode:
		"out":
			return 1.0 - pow(1.0 - u, 3.0)
		"snap":
			return 1.0 - pow(1.0 - u, 6.0)
		"back":
			return 1.0 + 1.9 * pow(u - 1.0, 3.0) + 0.9 * pow(u - 1.0, 2.0)
		_:
			return u * u * (3.0 - 2.0 * u)

func _process(delta: float) -> void:
	time += delta
	var t: float = fmod(time, 6.0)

	_l1.position = Vector2(0, 400 + (1.0 - _ease((t - 0.1) / 0.7, "out")) * 80.0)
	_l1.modulate.a = clampf((t - 0.1) / 0.5, 0.0, 1.0)

	_l2.position = Vector2(0, 500 + (1.0 - _ease((t - 0.5) / 0.7, "back")) * 80.0)
	_l2.modulate.a = clampf((t - 0.5) / 0.5, 0.0, 1.0)

	_l3.position = Vector2(0, 640)
	_l3.modulate.a = clampf((t - 1.2) / 0.6, 0.0, 1.0)

	var end_flash: float = clampf((t - 5.2) / 0.4, 0.0, 1.0)
	_l1.scale = Vector2.ONE * (1.0 + end_flash * 0.06)
	_l2.scale = Vector2.ONE * (1.0 + end_flash * 0.06)

	queue_redraw()

func _draw() -> void:
	var t: float = fmod(time, 6.0)

	draw_rect(Rect2(0, 0, 720, 1280), BG)

	# Wipe bars.
	var w1: float = _ease((t - 0.0) / 0.6, "out")
	var w2: float = _ease((t - 0.25) / 0.6, "out")
	var w3: float = _ease((t - 0.5) / 0.6, "out")
	draw_rect(Rect2(0, 180, 720 * w1, 26), CORAL)
	draw_rect(Rect2(720 - 720 * w2, 240, 720 * w2, 14), TEAL)
	draw_rect(Rect2(0, 900, 720 * w3, 8), CREAM)

	# Big circle accent with a bounce.
	var pop: float = _ease((t - 0.9) / 0.5, "back")
	var drift := sin(t * 1.6) * 18.0
	var radius: float = 150.0 * clampf(pop, 0.0, 1.25)
	var center := Vector2(360 + drift, 800)
	draw_circle(center, radius, YELLOW)
	draw_circle(center, radius * 0.62, BG)
	draw_arc(center, radius * 0.8, 0.0, TAU, 64, CORAL, 10.0, true)

	# Orbiting dot.
	var orbit: float = t * 2.2
	draw_circle(center + Vector2(cos(orbit), sin(orbit)) * (radius + 34.0), 16.0, TEAL)

	# Small confetti ticks.
	for i in 10:
		var phase: float = t * 0.6 + i * 0.37
		var x: float = 60.0 + i * 64.0
		var y: float = 1080.0 + sin(phase) * 40.0
		var s: float = 6.0 + absf(sin(phase)) * 8.0
		draw_rect(Rect2(x, y, s, s), [CORAL, TEAL, YELLOW, CREAM][i % 4])

	# Final flash.
	var flash: float = clampf((t - 5.4) / 0.3, 0.0, 1.0) * clampf((6.0 - t) / 0.3, 0.0, 1.0)
	if flash > 0.0:
		draw_rect(Rect2(0, 0, 720, 1280), Color(CREAM.r, CREAM.g, CREAM.b, flash * 0.25))
