extends Node2D

# =====================================================
# PIXEL LANDSCAPE
# Draws at 180x320 inside a SubViewport; the display
# scales it 4x with nearest filtering = 16-bit pixels.
# Animation = moving layers, shimmering water, twinkle.
# =====================================================

const W := 180
const H := 320

var time := 0.0

func _process(delta: float) -> void:
	time += delta
	queue_redraw()

func _hash(n: float) -> float:
	return fmod(absf(sin(n * 12.9898) * 43758.5453), 1.0)

func _sky(y: float) -> Color:
	var u := clampf(y / 210.0, 0.0, 1.0)
	var top := Color(0.14, 0.09, 0.23)
	var mid := Color(0.42, 0.18, 0.34)
	var low := Color(0.85, 0.4, 0.34)
	var warm := Color(0.98, 0.68, 0.38)
	if u < 0.5:
		return top.lerp(mid, u * 2.0)
	if u < 0.8:
		return mid.lerp(low, (u - 0.5) / 0.3)
	return low.lerp(warm, (u - 0.8) / 0.2)

func _ridge(base_y: float, amp: float, seed: float, color: Color) -> void:
	var pts := PackedVector2Array()
	pts.append(Vector2(0, H))
	var x := 0.0
	while x <= W:
		var y := base_y - _hash(x * 0.13 + seed) * amp - sin(x * 0.06 + seed) * amp * 0.3
		pts.append(Vector2(x, y))
		x += 5.0
	pts.append(Vector2(W, H))
	draw_colored_polygon(pts, color)

func _draw() -> void:
	# Sky bands.
	for y in int(H):
		draw_rect(Rect2(0, y, W, 1), _sky(float(y)))

	# Stars.
	for i in 46:
		var sx := fmod(i * 47.0, W)
		var sy := fmod(i * 23.0, 95.0)
		var tw := 0.5 + 0.5 * sin(time * 2.0 + i * 1.7)
		draw_rect(Rect2(sx, sy, 1, 1), Color(1.0, 0.95, 0.8, 0.25 + 0.6 * tw))

	# Sun.
	draw_circle(Vector2(92, 96), 27, Color(0.99, 0.92, 0.66))

	# Clouds drift.
	for c in 5:
		var speed := 3.0 + c * 1.2
		var cxp := fmod(c * 57.0 + time * speed, 240.0) - 40.0
		var cyp := 18.0 + c * 13.0
		var cw := 22.0 + c * 6.0
		var col := Color(0.42, 0.2, 0.33, 0.7)
		draw_rect(Rect2(cxp, cyp, cw, 3), col)
		draw_rect(Rect2(cxp + 5, cyp - 2, cw * 0.6, 2), col)

	# Birds.
	for b in 3:
		var bx := fmod(time * (14.0 + b * 3.0) + b * 55.0, 220.0) - 20.0
		var by := 62.0 + b * 14.0 + sin(time * 1.3 + b) * 3.0
		var flap := sin(time * 9.0 + b * 2.0) * 2.0
		draw_line(Vector2(bx - 3, by - flap), Vector2(bx, by), Color(0.16, 0.1, 0.2), 1.0)
		draw_line(Vector2(bx, by), Vector2(bx + 3, by - flap), Color(0.16, 0.1, 0.2), 1.0)

	# Mountain layers (far -> near).
	_ridge(150, 26, 1.3, Color(0.52, 0.24, 0.34))
	_ridge(176, 30, 4.7, Color(0.34, 0.16, 0.27))
	_ridge(204, 24, 8.1, Color(0.2, 0.1, 0.18))

	# Forest silhouette.
	for i in 30:
		var tx := i * 6.5 + 2.0
		var th := 8.0 + _hash(i * 3.1) * 16.0
		draw_colored_polygon(PackedVector2Array([Vector2(tx - 4, 214), Vector2(tx, 214 - th), Vector2(tx + 4, 214)]), Color(0.1, 0.06, 0.12))

	# Water.
	draw_rect(Rect2(0, 214, W, H - 214), Color(0.24, 0.12, 0.24))
	for band in 26:
		var wy := 218.0 + band * 4.0
		var shade := Color(0.55, 0.24, 0.34).lerp(Color(0.95, 0.55, 0.38), 1.0 - band / 26.0)
		draw_rect(Rect2(0, wy, W, 2), shade.darkened(0.15))

	# Reflections shimmer.
	for i in 22:
		var rx := fmod(i * 31.0 + sin(time * 1.4 + i) * 8.0, W)
		var ry := 220.0 + fmod(i * 7.0, 90.0)
		var rw := 4.0 + _hash(i) * 12.0
		draw_rect(Rect2(rx, ry, rw, 1), Color(1.0, 0.78, 0.5, 0.35 + 0.25 * sin(time * 3.0 + i)))

	# Foreground hill.
	draw_colored_polygon(PackedVector2Array([Vector2(0, H), Vector2(0, 268), Vector2(40, 250), Vector2(90, 272), Vector2(140, 252), Vector2(W, 274), Vector2(W, H)]), Color(0.07, 0.04, 0.09))

	# Fire tower.
	var tx := 138.0
	draw_line(Vector2(tx - 8, 214), Vector2(tx - 2, 160), Color(0.06, 0.04, 0.08), 2.0)
	draw_line(Vector2(tx + 8, 214), Vector2(tx + 2, 160), Color(0.06, 0.04, 0.08), 2.0)
	draw_line(Vector2(tx - 6, 190), Vector2(tx + 6, 176), Color(0.06, 0.04, 0.08), 1.0)
	draw_rect(Rect2(tx - 9, 148, 18, 14), Color(0.05, 0.03, 0.07))
	draw_colored_polygon(PackedVector2Array([Vector2(tx - 12, 148), Vector2(tx, 138), Vector2(tx + 12, 148)]), Color(0.05, 0.03, 0.07))
	for i in 3:
		draw_rect(Rect2(tx - 6 + i * 5, 151, 3, 4), Color(1.0, 0.82, 0.35))
