extends Node2D

# =====================================================
# 2D STICKMAN COMEDY - "GUESTS ARE COMING!" (Format 01)
# Original recreation in the format of the reference
# short (living-room panic cleaning): flat 2D room,
# 2D stickman, two-bone IK arms/legs, weight shift,
# animated mess, props, captions and a shout title.
# Beats come from a story JSON (see
# 01_STICKMAN_COMEDY/story_guests.json).
# =====================================================

const Actions = preload("res://scripts/action_library.gd")

const EXPRESSIONS := {
	"neutral": { "eye": 1.0, "brow": 0.0, "lift": 0.0, "curve": 0.0, "open": 0.0 },
	"happy": { "eye": 0.95, "brow": -0.1, "lift": 0.03, "curve": 0.8, "open": 0.15 },
	"surprised": { "eye": 1.3, "brow": 0.0, "lift": 0.08, "curve": 0.0, "open": 1.0 },
	"sad": { "eye": 1.0, "brow": 0.35, "lift": -0.02, "curve": -0.8, "open": 0.0 },
	"angry": { "eye": 1.0, "brow": -0.55, "lift": -0.03, "curve": -0.6, "open": 0.1 },
	"confused": { "eye": 0.9, "brow": 0.25, "lift": 0.04, "curve": -0.2, "open": 0.2 },
	"laugh": { "eye": 0.35, "brow": -0.2, "lift": 0.05, "curve": 1.0, "open": 0.6 },
	"thinking": { "eye": 0.9, "brow": 0.15, "lift": 0.03, "curve": -0.1, "open": 0.0 },
	"fear": { "eye": 1.25, "brow": 0.4, "lift": 0.05, "curve": -0.3, "open": 0.8 },
	"frustrated": { "eye": 0.85, "brow": -0.45, "lift": -0.02, "curve": -0.6, "open": 0.1 },
	"excited": { "eye": 1.2, "brow": -0.15, "lift": 0.07, "curve": 1.0, "open": 0.5 }
}

const INK := Color(0.08, 0.07, 0.09)
const PAPER := Color(0.98, 0.96, 0.9)
const WALL := Color(0.72, 0.85, 0.64)
const FLOOR := Color(0.78, 0.62, 0.45)

var time := 0.0
var _beats: Array = []
var _index := 0
var _scene_time := 0.0
var _caption: Label
var _shout: Label
var _cx := 360.0
var _mess := 1.0
var _room := "living"
var _cam_zoom := 1.0
var _cam_focus := Vector2(360, 640)

var _cur := { "eye": 1.0, "brow": 0.0, "lift": 0.0, "curve": 0.0, "open": 0.0 }
var _target := { "eye": 1.0, "brow": 0.0, "lift": 0.0, "curve": 0.0, "open": 0.0 }
var _blink_phase := -1.0
var _blink_timer := 1.2
var _blink := 1.0

func _ready() -> void:
	_load_story()

	_shout = _make_label(Vector2(30, 46), Vector2(660, 120), 44, Color(1.0, 0.85, 0.2), Color(0.45, 0.05, 0.05), 12)
	_caption = _make_label(Vector2(50, 1208), Vector2(620, 60), 27, Color(1, 1, 1), Color(0.05, 0.04, 0.06), 9)

	# UI lives on a CanvasLayer so camera zoom/pan never moves the text.
	var ui := CanvasLayer.new()
	ui.add_child(_shout)
	ui.add_child(_caption)
	add_child(ui)

func _make_label(pos: Vector2, size: Vector2, font_size: int, color: Color, outline: Color, outline_size: int) -> Label:
	var label := Label.new()
	label.position = pos
	label.size = size
	label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART

	var font := SystemFont.new()
	font.font_names = PackedStringArray(["Arial Black", "Arial", "sans-serif"])
	label.add_theme_font_override("font", font)
	label.add_theme_font_size_override("font_size", font_size)
	label.add_theme_color_override("font_color", color)
	label.add_theme_color_override("font_outline_color", outline)
	label.add_theme_constant_override("outline_size", outline_size)
	return label

func _load_story() -> void:
	var story := ""
	var args := OS.get_cmdline_user_args()
	for i in args.size():
		if args[i] == "--story" and i + 1 < args.size():
			story = args[i + 1]

	if not story.is_empty() and FileAccess.file_exists(story):
		var file := FileAccess.open(story, FileAccess.READ)
		if file:
			var data = JSON.parse_string(file.get_as_text())
			if typeof(data) == TYPE_DICTIONARY:
				_beats = data.get("beats", []) as Array

	if _beats.is_empty():
		_beats = [
			{ "duration": 1.5, "action": "idle", "emotion": "neutral", "caption": "Mom: Guests are coming in 5 minutes!", "shout": "GUESTS ARE COMING!", "move_x": 0.0, "prop": "none", "mess": 1.0 },
			{ "duration": 1.0, "action": "surprise", "emotion": "surprised", "caption": "WHAT?!", "shout": "", "move_x": 0.0, "prop": "none", "mess": 1.0 },
			{ "duration": 2.0, "action": "panic", "emotion": "fear", "caption": "The house is a MESS!", "shout": "", "move_x": -35.0, "prop": "none", "mess": 1.0 },
			{ "duration": 2.0, "action": "fake_calm", "emotion": "happy", "caption": "We were just relaxing.", "shout": "", "move_x": 0.0, "prop": "none", "mess": 0.05 }
		]

func _beat() -> Dictionary:
	if _beats.is_empty():
		return {}
	return _beats[_index] as Dictionary

func _process(delta: float) -> void:
	time += delta
	_scene_time += delta

	var beat := _beat()
	while not _beats.is_empty() and _scene_time > float(beat.get("duration", 2.0)):
		_scene_time -= float(beat.get("duration", 2.0))
		_index = (_index + 1) % _beats.size()
		beat = _beat()

	var target_x: float = 360.0 + float(beat.get("move_x", 0.0))
	_cx = lerpf(_cx, target_x, 1.0 - exp(-3.2 * delta))
	_mess = lerpf(_mess, float(beat.get("mess", 1.0)), 1.0 - exp(-2.2 * delta))
	_room = str(beat.get("room", "living"))

	# ---- camera: shot language with damped zoom and focus ----
	var shot := str(beat.get("shot", "medium"))
	var zoom_target := 1.0
	var focus_target := Vector2(_cx, 640)
	match shot:
		"wide":
			zoom_target = 0.9
			focus_target = Vector2(360, 600)
		"close":
			zoom_target = 1.35
			focus_target = Vector2(_cx, 650)
		"reaction":
			zoom_target = 1.55
			focus_target = Vector2(_cx, 620)
		"insert":
			zoom_target = 1.6
			focus_target = Vector2(585, 820) if _room == "hall" else Vector2(360, 1030)
	_cam_zoom = lerpf(_cam_zoom, zoom_target, 1.0 - exp(-4.0 * delta))
	_cam_focus = _cam_focus.lerp(focus_target, 1.0 - exp(-4.0 * delta))
	scale = Vector2(_cam_zoom, _cam_zoom)
	position = Vector2(360, 640) - _cam_focus * _cam_zoom

	var preset: Dictionary = EXPRESSIONS.get(str(beat.get("emotion", "neutral")), EXPRESSIONS["neutral"])
	_target.eye = preset.eye
	_target.brow = preset.brow
	_target.lift = preset.lift
	_target.curve = preset.curve
	_target.open = preset.open
	for key in _cur:
		_cur[key] = lerpf(_cur[key], _target[key], 1.0 - exp(-12.0 * delta))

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

	var dur: float = float(beat.get("duration", 2.0))
	_caption.text = str(beat.get("caption", ""))
	_caption.modulate.a = clampf(minf(_scene_time / 0.18, (dur - _scene_time) / 0.18), 0.0, 1.0)

	var shout_text := str(beat.get("shout", ""))
	_shout.text = shout_text
	_shout.modulate.a = clampf(minf(_scene_time / 0.15, (dur - _scene_time) / 0.3), 0.0, 1.0) if not shout_text.is_empty() else 0.0

	queue_redraw()

# Two-bone IK joint between a and b.
func _ik2(a: Vector2, b: Vector2, l1: float, l2: float, bend: float) -> Vector2:
	var d := a.distance_to(b)
	d = clampf(d, absf(l1 - l2) + 0.01, l1 + l2 - 0.01)
	var dir := (b - a).normalized()
	var x := (l1 * l1 - l2 * l2 + d * d) / (2.0 * d)
	var y := sqrt(maxf(0.0, l1 * l1 - x * x))
	var perp := Vector2(-dir.y, dir.x)
	return a + dir * x + perp * y * bend

func _reach(from: Vector2, to: Vector2, max_len: float) -> Vector2:
	var d := from.distance_to(to)
	if d <= max_len or d < 0.001:
		return to
	return from + (to - from).normalized() * max_len

func _draw_foot(pos: Vector2) -> void:
	draw_set_transform(pos, 0.0, Vector2(1.8, 0.55))
	draw_circle(Vector2.ZERO, 9.0, INK)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

func _draw_sparkle(pos: Vector2, s: float, alpha: float) -> void:
	var col := Color(1.0, 0.95, 0.55, alpha)
	draw_line(pos + Vector2(-s, 0), pos + Vector2(s, 0), col, 3.0, true)
	draw_line(pos + Vector2(0, -s), pos + Vector2(0, s), col, 3.0, true)
	draw_line(pos + Vector2(-s * 0.6, -s * 0.6), pos + Vector2(s * 0.6, s * 0.6), col, 2.0, true)
	draw_line(pos + Vector2(s * 0.6, -s * 0.6), pos + Vector2(-s * 0.6, s * 0.6), col, 2.0, true)

func _draw_pile(pos: Vector2, sc: float) -> void:
	if sc <= 0.03:
		return
	# Ragged heap: squashed base blob plus rotated clothing pieces.
	draw_set_transform(pos + Vector2(0, -16), 0.0, Vector2(sc * 1.7, sc * 0.62))
	draw_circle(Vector2.ZERO, 42, Color(0.45, 0.58, 0.82))
	draw_set_transform(pos + Vector2(-34, -26), 0.3, Vector2(sc, sc))
	draw_rect(Rect2(-24, -13, 48, 26), Color(0.92, 0.55, 0.6))
	draw_set_transform(pos + Vector2(30, -30), -0.2, Vector2(sc, sc))
	draw_rect(Rect2(-24, -13, 48, 26), Color(0.95, 0.8, 0.3))
	draw_set_transform(pos + Vector2(-4, -42), 0.1, Vector2(sc, sc))
	draw_rect(Rect2(-22, -12, 44, 24), Color(0.93, 0.93, 0.9))
	draw_set_transform(pos + Vector2(14, -52), -0.35, Vector2(sc, sc))
	draw_rect(Rect2(-16, -8, 32, 16), Color(0.45, 0.72, 0.55))
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

func _draw_room() -> void:
	if _room == "hall":
		draw_rect(Rect2(0, 0, 720, 985), Color(0.56, 0.63, 0.72))
		draw_rect(Rect2(0, 985, 720, 295), FLOOR)
		draw_rect(Rect2(0, 972, 720, 14), Color(0.95, 0.95, 0.92))

		# Front door.
		draw_rect(Rect2(455, 360, 205, 630), Color(0.4, 0.26, 0.16))
		draw_rect(Rect2(468, 374, 179, 602), Color(0.47, 0.31, 0.19))
		draw_rect(Rect2(486, 392, 143, 150), Color(0.42, 0.27, 0.16))
		draw_circle(Vector2(618, 700), 10, Color(0.85, 0.7, 0.3))

		# Doorbell.
		draw_rect(Rect2(672, 630, 26, 44), Color(0.3, 0.3, 0.34))
		draw_circle(Vector2(685, 652), 7, Color(0.95, 0.85, 0.4))

		# Coat rack.
		draw_line(Vector2(120, 960), Vector2(120, 500), Color(0.35, 0.25, 0.15), 8)
		draw_line(Vector2(78, 540), Vector2(162, 540), Color(0.35, 0.25, 0.15), 8)
		draw_colored_polygon(PackedVector2Array([Vector2(132, 545), Vector2(186, 560), Vector2(176, 700), Vector2(146, 700)]), Color(0.72, 0.35, 0.32))
		draw_rect(Rect2(60, 940, 120, 20), Color(0.4, 0.3, 0.2))
		return

	if _room == "workshop":
		draw_rect(Rect2(0, 0, 720, 985), Color(0.52, 0.4, 0.28))
		draw_rect(Rect2(0, 985, 720, 295), Color(0.42, 0.32, 0.22))
		draw_rect(Rect2(0, 972, 720, 14), Color(0.3, 0.22, 0.15))

		# Window.
		draw_rect(Rect2(80, 180, 180, 140), Color(0.3, 0.22, 0.14))
		draw_rect(Rect2(92, 192, 156, 116), Color(0.75, 0.85, 0.95))
		draw_line(Vector2(170, 192), Vector2(170, 308), Color(0.3, 0.22, 0.14), 6.0)
		draw_line(Vector2(92, 250), Vector2(248, 250), Color(0.3, 0.22, 0.14), 6.0)

		# Shelf of books.
		draw_rect(Rect2(420, 300, 230, 14), Color(0.35, 0.25, 0.15))
		var book_cols := [Color(0.6, 0.25, 0.2), Color(0.25, 0.4, 0.55), Color(0.3, 0.5, 0.3), Color(0.7, 0.55, 0.2)]
		for i in 7:
			draw_rect(Rect2(432 + i * 30, 252 + (i % 2) * 8, 22, 48 - (i % 2) * 8), book_cols[i % 4])

		# Printing press.
		draw_rect(Rect2(540, 620, 140, 340), Color(0.3, 0.2, 0.12))
		draw_rect(Rect2(560, 650, 100, 80), Color(0.2, 0.15, 0.1))
		draw_rect(Rect2(590, 560, 40, 90), Color(0.4, 0.28, 0.15))
		draw_rect(Rect2(600, 520, 20, 50), Color(0.5, 0.35, 0.2))
		draw_rect(Rect2(556, 590, 108, 12), Color(0.45, 0.3, 0.18))

		# Table with pages.
		draw_rect(Rect2(60, 800, 280, 16), Color(0.45, 0.3, 0.16))
		draw_rect(Rect2(76, 816, 10, 80), Color(0.35, 0.22, 0.12))
		draw_rect(Rect2(314, 816, 10, 80), Color(0.35, 0.22, 0.12))
		draw_rect(Rect2(110, 770, 64, 30), Color(0.95, 0.92, 0.85))
		draw_rect(Rect2(220, 772, 52, 28), Color(0.9, 0.87, 0.8))
		return

	draw_rect(Rect2(0, 0, 720, 985), WALL)
	draw_rect(Rect2(0, 985, 720, 295), FLOOR)
	draw_rect(Rect2(0, 972, 720, 14), Color(0.95, 0.95, 0.92))

	# Wall pictures.
	draw_rect(Rect2(120, 170, 120, 92), Color(0.45, 0.3, 0.18))
	draw_rect(Rect2(130, 180, 100, 72), Color(0.8, 0.88, 0.78))
	draw_rect(Rect2(262, 190, 82, 66), Color(0.45, 0.3, 0.18))
	draw_rect(Rect2(270, 198, 66, 50), Color(0.9, 0.85, 0.7))

	# Wardrobe (right, behind sofa).
	draw_rect(Rect2(575, 230, 145, 755), Color(0.52, 0.36, 0.22))
	draw_line(Vector2(647, 235), Vector2(647, 980), Color(0.38, 0.25, 0.15), 4.0)
	draw_circle(Vector2(636, 610), 6, Color(0.85, 0.7, 0.3))
	draw_circle(Vector2(659, 610), 6, Color(0.85, 0.7, 0.3))

	# Floor lamp.
	draw_line(Vector2(505, 430), Vector2(505, 830), Color(0.25, 0.22, 0.2), 5.0)
	draw_colored_polygon(PackedVector2Array([Vector2(468, 430), Vector2(542, 430), Vector2(528, 350), Vector2(482, 350)]), Color(0.95, 0.85, 0.6))

	# ---- sofa (behind character) ----
	var sofa := Color(0.93, 0.89, 0.8)
	var sofa_dark := Color(0.82, 0.78, 0.68)
	draw_rect(Rect2(95, 640, 510, 270), sofa)
	draw_rect(Rect2(115, 660, 230, 190), sofa_dark)
	draw_rect(Rect2(355, 660, 230, 190), sofa_dark)
	draw_rect(Rect2(95, 845, 510, 110), sofa)
	draw_rect(Rect2(80, 700, 70, 255), sofa)
	draw_rect(Rect2(555, 700, 70, 255), sofa)
	draw_rect(Rect2(95, 955, 16, 40), Color(0.4, 0.3, 0.2))
	draw_rect(Rect2(594, 955, 16, 40), Color(0.4, 0.3, 0.2))

	# Pink cushions.
	draw_set_transform(Vector2(175, 785), -0.08, Vector2.ONE)
	draw_rect(Rect2(-34, -34, 68, 68), Color(0.92, 0.55, 0.55))
	draw_set_transform(Vector2(530, 785), 0.08, Vector2.ONE)
	draw_rect(Rect2(-34, -34, 68, 68), Color(0.92, 0.6, 0.5))
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

func _draw_foreground() -> void:
	if _room == "hall":
		return

	# Coffee table in the foreground (lower in frame = closer to camera).
	draw_rect(Rect2(175, 1128, 370, 16), Color(0.45, 0.28, 0.16))
	draw_rect(Rect2(190, 1144, 12, 58), Color(0.36, 0.22, 0.13))
	draw_rect(Rect2(518, 1144, 12, 58), Color(0.36, 0.22, 0.13))

	if _mess > 0.22:
		var ps: float = clampf(_mess * 1.6 - 0.2, 0.0, 1.0)
		draw_set_transform(Vector2(222, 1114), 0.12, Vector2(ps, ps))
		draw_rect(Rect2(-26, -15, 52, 30), Color(0.97, 0.96, 0.92))
		draw_set_transform(Vector2(475, 1118), -0.18, Vector2(ps, ps))
		draw_rect(Rect2(-26, -15, 52, 30), Color(0.9, 0.88, 0.82))
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
		draw_circle(Vector2(520, 1112), 10.0 * ps, Color(0.85, 0.3, 0.25))
	else:
		var pulse: float = 0.6 + absf(sin(time * 4.0)) * 0.4
		_draw_sparkle(Vector2(255, 1095), 16.0 * pulse, 0.9)
		_draw_sparkle(Vector2(460, 1105), 12.0 * pulse, 0.8)

func _draw() -> void:
	_draw_room()

	# Mess piles on the floor (shrink as the character cleans).
	_draw_pile(Vector2(115, 1092), _mess)
	_draw_pile(Vector2(618, 1100), _mess * 0.8)

	# Scattered papers, gone when clean.
	if _mess > 0.3:
		var pa: float = clampf(_mess * 1.5 - 0.3, 0.0, 1.0)
		for spec in [[150.0, 1145.0, 0.3], [240.0, 1175.0, -0.2], [520.0, 1150.0, 0.5], [620.0, 1180.0, 0.15]]:
			draw_set_transform(Vector2(spec[0], spec[1]), spec[2], Vector2(pa, pa))
			draw_rect(Rect2(-17, -11, 34, 22), Color(0.96, 0.95, 0.9))
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	var beat := _beat()
	var action := str(beat.get("action", "idle"))
	var prop := str(beat.get("prop", "none"))
	var st: Dictionary = Actions.sample(action, _scene_time)
	var startle_v: float = float(st.get("startle", 0.0))
	var shrug_v: float = float(st.get("shrug", 0.0))
	var laugh_v: float = float(st.get("laugh", 0.0))
	var hold_v: float = float(st.get("hold", 0.0))
	var lean_v: float = float(st.get("lean", 0.0))
	var lookx_v: float = float(st.get("look_x", 0.0))
	var looky_v: float = float(st.get("look_y", 0.0))
	var eyex_v: float = float(st.get("eye_x", 0.0))
	var eyey_v: float = float(st.get("eye_y", 0.0))

	var breath: float = sin(time * TAU / 3.4) * 3.0
	var weight: float = sin(time * TAU / 7.3)
	var hop: float = absf(sin(time * 10.0)) * 14.0 * laugh_v
	var panic_shake: float = sin(time * 24.0) * 3.0 if action in ["panic", "clean_wipe"] else sin(time * 31.0) * 2.0 * startle_v

	var cx: float = _cx
	var feet_y := 1100.0
	var crouch := 52.0 if action == "hide_mess" else 0.0
	var hip := Vector2(cx + weight * 6.0, feet_y - 248.0 + breath - hop - startle_v * 8.0 + crouch) + Vector2(lookx_v * 8.0, 0)
	var shoulder := hip + Vector2(-lean_v * 36.0, -202.0)
	if action == "clean_wipe":
		shoulder += Vector2(20, 14)
	if action == "hide_mess":
		shoulder += Vector2(26, 26)
	var head := shoulder + Vector2(lookx_v * 14.0 - lean_v * 12.0 + panic_shake, -88.0 - startle_v * 8.0)

	# ---- feet / legs ----
	var step: float = time * 16.0
	var foot_l := Vector2(cx - 34, feet_y)
	var foot_r := Vector2(cx + 34, feet_y)
	match action:
		"run_clean":
			foot_l += Vector2(sin(step) * 30.0, -maxf(0.0, sin(step)) * 16.0)
			foot_r += Vector2(sin(step + PI) * 30.0, -maxf(0.0, sin(step + PI)) * 16.0)
		"clean_wipe":
			foot_l.x -= 12.0
			foot_r.x += 18.0
		"hide_mess":
			foot_l.x -= 16.0
			foot_r.x += 16.0
		"panic":
			foot_l.x += sin(time * 18.0) * 5.0
			foot_r.x -= sin(time * 18.0) * 5.0
		"fake_calm":
			foot_l.x += 10.0
			foot_r.x -= 4.0
		"surprise":
			foot_r.x += startle_v * 26.0

	var hip_l := hip + Vector2(-11, 4)
	var hip_r := hip + Vector2(11, 4)
	var knee_l := _ik2(hip_l, foot_l, 126.0, 126.0, 0.55)
	var knee_r := _ik2(hip_r, foot_r, 126.0, 126.0, -0.55)
	draw_polyline(PackedVector2Array([hip_l, knee_l, foot_l]), INK, 11.0, true)
	draw_polyline(PackedVector2Array([hip_r, knee_r, foot_r]), INK, 11.0, true)
	_draw_foot(foot_l)
	_draw_foot(foot_r)

	# ---- torso (yellow shirt, two segments) ----
	var mid := (hip + shoulder) * 0.5 + Vector2(-lean_v * 12.0, 0.0)
	draw_polyline(PackedVector2Array([hip, mid, shoulder]), Color(0.95, 0.75, 0.15), 20.0, true)

	# ---- arms ----
	var shoulder_l := shoulder + Vector2(-23, 7)
	var shoulder_r := shoulder + Vector2(23, 7)
	var hand_l: Vector2 = shoulder_l + Vector2(-62.0 - startle_v * 75.0 - shrug_v * 60.0 - laugh_v * 20.0, 172.0 - startle_v * 190.0 - shrug_v * 55.0 - laugh_v * 110.0)
	var hand_r: Vector2 = shoulder_r + Vector2(62.0 + startle_v * 75.0 + shrug_v * 60.0 + laugh_v * 20.0, 172.0 - startle_v * 190.0 - shrug_v * 55.0 - laugh_v * 110.0 - hold_v * 60.0)

	match action:
		"panic":
			var sh: float = sin(time * 21.0) * 12.0
			hand_l = shoulder_l + Vector2(-105.0 + sh, -150.0 + cos(time * 17.0) * 16.0)
			hand_r = shoulder_r + Vector2(110.0 - sh, -165.0 + sin(time * 19.0) * 16.0)
		"clean_wipe":
			var w: float = sin(time * 15.0)
			hand_r = shoulder_r + Vector2(138.0 + w * 34.0, 105.0 + cos(time * 15.0) * 10.0)
			hand_l = hip + Vector2(-48.0, -4.0)
		"run_clean":
			hand_l = shoulder_l + Vector2(-62.0 + sin(step) * 24.0, -30.0 + cos(step) * 16.0)
			hand_r = shoulder_r + Vector2(62.0 - sin(step) * 24.0, -30.0 + cos(step + PI) * 16.0)
			if prop == "laundry":
				hand_l = Vector2(cx - 30.0, hip.y - 58.0)
				hand_r = Vector2(cx + 30.0, hip.y - 58.0)
		"hide_mess":
			hand_l = Vector2(cx - 78.0, feet_y - 96.0)
			hand_r = Vector2(cx + 62.0, feet_y - 108.0)
		"fake_calm":
			hand_l = hip + Vector2(-16.0, 26.0)
			hand_r = hip + Vector2(20.0, 30.0)

	hand_l = _reach(shoulder_l, hand_l, 208.0)
	hand_r = _reach(shoulder_r, hand_r, 208.0)
	var elbow_l := _ik2(shoulder_l, hand_l, 108.0, 104.0, 0.8)
	var elbow_r := _ik2(shoulder_r, hand_r, 108.0, 104.0, -0.8)
	draw_polyline(PackedVector2Array([shoulder_l, elbow_l, hand_l]), INK, 9.0, true)
	draw_polyline(PackedVector2Array([shoulder_r, elbow_r, hand_r]), INK, 9.0, true)
	draw_circle(hand_l, 8.0, PAPER)
	draw_circle(hand_r, 8.0, PAPER)

	# Props in hand.
	if prop == "mop":
		var tip := Vector2(hand_r.x + 26.0, 1116.0)
		draw_line(hand_r, tip, Color(0.5, 0.34, 0.18), 7.0, true)
		draw_set_transform(tip, 0.0, Vector2.ONE)
		for i in 5:
			var off: float = (i - 2) * 7.0
			draw_line(Vector2(off, 0), Vector2(off * 1.5, 20), Color(0.75, 0.7, 0.6), 4.0, true)
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
		for i in 3:
			draw_circle(tip + Vector2(-16.0 + i * 16.0, -14.0 - absf(sin(time * 9.0 + i)) * 8.0), 5.0, Color(0.85, 0.95, 1.0, 0.85))
	elif prop == "laundry":
		var mid_hand: Vector2 = (hand_l + hand_r) * 0.5 + Vector2(0, 12)
		draw_circle(mid_hand + Vector2(-16, 0), 20, Color(0.35, 0.5, 0.85))
		draw_circle(mid_hand + Vector2(16, -6), 18, Color(0.95, 0.6, 0.6))
		draw_circle(mid_hand + Vector2(0, -18), 17, Color(0.95, 0.85, 0.35))
	elif prop == "book":
		draw_rect(Rect2(hand_r + Vector2(-18, -12), Vector2(36, 24)), Color(0.55, 0.22, 0.18))
		draw_rect(Rect2(hand_r + Vector2(-14, -8), Vector2(28, 16)), Color(0.96, 0.93, 0.86))
		draw_line(hand_r + Vector2(0, -8), hand_r + Vector2(0, 8), Color(0.55, 0.22, 0.18), 2.0)
	elif prop == "quill":
		draw_line(hand_r, hand_r + Vector2(14, -18), Color(0.95, 0.95, 0.9), 3.0)
		draw_colored_polygon(PackedVector2Array([hand_r + Vector2(14, -18), hand_r + Vector2(26, -44), hand_r + Vector2(18, -16)]), Color(0.9, 0.6, 0.2))

	# Sweat drops while panicking / cleaning.
	if action in ["panic", "clean_wipe", "run_clean"]:
		for i in 3:
			var phase: float = fmod(time * 1.4 + i * 0.37, 1.0)
			var side: float = -1.0 if i % 2 == 0 else 1.0
			var sp: Vector2 = head + Vector2(side * (58.0 + phase * 26.0), -24.0 + phase * 40.0)
			draw_circle(sp, 6.0 * (1.0 - phase * 0.4), Color(0.45, 0.75, 1.0, 1.0 - phase * 0.5))

	# Motion lines while running with laundry.
	if action == "run_clean":
		for i in 3:
			var ly: float = hip.y - 70.0 + i * 38.0
			var lx: float = cx - 130.0 - fmod(time * 260.0 + i * 43.0, 90.0)
			draw_line(Vector2(lx, ly), Vector2(lx + 54.0, ly), Color(0.15, 0.13, 0.12, 0.45), 4.0, true)

	# ---- head ----
	var head_r := 70.0
	draw_circle(head, head_r, PAPER)
	draw_arc(head, head_r, 0.0, TAU, 44, INK, 6.0, true)

	var fx: float = head.x + lookx_v * 14.0
	var fy: float = head.y + looky_v * 6.0
	var eye_y: float = head.y - 12.0

	for side in [-1, 1]:
		var ex: float = fx + side * 25.0
		if _blink > 0.45:
			draw_circle(Vector2(ex, eye_y), 14.0, Color.WHITE)
			draw_circle(Vector2(ex + eyex_v * 6.0, eye_y - eyey_v * 5.0), 7.0 * clampf(_cur.eye, 0.3, 1.3), INK)
		else:
			draw_line(Vector2(ex - 11, eye_y), Vector2(ex + 11, eye_y), INK, 5.0, true)

	for side in [-1, 1]:
		var bx: float = fx + side * 25.0
		var by: float = head.y - 46.0 - _cur.lift * 42.0
		var ang: float = side * -_cur.brow * 17.0
		draw_line(Vector2(bx - 15, by + ang), Vector2(bx + 15, by - ang), Color(0.28, 0.16, 0.08), 6.0, true)

	var my: float = fy + 44.0
	if _cur.open > 0.35:
		var wide: float = 1.0 + _cur.curve * 0.9
		draw_set_transform(Vector2(fx, my), 0.0, Vector2(wide, 0.6 + _cur.open * 0.6))
		draw_circle(Vector2.ZERO, 11.0, INK)
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	elif _cur.curve >= 0.0:
		draw_arc(Vector2(fx, my - 10.0), 17.0 + _cur.curve * 7.0, 0.18 * PI, 0.82 * PI, 20, INK, 5.0 + _cur.curve, true)
	else:
		draw_arc(Vector2(fx, my + 10.0), 17.0 - _cur.curve * 7.0, 1.18 * PI, 1.82 * PI, 20, INK, 5.0 - _cur.curve, true)

	if bool(beat.get("guest", false)):
		_draw_guest(Vector2(540, 1100))

	_draw_foreground()

func _draw_guest(pos: Vector2) -> void:
	var col := Color(0.25, 0.28, 0.38)
	var head := pos + Vector2(0, -310)
	draw_circle(head, 44, Color(0.9, 0.85, 0.8))
	draw_arc(head, 44, 0.0, TAU, 32, col, 5.0, true)
	draw_circle(head + Vector2(-13, -4), 4, col)
	draw_circle(head + Vector2(13, -4), 4, col)
	draw_arc(head + Vector2(0, 16), 12, 0.15 * PI, 0.85 * PI, 12, col, 3.0, true)
	draw_line(pos + Vector2(0, -266), pos + Vector2(0, -150), col, 10.0, true)
	draw_line(pos + Vector2(0, -150), pos + Vector2(-26, 0), col, 10.0, true)
	draw_line(pos + Vector2(0, -150), pos + Vector2(26, 0), col, 10.0, true)
	draw_line(pos + Vector2(0, -240), pos + Vector2(44, -285), col, 9.0, true)
	draw_line(pos + Vector2(44, -285), pos + Vector2(76, -300), col, 9.0, true)
