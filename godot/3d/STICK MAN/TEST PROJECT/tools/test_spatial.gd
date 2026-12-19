extends SceneTree

# =====================================================
# SPATIAL ORIENTATION SELF-TEST
#   godot --headless --path . -s res://tools/test_spatial.gd
# =====================================================

const Spatial = preload("res://scripts/spatial_orientation.gd")

var _pass := 0
var _fail := 0

func _init() -> void:
	# Bases are orthonormal and the +Y axis follows the requested normal.
	for n in [Vector3.UP, Vector3.FORWARD, Vector3(0.3, 0.9, 0.2), Vector3.LEFT]:
		var b := Spatial.align_up(n)
		_check("Y follows normal " + str(n), b.y.dot(n.normalized()) > 0.999)
		_check("orthonormal " + str(n), absf(b.x.dot(b.y)) < 0.001 and absf(b.y.dot(b.z)) < 0.001 and absf(b.x.length() - 1.0) < 0.001)
	_check("degenerate normal is identity", Spatial.align_up(Vector3.ZERO) == Basis.IDENTITY)

	var prop := Vector3.ZERO
	var character := Vector3(0, 1.7, 0.4)   # eyes in front
	var camera := Vector3(0, 1.7, 5.0)      # camera far in front
	var anchor := Vector3(0.5, 1.2, 0.2)

	var c := Spatial.resolve_normal(Spatial.Mode.CHARACTER_FACING, prop, character, camera, anchor)
	var k := Spatial.resolve_normal(Spatial.Mode.CAMERA_FACING, prop, character, camera, anchor)
	var w := Spatial.resolve_normal(Spatial.Mode.WORLD_FIXED, prop, character, camera, anchor)
	var a := Spatial.resolve_normal(Spatial.Mode.INTERACTION_ALIGNED, prop, character, camera, anchor)

	_check("character mode looks at the eyes", c.is_equal_approx(character))
	_check("camera mode looks at the camera", k.is_equal_approx(camera))
	_check("world mode stays up", w.is_equal_approx(Vector3.UP))
	_check("interaction mode looks at the anchor", a.is_equal_approx(anchor))

	# Independence: moving the camera must not change character/world modes.
	var camera2 := Vector3(4, 1.2, 2)
	_check("camera move does not affect character mode",
		Spatial.resolve_normal(Spatial.Mode.CHARACTER_FACING, prop, character, camera2, anchor).is_equal_approx(c))
	_check("camera move does not affect world mode",
		Spatial.resolve_normal(Spatial.Mode.WORLD_FIXED, prop, character, camera2, anchor).is_equal_approx(w))

	_check("mode parsing", Spatial.mode_from_string("camera") == Spatial.Mode.CAMERA_FACING and Spatial.mode_from_string("nope") == Spatial.Mode.CHARACTER_FACING)

	print("SPATIAL TESTS: %d passed, %d failed" % [_pass, _fail])
	quit(1 if _fail > 0 else 0)

func _check(label: String, ok: bool) -> void:
	if ok:
		_pass += 1
	else:
		_fail += 1
		printerr("FAIL: ", label)
