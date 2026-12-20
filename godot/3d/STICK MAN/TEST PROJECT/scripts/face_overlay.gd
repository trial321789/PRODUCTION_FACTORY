extends Node3D

# =====================================================
# FACE OVERLAY
# Expressive cartoon face drawn in 2D, shown as a
# billboard in 3D. Blends between expression presets.
# Used on top of any skinned character (hybrid acting).
# =====================================================

const EXPRESSIONS := {
	"neutral": { "eye": 1.0, "brow": 0.0, "lift": 0.0, "curve": 0.0, "open": 0.0 },
	"happy": { "eye": 0.95, "brow": -0.1, "lift": 0.03, "curve": 0.8, "open": 0.15 },
	"surprised": { "eye": 1.3, "brow": 0.0, "lift": 0.08, "curve": 0.0, "open": 1.0 },
	"sad": { "eye": 1.0, "brow": 0.35, "lift": -0.02, "curve": -0.8, "open": 0.0 },
	"angry": { "eye": 1.0, "brow": -0.55, "lift": -0.03, "curve": -0.6, "open": 0.1 },
	"confused": { "eye": 0.9, "brow": 0.25, "lift": 0.04, "curve": -0.2, "open": 0.2 },
	"laugh": { "eye": 0.35, "brow": -0.2, "lift": 0.05, "curve": 1.0, "open": 0.6 },
	"fear": { "eye": 1.25, "brow": 0.4, "lift": 0.05, "curve": -0.3, "open": 0.8 },
	"frustrated": { "eye": 0.85, "brow": -0.45, "lift": -0.02, "curve": -0.6, "open": 0.1 },
	"thinking": { "eye": 0.9, "brow": 0.15, "lift": 0.03, "curve": -0.1, "open": 0.0 },
	"excited": { "eye": 1.2, "brow": -0.15, "lift": 0.07, "curve": 1.0, "open": 0.5 }
}

class FaceDraw:
	extends Node2D

	var eye := 1.0
	var brow := 0.0
	var lift := 0.0
	var curve := 0.0
	var open := 0.0
	var look := Vector2.ZERO
	var blink := 1.0

	func _draw() -> void:
		var cx := 128.0
		var cy := 120.0
		var ink := Color(0.05, 0.04, 0.05)
		var white := Color(1.0, 1.0, 1.0)
		var brow_ink := Color(0.22, 0.13, 0.07)

		# Eyes.
		for side in [-1, 1]:
			var ex: float = cx + side * 42.0
			var ey := cy - 8.0
			var r := 24.0
			if blink > 0.45:
				draw_circle(Vector2(ex, ey), r, white)
				var pr := 11.0 * clampf(eye, 0.3, 1.3)
				draw_circle(Vector2(ex + look.x * 9.0, ey + look.y * 9.0), pr, ink)
			else:
				draw_line(Vector2(ex - 20.0, ey), Vector2(ex + 20.0, ey), ink, 5.0, true)

		# Brows - asymmetric.
		for side in [-1, 1]:
			var bx: float = cx + side * 42.0
			var by: float = cy - 50.0 + lift * 70.0
			var ang: float = side * -brow * 22.0
			draw_line(Vector2(bx - 23, by + ang), Vector2(bx + 23, by - ang), brow_ink, 7.0, true)

		# Mouth.
		var my := cy + 60.0
		if open > 0.35:
			draw_set_transform(Vector2(cx, my), 0.0, Vector2(1.0, 0.6 + open * 0.7))
			draw_circle(Vector2.ZERO, 15.0, ink)
			draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
		elif curve >= 0.0:
			draw_arc(Vector2(cx, my - 14.0), 24.0 + curve * 8.0, 0.18 * PI, 0.82 * PI, 24, ink, 5.0 + curve * 2.0, true)
		else:
			draw_arc(Vector2(cx, my + 10.0), 24.0 - curve * 8.0, 1.18 * PI, 1.82 * PI, 24, ink, 5.0 - curve * 2.0, true)

var _vp: SubViewport
var _sprite: Sprite3D
var _face: FaceDraw

var _cur := { "eye": 1.0, "brow": 0.0, "lift": 0.0, "curve": 0.0, "open": 0.0 }
var _target := { "eye": 1.0, "brow": 0.0, "lift": 0.0, "curve": 0.0, "open": 0.0 }
var _blink_phase := -1.0
var _blink_timer := 2.0
var _seed := 3.3

func _rand01() -> float:
	_seed = fmod(_seed * 12.9898 + 78.233, 43758.5453)
	return fmod(absf(sin(_seed) * 43758.5453), 1.0)

func _ready() -> void:
	_vp = SubViewport.new()
	_vp.size = Vector2i(256, 256)
	_vp.transparent_bg = true
	_vp.disable_3d = true
	_vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS

	_face = FaceDraw.new()
	_vp.add_child(_face)
	add_child(_vp)

	_sprite = Sprite3D.new()
	_sprite.texture = _vp.get_texture()
	_sprite.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	_sprite.pixel_size = 0.0014
	_sprite.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR
	_sprite.no_depth_test = true
	add_child(_sprite)

func set_expression(name: String) -> void:
	var preset: Dictionary = EXPRESSIONS.get(name, EXPRESSIONS["neutral"])
	_target.eye = preset.eye
	_target.brow = preset.brow
	_target.lift = preset.lift
	_target.curve = preset.curve
	_target.open = preset.open

func set_world_size(meters: float) -> void:
	_sprite.pixel_size = meters / 256.0

func set_look(x: float, y: float) -> void:
	_face.look = Vector2(x, y)

func _process(delta: float) -> void:
	for key in _cur:
		_cur[key] = lerpf(_cur[key], _target[key], 1.0 - exp(-12.0 * delta))
	_face.eye = _cur.eye
	_face.brow = _cur.brow
	_face.lift = _cur.lift
	_face.curve = _cur.curve
	_face.open = _cur.open

	# Irregular blink.
	_blink_timer -= delta
	if _blink_timer <= 0.0 and _blink_phase < 0.0:
		_blink_phase = 0.0
	if _blink_phase >= 0.0:
		_blink_phase += delta / 0.14
		if _blink_phase >= 1.0:
			_blink_phase = -1.0
			_blink_timer = 1.8 + _rand01() * 4.0
	if _blink_phase >= 0.0:
		_face.blink = 1.0 - sin(PI * clampf(_blink_phase, 0.0, 1.0)) * 0.95
	else:
		_face.blink = 1.0

	_face.queue_redraw()
