extends RefCounted

# =====================================================
# GAIT
# The walk cycle is driven by DISTANCE TRAVELLED, not by time.
# During stance the foot travels back exactly as far as the body
# travels forward, so a planted foot never slides.
#
# u = normalized cycle [0,1). One cycle = two steps.
# =====================================================

const STANCE_RATIO := 0.62     # fraction of the cycle a foot is planted
const STEP_LENGTH := 0.26      # metres per step
const LIFT_HEIGHT := 0.075
const HEEL_ANGLE := -0.22      # toes up at heel strike
const TOE_ANGLE := 0.30        # toes down at toe-off

static func cycle_length() -> float:
	return STEP_LENGTH * 2.0

# Phase from distance. Same distance -> same pose, always.
static func phase(distance: float) -> float:
	return fposmod(distance / cycle_length(), 1.0)

# No two steps are identical: a seeded +/-6% on stride and lift.
# Same distance always gives the same variation (deterministic).
static func step_scale(distance: float) -> float:
	var step := floorf(distance / STEP_LENGTH)
	return 0.94 + 0.12 * _hash(step)

static func _hash(n: float) -> float:
	return fmod(absf(sin(n * 12.9898) * 43758.5453), 1.0)

# Foot target for one leg. side: -1 left, +1 right.
# Returns {y, z, roll, stance}.
static func foot_target(u: float, side: int) -> Dictionary:
	var p := fposmod(u + (0.5 if side > 0 else 0.0), 1.0)

	if p < STANCE_RATIO:
		var k := p / STANCE_RATIO
		return {
			"y": 0.0,
			"z": lerpf(STEP_LENGTH * STANCE_RATIO, -STEP_LENGTH * STANCE_RATIO, k),
			"roll": lerpf(HEEL_ANGLE, TOE_ANGLE, k),
			"stance": true
		}

	var k := (p - STANCE_RATIO) / (1.0 - STANCE_RATIO)
	var e := k * k * (3.0 - 2.0 * k)
	return {
		"y": sin(k * PI) * LIFT_HEIGHT,
		"z": lerpf(-STEP_LENGTH * STANCE_RATIO, STEP_LENGTH * STANCE_RATIO, e),
		"roll": lerpf(TOE_ANGLE, HEEL_ANGLE, e),
		"stance": false
	}

# Pelvis motion: yaw and roll oppose the legs, the bob is lowest at contact.
static func pelvis(u: float) -> Dictionary:
	return {
		"yaw": sin(u * TAU) * 0.10,
		"roll": sin(u * TAU) * 0.06,
		"bob": absf(sin(u * TAU)) * 0.035
	}

# Arm swing is opposite the same-side leg (positive = backward).
static func arm_swing(u: float, side: int) -> float:
	var p := u + (0.5 if side > 0 else 0.0)
	return cos(p * TAU) * 0.5
