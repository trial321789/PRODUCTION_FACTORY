"""Headless Blender: voxel/block cartoon boy with a humanoid rig, facial shape
keys and reusable actions -> .blend + GLB.

Run:
  blender --background --python tools/blender/make_boy.py
"""

import math
import os

import bpy
from mathutils import Euler, Vector

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ASSET_DIR = os.path.join(ROOT, "ASSETS_LIBRARY", "characters", "3d", "boy")
OUT_BLEND = os.path.join(ASSET_DIR, "boy.blend")
OUT_GLB = os.path.join(ROOT, "godot", "3d", "STICK MAN", "TEST PROJECT", "assets", "characters", "boy.glb")

os.makedirs(ASSET_DIR, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.render.fps = 30


def mat(name, color, rough=0.65):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = rough
    return m


SKIN = mat("Skin", (0.98, 0.77, 0.62))
HAIR = mat("Hair", (0.3, 0.16, 0.08))
IRIS = mat("Iris", (0.35, 0.2, 0.09))
PUPIL = mat("Pupil", (0.03, 0.02, 0.02))
WHITE = mat("EyeWhite", (0.98, 0.97, 0.95))
HOODIE = mat("Hoodie", (0.78, 0.09, 0.11))
SHIRT = mat("Shirt", (0.96, 0.95, 0.93))
JEANS = mat("Jeans", (0.17, 0.29, 0.5))
SHOE = mat("Shoe", (0.8, 0.1, 0.12))
SOLE = mat("Sole", (0.95, 0.94, 0.92))
MOUTH = mat("Mouth", (0.42, 0.12, 0.12))
BROW = mat("Brow", (0.24, 0.13, 0.06))

# ---------------------------------------------------------------- armature
J = {
    "hips": (0, 0, 0.78), "spine": (0, 0, 0.9), "chest": (0, 0, 1.05),
    "neck": (0, 0, 1.26), "head": (0, 0, 1.34), "head_top": (0, 0, 1.7),
}
for s, sign in (("L", -1), ("R", 1)):
    J[f"shoulder.{s}"] = (sign * 0.19, 0, 1.18)
    J[f"elbow.{s}"] = (sign * 0.245, 0, 1.0)
    J[f"wrist.{s}"] = (sign * 0.245, 0, 0.78)
    J[f"hand.{s}"] = (sign * 0.245, 0, 0.68)
    J[f"thigh.{s}"] = (sign * 0.1, 0, 0.78)
    J[f"knee.{s}"] = (sign * 0.1, 0, 0.42)
    J[f"ankle.{s}"] = (sign * 0.1, 0, 0.1)
    J[f"foot.{s}"] = (sign * 0.1, -0.14, 0.05)

arm_data = bpy.data.armatures.new("VoxelRig")
arm = bpy.data.objects.new("VoxelRig", arm_data)
bpy.context.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm
bpy.ops.object.mode_set(mode="EDIT")
eb = arm_data.edit_bones


def bone(name, head, tail, parent=None):
    b = eb.new(name)
    b.head = tuple(head)
    b.tail = tuple(tail)
    if parent:
        b.parent = eb[parent]
    return b


bone("root", (0, 0, 0), (0, 0, 0.2))
bone("hips", J["hips"], J["spine"], "root")
bone("spine", J["spine"], J["chest"], "hips")
bone("chest", J["chest"], J["neck"], "spine")
bone("neck", J["neck"], J["head"], "chest")
bone("head", J["head"], J["head_top"], "neck")

for s in ("L", "R"):
    bone(f"upper_arm.{s}", J[f"shoulder.{s}"], J[f"elbow.{s}"], "chest")
    bone(f"forearm.{s}", J[f"elbow.{s}"], J[f"wrist.{s}"], f"upper_arm.{s}")
    bone(f"hand.{s}", J[f"wrist.{s}"], J[f"hand.{s}"], f"forearm.{s}")
    bone(f"thigh.{s}", J[f"thigh.{s}"], J[f"knee.{s}"], "hips")
    bone(f"shin.{s}", J[f"knee.{s}"], J[f"ankle.{s}"], f"thigh.{s}")
    bone(f"foot.{s}", J[f"ankle.{s}"], J[f"foot.{s}"], f"shin.{s}")

bpy.ops.object.mode_set(mode="OBJECT")

# ---------------------------------------------------------------- parts
parts = []


def block(name, pos, size, bone_name, material):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=pos)
    ob = bpy.context.object
    ob.name = name
    ob.scale = size
    ob.data.materials.append(material)

    vg = ob.vertex_groups.new(name=bone_name)
    vg.add(range(len(ob.data.vertices)), 1.0, "REPLACE")
    mod = ob.modifiers.new("Armature", "ARMATURE")
    mod.object = arm
    parts.append(ob)
    return ob


# Head + face.
block("Head", (0, 0, 1.52), (0.34, 0.32, 0.32), "head", SKIN)
block("Neck", (0, 0, 1.3), (0.12, 0.12, 0.1), "neck", SKIN)

# Hair: layered blocks.
block("Hair", (0, 0.01, 1.7), (0.38, 0.36, 0.12), "head", HAIR)
block("HairBack", (0, 0.16, 1.56), (0.38, 0.1, 0.22), "head", HAIR)
block("HairSide.L", (-0.18, 0.02, 1.6), (0.06, 0.32, 0.2), "head", HAIR)
block("HairSide.R", (0.18, 0.02, 1.6), (0.06, 0.32, 0.2), "head", HAIR)
block("HairFringe.L", (-0.11, -0.15, 1.66), (0.14, 0.06, 0.1), "head", HAIR)
block("HairFringe.R", (0.11, -0.15, 1.66), (0.14, 0.06, 0.1), "head", HAIR)
block("HairTuft", (0.04, -0.1, 1.74), (0.16, 0.14, 0.08), "head", HAIR)

for s, sign in (("L", -1), ("R", 1)):
    block(f"Eye.{s}", (sign * 0.08, -0.165, 1.52), (0.09, 0.02, 0.09), "head", WHITE)
    block(f"Pupil.{s}", (sign * 0.08, -0.172, 1.52), (0.04, 0.02, 0.05), "head", PUPIL)
    block(f"Brow.{s}", (sign * 0.08, -0.17, 1.61), (0.1, 0.02, 0.025), "head", BROW)

block("Nose", (0, -0.17, 1.47), (0.04, 0.03, 0.03), "head", SKIN)
block("Mouth", (0, -0.17, 1.41), (0.1, 0.02, 0.03), "head", MOUTH)

# Torso / hoodie.
block("Hoodie", (0, 0, 1.05), (0.4, 0.24, 0.36), "chest", HOODIE)
block("Shirt", (0, -0.125, 1.04), (0.18, 0.02, 0.28), "chest", SHIRT)
block("Hood", (0, 0.13, 1.24), (0.3, 0.12, 0.1), "chest", HOODIE)
block("Drawstring.L", (-0.05, -0.13, 0.98), (0.015, 0.015, 0.1), "chest", SHIRT)
block("Drawstring.R", (0.05, -0.13, 0.98), (0.015, 0.015, 0.1), "chest", SHIRT)

for s, sign in (("L", -1), ("R", 1)):
    block(f"UpperArm.{s}", (sign * 0.245, 0, 1.1), (0.11, 0.13, 0.24), f"upper_arm.{s}", HOODIE)
    block(f"Forearm.{s}", (sign * 0.245, 0, 0.87), (0.1, 0.11, 0.22), f"forearm.{s}", HOODIE)
    block(f"Hand.{s}", (sign * 0.245, 0, 0.71), (0.09, 0.1, 0.12), f"hand.{s}", SKIN)

# Jeans + shoes.
block("Jeans.Waist", (0, 0, 0.76), (0.38, 0.22, 0.16), "hips", JEANS)
for s, sign in (("L", -1), ("R", 1)):
    block(f"Thigh.{s}", (sign * 0.1, 0, 0.6), (0.14, 0.16, 0.34), f"thigh.{s}", JEANS)
    block(f"Shin.{s}", (sign * 0.1, 0, 0.26), (0.12, 0.14, 0.3), f"shin.{s}", JEANS)
    block(f"Shoe.{s}", (sign * 0.1, -0.04, 0.07), (0.16, 0.28, 0.12), f"foot.{s}", SHOE)
    block(f"Sole.{s}", (sign * 0.1, -0.04, 0.015), (0.165, 0.29, 0.03), f"foot.{s}", SOLE)

# Joint covers: overlapping blocks so rotation never opens a gap.
for s, sign in (("L", -1), ("R", 1)):
    block(f"ShoulderJoint.{s}", (sign * 0.245, 0, 1.17), (0.13, 0.14, 0.12), f"upper_arm.{s}", HOODIE)
    block(f"ElbowJoint.{s}", (sign * 0.245, 0, 0.99), (0.115, 0.125, 0.1), f"forearm.{s}", HOODIE)
    block(f"WristJoint.{s}", (sign * 0.245, 0, 0.79), (0.1, 0.11, 0.08), f"hand.{s}", SKIN)
    block(f"HipJoint.{s}", (sign * 0.1, 0, 0.78), (0.14, 0.16, 0.12), f"thigh.{s}", JEANS)
    block(f"KneeJoint.{s}", (sign * 0.1, 0, 0.42), (0.13, 0.15, 0.1), f"shin.{s}", JEANS)
    block(f"AnkleJoint.{s}", (sign * 0.1, 0, 0.11), (0.13, 0.14, 0.08), f"foot.{s}", JEANS)

# ---------------------------------------------------------------- shape keys
def add_keys(ob, keys):
    ob.shape_key_add(name="Basis", from_mix=False)
    for key_name, fn in keys.items():
        kb = ob.shape_key_add(name=key_name, from_mix=False)
        for i, pt in enumerate(kb.data):
            pt.co = fn(pt.co)


for s, sign in (("L", -1), ("R", 1)):
    add_keys(bpy.data.objects[f"Eye.{s}"], {
        "Blink": lambda co: Vector((co.x, co.y, co.z * 0.1)),
        "Wide": lambda co: Vector((co.x * 1.1, co.y, co.z * 1.15)),
    })
    add_keys(bpy.data.objects[f"Pupil.{s}"], {
        "Blink": lambda co: Vector((co.x, co.y, co.z * 0.1)),
    })
    add_keys(bpy.data.objects[f"Brow.{s}"], {
        "Up": lambda co: co + Vector((0, 0, 0.03)),
        "Down": lambda co: co + Vector((0, 0, -0.025)),
        "Angry": lambda co: co + Vector((0, 0, -0.03)),
    })

add_keys(bpy.data.objects["Mouth"], {
    "Smile": lambda co: Vector((co.x, co.y, co.z + co.x * co.x * 10.0)),
    "Frown": lambda co: Vector((co.x, co.y, co.z - co.x * co.x * 10.0)),
    "Open": lambda co: Vector((co.x, co.y, co.z * 3.0)),
})

# ---------------------------------------------------------------- actions
def make_action(name, keys):
    arm.animation_data_create()
    action = bpy.data.actions.new(name)
    arm.animation_data.action = action
    for frame, poses in keys:
        for bname, data in poses.items():
            pb = arm.pose.bones[bname]
            pb.rotation_mode = "XYZ"
            if isinstance(data, dict):
                if "r" in data:
                    pb.rotation_euler = Euler(data["r"], "XYZ")
                    pb.keyframe_insert("rotation_euler", frame=frame)
                if "l" in data:
                    pb.location = data["l"]
                    pb.keyframe_insert("location", frame=frame)
            else:
                pb.rotation_euler = Euler(data, "XYZ")
                pb.keyframe_insert("rotation_euler", frame=frame)
    action.use_fake_user = True
    return action


idle = make_action("Idle", [
    (1, {"spine": (0.02, 0, 0), "head": (0, 0, 0), "upper_arm.L": (0, 0, 0.1), "upper_arm.R": (0, 0, -0.1)}),
    (20, {"spine": (0.04, 0, 0.02), "head": (-0.04, 0.05, 0.03), "upper_arm.L": (0.04, 0, 0.12), "upper_arm.R": (-0.04, 0, -0.12)}),
    (40, {"spine": (0.02, 0, 0), "head": (0, 0, 0), "upper_arm.L": (0, 0, 0.1), "upper_arm.R": (0, 0, -0.1)}),
])

walk = make_action("Walk", [
    (1, {"thigh.L": (0.5, 0, 0), "shin.L": (-0.3, 0, 0), "thigh.R": (-0.5, 0, 0), "shin.R": (0.1, 0, 0),
         "upper_arm.L": (-0.4, 0, 0.1), "upper_arm.R": (0.4, 0, -0.1), "spine": (0.04, 0, 0)}),
    (8, {"thigh.L": (0, 0, 0), "shin.L": (-0.6, 0, 0), "thigh.R": (0, 0, 0), "shin.R": (0, 0, 0),
         "upper_arm.L": (0, 0, 0.1), "upper_arm.R": (0, 0, -0.1), "spine": (0.06, 0, 0)}),
    (15, {"thigh.L": (-0.5, 0, 0), "shin.L": (0.1, 0, 0), "thigh.R": (0.5, 0, 0), "shin.R": (-0.3, 0, 0),
          "upper_arm.L": (0.4, 0, 0.1), "upper_arm.R": (-0.4, 0, -0.1), "spine": (0.04, 0, 0)}),
    (22, {"thigh.L": (0, 0, 0), "shin.L": (0, 0, 0), "thigh.R": (0, 0, 0), "shin.R": (-0.6, 0, 0),
          "upper_arm.L": (0, 0, 0.1), "upper_arm.R": (0, 0, -0.1), "spine": (0.06, 0, 0)}),
    (30, {"thigh.L": (0.5, 0, 0), "shin.L": (-0.3, 0, 0), "thigh.R": (-0.5, 0, 0), "shin.R": (0.1, 0, 0),
          "upper_arm.L": (-0.4, 0, 0.1), "upper_arm.R": (0.4, 0, -0.1), "spine": (0.04, 0, 0)}),
])

run = make_action("Run", [
    (1, {"thigh.L": (0.9, 0, 0), "shin.L": (-0.7, 0, 0), "thigh.R": (-0.7, 0, 0), "shin.R": (0.2, 0, 0),
         "upper_arm.L": (-0.9, 0, 0.1), "upper_arm.R": (0.9, 0, -0.1), "spine": (0.14, 0, 0)}),
    (6, {"thigh.L": (0, 0, 0), "shin.L": (-1.0, 0, 0), "thigh.R": (0.2, 0, 0), "shin.R": (0, 0, 0),
         "upper_arm.L": (0, 0, 0.1), "upper_arm.R": (0, 0, -0.1), "spine": (0.18, 0, 0)}),
    (11, {"thigh.L": (-0.7, 0, 0), "shin.L": (0.2, 0, 0), "thigh.R": (0.9, 0, 0), "shin.R": (-0.7, 0, 0),
          "upper_arm.L": (0.9, 0, 0.1), "upper_arm.R": (-0.9, 0, -0.1), "spine": (0.14, 0, 0)}),
    (16, {"thigh.L": (0.2, 0, 0), "shin.L": (0, 0, 0), "thigh.R": (0, 0, 0), "shin.R": (-1.0, 0, 0),
          "upper_arm.L": (0, 0, 0.1), "upper_arm.R": (0, 0, -0.1), "spine": (0.18, 0, 0)}),
    (20, {"thigh.L": (0.9, 0, 0), "shin.L": (-0.7, 0, 0), "thigh.R": (-0.7, 0, 0), "shin.R": (0.2, 0, 0),
          "upper_arm.L": (-0.9, 0, 0.1), "upper_arm.R": (0.9, 0, -0.1), "spine": (0.14, 0, 0)}),
])

jump = make_action("Jump", [
    (1, {"root": {"l": (0, 0, 0)}, "thigh.L": (0, 0, 0), "thigh.R": (0, 0, 0), "spine": (0, 0, 0)}),
    (4, {"root": {"l": (0, 0, -0.12)}, "thigh.L": (0.6, 0, 0), "thigh.R": (0.6, 0, 0), "shin.L": (-0.9, 0, 0), "shin.R": (-0.9, 0, 0), "spine": (0.2, 0, 0)}),
    (8, {"root": {"l": (0, 0, 0.25)}, "thigh.L": (-0.2, 0, 0), "thigh.R": (-0.2, 0, 0), "shin.L": (0.1, 0, 0), "shin.R": (0.1, 0, 0), "spine": (-0.1, 0, 0), "upper_arm.L": (-1.4, 0, 0.5), "upper_arm.R": (-1.4, 0, -0.5)}),
    (14, {"root": {"l": (0, 0, 0.1)}, "thigh.L": (0.3, 0, 0), "thigh.R": (0.3, 0, 0), "shin.L": (-0.4, 0, 0), "shin.R": (-0.4, 0, 0), "spine": (0.08, 0, 0)}),
    (17, {"root": {"l": (0, 0, -0.08)}, "thigh.L": (0.7, 0, 0), "thigh.R": (0.7, 0, 0), "shin.L": (-1.0, 0, 0), "shin.R": (-1.0, 0, 0), "spine": (0.22, 0, 0)}),
    (24, {"root": {"l": (0, 0, 0)}, "thigh.L": (0, 0, 0), "thigh.R": (0, 0, 0), "shin.L": (0, 0, 0), "shin.R": (0, 0, 0), "spine": (0.02, 0, 0)}),
])

sit = make_action("Sit", [
    (1, {"root": {"l": (0, 0, 0)}, "thigh.L": (0, 0, 0), "thigh.R": (0, 0, 0)}),
    (10, {"root": {"l": (0, 0.12, -0.32)}, "thigh.L": (1.5, 0, 0), "thigh.R": (1.5, 0, 0), "shin.L": (-1.5, 0, 0), "shin.R": (-1.5, 0, 0), "spine": (0.15, 0, 0)}),
    (30, {"root": {"l": (0, 0.12, -0.32)}, "thigh.L": (1.5, 0, 0), "thigh.R": (1.5, 0, 0), "shin.L": (-1.5, 0, 0), "shin.R": (-1.5, 0, 0), "spine": (0.15, 0, 0)}),
])

turn = make_action("Turn", [
    (1, {"hips": (0, 0, 0), "spine": (0, 0, 0), "head": (0, 0, 0)}),
    (10, {"hips": (0, 0.5, 0), "spine": (0, 0.25, 0), "head": (0, 0.3, 0)}),
    (20, {"hips": (0, 0.9, 0), "spine": (0, 0.1, 0), "head": (0, -0.1, 0)}),
    (30, {"hips": (0, 0.9, 0), "spine": (0, 0, 0), "head": (0, 0, 0)}),
])

arm.animation_data.action = None
for act in (idle, walk, run, jump, sit, turn):
    track = arm.animation_data.nla_tracks.new()
    track.name = act.name
    track.strips.new(act.name, 1, act)
    track.mute = True

bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND)
bpy.ops.export_scene.gltf(
    filepath=OUT_GLB,
    export_format="GLB",
    export_animations=True,
    export_animation_mode="NLA_TRACKS",
    export_yup=True,
    export_morph=True,
)
print("SAVED:", OUT_BLEND)
print("EXPORTED:", OUT_GLB)
