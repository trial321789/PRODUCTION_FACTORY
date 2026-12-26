extends RefCounted

# =====================================================
# LEG IK - planar two-bone solver (sagittal plane).
# Keeps feet planted while the hips walk, sit or stand.
#
# Convention (matches the stickman rig):
#   thigh.rotation.x = angles.x
#   shin.rotation.x  = angles.y   (positive = knee bends back)
#   foot.rotation.x  = -(x + y)   (sole stays level)
# =====================================================

const EPS := 0.001

# hip_y: hip joint height above the ground
# foot_y: foot height above the ground (0 = planted)
# foot_z: forward offset of the foot from the hip
static func solve(hip_y: float, foot_y: float, foot_z: float, thigh: float, shin: float) -> Vector2:
	var down := maxf(hip_y - foot_y, EPS)
	var d := sqrt(down * down + foot_z * foot_z)
	d = clampf(d, absf(thigh - shin) + EPS, thigh + shin - EPS)

	var cos_knee := (d * d - thigh * thigh - shin * shin) / (2.0 * thigh * shin)
	var knee := acos(clampf(cos_knee, -1.0, 1.0))

	var aim := atan2(-foot_z, down)
	var hip := aim - atan2(shin * sin(knee), thigh + shin * cos(knee))

	return Vector2(hip, knee)

# Forward kinematics, used by tests and contact checks.
# Returns Vector2(height above ground, forward z).
static func foot_position(hip_y: float, thigh: float, shin: float, angles: Vector2) -> Vector2:
	var a := angles.x
	var b := angles.y
	var down := thigh * cos(a) + shin * cos(a + b)
	var z := -(thigh * sin(a) + shin * sin(a + b))
	return Vector2(hip_y - down, z)

# Height the hips must sit at so a seated character's feet reach the floor.
static func hip_height_for_seat(seat_height: float, thigh: float, shin: float) -> float:
	# Sitting: feet forward, knees bent around 90 degrees.
	return clampf(seat_height + 0.10, absf(thigh - shin) + 0.05, thigh + shin - 0.05)
