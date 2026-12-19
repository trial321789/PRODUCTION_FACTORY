extends RefCounted

# =====================================================
# ARM IK - two bones in 3D (shoulder -> elbow -> hand).
# The elbow sits in the plane defined by the target and the
# pole vector, so the hand reaches the target exactly.
# =====================================================

static func solve(shoulder: Vector3, target: Vector3, upper: float, fore: float, pole: Vector3) -> Dictionary:
	var to_target := target - shoulder
	var distance := to_target.length()
	if distance < 0.001:
		return { "elbow": shoulder + Vector3(0, -upper, 0), "hand": shoulder }

	var d := clampf(distance, absf(upper - fore) + 0.001, upper + fore - 0.001)
	var dir := to_target / distance

	# Distance from the shoulder to the elbow's projection on the target line.
	var along := (upper * upper - fore * fore + d * d) / (2.0 * d)
	var height := sqrt(maxf(0.0, upper * upper - along * along))

	var pole_dir := pole - shoulder
	pole_dir -= dir * pole_dir.dot(dir)
	if pole_dir.length() < 0.001:
		pole_dir = dir.cross(Vector3.UP)
		if pole_dir.length() < 0.001:
			pole_dir = dir.cross(Vector3.RIGHT)
	pole_dir = pole_dir.normalized()

	return {
		"elbow": shoulder + dir * along + pole_dir * height,
		"hand": shoulder + dir * d
	}
