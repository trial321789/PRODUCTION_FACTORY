extends RefCounted

# =====================================================
# SPATIAL ORIENTATION
# Four independent ways a prop can be oriented:
#   CHARACTER_FACING   - the screen faces the character's eyes
#   CAMERA_FACING      - billboard, for presentation only
#   WORLD_FIXED        - stays put (a clock on a wall, a phone on a desk)
#   INTERACTION_ALIGNED- faces the interaction anchor (hand / eye ray)
#
# The camera must never silently control a prop's rotation.
# =====================================================

enum Mode { CHARACTER_FACING, CAMERA_FACING, WORLD_FIXED, INTERACTION_ALIGNED }

static func mode_from_string(name: String) -> int:
	match name:
		"camera":
			return Mode.CAMERA_FACING
		"world":
			return Mode.WORLD_FIXED
		"interaction":
			return Mode.INTERACTION_ALIGNED
		_:
			return Mode.CHARACTER_FACING

# Basis whose local +Y points along `normal`.
# Flat props (phone, book, screen) carry their screen normal on +Y.
static func align_up(normal: Vector3, hint := Vector3.FORWARD) -> Basis:
	if normal.length() < 0.001:
		return Basis.IDENTITY
	var y := normal.normalized()
	var x := hint.cross(y)
	if x.length() < 0.001:
		x = Vector3.RIGHT.cross(y)
	if x.length() < 0.001:
		x = Vector3.UP.cross(y)
	x = x.normalized()
	var z := x.cross(y).normalized()
	return Basis(x, y, z)

# Basis whose local +Z points along `normal` - for screens and monitors.
static func align_forward(normal: Vector3, up_hint := Vector3.UP) -> Basis:
	if normal.length() < 0.001:
		return Basis.IDENTITY
	var z := normal.normalized()
	var x := up_hint.cross(z)
	if x.length() < 0.001:
		x = Vector3.RIGHT.cross(z)
	x = x.normalized()
	var y := z.cross(x).normalized()
	return Basis(x, y, z)

# Where the prop's front should point, per mode. Each mode reads only
# what it needs - that is what makes them independent.
static func resolve_normal(mode: int, prop_pos: Vector3, character_pos: Vector3, camera_pos: Vector3, anchor_pos: Vector3) -> Vector3:
	match mode:
		Mode.CAMERA_FACING:
			return camera_pos - prop_pos
		Mode.WORLD_FIXED:
			return Vector3.UP
		Mode.INTERACTION_ALIGNED:
			return anchor_pos - prop_pos
		_:
			return character_pos - prop_pos
