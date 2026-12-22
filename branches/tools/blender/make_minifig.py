"""Headless Blender: KUBINOS-style minifig.

ONE main block (head + body), TWO arms, TWO legs, hair and a face.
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
JEANS = mat("Jeans", (0.18, 0.3, 0.52))
SHOE = mat("Shoe", (0.8, 0.1, 0.12))
SOLE = mat("Sole", (0.96, 0.95, 0.93))
MOUTH = mat("Mouth", (0.42, 0.12, 0.12))
BROW = mat("Brow", (0.24, 0.13, 0.06))

# One main block + arms + legs.
J = {
    "body": (0, 0, 0.28),
    "body_top": (0, 0, 1.0),
    "arm.L": (0.24, 0, 0.56),
    "arm_end.L": (0.24, 0, 0.30),
    "arm.R": (-0.24, 0, 0.56),
    "arm_end.R": (-0.24, 0, 0.30),
    "leg.L": (0.09, 0, 0.3),
    "leg_end.L": (0.09, 0, 0.04),
    "leg.R": (-0.09, 0, 0.3),
    "leg_end.R": (-0.09, 0, 0.04),
}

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


bone("root", (0, 0, 0), (0, 0, 0.12))
bone("body", J["body"], J["body_top"], "root")
for s in ("L", "R"):
    bone(f"arm.{s}", J[f"arm.{s}"], J[f"arm_end.{s}"], "body")
    bone(f"leg.{s}", J[f"leg.{s}"], J[f"leg_end.{s}"], "body")
bpy.ops.object.mode_set(mode="OBJECT")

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


# ONE main block: head + body together. Face = top 30%, body = bottom 70%.
block("MainBlock", (0, 0, 0.64), (0.46, 0.42, 0.72), "body", SKIN)
block("HoodiePanel", (0, -0.212, 0.53), (0.42, 0.02, 0.5), "body", HOODIE)
block("HoodieSide.L", (-0.212, 0, 0.53), (0.02, 0.36, 0.5), "body", HOODIE)
block("HoodieSide.R", (0.212, 0, 0.53), (0.02, 0.36, 0.5), "body", HOODIE)
block("Hair", (0, 0, 1.02), (0.5, 0.46, 0.08), "body", HAIR)
block("HairBack", (0, 0.22, 0.84), (0.48, 0.04, 0.3), "body", HAIR)
block("HairFringe.L", (-0.12, -0.215, 0.96), (0.2, 0.03, 0.06), "body", HAIR)
block("HairFringe.R", (0.12, -0.215, 0.96), (0.2, 0.03, 0.06), "body", HAIR)

for s, sign in (("L", -1), ("R", 1)):
    block(f"Eye.{s}", (sign * 0.11, -0.215, 0.89), (0.12, 0.02, 0.09), "body", WHITE)
    block(f"Pupil.{s}", (sign * 0.11, -0.222, 0.89), (0.05, 0.02, 0.06), "body", PUPIL)
    block(f"Brow.{s}", (sign * 0.11, -0.218, 0.955), (0.13, 0.02, 0.025), "body", BROW)

block("Nose", (0, -0.218, 0.845), (0.045, 0.03, 0.025), "body", SKIN)
block("Mouth", (0, -0.218, 0.805), (0.12, 0.02, 0.025), "body", MOUTH)

for s, sign in (("L", -1), ("R", 1)):
    block(f"Arm.{s}", (sign * 0.24, 0, 0.43), (0.1, 0.12, 0.26), f"arm.{s}", HOODIE)
    block(f"Leg.{s}", (sign * 0.09, 0, 0.17), (0.13, 0.14, 0.3), f"leg.{s}", JEANS)
    block(f"Shoe.{s}", (sign * 0.09, -0.03, 0.05), (0.14, 0.24, 0.1), f"leg.{s}", SHOE)
    block(f"Sole.{s}", (sign * 0.09, -0.03, 0.01), (0.145, 0.25, 0.03), f"leg.{s}", SOLE)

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
    (1, {"body": (0.02, 0, 0), "arm.L": (0, 0, 0.1), "arm.R": (0, 0, -0.1), "root": {"l": (0, 0, 0)}}),
    (20, {"body": (0.04, 0.04, 0.02), "arm.L": (0.06, 0, 0.14), "arm.R": (-0.06, 0, -0.14), "root": {"l": (0, 0, 0.015)}}),
    (40, {"body": (0.02, 0, 0), "arm.L": (0, 0, 0.1), "arm.R": (0, 0, -0.1), "root": {"l": (0, 0, 0)}}),
])

# Cute minifig walk: long straight-leg stretch front and back, body bob.
walk = make_action("Walk", [
    (1, {"leg.L": (0.85, 0, 0), "leg.R": (-0.85, 0, 0), "arm.L": (-0.7, 0, 0.1), "arm.R": (0.7, 0, -0.1), "body": (0.05, 0, 0.04), "root": {"l": (0, 0, 0.02)}}),
    (8, {"leg.L": (0.0, 0, 0), "leg.R": (0.0, 0, 0), "arm.L": (0, 0, 0.1), "arm.R": (0, 0, -0.1), "body": (0.03, 0, 0), "root": {"l": (0, 0, 0.07)}}),
    (15, {"leg.L": (-0.85, 0, 0), "leg.R": (0.85, 0, 0), "arm.L": (0.7, 0, 0.1), "arm.R": (-0.7, 0, -0.1), "body": (0.05, 0, -0.04), "root": {"l": (0, 0, 0.02)}}),
    (22, {"leg.L": (0.0, 0, 0), "leg.R": (0.0, 0, 0), "arm.L": (0, 0, 0.1), "arm.R": (0, 0, -0.1), "body": (0.03, 0, 0), "root": {"l": (0, 0, 0.07)}}),
    (30, {"leg.L": (0.85, 0, 0), "leg.R": (-0.85, 0, 0), "arm.L": (-0.7, 0, 0.1), "arm.R": (0.7, 0, -0.1), "body": (0.05, 0, 0.04), "root": {"l": (0, 0, 0.02)}}),
])

run = make_action("Run", [
    (1, {"leg.L": (1.2, 0, 0), "leg.R": (-1.1, 0, 0), "arm.L": (-1.2, 0, 0.1), "arm.R": (1.2, 0, -0.1), "body": (0.2, 0, 0.06), "root": {"l": (0, 0, 0.06)}}),
    (6, {"leg.L": (0.0, 0, 0), "leg.R": (0.2, 0, 0), "arm.L": (0, 0, 0.1), "arm.R": (0, 0, -0.1), "body": (0.24, 0, 0), "root": {"l": (0, 0, 0.16)}}),
    (11, {"leg.L": (-1.1, 0, 0), "leg.R": (1.2, 0, 0), "arm.L": (1.2, 0, 0.1), "arm.R": (-1.2, 0, -0.1), "body": (0.2, 0, -0.06), "root": {"l": (0, 0, 0.06)}}),
    (16, {"leg.L": (0.2, 0, 0), "leg.R": (0.0, 0, 0), "arm.L": (0, 0, 0.1), "arm.R": (0, 0, -0.1), "body": (0.24, 0, 0), "root": {"l": (0, 0, 0.16)}}),
    (20, {"leg.L": (1.2, 0, 0), "leg.R": (-1.1, 0, 0), "arm.L": (-1.2, 0, 0.1), "arm.R": (1.2, 0, -0.1), "body": (0.2, 0, 0.06), "root": {"l": (0, 0, 0.06)}}),
])

jump = make_action("Jump", [
    (1, {"root": {"l": (0, 0, 0)}, "leg.L": (0, 0, 0), "leg.R": (0, 0, 0), "body": (0, 0, 0)}),
    (4, {"root": {"l": (0, 0, -0.08)}, "leg.L": (0.5, 0, 0), "leg.R": (0.5, 0, 0), "body": (0.15, 0, 0)}),
    (8, {"root": {"l": (0, 0, 0.35)}, "leg.L": (-0.3, 0, 0), "leg.R": (-0.3, 0, 0), "body": (-0.1, 0, 0), "arm.L": (-1.6, 0, 0.5), "arm.R": (-1.6, 0, -0.5)}),
    (14, {"root": {"l": (0, 0, 0.15)}, "leg.L": (0.3, 0, 0), "leg.R": (0.3, 0, 0), "body": (0.05, 0, 0)}),
    (17, {"root": {"l": (0, 0, -0.06)}, "leg.L": (0.6, 0, 0), "leg.R": (0.6, 0, 0), "body": (0.18, 0, 0)}),
    (24, {"root": {"l": (0, 0, 0)}, "leg.L": (0, 0, 0), "leg.R": (0, 0, 0), "body": (0.02, 0, 0)}),
])

sit = make_action("Sit", [
    (1, {"root": {"l": (0, 0, 0)}, "leg.L": (0, 0, 0), "leg.R": (0, 0, 0)}),
    (10, {"root": {"l": (0, 0.08, -0.2)}, "leg.L": (1.5, 0, 0), "leg.R": (1.5, 0, 0), "body": (0.12, 0, 0)}),
    (30, {"root": {"l": (0, 0.08, -0.2)}, "leg.L": (1.5, 0, 0), "leg.R": (1.5, 0, 0), "body": (0.12, 0, 0)}),
])

turn = make_action("Turn", [
    (1, {"body": (0, 0, 0)}),
    (10, {"body": (0, 0.5, 0)}),
    (20, {"body": (0, 1.0, 0)}),
    (30, {"body": (0, 1.0, 0)}),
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
