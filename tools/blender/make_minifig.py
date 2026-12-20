"""Headless Blender: cute LEGO-minifig-style voxel boy.

Big square head, tiny block body, stubby limbs, exaggerated bouncy walk.
Same part names and clip names as the presentation expects.

Run:
  blender --background --python tools/blender/make_minifig.py
"""

import os

import bpy
from mathutils import Euler, Vector

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ASSET_DIR = os.path.join(ROOT, "ASSETS_LIBRARY", "characters", "3d", "boy")
OUT_BLEND = os.path.join(ASSET_DIR, "minifig.blend")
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


SKIN = mat("Skin", (0.97, 0.76, 0.6))
HAIR = mat("Hair", (0.32, 0.17, 0.08))
PUPIL = mat("Pupil", (0.05, 0.03, 0.03))
WHITE = mat("EyeWhite", (0.99, 0.98, 0.96))
HOODIE = mat("Hoodie", (0.78, 0.1, 0.12))
SHIRT = mat("Shirt", (0.96, 0.95, 0.93))
JEANS = mat("Jeans", (0.18, 0.3, 0.52))
SHOE = mat("Shoe", (0.8, 0.1, 0.12))
SOLE = mat("Sole", (0.96, 0.95, 0.93))
MOUTH = mat("Mouth", (0.42, 0.12, 0.12))
BROW = mat("Brow", (0.24, 0.13, 0.06))

# Minifig proportions: big head, tiny body. Total ~1.0.
J = {
    "hips": (0, 0, 0.36), "spine": (0, 0, 0.44), "chest": (0, 0, 0.52),
    "neck": (0, 0, 0.58), "head": (0, 0, 0.62), "head_top": (0, 0, 1.04),
}
for s, sign in (("L", -1), ("R", 1)):
    J[f"shoulder.{s}"] = (sign * 0.17, 0, 0.54)
    J[f"elbow.{s}"] = (sign * 0.23, 0, 0.42)
    J[f"wrist.{s}"] = (sign * 0.25, 0, 0.32)
    J[f"hand.{s}"] = (sign * 0.25, 0, 0.26)
    J[f"thigh.{s}"] = (sign * 0.075, 0, 0.36)
    J[f"knee.{s}"] = (sign * 0.075, 0, 0.2)
    J[f"ankle.{s}"] = (sign * 0.075, 0, 0.08)
    J[f"foot.{s}"] = (sign * 0.075, -0.09, 0.04)

# ---------------------------------------------------------------- armature
arm_data = bpy.data.armatures.new("MiniRig")
arm = bpy.data.objects.new("MiniRig", arm_data)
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


bone("root", (0, 0, 0), (0, 0, 0.15))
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


# Head + face (huge).
block("Head", (0, 0, 0.84), (0.46, 0.4, 0.4), "head", SKIN)
block("Neck", (0, 0, 0.6), (0.1, 0.1, 0.06), "neck", SKIN)
block("Hair", (0, 0.01, 1.06), (0.5, 0.44, 0.1), "head", HAIR)
block("HairBack", (0, 0.2, 0.88), (0.48, 0.06, 0.42), "head", HAIR)
block("HairFringe.L", (-0.13, -0.2, 0.99), (0.2, 0.05, 0.08), "head", HAIR)
block("HairFringe.R", (0.13, -0.2, 0.99), (0.2, 0.05, 0.08), "head", HAIR)
block("HairTuft", (0.05, -0.16, 1.1), (0.16, 0.12, 0.08), "head", HAIR)

for s, sign in (("L", -1), ("R", 1)):
    block(f"Eye.{s}", (sign * 0.1, -0.205, 0.86), (0.12, 0.02, 0.1), "head", WHITE)
    block(f"Pupil.{s}", (sign * 0.1, -0.212, 0.86), (0.05, 0.02, 0.06), "head", PUPIL)
    block(f"Brow.{s}", (sign * 0.1, -0.208, 0.95), (0.13, 0.02, 0.03), "head", BROW)

block("Nose", (0, -0.21, 0.8), (0.04, 0.03, 0.03), "head", SKIN)
block("Mouth", (0, -0.21, 0.73), (0.12, 0.02, 0.03), "head", MOUTH)

# Tiny body - one single block.
block("Hoodie", (0, 0, 0.47), (0.3, 0.2, 0.22), "chest", HOODIE)

for s, sign in (("L", -1), ("R", 1)):
    block(f"Arm.{s}", (sign * 0.22, 0, 0.4), (0.09, 0.1, 0.26), f"upper_arm.{s}", HOODIE)
    block(f"Hand.{s}", (sign * 0.22, 0, 0.24), (0.1, 0.1, 0.1), f"hand.{s}", SKIN)

block("Jeans.Waist", (0, 0, 0.34), (0.3, 0.18, 0.12), "hips", JEANS)
for s, sign in (("L", -1), ("R", 1)):
    block(f"Leg.{s}", (sign * 0.075, 0, 0.22), (0.11, 0.12, 0.3), f"thigh.{s}", JEANS)
    block(f"Shoe.{s}", (sign * 0.075, -0.03, 0.05), (0.13, 0.22, 0.1), f"foot.{s}", SHOE)
    block(f"Sole.{s}", (sign * 0.075, -0.03, 0.01), (0.135, 0.23, 0.03), f"foot.{s}", SOLE)

# ---------------------------------------------------------------- shape keys
def add_keys(ob, keys):
    ob.shape_key_add(name="Basis", from_mix=False)
    for key_name, fn in keys.items():
        kb = ob.shape_key_add(name=key_name, from_mix=False)
        for i, pt in enumerate(kb.data):
            pt.co = fn(Vector(pt.co))


for s in ("L", "R"):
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
    (20, {"spine": (0.05, 0, 0.02), "head": (-0.05, 0.06, 0.04), "upper_arm.L": (0.05, 0, 0.12), "upper_arm.R": (-0.05, 0, -0.12)}),
    (40, {"spine": (0.02, 0, 0), "head": (0, 0, 0), "upper_arm.L": (0, 0, 0.1), "upper_arm.R": (0, 0, -0.1)}),
])

# Big cute strides: long stretch front and back.
walk = make_action("Walk", [
    (1, {"thigh.L": (0.9, 0, 0), "shin.L": (-0.25, 0, 0), "thigh.R": (-0.9, 0, 0), "shin.R": (0.35, 0, 0),
         "upper_arm.L": (-0.8, 0, 0.1), "upper_arm.R": (0.8, 0, -0.1), "spine": (0.06, 0, 0), "root": {"l": (0, 0, 0.03)}}),
    (8, {"thigh.L": (0.1, 0, 0), "shin.L": (-0.9, 0, 0), "thigh.R": (-0.1, 0, 0), "shin.R": (0.1, 0, 0),
         "upper_arm.L": (0, 0, 0.1), "upper_arm.R": (0, 0, -0.1), "spine": (0.1, 0, 0), "root": {"l": (0, 0, 0.08)}}),
    (15, {"thigh.L": (-0.9, 0, 0), "shin.L": (0.35, 0, 0), "thigh.R": (0.9, 0, 0), "shin.R": (-0.25, 0, 0),
          "upper_arm.L": (0.8, 0, 0.1), "upper_arm.R": (-0.8, 0, -0.1), "spine": (0.06, 0, 0), "root": {"l": (0, 0, 0.03)}}),
    (22, {"thigh.L": (-0.1, 0, 0), "shin.L": (0.1, 0, 0), "thigh.R": (0.1, 0, 0), "shin.R": (-0.9, 0, 0),
          "upper_arm.L": (0, 0, 0.1), "upper_arm.R": (0, 0, -0.1), "spine": (0.1, 0, 0), "root": {"l": (0, 0, 0.08)}}),
    (30, {"thigh.L": (0.9, 0, 0), "shin.L": (-0.25, 0, 0), "thigh.R": (-0.9, 0, 0), "shin.R": (0.35, 0, 0),
          "upper_arm.L": (-0.8, 0, 0.1), "upper_arm.R": (0.8, 0, -0.1), "spine": (0.06, 0, 0), "root": {"l": (0, 0, 0.03)}}),
])

run = make_action("Run", [
    (1, {"thigh.L": (1.2, 0, 0), "shin.L": (-0.8, 0, 0), "thigh.R": (-1.0, 0, 0), "shin.R": (0.4, 0, 0),
         "upper_arm.L": (-1.1, 0, 0.1), "upper_arm.R": (1.1, 0, -0.1), "spine": (0.18, 0, 0), "root": {"l": (0, 0, 0.1)}}),
    (6, {"thigh.L": (0.1, 0, 0), "shin.L": (-1.2, 0, 0), "thigh.R": (0.2, 0, 0), "shin.R": (0, 0, 0),
         "upper_arm.L": (0, 0, 0.1), "upper_arm.R": (0, 0, -0.1), "spine": (0.22, 0, 0), "root": {"l": (0, 0, 0.18)}}),
    (11, {"thigh.L": (-1.0, 0, 0), "shin.L": (0.4, 0, 0), "thigh.R": (1.2, 0, 0), "shin.R": (-0.8, 0, 0),
          "upper_arm.L": (1.1, 0, 0.1), "upper_arm.R": (-1.1, 0, -0.1), "spine": (0.18, 0, 0), "root": {"l": (0, 0, 0.1)}}),
    (16, {"thigh.L": (0.2, 0, 0), "shin.L": (0, 0, 0), "thigh.R": (0.1, 0, 0), "shin.R": (-1.2, 0, 0),
          "upper_arm.L": (0, 0, 0.1), "upper_arm.R": (0, 0, -0.1), "spine": (0.22, 0, 0), "root": {"l": (0, 0, 0.18)}}),
    (20, {"thigh.L": (1.2, 0, 0), "shin.L": (-0.8, 0, 0), "thigh.R": (-1.0, 0, 0), "shin.R": (0.4, 0, 0),
          "upper_arm.L": (-1.1, 0, 0.1), "upper_arm.R": (1.1, 0, -0.1), "spine": (0.18, 0, 0), "root": {"l": (0, 0, 0.1)}}),
])

jump = make_action("Jump", [
    (1, {"root": {"l": (0, 0, 0)}, "thigh.L": (0, 0, 0), "thigh.R": (0, 0, 0)}),
    (4, {"root": {"l": (0, 0, -0.1)}, "thigh.L": (0.7, 0, 0), "thigh.R": (0.7, 0, 0), "shin.L": (-1.0, 0, 0), "shin.R": (-1.0, 0, 0), "spine": (0.22, 0, 0)}),
    (8, {"root": {"l": (0, 0, 0.3)}, "thigh.L": (-0.3, 0, 0), "thigh.R": (-0.3, 0, 0), "spine": (-0.12, 0, 0), "upper_arm.L": (-1.6, 0, 0.6), "upper_arm.R": (-1.6, 0, -0.6)}),
    (14, {"root": {"l": (0, 0, 0.12)}, "thigh.L": (0.3, 0, 0), "thigh.R": (0.3, 0, 0), "shin.L": (-0.4, 0, 0), "shin.R": (-0.4, 0, 0)}),
    (17, {"root": {"l": (0, 0, -0.07)}, "thigh.L": (0.8, 0, 0), "thigh.R": (0.8, 0, 0), "shin.L": (-1.1, 0, 0), "shin.R": (-1.1, 0, 0), "spine": (0.24, 0, 0)}),
    (24, {"root": {"l": (0, 0, 0)}, "thigh.L": (0, 0, 0), "thigh.R": (0, 0, 0), "shin.L": (0, 0, 0), "shin.R": (0, 0, 0), "spine": (0.02, 0, 0)}),
])

sit = make_action("Sit", [
    (1, {"root": {"l": (0, 0, 0)}, "thigh.L": (0, 0, 0), "thigh.R": (0, 0, 0)}),
    (10, {"root": {"l": (0, 0.1, -0.22)}, "thigh.L": (1.5, 0, 0), "thigh.R": (1.5, 0, 0), "shin.L": (-1.5, 0, 0), "shin.R": (-1.5, 0, 0), "spine": (0.15, 0, 0)}),
    (30, {"root": {"l": (0, 0.1, -0.22)}, "thigh.L": (1.5, 0, 0), "thigh.R": (1.5, 0, 0), "shin.L": (-1.5, 0, 0), "shin.R": (-1.5, 0, 0), "spine": (0.15, 0, 0)}),
])

turn = make_action("Turn", [
    (1, {"hips": (0, 0, 0), "spine": (0, 0, 0), "head": (0, 0, 0)}),
    (10, {"hips": (0, 0.6, 0), "spine": (0, 0.3, 0), "head": (0, 0.4, 0)}),
    (20, {"hips": (0, 1.0, 0), "spine": (0, 0.15, 0), "head": (0, -0.1, 0)}),
    (30, {"hips": (0, 1.0, 0), "spine": (0, 0, 0), "head": (0, 0, 0)}),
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
