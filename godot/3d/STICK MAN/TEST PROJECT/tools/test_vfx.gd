extends SceneTree

# =====================================================
# VFX SELF-TEST
#   godot --headless --path . -s res://tools/test_vfx.gd
# =====================================================

const Vfx = preload("res://scripts/vfx.gd")

var _pass := 0
var _fail := 0

func _init() -> void:
	var root := Node3D.new()
	get_root().add_child(root)

	for type in Vfx.TYPES:
		var id := str(type)
		var fx := Vfx.new()
		fx.setup(id)
		root.add_child(fx)
		_check("has parts: " + id, fx.get_child_count() > 0)
		_check("has life: " + id, fx.life > 0.0)
		var finished := false
		for i in 40:
			finished = fx.advance(0.05)
			if finished:
				break
		_check("finishes: " + id, finished)

	# Determinism: same inputs, same part count.
	var a := Vfx.new(); a.setup("sparks")
	var b := Vfx.new(); b.setup("sparks")
	_check("deterministic part count", a.get_child_count() == b.get_child_count())
	a.free(); b.free()

	root.free()
	print("VFX TESTS: %d passed, %d failed" % [_pass, _fail])
	quit(1 if _fail > 0 else 0)

func _check(label: String, ok: bool) -> void:
	if ok:
		_pass += 1
	else:
		_fail += 1
		printerr("FAIL: ", label)
