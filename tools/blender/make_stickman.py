"""Headless Blender asset: rigged stickman with Idle and Walk actions -> GLB.

Run:
  blender --background --python tools/blender/make_stickman.py
"""

import math
import os

import bpy
from mathutils import Euler, Vector

OUT = os.path.join(
    os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),
    "godot", "3d", "STICK MAN", "TEST PROJECT", "assets", "characters", "blender_stickman.glb",
)

# ---------------------------------------------------------------- clean scene
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 30

# ---------------------------------------------------------------- armature
arm_data = bpy.data.armatures.new("StickRig")
arm = bpy.data.objects.new("StickRig", arm_data)
bpy.context.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm

bpy.ops.object.mode_set(mode="EDIT")
eb = arm_data.edit_bones


def bone(name, head, tail, parent=None):
    b = eb.new(name)
    b.head = Vector(head)
    b.tail = Vector(tail)
    if parent:
        b.parent = eb[parent]
    return b


bone("hips", (0, 0, 1.0), (0, 0, 1.15))
bone("spine", (0, 0, 1.15), (0, 0, 1.65), "hips")
bone("head", (0, 0, 1.65), (0, 0, 2.05), "spine")
bone("upper_arm.L", (-0.18, 0, 1.6), (-0.42, 0, 1.38), "spine")
bone("forearm.L", (-0.42, 0, 1.38), (-0.6, 0, 1.14), "upper_arm.L")
bone("upper_arm.R", (0.18, 0, 1.6), (0.42, 0, 1.38), "spine")
bone("forearm.R", (0.42, 0, 1.38), (0.6, 0, 1.14), "upper_arm.R")
bone("thigh.L", (-0.1, 0, 1.0), (-0.12, 0, 0.55), "hips")
bone("shin.L", (-0.12, 0, 0.55), (-0.12, 0, 0.1), "thigh.L")
bone("thigh.R", (0.1, 0, 1.0), (0.12, 0, 0.55), "hips")
bone("shin.R", (0.12, 0, 0.55), (0.12, 0, 0.1), "thigh.R")

bpy.ops.object.mode_set(mode="OBJECT")

# ---------------------------------------------------------------- mesh parts
parts = []


def _group(ob, name):
    vg = ob.vertex_groups.new(name=name)
    vg.add(range(len(ob.data.vertices)), 1.0, "REPLACE")
    parts.append(ob)


def cyl(name, a, b, r, gname):
    a, b = Vector(a), Vector(b)
    vec = b - a
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=vec.length, location=(a + b) / 2, vertices=12)
    ob = bpy.context.object
    ob.name = name
    ob.rotation_mode = "QUATERNION"
    ob.rotation_quaternion = vec.to_track_quat("Z", "Y")
    _group(ob, gname)


def ball(name, pos, r, gname):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=pos, segments=16, ring_count=10)
    ob = bpy.context.object
    ob.name = name
    _group(ob, gname)


# Head, torso.
ball("skull", (0, 0, 1.86), 0.22, "head")
cyl("torso", (0, 0, 1.12), (0, 0, 1.66), 0.06, "spine")

# Arms.
cyl("uarm_l", (-0.18, 0, 1.6), (-0.42, 0, 1.38), 0.035, "upper_arm.L")
cyl("farm_l", (-0.42, 0, 1.38), (-0.6, 0, 1.14), 0.03, "forearm.L")
cyl("uarm_r", (0.18, 0, 1.6), (0.42, 0, 1.38), 0.035, "upper_arm.R")
cyl("farm_r", (0.42, 0, 1.38), (0.6, 0, 1.14), 0.03, "forearm.R")

# Legs.
cyl("thigh_l", (-0.1, 0, 1.0), (-0.12, 0, 0.55), 0.04, "thigh.L")
cyl("shin_l", (-0.12, 0, 0.55), (-0.12, 0, 0.1), 0.035, "shin.L")
cyl("thigh_r", (0.1, 0, 1.0), (0.12, 0, 0.55), 0.04, "thigh.R")
cyl("shin_r", (0.12, 0, 0.55), (0.12, 0, 0.1), 0.035, "shin.R")

# ---------------------------------------------------------------- join + skin
bpy.ops.object.select_all(action="DESELECT")
for p in parts:
    p.select_set(True)
bpy.context.view_layer.objects.active = parts[0]
bpy.ops.object.join()
body = bpy.context.object
body.name = "StickBody"

mod = body.modifiers.new("Armature", "ARMATURE")
mod.object = arm
body.parent = arm

# ---------------------------------------------------------------- actions
def make_action(name, keys):
    arm.animation_data_create()
    action = bpy.data.actions.new(name)
    arm.animation_data.action = action

    for frame, poses in keys:
        for bname, rot in poses.items():
            pb = arm.pose.bones[bname]
            pb.rotation_mode = "XYZ"
            pb.rotation_euler = Euler(rot, "XYZ")
            pb.keyframe_insert("rotation_euler", frame=frame)

    action.use_fake_user = True
    return action


walk = make_action("Walk", [
    (1, {"thigh.L": (0.55, 0, 0), "shin.L": (-0.15, 0, 0), "thigh.R": (-0.55, 0, 0), "shin.R": (-0.1, 0, 0),
         "upper_arm.L": (-0.45, 0, 0), "upper_arm.R": (0.45, 0, 0), "spine": (0.05, 0, 0)}),
    (8, {"thigh.L": (0.0, 0, 0), "shin.L": (-0.5, 0, 0), "thigh.R": (0.0, 0, 0), "shin.R": (0.0, 0, 0),
         "upper_arm.L": (0.0, 0, 0), "upper_arm.R": (0.0, 0, 0), "spine": (0.08, 0, 0)}),
    (15, {"thigh.L": (-0.55, 0, 0), "shin.L": (-0.1, 0, 0), "thigh.R": (0.55, 0, 0), "shin.R": (-0.15, 0, 0),
          "upper_arm.L": (0.45, 0, 0), "upper_arm.R": (-0.45, 0, 0), "spine": (0.05, 0, 0)}),
    (22, {"thigh.L": (0.0, 0, 0), "shin.L": (0.0, 0, 0), "thigh.R": (0.0, 0, 0), "shin.R": (-0.5, 0, 0),
          "upper_arm.L": (0.0, 0, 0), "upper_arm.R": (0.0, 0, 0), "spine": (0.08, 0, 0)}),
    (30, {"thigh.L": (0.55, 0, 0), "shin.L": (-0.15, 0, 0), "thigh.R": (-0.55, 0, 0), "shin.R": (-0.1, 0, 0),
          "upper_arm.L": (-0.45, 0, 0), "upper_arm.R": (0.45, 0, 0), "spine": (0.05, 0, 0)}),
])

idle = make_action("Idle", [
    (1, {"spine": (0.0, 0, 0), "head": (0.0, 0, 0), "upper_arm.L": (0.0, 0, 0.08), "upper_arm.R": (0.0, 0, -0.08)}),
    (20, {"spine": (0.03, 0, 0), "head": (-0.04, 0, 0.03), "upper_arm.L": (0.05, 0, 0.08), "upper_arm.R": (-0.05, 0, -0.08)}),
    (40, {"spine": (0.0, 0, 0), "head": (0.0, 0, 0), "upper_arm.L": (0.0, 0, 0.08), "upper_arm.R": (0.0, 0, -0.08)}),
])

# Stash both actions in NLA tracks so the glTF exporter emits both clips.
arm.animation_data.action = None
for act in (idle, walk):
    track = arm.animation_data.nla_tracks.new()
    track.name = act.name
    track.strips.new(act.name, 1, act)
    track.mute = True

# Turn the character to a 3/4 view so a front camera can read the walk.
arm.rotation_euler = (0.0, 0.0, math.radians(-60))

# ---------------------------------------------------------------- export
os.makedirs(os.path.dirname(OUT), exist_ok=True)
bpy.ops.export_scene.gltf(
    filepath=OUT,
    export_format="GLB",
    export_animations=True,
    export_animation_mode="NLA_TRACKS",
    export_yup=True,
)
print("EXPORTED:", OUT)
