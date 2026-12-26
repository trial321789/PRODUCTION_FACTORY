extends RefCounted

# =====================================================
# ACTION LIBRARY
# Reusable stickman actions. Each action returns a
# complete state dictionary for time t (seconds) inside
# a scene. Actions include their own anticipation and
# recovery so scenes can be blended safely.
# =====================================================

const ACTIONS := [
	"idle", "notice_right", "reach", "surprise", "shrug", "laugh",
	"point", "jump", "walk", "scroll", "clock_check", "overwhelmed",
	"sit", "think", "run", "view_phone", "sip", "stand",
	"wave_hello", "thumbs_up", "facepalm", "nod", "shake_head"
]

# The beat length each action was designed around (seconds).
# The pacing brain uses this to decide the shortest honest scene.
const NATURAL_LENGTH := {
	"idle": 3.0,
	"notice_right": 1.6,
	"reach": 1.9,
	"surprise": 1.2,
	"shrug": 1.5,
	"laugh": 1.8,
	"point": 1.5,
	"jump": 0.7,
	"walk": 2.4,
	"scroll": 2.4,
	"clock_check": 2.5,
	"overwhelmed": 2.0,
	"sit": 2.8,
	"think": 2.0,
	"run": 2.4,
	"view_phone": 3.0,
	"sip": 1.6,
	"stand": 1.6,
	"wave_hello": 1.5,
	"thumbs_up": 1.2,
	"facepalm": 1.2,
	"nod": 0.8,
	"shake_head": 0.8
}

static func defaults() -> Dictionary:
	return {
		"walk": 0.0,
		"wave": 0.0,
		"shrug": 0.0,
		"point": 0.0,
		"laugh": 0.0,
		"bounce": 0.0,
		"look_x": 0.0,
		"look_y": 0.0,
		"eye_x": 0.0,
		"eye_y": 0.0,
		"lean": 0.0,
		"twist": 0.0,
		"startle": 0.0,
		"reach": 0.0,
		"jump": 0.0,
		"hold": 0.0,
		"sit": 0.0,
		"view": 0.0
	}

static func _ease(u: float, mode: String) -> float:
	u = clampf(u, 0.0, 1.0)
	match mode:
		"in":
			return u * u * u
		"out":
			return 1.0 - pow(1.0 - u, 3.0)
		"snap":
			return 1.0 - pow(1.0 - u, 5.0)
		_:
			return u * u * (3.0 - 2.0 * u)

static func _track(t: float, keys: Array) -> float:
	if t <= keys[0][0]:
		return keys[0][1]

	for i in range(1, keys.size()):
		if t <= keys[i][0]:
			var a: Array = keys[i - 1]
			var b: Array = keys[i]
			var u: float = (t - a[0]) / maxf(0.0001, b[0] - a[0])
			var mode: String = a[2] if a.size() > 2 else "smooth"
			return lerpf(a[1], b[1], _ease(u, mode))

	return keys[keys.size() - 1][1]

static func sample(action: String, t: float) -> Dictionary:
	var s := defaults()

	match action:
		"notice_right":
			s.eye_x = _track(t, [[0.0, 0.0, "snap"], [0.15, 0.95], [1.2, 0.95, "smooth"], [1.6, 0.3]])
			s.look_x = _track(t, [[0.1, 0.0, "in"], [0.3, -0.06], [0.3, -0.06, "snap"], [0.9, 0.92], [0.9, 0.92, "smooth"], [1.3, 0.76]])
			s.twist = _track(t, [[0.25, 0.0, "out"], [1.0, 0.28]])
			s.lean = _track(t, [[0.3, 0.0, "out"], [1.0, 0.05]])
		"reach":
			s.eye_y = _track(t, [[0.0, 0.0, "snap"], [0.2, 0.9], [1.6, 0.9, "smooth"], [1.9, 0.0]])
			s.look_y = _track(t, [[0.15, 0.0, "out"], [0.5, -0.5], [1.6, -0.5, "smooth"], [1.9, 0.0]])
			s.reach = _track(t, [[0.0, 0.0, "out"], [0.5, 1.0], [1.6, 1.0, "snap"], [1.9, 0.0]])
			s.jump = _track(t, [[1.0, 0.0, "snap"], [1.12, 0.8], [1.24, 0.0], [1.3, -0.18], [1.5, 0.0]])
			s.lean = _track(t, [[0.3, 0.0, "out"], [0.8, -0.06], [1.5, -0.06, "smooth"], [1.9, 0.0]])
		"surprise":
			s.eye_x = _track(t, [[0.0, 0.5, "snap"], [0.12, 0.2]])
			s.look_y = _track(t, [[0.0, 0.0, "snap"], [0.12, -0.45], [0.8, -0.45, "smooth"], [1.2, 0.0]])
			s.startle = _track(t, [[0.0, 0.0, "snap"], [0.12, 1.0], [0.8, 1.0, "smooth"], [1.2, 0.0]])
			s.lean = _track(t, [[0.0, 0.05, "snap"], [0.12, -0.14], [0.8, -0.14, "smooth"], [1.2, 0.0]])
		"shrug":
			s.shrug = _track(t, [[0.0, 0.0, "out"], [0.3, 1.0], [1.2, 1.0, "smooth"], [1.5, 0.0]])
			s.look_y = _track(t, [[0.2, 0.0, "out"], [0.4, 0.1], [1.2, 0.1, "smooth"], [1.5, 0.0]])
		"laugh":
			s.laugh = _track(t, [[0.0, 0.0, "snap"], [0.2, 1.0], [1.4, 1.0, "smooth"], [1.8, 0.0]])
			s.bounce = s.laugh
		"point":
			s.eye_y = _track(t, [[0.0, 0.0, "snap"], [0.15, 0.6], [1.2, 0.6, "smooth"], [1.5, 0.0]])
			s.point = _track(t, [[0.1, 0.0, "snap"], [0.3, 1.0], [1.2, 1.0, "smooth"], [1.5, 0.0]])
			s.look_y = _track(t, [[0.1, 0.0, "out"], [0.4, -0.4], [1.2, -0.4, "smooth"], [1.5, 0.0]])
		"jump":
			s.jump = _track(t, [[0.0, 0.0, "snap"], [0.15, 1.0], [0.3, 0.0], [0.4, -0.2], [0.6, 0.0]])
			s.lean = _track(t, [[0.0, 0.0, "snap"], [0.15, -0.08], [0.4, 0.06], [0.7, 0.0]])
		"walk":
			s.walk = 1.0
		"scroll":
			s.look_y = _track(t, [[0.0, 0.0, "out"], [0.4, 0.3], [2.0, 0.3, "smooth"], [2.4, 0.0]])
			s.eye_y = _track(t, [[0.0, 0.0, "snap"], [0.2, -0.6], [2.0, -0.6, "smooth"], [2.4, 0.0]])
			s.hold = _track(t, [[0.0, 0.0, "out"], [0.35, 1.0], [2.0, 1.0, "smooth"], [2.3, 0.0]])
			s.lean = _track(t, [[0.3, 0.0, "out"], [0.8, 0.04], [2.0, 0.04, "smooth"], [2.4, 0.0]])
			s.twist = _track(t, [[0.3, 0.0, "out"], [0.8, 0.06], [2.0, 0.06, "smooth"], [2.4, 0.0]])
		"clock_check":
			s.eye_x = _track(t, [[0.0, 0.0, "snap"], [0.15, -0.85], [1.0, -0.85, "snap"], [1.2, 0.2], [1.4, 0.2, "snap"], [1.6, -0.9], [2.2, -0.9, "smooth"], [2.5, 0.0]])
			s.eye_y = _track(t, [[0.0, 0.0, "snap"], [0.15, 0.7], [1.0, 0.7, "snap"], [1.2, 0.0], [1.4, 0.0, "snap"], [1.6, 0.8], [2.2, 0.8, "smooth"], [2.5, 0.0]])
			s.look_x = _track(t, [[0.1, 0.0, "in"], [0.3, 0.05], [0.3, 0.05, "snap"], [0.9, -0.55], [1.1, -0.55, "snap"], [1.3, 0.1], [1.5, 0.1, "snap"], [1.8, -0.6], [2.2, -0.6, "smooth"], [2.5, 0.0]])
			s.look_y = _track(t, [[0.1, 0.0, "out"], [0.5, -0.35], [2.2, -0.35, "smooth"], [2.5, 0.0]])
			s.twist = _track(t, [[0.3, 0.0, "out"], [0.9, 0.15], [2.2, 0.15, "smooth"], [2.5, 0.0]])
		"overwhelmed":
			s.eye_x = _track(t, [[0.0, 0.0, "snap"], [0.3, 0.7], [1.6, 0.7, "smooth"], [2.0, 0.0]])
			s.eye_y = _track(t, [[0.0, 0.0, "snap"], [0.3, -0.4], [1.6, -0.4, "smooth"], [2.0, 0.0]])
			s.look_x = _track(t, [[0.0, 0.0, "out"], [0.6, 0.45], [1.6, 0.45, "smooth"], [2.0, 0.0]])
			s.look_y = _track(t, [[0.0, 0.0, "out"], [0.6, 0.25], [1.6, 0.25, "smooth"], [2.0, 0.0]])
			s.lean = _track(t, [[0.2, 0.0, "out"], [0.8, 0.08], [1.6, 0.08, "smooth"], [2.0, 0.0]])
			s.shrug = _track(t, [[0.4, 0.0, "out"], [0.8, 0.35], [1.6, 0.35, "smooth"], [2.0, 0.0]])
		"sit":
			s.sit = _track(t, [[0.0, 0.0, "out"], [0.5, 1.0], [2.5, 1.0, "smooth"], [2.8, 0.0]])
			s.look_y = _track(t, [[0.2, 0.0, "out"], [0.6, 0.12], [2.5, 0.12, "smooth"], [2.8, 0.0]])
		"think":
			s.look_y = _track(t, [[0.0, 0.0, "out"], [0.4, -0.35], [1.6, -0.35, "smooth"], [2.0, 0.0]])
			s.eye_y = _track(t, [[0.0, 0.0, "snap"], [0.2, 0.7], [1.6, 0.7, "smooth"], [2.0, 0.0]])
			s.hold = _track(t, [[0.3, 0.0, "out"], [0.7, 0.5], [1.6, 0.5, "smooth"], [2.0, 0.0]])
			s.twist = _track(t, [[0.3, 0.0, "out"], [0.9, 0.08], [1.6, 0.08, "smooth"], [2.0, 0.0]])
		"wave_hello":
			s.wave = _track(t, [[0.0, 0.0, "out"], [0.3, 1.0], [1.2, 1.0, "smooth"], [1.5, 0.0]])
			s.twist = _track(t, [[0.0, 0.0, "out"], [0.4, 0.06], [1.2, 0.06, "smooth"], [1.5, 0.0]])
		"thumbs_up":
			s.hold = _track(t, [[0.0, 0.0, "out"], [0.25, 1.0], [1.0, 1.0, "smooth"], [1.2, 0.0]])
			s.wave = _track(t, [[0.1, 0.0, "out"], [0.3, 0.35], [1.0, 0.35, "smooth"], [1.2, 0.0]])
			s.lean = _track(t, [[0.0, 0.0, "out"], [0.3, 0.04], [1.0, 0.04, "smooth"], [1.2, 0.0]])
		"facepalm":
			s.hold = _track(t, [[0.0, 0.0, "out"], [0.25, 1.0], [0.9, 1.0, "smooth"], [1.2, 0.0]])
			s.lean = _track(t, [[0.0, 0.0, "out"], [0.3, 0.16], [0.9, 0.16, "smooth"], [1.2, 0.0]])
			s.look_y = _track(t, [[0.0, 0.0], [0.3, -0.25], [0.9, -0.25, "smooth"], [1.2, 0.0]])
		"nod":
			s.look_y = _track(t, [[0.0, 0.0, "out"], [0.2, 0.3], [0.4, 0.0], [0.6, 0.3], [0.8, 0.0]])
		"shake_head":
			s.look_x = _track(t, [[0.0, 0.0, "out"], [0.2, -0.4], [0.4, 0.4], [0.6, -0.4], [0.8, 0.0]])
		"run":
			s.walk = 1.0
			s.lean = _track(t, [[0.0, 0.0, "out"], [0.3, 0.18], [2.0, 0.18, "smooth"], [2.4, 0.0]])
			s.bounce = 0.6
		"stand":
			# Weight comes forward, then the legs push and straighten.
			s.sit = _track(t, [[0.0, 1.0, "out"], [0.5, 0.35], [0.9, 0.0]])
			s.lean = _track(t, [[0.0, 0.0], [0.35, 0.10, "out"], [0.9, 0.0]])
			s.reach = _track(t, [[0.15, 0.0, "out"], [0.45, 0.45], [0.8, 0.0]])
		"sip":
			# Raises a cup to the mouth and tilts the head slightly back.
			s.view = _track(t, [[0.0, 0.0, "out"], [0.4, 0.85], [1.2, 0.85, "smooth"], [1.5, 0.0]])
			s.hold = _track(t, [[0.0, 0.0, "out"], [0.4, 0.5], [1.2, 0.5, "smooth"], [1.5, 0.0]])
			s.eye_y = _track(t, [[0.0, 0.0, "snap"], [0.3, -0.35], [1.2, -0.35, "smooth"], [1.5, 0.0]])
			s.lean = _track(t, [[0.0, 0.0, "out"], [0.5, -0.05], [1.2, -0.05, "smooth"], [1.5, 0.0]])
		"view_phone":
			# Raises the phone to reading height; the eyes drop to the screen.
			s.view = _track(t, [[0.0, 0.0, "out"], [0.5, 1.0], [2.6, 1.0, "smooth"], [3.0, 0.0]])
			s.hold = _track(t, [[0.0, 0.0, "out"], [0.5, 0.6], [2.6, 0.6, "smooth"], [3.0, 0.0]])
			s.eye_y = _track(t, [[0.0, 0.0, "snap"], [0.4, -0.55], [2.6, -0.55, "smooth"], [3.0, 0.0]])
			s.look_y = _track(t, [[0.0, 0.0, "out"], [0.4, -0.18], [2.6, -0.18, "smooth"], [3.0, 0.0]])
			s.twist = _track(t, [[0.0, 0.0, "out"], [0.5, 0.04], [2.6, 0.04, "smooth"], [3.0, 0.0]])

	return s
