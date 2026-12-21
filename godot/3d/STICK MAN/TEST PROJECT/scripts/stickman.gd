extends Node3D

# =====================================================
# STICK MAN CHARACTER
# Classic round-head stick figure with an expressive
# face and procedural gestures: walk, wave, shrug,
# point and laugh.
# =====================================================

const Gfx = preload("res://scripts/gfx.gd")
const LegIK = preload("res://scripts/leg_ik.gd")
const Gait = preload("res://scripts/gait.gd")
const ArmIK = preload("res://scripts/arm_ik.gd")
const Acting = preload("res://scripts/performance.gd")

# Effective lengths: thigh to knee, shin to the sole of the foot.
const THIGH_LEN := 0.48
const SHIN_LEN := 0.52
# Chair seat top in the stage; the hips sit just above it.
const SEAT_HEIGHT := 0.48
const SEAT_HIP_OFFSET := 0.06

var state := {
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

const EXPRESSIONS := {
	"neutral": { "mouth": "flat", "brow_angle": 0.0, "brow_lift": 0.0, "eye": 1.0 },
	"happy": { "mouth": "smile", "brow_angle": -0.1, "brow_lift": 0.03, "eye": 0.95 },
	"surprised": { "mouth": "o", "brow_angle": 0.0, "brow_lift": 0.08, "eye": 1.3 },
	"sad": { "mouth": "frown", "brow_angle": 0.35, "brow_lift": -0.02, "eye": 1.0 },
	"angry": { "mouth": "flat", "brow_angle": -0.55, "brow_lift": -0.03, "eye": 1.0 },
	"laugh": { "mouth": "grin", "brow_angle": -0.2, "brow_lift": 0.05, "eye": 0.35 },
	"confused": { "mouth": "flat", "brow_angle": 0.25, "brow_lift": 0.04, "eye": 0.9 },
	"excited": { "mouth": "grin", "brow_angle": -0.15, "brow_lift": 0.07, "eye": 1.2 },
	"fear": { "mouth": "o", "brow_angle": 0.4, "brow_lift": 0.05, "eye": 1.25 },
	"frustrated": { "mouth": "frown", "brow_angle": -0.45, "brow_lift": -0.02, "eye": 0.85 },
	"thinking": { "mouth": "flat", "brow_angle": 0.15, "brow_lift": 0.03, "eye": 0.9 }
}

var _hips: Node3D
var _chest: Node3D
var _head: Node3D
var _torso: MeshInstance3D
var _hat: Node3D
var _prev_head := Vector3.ZERO
var _hat_rot := Vector2.ZERO
var _hat_vel := Vector2.ZERO
var _emo_chest := 0.0
var _emo_knee := 0.0
var _emo_hip := 0.0
var _emo_arm := 0.0
var _emo_head := 0.0
var _force_blink := false

# Spring state [value, velocity] - physical follow-through instead of plain damping.
var _sp_head_yaw := [0.0, 0.0]
var _sp_head_pitch := [0.0, 0.0]
var _sp_chest := [0.0, 0.0]
var _sp_arm_r := [0.0, 0.0]

func _spring(s: Array, target: float, stiffness: float, damping: float, dt: float) -> float:
	s[1] += (target - s[0]) * stiffness * dt
	s[1] *= exp(-damping * dt)
	s[0] += s[1] * dt
	return s[0]
var _eyes: Array = []
var _brows: Array = []
var _mouths := {}
var _arm_l: Node3D
var _arm_l_fore: Node3D
var _arm_r: Node3D
var _arm_r_fore: Node3D
var _shoulder_l: Node3D
var _shoulder_r: Node3D
var _hand_l: Node3D
var _hand_r: Node3D
var _fingers: Array = []
# Set by the director while a prop is held: 0 open hand, 1 closed grip.
var grip_amount := 0.0
# World-space target for the right hand. Zero = keep the authored arm pose.
var arm_target := Vector3.ZERO
var arm_pole := Vector3.ZERO
var _arm_hold := Vector3.ZERO
var _arm_weight := 0.0
var _foot_l: Node3D
var _foot_r: Node3D
var _leg_l: Node3D
var _leg_l_shin: Node3D
var _leg_r: Node3D
var _leg_r_shin: Node3D
var _expression := ""
var _eye_factor := 1.0
var _eye_target := 1.0
var _walk_phase := 0.0
# Distance travelled on the ground - set by the director. The gait phase
# comes from this, so a planted foot never slides.
var travel := 0.0
# World point the eyes should find (held prop, camera, ...). Zero = none.
var gaze_target := Vector3.ZERO
var _reaction_blink := -1.0
var _timing := { "eye": 14.0, "brow": 8.0, "mouth": 0.10 }
var _micro_timer := 1.5
var _micro := Vector2.ZERO

# Life layer: everything below keeps the character alive and overlapped.
var _head_yaw := 0.0
var _head_pitch := 0.0
var _eye_look := Vector2.ZERO
var _brow_target_angle := 0.0
var _brow_target_lift := 0.0
var _brow_l := 0.0
var _brow_r := 0.0
var _brow_lift := 0.0
var _mouth_target := "flat"
var _mouth_current := ""
var _mouth_timer := 0.0
var _mouth_scale := 1.0
var _mouth_base := {}
var _blink_phase := -1.0
var _blink_timer := 0.7
var _blink_seed := 7.13

func _damp(current: float, target: float, rate: float, delta: float) -> float:
	return lerpf(current, target, 1.0 - exp(-rate * delta))

func _rand01() -> float:
	_blink_seed = fmod(_blink_seed * 12.9898 + 78.233, 43758.5453)
	return fmod(absf(sin(_blink_seed) * 43758.5453), 1.0)

func _next_blink() -> float:
	return 1.8 + _rand01() * 4.2

var config := {
	"head_scale": 1.0,
	"eye_scale": 1.0,
	"body": Color(0.1, 0.09, 0.11),
	"overalls": Color(0.2, 0.4, 0.75),
	"hat": Color(0.75, 0.2, 0.18),
	"hat_enabled": true,
	"hat_style": "cap"
}

var _ink := Gfx.standard(Color(0.1, 0.09, 0.11), 0.55)
var _white := Gfx.standard(Color(0.97, 0.95, 0.9), 0.6)
var _black := Gfx.standard(Color(0.03, 0.03, 0.04), 0.45)
var _blue := Gfx.standard(Color(0.2, 0.4, 0.75), 0.75)
var _red := Gfx.standard(Color(0.75, 0.2, 0.18), 0.7)
var _brow := Gfx.standard(Color(0.32, 0.18, 0.1), 0.7)

# Flat, always-readable face materials.
var _eye_white := _flat(Color(1.0, 1.0, 1.0))
var _face_ink := _flat(Color(0.05, 0.04, 0.05))
var _brow_flat := _flat(Color(0.3, 0.17, 0.1))

func _flat(color: Color) -> StandardMaterial3D:
	var mat := StandardMaterial3D.new()
	mat.albedo_color = color
	mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	return mat

func _ready() -> void:
	_build()
	for key in _mouths:
		_mouth_base[key] = _mouths[key].scale
	set_expression("neutral")

func _sphere(parent: Node3D, mat: Material, pos: Vector3, scl: Vector3) -> MeshInstance3D:
	var mesh := SphereMesh.new()
	mesh.radius = 1.0
	mesh.height = 2.0
	mesh.radial_segments = 18
	mesh.rings = 9

	var mi := MeshInstance3D.new()
	mi.mesh = mesh
	mi.material_override = mat
	mi.position = pos
	mi.scale = scl
	parent.add_child(mi)
	return mi

func _joint(parent: Node3D, pos: Vector3) -> Node3D:
	var joint := Node3D.new()
	joint.position = pos
	parent.add_child(joint)
	return joint

func _limb(parent: Node3D, radius: float, length: float, mat: Material) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var capsule := CapsuleMesh.new()
	capsule.radius = radius
	capsule.height = length
	mi.mesh = capsule
	mi.position.y = -length / 2.0
	mi.material_override = mat
	parent.add_child(mi)
	return mi

func _build() -> void:
	_ink = Gfx.standard(config.body, 0.55)
	_blue = Gfx.standard(config.overalls, 0.75)
	_red = Gfx.standard(config.hat, 0.7)

	_hips = Node3D.new()
	_hips.position = Vector3(0, 1.02, 0)
	add_child(_hips)

	# Upper body rides on its own chest joint so the torso can twist and
	# lean independently from the planted legs.
	_chest = _joint(_hips, Vector3.ZERO)

	# Torso.
	var torso := MeshInstance3D.new()
	var torso_capsule := CapsuleMesh.new()
	torso_capsule.radius = 0.085
	torso_capsule.height = 0.86
	torso.mesh = torso_capsule
	torso.position.y = 0.43
	torso.material_override = _ink
	_chest.add_child(torso)
	_torso = torso

	# Overalls with straps.
	var overalls := MeshInstance3D.new()
	var overalls_box := BoxMesh.new()
	overalls_box.size = Vector3(0.34, 0.42, 0.24)
	overalls.mesh = overalls_box
	overalls.position = Vector3(0, 0.2, 0.02)
	overalls.material_override = _blue
	_chest.add_child(overalls)

	for side in [-1, 1]:
		var strap := MeshInstance3D.new()
		var strap_box := BoxMesh.new()
		strap_box.size = Vector3(0.05, 0.52, 0.05)
		strap.mesh = strap_box
		strap.position = Vector3(side * 0.09, 0.6, 0.1)
		strap.rotation.z = side * 0.12
		strap.material_override = _blue
		_chest.add_child(strap)

	# Neck and head.
	_head = _joint(_chest, Vector3(0, 0.94, 0))
	_head.scale = Vector3.ONE * float(config.head_scale)

	var neck := MeshInstance3D.new()
	var neck_mesh := CylinderMesh.new()
	neck_mesh.top_radius = 0.05
	neck_mesh.bottom_radius = 0.06
	neck_mesh.height = 0.16
	neck.mesh = neck_mesh
	neck.position.y = 0.02
	neck.material_override = _ink
	_head.add_child(neck)

	var head_mesh := _sphere(_head, _white, Vector3(0, 0.42, 0), Vector3(0.46, 0.46, 0.42))

	# Hat on its own pivot so it can lag behind head motion.
	_hat = _joint(_head, Vector3(0, 0.8, 0))
	_hat.visible = bool(config.hat_enabled) and str(config.hat_style) != "none"

	if str(config.hat_style) == "top":
		var crown := MeshInstance3D.new()
		var crown_mesh := CylinderMesh.new()
		crown_mesh.top_radius = 0.26
		crown_mesh.bottom_radius = 0.26
		crown_mesh.height = 0.5
		crown.mesh = crown_mesh
		crown.position = Vector3(0, 0.25, 0)
		crown.material_override = _red
		_hat.add_child(crown)

		var top_brim := MeshInstance3D.new()
		var top_brim_mesh := CylinderMesh.new()
		top_brim_mesh.top_radius = 0.38
		top_brim_mesh.bottom_radius = 0.38
		top_brim_mesh.height = 0.04
		top_brim.mesh = top_brim_mesh
		top_brim.material_override = _red
		_hat.add_child(top_brim)
	else:
		var cap := MeshInstance3D.new()
		var cap_mesh := CylinderMesh.new()
		cap_mesh.top_radius = 0.3
		cap_mesh.bottom_radius = 0.42
		cap_mesh.height = 0.2
		cap.mesh = cap_mesh
		cap.position = Vector3(0, 0.06, 0)
		cap.material_override = _red
		_hat.add_child(cap)

		var brim := MeshInstance3D.new()
		var brim_mesh := CylinderMesh.new()
		brim_mesh.top_radius = 0.34
		brim_mesh.bottom_radius = 0.34
		brim_mesh.height = 0.03
		brim.mesh = brim_mesh
		brim.position = Vector3(0, 0.0, 0.3)
		brim.scale = Vector3(1.0, 1.0, 0.72)
		brim.material_override = _red
		_hat.add_child(brim)

	# Eyes.
	for side in [-1, 1]:
		var eye := _sphere(_head, _eye_white, Vector3(side * 0.15, 0.5, 0.395), Vector3(0.115, 0.14, 0.075))
		var pupil := _sphere(_head, _face_ink, Vector3(side * 0.15, 0.49, 0.457), Vector3(0.055, 0.065, 0.032))
		_eyes.append({ "eye": eye, "pupil": pupil })

	# Brows.
	for side in [-1, 1]:
		var brow := MeshInstance3D.new()
		var brow_box := BoxMesh.new()
		brow_box.size = Vector3(0.2, 0.035, 0.04)
		brow.mesh = brow_box
		brow.position = Vector3(side * 0.17, 0.66, 0.4)
		brow.material_override = _brow_flat
		_head.add_child(brow)
		_brows.append({ "node": brow, "side": side })

	# Mouth shapes.
	var mouth_root := _joint(_head, Vector3(0, 0.21, 0.43))

	_mouths["smile"] = _mouth(mouth_root, Gfx.mouth_arc(0.13, PI * 0.55, 0.02))
	_mouths["frown"] = _mouth(mouth_root, Gfx.mouth_arc(0.13, PI * 0.55, 0.02))
	_mouths["frown"].rotation.z = PI

	var flat := MeshInstance3D.new()
	var flat_box := BoxMesh.new()
	flat_box.size = Vector3(0.18, 0.028, 0.02)
	flat.mesh = flat_box
	_mouths["flat"] = _mouth(mouth_root, flat.mesh)

	var o := _sphere(mouth_root, _black, Vector3(0, -0.01, 0), Vector3(0.055, 0.075, 0.025))
	_mouths["o"] = o

	var grin := _sphere(mouth_root, _black, Vector3(0, -0.02, 0), Vector3(0.15, 0.095, 0.025))
	_mouths["grin"] = grin

	# Arms.
	# Arms with shoulder joints (scapular response) and hand joints.
	_shoulder_l = _joint(_chest, Vector3(-0.26, 0.78, 0))
	_arm_l = _joint(_shoulder_l, Vector3.ZERO)
	_limb(_arm_l, 0.032, 0.42, _ink)
	_arm_l_fore = _joint(_arm_l, Vector3(0, -0.42, 0))
	_limb(_arm_l_fore, 0.03, 0.4, _ink)
	_hand_l = _joint(_arm_l_fore, Vector3(0, -0.42, 0))
	_sphere(_hand_l, _white, Vector3.ZERO, Vector3(0.06, 0.06, 0.06))

	_shoulder_r = _joint(_chest, Vector3(0.26, 0.78, 0))
	_arm_r = _joint(_shoulder_r, Vector3.ZERO)
	_limb(_arm_r, 0.032, 0.42, _ink)
	_arm_r_fore = _joint(_arm_r, Vector3(0, -0.42, 0))
	_limb(_arm_r_fore, 0.03, 0.4, _ink)
	_hand_r = _joint(_arm_r_fore, Vector3(0, -0.42, 0))
	_sphere(_hand_r, _white, Vector3.ZERO, Vector3(0.06, 0.06, 0.06))

	# Fingers: they curl around a held prop.
	for side in [-1, 1]:
		var hand: Node3D = _hand_l if side < 0 else _hand_r
		for i in 3:
			var finger := MeshInstance3D.new()
			var cap := CapsuleMesh.new()
			cap.radius = 0.012
			cap.height = 0.075
			finger.mesh = cap
			finger.material_override = _white
			finger.position = Vector3(0.0, -0.03, (i - 1) * 0.028)
			hand.add_child(finger)
			_fingers.append({ "node": finger, "side": side, "index": i })

	# Legs.
	_leg_l = _joint(_hips, Vector3(-0.11, 0.0, 0))
	_limb(_leg_l, 0.036, 0.48, _ink)
	_leg_l_shin = _joint(_leg_l, Vector3(0, -0.48, 0))
	_limb(_leg_l_shin, 0.033, 0.44, _ink)
	_foot_l = _joint(_leg_l_shin, Vector3(0, -0.46, 0))
	_sphere(_foot_l, _black, Vector3(0, 0, 0.07), Vector3(0.1, 0.05, 0.14))

	_leg_r = _joint(_hips, Vector3(0.11, 0.0, 0))
	_limb(_leg_r, 0.036, 0.48, _ink)
	_leg_r_shin = _joint(_leg_r, Vector3(0, -0.48, 0))
	_limb(_leg_r_shin, 0.033, 0.44, _ink)
	_foot_r = _joint(_leg_r_shin, Vector3(0, -0.46, 0))
	_sphere(_foot_r, _black, Vector3(0, 0, 0.07), Vector3(0.1, 0.05, 0.14))

func _mouth(parent: Node3D, mesh: Mesh) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.mesh = mesh
	mi.material_override = _face_ink
	mi.visible = false
	parent.add_child(mi)
	return mi

func set_expression(name: String) -> void:
	if name == _expression:
		return

	_expression = name
	# A strong expression earns a blink shortly after it lands.
	_reaction_blink = Acting.reaction_blink_delay(name)
	# Fast reactions snap, heavy emotions settle.
	_timing = Acting.timing_for(name)

	var preset: Dictionary = EXPRESSIONS.get(name, EXPRESSIONS["neutral"])

	_eye_target = float(preset.eye)
	_brow_target_angle = float(preset.brow_angle)
	_brow_target_lift = float(preset.brow_lift)
	_mouth_target = preset.mouth

	if _mouth_current == "":
		_mouth_current = _mouth_target
		for key in _mouths:
			_mouths[key].visible = key == _mouth_current
	else:
		# The mouth reacts after the eyes and brows.
		_mouth_timer = float(_timing.get("mouth", 0.10))

func update(time: float, delta: float) -> void:
	var walk := clampf(state.walk, 0.0, 1.0)

	# Distance-driven cycle: no root motion, no gait change.
	var gait_u := Gait.phase(travel)
	_walk_phase = gait_u * TAU
	var gait := Gait.pelvis(gait_u)

	var bob: float = float(gait.bob) * walk

	# --- always-alive layer: irregular, seeded, never a plain sine loop ---
	var breath := sin(time * TAU / 3.4) * (0.8 + 0.2 * _noise(time * 0.13, 5.5))
	var weight := _noise(time * 0.18, 3.1) * 0.8

	# Reaction blink: the face answers the expression change.
	if _reaction_blink > 0.0:
		_reaction_blink -= delta
		if _reaction_blink <= 0.0:
			_force_blink = true

	_blink_timer -= delta
	if _force_blink and _blink_phase < 0.0:
		_force_blink = false
		_blink_phase = 0.0
	if _blink_timer <= 0.0 and _blink_phase < 0.0:
		_blink_phase = 0.0
	if _blink_phase >= 0.0:
		_blink_phase += delta / 0.16
		if _blink_phase >= 1.0:
			_blink_phase = -1.0
			_blink_timer = _next_blink()
			if _rand01() < 0.3:
				_blink_timer = 0.22

	var blink := 0.0
	if _blink_phase >= 0.0:
		blink = sin(PI * clampf(_blink_phase, 0.0, 1.0))

	# --- emotional posture: one state drives the whole body ---
	var emo := _emotion_targets(_expression)
	_emo_chest = _damp(_emo_chest, emo.chest, 4.0, delta)
	_emo_knee = _damp(_emo_knee, emo.knee, 4.0, delta)
	_emo_hip = _damp(_emo_hip, emo.hip, 4.0, delta)
	_emo_arm = _damp(_emo_arm, emo.arm, 4.0, delta)
	_emo_head = _damp(_emo_head, emo.head, 4.0, delta)

	# --- root / weight (legs stay planted) ---
	# Sitting drops the hips exactly onto the seat plane.
	var sit_drop: float = 1.02 - (SEAT_HEIGHT + SEAT_HIP_OFFSET)
	_hips.position.y = 1.02 + bob + state.bounce * absf(sin(time * 5.0)) * 0.05 + breath * 0.007 - state.startle * 0.05 + state.jump * 0.24 + state.reach * 0.02 + _emo_hip - state.sit * sit_drop
	_hips.position.x = weight * 0.012
	_hips.position.z = -state.sit * 0.2
	_hips.rotation.z = gait.roll * walk + weight * 0.015
	_hips.rotation.x = 0.0
	_hips.rotation.y = gait.yaw * walk + weight * 0.01

	# --- chest leads the body, head leads the chest ---
	# The chest counter-rotates against the pelvis - shoulders stay quiet.
	_chest.rotation.y = _damp(_chest.rotation.y, state.twist + state.look_x * 0.08 - gait.yaw * 0.7 * walk, 5.0, delta)
	_chest.rotation.x = _damp(_chest.rotation.x, state.lean - state.startle * 0.14 - state.laugh * 0.06 + _emo_chest - state.sit * 0.10, 7.0, delta)
	_chest.rotation.z = _damp(_chest.rotation.z, weight * 0.015, 6.0, delta)
	_chest.position.y = breath * 0.004
	_torso.scale.y = 1.0 + breath * 0.015

	# --- head: slowest to settle, always micro-moving ---
	var pitch_target: float = -state.look_y * 0.25 - state.laugh * 0.25 - state.startle * 0.1 + _emo_head
	pitch_target += _noise(time * 0.7, 7.7) * 0.02 + _noise(time * 1.5, 2.2) * 0.01 - breath * 0.008

	# Eyes lead, head follows part of the way.
	var gaze_local := Vector3.ZERO
	if gaze_target != Vector3.ZERO:
		gaze_local = _head.global_basis.inverse() * (gaze_target - eye_point())
		pitch_target += clampf(-gaze_local.y * 0.30, -0.30, 0.30)
	var yaw_target: float = float(state.look_x) + clampf(gaze_local.x * 0.45, -0.45, 0.45)
	_head_yaw = _spring(_sp_head_yaw, yaw_target, 150.0, 11.0, delta)
	_head_pitch = _spring(_sp_head_pitch, pitch_target, 170.0, 12.0, delta)
	_head.rotation.y = _head_yaw + _noise(time * 0.45, 4.4) * 0.015
	_head.rotation.x = _head_pitch
	_head.rotation.z = _noise(time * 0.9, 8.8) * 0.02 + state.laugh * 0.1 + weight * 0.012 + state.startle * sin(time * 31.0) * 0.012

	# --- hat secondary motion: lags the head, then settles ---
	var head_now := Vector3(_head.rotation.x, _head.rotation.y, _head.rotation.z)
	var head_vel := (head_now - _prev_head) / maxf(delta, 0.0001)
	_prev_head = head_now
	_hat_vel.x += (-_hat_rot.x * 70.0 - head_vel.x * 1.5) * delta
	_hat_vel.y += (-_hat_rot.y * 70.0 - head_vel.y * 1.5) * delta
	_hat_vel *= exp(-9.0 * delta)
	_hat_rot += _hat_vel * delta
	_hat_rot.x = clampf(_hat_rot.x, -0.3, 0.3)
	_hat_rot.y = clampf(_hat_rot.y, -0.3, 0.3)
	_hat.rotation.x = _hat_rot.x
	_hat.rotation.z = _hat_rot.y

	# --- eyes lead the head ---
	var eye_target := Vector2(state.eye_x + state.look_x * 0.12, state.eye_y + state.look_y * 0.12)
	# Gaze at a real world point (a held prop, the camera) beats abstract look values.
	if gaze_target != Vector3.ZERO:
		var local := _head.global_basis.inverse() * (gaze_target - eye_point())
		eye_target = eye_target.lerp(Acting.to_eye(local), 0.75)
	var drift := maxf(0.0, 1.0 - absf(state.eye_x) - absf(state.eye_y))
	eye_target += Vector2(_noise(time * 0.5, 9.1), _noise(time * 0.4, 6.2)) * 0.06 * drift
	_eye_look.x = _damp(_eye_look.x, eye_target.x, 20.0, delta)
	_eye_look.y = _damp(_eye_look.y, eye_target.y, 20.0, delta)
	_eye_factor = _damp(_eye_factor, _eye_target, float(_timing.get("eye", 14.0)), delta)

	# --- legs ---
	# When the feet must stay on the ground (walk / sit), solve the legs
	# instead of swinging them by hand. A slight walk crouch keeps the
	# stride reachable.
	if walk > 0.01 or state.sit > 0.01:
		# Drop the hips just enough that the stride stays inside the leg's reach.
		var stride_max := Gait.STEP_LENGTH * Gait.STANCE_RATIO
		var max_h := sqrt(maxf(0.01, (THIGH_LEN + SHIN_LEN) * (THIGH_LEN + SHIN_LEN) - stride_max * stride_max)) - 0.01
		_hips.position.y = minf(_hips.position.y, max_h)
		var hip_h := _hips.position.y
		_plant_leg(_leg_l, _leg_l_shin, _foot_l, hip_h, gait_u, -1, walk, state.sit)
		_plant_leg(_leg_r, _leg_r_shin, _foot_r, hip_h, gait_u, 1, walk, state.sit)
		# Weight shifts over the stance foot.
		_hips.position.x += sin(_walk_phase) * 0.02 * walk
	else:
		_leg_l.rotation.x = sin(_walk_phase) * 0.55 * walk + state.jump * 0.35 - state.startle * 0.08 + state.sit * 1.15
		_leg_r.rotation.x = sin(_walk_phase + PI) * 0.55 * walk + state.jump * 0.35 - state.startle * 0.08 + state.sit * 1.15
		_leg_l_shin.rotation.x = maxf(0.0, -sin(_walk_phase)) * 0.7 * walk + state.jump * 0.45 + _emo_knee + state.startle * 0.12 - state.sit * 1.35
		_leg_r_shin.rotation.x = maxf(0.0, -sin(_walk_phase + PI)) * 0.7 * walk + state.jump * 0.45 + _emo_knee + state.startle * 0.12 - state.sit * 1.35
		# Feet stay closer to level than the shin.
		_foot_l.rotation.x = -(_leg_l.rotation.x + _leg_l_shin.rotation.x) * 0.6
		_foot_r.rotation.x = -(_leg_r.rotation.x + _leg_r_shin.rotation.x) * 0.6

	_leg_l.rotation.z = weight * 0.02
	_leg_r.rotation.z = weight * 0.02

	# --- arms: opposite the same-side leg, damped so they lag and settle ---
	var swing_l := Gait.arm_swing(gait_u, -1) * walk
	var swing_r := Gait.arm_swing(gait_u, 1) * walk

	_arm_l.rotation.x = _damp(_arm_l.rotation.x, swing_l - state.laugh * 0.5 - state.startle * 0.15 - state.hold * 0.3, 12.0, delta)
	_arm_l.rotation.z = _damp(_arm_l.rotation.z, -0.12 - state.shrug * 0.5 - state.startle * 1.15 - _emo_arm - state.hold * 0.05 + _noise(time * 0.35, 11.0) * 0.03, 10.0, delta)
	_arm_l_fore.rotation.z = _damp(_arm_l_fore.rotation.z, -state.shrug * 1.3 + state.laugh * 1.1 + state.startle * 1.4 - state.hold * 1.1, 9.0, delta)

	# view_phone lifts the hand toward the face so the screen is readable.
	_arm_r.rotation.x = _damp(_arm_r.rotation.x, swing_r - state.point * 1.35 - state.wave * 0.3 - state.laugh * 0.5 - state.startle * 0.15 - state.reach * 0.1 - state.hold * 0.35 - state.view * 0.55, 12.0, delta)
	_arm_r.rotation.z = _damp(_arm_r.rotation.z, 0.12 + state.wave * 2.3 + state.shrug * 0.5 + state.startle * 1.15 + state.reach * 2.9 - state.hold * 0.1 + state.view * 0.30 + _emo_arm + _noise(time * 0.4, 12.0) * 0.03, 10.0, delta)
	_arm_r_fore.rotation.z = _damp(_arm_r_fore.rotation.z, state.wave * (0.3 + sin(time * 11.0) * 0.45) + state.shrug * 1.3 - state.laugh * 1.1 - state.startle * 1.4 - state.reach * 0.2 + state.hold * (1.45 + sin(time * 7.0) * 0.07) + state.view * 1.05, 9.0, delta)

	# Shoulders respond to the arms; hands settle after the forearms.
	_shoulder_l.rotation.z = _damp(_shoulder_l.rotation.z, _arm_l.rotation.z * 0.22, 10.0, delta)
	_shoulder_r.rotation.z = _damp(_shoulder_r.rotation.z, _arm_r.rotation.z * 0.22, 10.0, delta)
	_shoulder_l.rotation.x = _damp(_shoulder_l.rotation.x, _arm_l.rotation.x * 0.18, 10.0, delta)
	_shoulder_r.rotation.x = _damp(_shoulder_r.rotation.x, _arm_r.rotation.x * 0.18, 10.0, delta)

	_hand_l.rotation.z = _damp(_hand_l.rotation.z, -_arm_l_fore.rotation.z * 0.45, 8.0, delta)
	_hand_r.rotation.z = _damp(_hand_r.rotation.z, -_arm_r_fore.rotation.z * 0.45 + state.hold * 0.3, 8.0, delta)

	# Fingers curl toward the palm while something is held - staggered,
	# so the hand closes like a hand.
	for f in _fingers:
		var node: Node3D = f.node
		node.rotation.z = -float(f.side) * Acting.finger_curl(grip_amount, int(f.index), int(f.side))

	# --- face: asymmetric brows, delayed mouth, blink ---
	var brow_rate := float(_timing.get("brow", 8.0))
	_brow_l = _damp(_brow_l, _brow_target_angle, brow_rate, delta)
	_brow_r = _damp(_brow_r, _brow_target_angle * 1.15, brow_rate * 1.35, delta)
	_brow_lift = _damp(_brow_lift, _brow_target_lift, brow_rate, delta)

	# Micro-expressions: seeded, damped, never frozen.
	_micro_timer -= delta
	if _micro_timer <= 0.0:
		_micro_timer = 1.6 + _rand01() * 2.4
		_micro = Acting.micro_offsets(_rand01() * 100.0)
	_micro = _micro.lerp(Vector2.ZERO, 1.0 - exp(-3.0 * delta))

	for brow in _brows:
		var node: Node3D = brow.node
		var side: int = brow.side
		var angle: float = _brow_l if side < 0 else _brow_r
		node.rotation.z = side * -angle
		node.position.y = 0.66 + _brow_lift + _micro.x + (0.005 if side > 0 else 0.0)

	_mouth_timer -= delta
	if _mouth_timer <= 0.0 and _mouth_current != _mouth_target:
		_mouth_current = _mouth_target
		for key in _mouths:
			_mouths[key].visible = key == _mouth_current

	_mouth_scale = _damp(_mouth_scale, 1.0 + state.startle * 0.3, 10.0, delta)
	var mouth_node := _mouths.get(_mouth_current) as MeshInstance3D
	if mouth_node:
		var base: Vector3 = _mouth_base.get(_mouth_current, Vector3.ONE)
		mouth_node.scale = base * (_mouth_scale + _micro.y)

	var eye_open := _eye_factor * (1.0 - blink * 0.92)

	for entry in _eyes:
		var eye: MeshInstance3D = entry.eye
		var pupil: MeshInstance3D = entry.pupil

		eye.scale = Vector3(0.115, 0.14 * eye_open, 0.075) * float(config.eye_scale)
		pupil.scale = Vector3(0.05, 0.06 * eye_open, 0.032) * float(config.eye_scale)
		pupil.position.x = eye.position.x + clampf(_eye_look.x * 0.03, -0.04, 0.04)
		pupil.position.y = 0.49 + clampf(_eye_look.y * 0.02, -0.025, 0.025)

	# The hand target (if any) blends over the authored arm pose.
	_solve_arm(delta)

func _hash(n: float) -> float:
	return fmod(absf(sin(n * 12.9898) * 43758.5453), 1.0)

# Smooth value noise: irregular, deterministic, no wall-clock randomness.
func _noise(t: float, seed_offset: float) -> float:
	var i := floorf(t)
	var f := t - i
	var u := f * f * (3.0 - 2.0 * f)
	return lerpf(_hash(i + seed_offset), _hash(i + 1.0 + seed_offset), u) * 2.0 - 1.0

func blink_now() -> void:
	_force_blink = true

# One emotional state feeds the face and the whole posture.
func _emotion_targets(name: String) -> Dictionary:
	match name:
		"surprised":
			return { "chest": -0.07, "knee": 0.16, "hip": -0.025, "arm": 0.12, "head": -0.06 }
		"happy", "laugh", "excited":
			return { "chest": 0.02, "knee": 0.03, "hip": 0.008, "arm": 0.05, "head": -0.02 }
		"sad":
			return { "chest": 0.08, "knee": 0.06, "hip": -0.02, "arm": -0.04, "head": 0.1 }
		"confused":
			return { "chest": 0.0, "knee": 0.04, "hip": 0.0, "arm": 0.03, "head": 0.02 }
		"angry":
			return { "chest": -0.03, "knee": 0.05, "hip": -0.01, "arm": 0.08, "head": 0.03 }
		"fear":
			return { "chest": -0.05, "knee": 0.2, "hip": -0.03, "arm": 0.15, "head": -0.04 }
		"frustrated":
			return { "chest": 0.04, "knee": 0.05, "hip": -0.01, "arm": 0.1, "head": 0.04 }
		"thinking":
			return { "chest": 0.02, "knee": 0.03, "hip": 0.0, "arm": -0.02, "head": 0.05 }
		_:
			return { "chest": 0.0, "knee": 0.025, "hip": 0.0, "arm": 0.0, "head": 0.0 }

# One planted leg: the gait owns stride, lift and heel-toe.
func _plant_leg(leg: Node3D, shin: Node3D, foot: Node3D, hip_h: float, u: float, side: int, walk: float, sit: float) -> void:
	var target := Gait.foot_target(u, side)
	var variation := Gait.step_scale(travel)
	# Seated: feet well forward so the thighs read as horizontal.
	var foot_z := float(target.z) * variation * walk + sit * 0.32
	var foot_y := float(target.y) * variation * walk * (1.0 - sit)
	var angles: Vector2 = LegIK.solve(hip_h, foot_y, foot_z, THIGH_LEN, SHIN_LEN)
	leg.rotation.x = angles.x
	shin.rotation.x = angles.y
	foot.rotation.x = -(angles.x + angles.y) + float(target.roll) * walk

# Two-bone solve for the right arm, blended over the authored pose.
# The weight eases in on grip and out on release - no snap.
func _solve_arm(delta: float) -> void:
	if arm_target != Vector3.ZERO:
		_arm_hold = arm_target
	var desired := 1.0 if arm_target != Vector3.ZERO else 0.0
	_arm_weight = Acting.approach(_arm_weight, desired, 4.0, delta)
	if _arm_weight <= 0.01 or _arm_hold == Vector3.ZERO:
		return

	var shoulder := _shoulder_r.global_position
	var pole := arm_pole
	if pole == Vector3.ZERO:
		pole = shoulder + global_basis * Vector3(0.45, -0.9, 0.25)
	var solved := ArmIK.solve(shoulder, _arm_hold, 0.42, 0.42, pole)
	_blend_aim(_arm_r, shoulder, solved["elbow"], _arm_weight)
	_blend_aim(_arm_r_fore, solved["elbow"], solved["hand"], _arm_weight)

# Point a limb (which extends along -Y) toward a target, blended by weight.
func _blend_aim(node: Node3D, from: Vector3, to: Vector3, weight: float) -> void:
	var direction := to - from
	if direction.length() < 0.001:
		return
	var q := Quaternion(Vector3.DOWN, direction.normalized())
	var solved := Transform3D(Basis(q), from)
	node.global_transform = node.global_transform.interpolate_with(solved, clampf(weight, 0.0, 1.0))

# Where a held prop attaches.
func grip_point() -> Node3D:
	return _hand_r

# Where the eyes are, in world space - the target a held screen should face.
func eye_point() -> Vector3:
	return _head.global_position + _head.global_basis * Vector3(0.0, 0.5, 0.395)

# Where the mouth is - the anchor for drinking / eating props.
func mouth_point() -> Vector3:
	return _head.global_position + _head.global_basis * Vector3(0.0, 0.21, 0.43)
