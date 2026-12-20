extends Node2D

# =====================================================
# KEYPOSE 2D RIG
# A real bone hierarchy posed frame by frame:
#   hip -> torso -> neck -> head
#   shoulder -> upper arm -> forearm -> hand
#   hip -> thigh -> shin -> foot
# Animation = key poses at times, interpolated with
# per-segment easing (the way an animator works).
# Angles in degrees: 0 = down, 90 = right, -90 = left.
# =====================================================

const INK := Color(0.08, 0.07, 0.09)
const PAPER := Color(0.98, 0.96, 0.9)

const BASE_POSE := {
	"T": 0.0, "H": 0.0,
	"uaL": -14.0, "faL": -8.0, "uaR": 14.0, "faR": 8.0,
	"thL": -7.0, "shL": 3.0, "thR": 7.0, "shR": -3.0,
	"hipX": 0.0, "hipY": 0.0
}

# Slip-on-a-banana gag: notice, step, slip, fall, get up, shrug, laugh.
const CLIP := [
	{ "t": 0.0, "ease": "inOut", "pose": {} },
	{ "t": 0.8, "ease": "inOut", "pose": { "H": 18.0, "T": 6.0, "uaL": -20.0, "uaR": 20.0 } },
	{ "t": 1.2, "ease": "out", "pose": { "T": 12.0, "H": 22.0, "thL": 34.0, "shL": -14.0, "uaL": -28.0, "uaR": 28.0 } },
	{ "t": 1.6, "ease": "snap", "pose": { "T": -24.0, "H": -8.0, "thL": 68.0, "shL": -28.0, "uaL": -140.0, "uaR": 140.0, "hipY": -20.0 } },
	{ "t": 2.0, "ease": "out", "pose": { "T": -46.0, "H": -18.0, "thL": 88.0, "shL": -38.0, "uaL": -158.0, "uaR": 158.0, "hipY": -70.0, "hipX": -18.0 } },
	{ "t": 2.6, "ease": "in", "pose": { "T": -68.0, "H": -8.0, "thL": 78.0, "shL": -18.0, "uaL": -120.0, "uaR": 120.0, "hipY": -96.0, "hipX": -26.0 } },
	{ "t": 3.4, "ease": "inOut", "pose": { "T": -18.0, "H": 8.0, "thL": 38.0, "shL": 18.0, "uaL": -58.0, "uaR": 58.0, "hipY": -70.0, "hipX": -20.0 } },
	{ "t": 4.2, "ease": "inOut", "pose": { "T": 4.0, "H": 0.0, "uaL": -14.0, "uaR": 14.0 } },
	{ "t": 5.0, "ease": "back", "pose": { "T": 0.0, "H": -8.0, "uaL": -88.0, "uaR": 88.0, "faL": -38.0, "faR": 38.0 } },
	{ "t": 6.4, "ease": "inOut", "pose": { "T": 0.0, "H": -12.0, "uaL": -112.0, "uaR": 112.0, "faL": -52.0, "faR": 52.0 } },
	{ "t": 7.2, "ease": "inOut", "pose": {} },
	{ "t": 8.0, "ease": "inOut", "pose": {} }
]

var time := 0.0
var _pose := BASE_POSE.duplicate()

func _process(delta: float) -> void:
	time += delta
	var clip_time: float = fmod(time, 8.0)
	_pose = _sample(clip_time)
	queue_redraw()

func _ease(u: float, mode: String) -> float:
	u = clampf(u, 0.0, 1.0)
	match mode:
		"in":
			return u * u * u
		"out":
			return 1.0 - pow(1.0 - u, 3.0)
		"snap":
			return 1.0 - pow(1.0 - u, 6.0)
		"back":
			return 1.0 + 1.7 * pow(u - 1.0, 3.0) + 0.8 * pow(u - 1.0, 2.0)
		_:
			return u * u * (3.0 - 2.0 * u)

func _sample(t: float) -> Dictionary:
	if t <= CLIP[0].t:
		return _merged(CLIP[0].pose)

	for i in range(1, CLIP.size()):
		if t <= CLIP[i].t:
			var a: Dictionary = CLIP[i - 1]
			var b: Dictionary = CLIP[i]
			var u: float = (t - a.t) / maxf(0.0001, b.t - a.t)
			u = _ease(u, a.ease)

			var pa := _merged(a.pose)
			var pb := _merged(b.pose)
			var out := {}
			for key in pb:
				out[key] = lerpf(float(pa[key]), float(pb[key]), u)
			return out

	return _merged(CLIP[CLIP.size() - 1].pose)

func _merged(pose: Dictionary) -> Dictionary:
	var out := BASE_POSE.duplicate()
	for key in pose:
		out[key] = float(pose[key])
	return out

func _dir(deg: float) -> Vector2:
	var a := deg_to_rad(deg)
	return Vector2(sin(a), cos(a))

func _bone(from: Vector2, deg: float, length: float, width: float) -> Vector2:
	var to := from + _dir(deg) * length
	draw_line(from, to, INK, width, true)
	draw_circle(to, width * 0.5, INK)
	return to

func _draw() -> void:
	# Ground and a banana peel.
	draw_rect(Rect2(0, 980, 720, 300), Color(0.82, 0.68, 0.5))
	draw_line(Vector2(0, 980), Vector2(720, 980), Color(0.35, 0.26, 0.18), 6.0)
	draw_set_transform(Vector2(300, 972), 0.2, Vector2.ONE)
	draw_colored_polygon(PackedVector2Array([Vector2(-26, 0), Vector2(0, -16), Vector2(8, 0)]), Color(0.95, 0.85, 0.3))
	draw_colored_polygon(PackedVector2Array([Vector2(6, 0), Vector2(26, -12), Vector2(30, 2)]), Color(0.9, 0.8, 0.25))
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	var p := _pose
	var hip := Vector2(390 + float(p.hipX), 900 + float(p.hipY))
	var torso := float(p.T)
	var head_ang := torso + float(p.H)

	var neck := hip + _dir(torso) * -150.0
	var shoulder := hip + _dir(torso) * -120.0
	var head := neck + _dir(head_ang) * -66.0

	# Legs.
	var knee_l := hip + _dir(float(p.thL)) * 90.0
	var foot_l := knee_l + _dir(float(p.thL) + float(p.shL)) * 88.0
	var knee_r := hip + _dir(float(p.thR)) * 90.0
	var foot_r := knee_r + _dir(float(p.thR) + float(p.shR)) * 88.0

	draw_line(hip, knee_l, INK, 10.0, true)
	draw_line(knee_l, foot_l, INK, 10.0, true)
	draw_line(hip, knee_r, INK, 10.0, true)
	draw_line(knee_r, foot_r, INK, 10.0, true)
	draw_circle(knee_l, 5.0, INK)
	draw_circle(knee_r, 5.0, INK)
	draw_set_transform(foot_l, 0.0, Vector2(1.5, 0.5))
	draw_circle(Vector2.ZERO, 9.0, INK)
	draw_set_transform(foot_r, 0.0, Vector2(1.5, 0.5))
	draw_circle(Vector2.ZERO, 9.0, INK)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	# Torso.
	draw_line(hip, neck, Color(0.95, 0.75, 0.15), 20.0, true)

	# Arms.
	var elbow_l := shoulder + _dir(float(p.uaL)) * 78.0
	var hand_l := elbow_l + _dir(float(p.uaL) + float(p.faL)) * 74.0
	var elbow_r := shoulder + _dir(float(p.uaR)) * 78.0
	var hand_r := elbow_r + _dir(float(p.uaR) + float(p.faR)) * 74.0
	draw_line(shoulder, elbow_l, INK, 8.0, true)
	draw_line(elbow_l, hand_l, INK, 8.0, true)
	draw_line(shoulder, elbow_r, INK, 8.0, true)
	draw_line(elbow_r, hand_r, INK, 8.0, true)
	draw_circle(hand_l, 7.0, PAPER)
	draw_circle(hand_r, 7.0, PAPER)

	# Head and face.
	draw_circle(head, 56.0, PAPER)
	draw_arc(head, 56.0, 0.0, TAU, 40, INK, 5.0, true)

	var look := Vector2(clampf(head_ang / 45.0, -1.0, 1.0) * 10.0, 0.0)
	var dizzy: float = 1.0 if float(p.hipY) < -60.0 else 0.0

	for side in [-1, 1]:
		var ex: Vector2 = head + Vector2(side * 20.0 + look.x, -10.0)
		draw_circle(ex, 12.0, Color.WHITE)
		if dizzy > 0.5:
			draw_line(ex + Vector2(-8, -8), ex + Vector2(8, 8), INK, 4.0, true)
			draw_line(ex + Vector2(8, -8), ex + Vector2(-8, 8), INK, 4.0, true)
		else:
			draw_circle(ex + look * 0.4, 6.0, INK)

	for side in [-1, 1]:
		var by: Vector2 = head + Vector2(side * 20.0, -38.0)
		var ang: float = side * (-0.2 if dizzy < 0.5 else 0.5)
		draw_line(by + Vector2(-12, -ang * 8.0), by + Vector2(12, ang * 8.0), Color(0.28, 0.16, 0.08), 5.0, true)

	if dizzy > 0.5:
		draw_arc(head + Vector2(0, 38), 12.0, 0.0, TAU, 20, INK, 4.0, true)
	else:
		draw_arc(head + Vector2(0, 26), 14.0, 0.18 * PI, 0.82 * PI, 20, INK, 4.0, true)
