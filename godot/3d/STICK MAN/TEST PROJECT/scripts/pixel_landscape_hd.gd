extends Node2D

# =====================================================
# PIXEL LANDSCAPE HD
# 360x640 art canvas shown at 2x = 720x1280.
# Half-size pixel blocks, finer lines, more detail.
# =====================================================

const W := 360
const H := 640

var time := 0.0

func _process(delta: float) -> void:
	time += delta
	queue_redraw()

func _hash(n: float) -> float:
	return fmod(absf(sin(n * 12.9898) * 43758.5453), 1.0)

func _sky(y: float) -> Color:
	var u := clampf(y / 420.0, 0.0, 1.0)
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
		var y := base_y - _hash(x * 0.065 + seed) * amp - sin(x * 0.03 + seed) * amp * 0.3
		pts.append(Vector2(x, y))
		x += 3.0
	pts.append(Vector2(W, H))
	draw_colored_polygon(pts, color)

func _draw() -> void:
	# Sky bands.
	for y in int(H):
		draw_rect(Rect2(0, y, W, 1), _sky(float(y)))

	# Stars - dense, 1px.
	for i in 120:
		var sx := fmod(i * 47.0, W)
		var sy := fmod(i * 23.0, 195.0)
		var tw := 0.5 + 0.5 * sin(time * 2.0 + i * 1.7)
		draw_rect(Rect2(sx, sy, 1, 1), Color(1.0, 0.95, 0.8, 0.2 + 0.55 * tw))

	# Sun.
	draw_circle(Vector2(184, 198), 56, Color(0.99, 0.92, 0.66))

	# Drifting clouds.
	for c in 6:
		var speed := 6.0 + c * 2.4
		var cxp := fmod(c * 57.0 + time * speed, 480.0) - 80.0
		var cyp := 36.0 + c * 26.0
		var cw := 44.0 + c * 12.0
		var col := Color(0.42, 0.2, 0.33, 0.7)
		draw_rect(Rect2(cxp, cyp, cw, 6), col)
		draw_rect(Rect2(cxp + 10, cyp - 4, cw * 0.6, 4), col)

	# Birds.
	for b in 4:
		var bx := fmod(time * (28.0 + b * 6.0) + b * 55.0, 440.0) - 40.0
		var by := 124.0 + b * 28.0 + sin(time * 1.3 + b) * 6.0
		var flap := sin(time * 9.0 + b * 2.0) * 4.0
		draw_line(Vector2(bx - 6, by - flap), Vector2(bx, by), Color(0.16, 0.1, 0.2), 2.0)
		draw_line(Vector2(bx, by), Vector2(bx + 6, by - flap), Color(0.16, 0.1, 0.2), 2.0)

	# Mountain layers.
	_ridge(300, 52, 1.3, Color(0.52, 0.24, 0.34))
	_ridge(352, 60, 4.7, Color(0.34, 0.16, 0.27))
	_ridge(408, 48, 8.1, Color(0.2, 0.1, 0.18))

	# Forest silhouette.
	for i in 60:
		var tx := i * 6.5 + 2.0
		var th := 16.0 + _hash(i * 3.1) * 32.0
		draw_colored_polygon(PackedVector2Array([Vector2(tx - 8, 428), Vector2(tx, 428 - th), Vector2(tx + 8, 428)]), Color(0.1, 0.06, 0.12))

	# Water: dark river.
	draw_rect(Rect2(0, 428, W, H - 428), Color(0.15, 0.07, 0.17))

	# Dark ripple texture across the river.
	for band in 22:
		draw_rect(Rect2(0, 440.0 + band * 9.0, W, 1), Color(0.1, 0.05, 0.12, 0.45))

	# Moon reflection: stacked rounded ellipses under the moon.
	for band in 30:
		var wy := 432.0 + band * 7.0
		var t := band / 30.0
		var half := 60.0 * (1.0 - t * 0.8)
		var off := sin(time * 1.4 + band * 0.7) * 5.0
		draw_set_transform(Vector2(184 + off, wy), 0.0, Vector2(half / 12.0, 0.7))
		draw_circle(Vector2.ZERO, 12.0, Color(0.98, 0.66, 0.45, 0.5 * (1.0 - t * 0.7)))
		draw_set_transform(Vector2(184 - off * 0.6, wy + 3.0), 0.0, Vector2(half * 0.55 / 12.0, 0.5))
		draw_circle(Vector2.ZERO, 12.0, Color(1.0, 0.82, 0.58, 0.3 * (1.0 - t)))
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	# Tower light reflection: warm rounded dashes below the tower.
	for i in 10:
		var ry2 := 438.0 + fmod(i * 13.0, 80.0)
		var rw2 := 10.0 + _hash(i + 3.0) * 18.0
		var rx2 := 276.0 + sin(time * 2.0 + i) * 8.0
		var fade := 1.0 - (ry2 - 438.0) / 90.0
		draw_set_transform(Vector2(rx2, ry2), 0.0, Vector2(rw2 / 10.0, 0.5))
		draw_circle(Vector2.ZERO, 10.0, Color(1.0, 0.82, 0.35, 0.5 * fade))
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	# Small glints away from both reflections.
	for i in 14:
		var gx := fmod(i * 61.0 + sin(time + i) * 10.0, W)
		if absf(gx - 184) < 62 or absf(gx - 276) < 34:
			continue
		var gy := 450.0 + fmod(i * 29.0, 170.0)
		draw_set_transform(Vector2(gx, gy), 0.0, Vector2(1.2 + _hash(i), 0.4))
		draw_circle(Vector2.ZERO, 5.0, Color(1.0, 0.78, 0.5, 0.2 + 0.15 * sin(time * 2.0 + i)))
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	# Foreground hill.
	draw_colored_polygon(PackedVector2Array([Vector2(0, H), Vector2(0, 536), Vector2(80, 500), Vector2(180, 544), Vector2(280, 504), Vector2(W, 548), Vector2(W, H)]), Color(0.07, 0.04, 0.09))

	# Fire tower.
	var tx := 276.0
	draw_line(Vector2(tx - 16, 428), Vector2(tx - 4, 320), Color(0.06, 0.04, 0.08), 4.0)
	draw_line(Vector2(tx + 16, 428), Vector2(tx + 4, 320), Color(0.06, 0.04, 0.08), 4.0)
	draw_line(Vector2(tx - 12, 380), Vector2(tx + 12, 352), Color(0.06, 0.04, 0.08), 2.0)
	draw_rect(Rect2(tx - 18, 296, 36, 28), Color(0.05, 0.03, 0.07))
	draw_colored_polygon(PackedVector2Array([Vector2(tx - 24, 296), Vector2(tx, 276), Vector2(tx + 24, 296)]), Color(0.05, 0.03, 0.07))
	for i in 3:
		draw_rect(Rect2(tx - 12 + i * 10, 302, 6, 8), Color(1.0, 0.82, 0.35))

	# Foreground grass tufts on the hill crest.
	for i in 46:
		var gx := fmod(i * 17.3, W)
		var gy := 548.0 - absf(sin(gx * 0.02)) * 30.0 + 20.0
		draw_line(Vector2(gx, gy + 12), Vector2(gx - 3, gy), Color(0.1, 0.06, 0.13), 2.0)
		draw_line(Vector2(gx, gy + 12), Vector2(gx + 3, gy + 1), Color(0.1, 0.06, 0.13), 2.0)
