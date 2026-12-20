"""Headless Blender character: stylized cartoon boy with a humanoid rig,
facial shape keys and locomotion actions -> .blend + GLB.

Run:
  blender --background --python tools/blender/make_boy.py
"""

import math
import os

import bpy
from mathutils import Euler, Matrix, Vector

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ASSET_DIR = os.path.join(ROOT, "ASSETS_LIBRARY", "characters", "3d", "boy")
OUT_BLEND = os.path.join(ASSET_DIR, "boy.blend")
OUT_GLB = os.path.join(ROOT, "godot", "3d", "STICK MAN", "TEST PROJECT", "assets", "characters", "boy.glb")

os.makedirs(ASSET_DIR, exist_ok=True)

# ---------------------------------------------------------------- clean scene
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 30

# ---------------------------------------------------------------- materials
def mat(name, color, rough=0.6):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = rough
    return m


SKIN = mat("Skin", (0.98, 0.76, 0.62))
HAIR = mat("Hair", (0.26, 0.15, 0.08))
IRIS = mat("Iris", (0.33, 0.18, 0.08))
PUPIL = mat("Pupil", (0.03, 0.02, 0.02))
WHITE = mat("EyeWhite", (0.98, 0.97, 0.95))
HOODIE = mat("Hoodie", (0.75, 0.08, 0.1))
SHIRT = mat("Shirt", (0.95, 0.94, 0.92))
JEANS = mat("Jeans", (0.16, 0.28, 0.48))
SHOE = mat("Shoe", (0.8, 0.1, 0.12))
SOLE = mat("Sole", (0.95, 0.94, 0.92))
MOUTH = mat("Mouth", (0.4, 0.12, 0.12))
BROW = mat("Brow", (0.22, 0.12, 0.06))

# ---------------------------------------------------------------- armature
arm_data = bpy.data.armatures.new("BoyRig")
arm = bpy.data.objects.new("BoyRig", arm_data)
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


bone("root", (0, 0, 0), (0, 0, 0.15))
bone("hips", (0, 0, 0.85), (0, 0, 0.97), "root")
bone("spine", (0, 0, 0.97), (0, 0, 1.22), "hips")
bone("neck", (0, 0, 1.22), (0, 0, 1.32), "spine")
bone("head", (0, 0, 1.32), (0, 0, 1.72), "neck")

for s in ("L", "R"):
    sign = -1 if s == "L" else 1
    bone(f"shoulder.{s}", (sign * 0.2, 0, 1.18), (sign * 0.28, 0, 1.16), "spine")
    bone(f"upper_arm.{s}", (sign * 0.28, 0, 1.16), (sign * 0.42, 0, 0.92), f"shoulder.{s}")
    bone(f"forearm.{s}", (sign * 0.42, 0, 0.92), (sign * 0.5, 0, 0.7), f"upper_arm.{s}")
    bone(f"hand.{s}", (sign * 0.5, 0, 0.7), (sign * 0.53, 0, 0.6), f"forearm.{s}")
    for f in range(5):
        off = (f - 2) * 0.022
        bone(f"finger{f + 1}.{s}", (sign * 0.53 + off, 0, 0.6), (sign * 0.54 + off, 0, 0.53), f"hand.{s}")
    bone(f"thigh.{s}", (sign * 0.09, 0, 0.85), (sign * 0.1, 0, 0.47), "hips")
    bone(f"shin.{s}", (sign * 0.1, 0, 0.47), (sign * 0.1, 0, 0.09), f"thigh.{s}")
    bone(f"foot.{s}", (sign * 0.1, 0, 0.09), (sign * 0.1, -0.14, 0.04), f"shin.{s}")

bpy.ops.object.mode_set(mode="OBJECT")

# ---------------------------------------------------------------- parts
parts = []


def finish(ob, name, bone_name, material):
    ob.name = name
    ob.data.name = name
    ob.data.materials.append(material)
    vg = ob.vertex_groups.new(name=bone_name)
    vg.add(range(len(ob.data.vertices)), 1.0, "REPLACE")
    mod = ob.modifiers.new("Armature", "ARMATURE")
    mod.object = arm
    parts.append(ob)
    return ob


def cyl(name, a, b, r, bone_name, material, verts=12):
    a, b = Vector(a), Vector(b)
    vec = b - a
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=vec.length, location=(a + b) / 2, vertices=verts)
    ob = bpy.context.object
    ob.rotation_mode = "QUATERNION"
    ob.rotation_quaternion = vec.to_track_quat("Z", "Y")
    return finish(ob, name, bone_name, material)


def ball(name, pos, scale, bone_name, material, segs=20, rings=12):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1.0, location=pos, segments=segs, ring_count=rings)
    ob = bpy.context.object
    ob.scale = scale
    return finish(ob, name, bone_name, material)


def box(name, pos, scale, bone_name, material, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=pos)
    ob = bpy.context.object
    ob.scale = scale
    ob.rotation_euler = Euler(rot, "XYZ")
    return finish(ob, name, bone_name, material)


# ---- body ----
ball("Head", (0, 0, 1.48), (0.21, 0.19, 0.22), "head", SKIN)
cyl("Neck", (0, 0, 1.24), (0, 0, 1.33), 0.06, "neck", SKIN)

# Hair: crown + messy tufts.
ball("Hair", (0, 0.01, 1.58), (0.225, 0.21, 0.16), "head", HAIR)
for i in range(7):
    a = i * 1.1
    ball(f"HairTuft{i + 1}", (math.cos(a) * 0.12, math.sin(a) * 0.1 + 0.02, 1.66 + (i % 3) * 0.03),
         (0.07, 0.06, 0.05), "head", HAIR, 10, 6)
# Fringe over the forehead.
for i in range(3):
    ball(f"HairFringe{i + 1}", (-0.08 + i * 0.08, -0.16, 1.56), (0.06, 0.04, 0.07), "head", HAIR, 10, 6)

# Eyes.
for s, sign in (("L", -1), ("R", 1)):
    x = sign * 0.075
    ball(f"Eye.{s}", (x, -0.165, 1.5), (0.05, 0.03, 0.055), "head", WHITE, 16, 10)
    ball(f"Iris.{s}", (x, -0.19, 1.5), (0.026, 0.012, 0.028), "head", IRIS, 14, 8)
    ball(f"Pupil.{s}", (x, -0.198, 1.5), (0.013, 0.008, 0.014), "head", PUPIL, 12, 8)
    # Eyelid sits over the top half of the eye.
    ball(f"Eyelid.{s}", (x, -0.172, 1.525), (0.052, 0.028, 0.035), "head", SKIN, 16, 10)
    # Brow.
    box(f"Brow.{s}", (x, -0.185, 1.575), (0.06, 0.02, 0.012), "head", BROW, (0, sign * 0.15, 0))

# Mouth.
ball("Mouth", (0, -0.175, 1.39), (0.045, 0.02, 0.018), "head", MOUTH, 16, 8)

# Hoodie torso + hood.
ball("Hoodie", (0, 0, 1.06), (0.2, 0.14, 0.2), "spine", HOODIE, 20, 12)
ball("Hood", (0, 0.1, 1.2), (0.16, 0.08, 0.07), "spine", HOODIE, 16, 10)
# White inner shirt (front wedge).
box("Shirt", (0, -0.115, 1.1), (0.1, 0.02, 0.16), "spine", SHIRT)

# Arms (hoodie sleeves + hands + fingers).
for s, sign in (("L", -1), ("R", 1)):
    cyl(f"UpperArm.{s}", (sign * 0.28, 0, 1.16), (sign * 0.42, 0, 0.92), 0.055, f"upper_arm.{s}", HOODIE)
    cyl(f"Forearm.{s}", (sign * 0.42, 0, 0.92), (sign * 0.5, 0, 0.7), 0.048, f"forearm.{s}", HOODIE)
    ball(f"Hand.{s}", (sign * 0.52, 0, 0.64), (0.045, 0.04, 0.05), f"hand.{s}", SKIN, 12, 8)
    for f in range(5):
        off = (f - 2) * 0.022
        cyl(f"Finger{f + 1}.{s}", (sign * 0.52 + off, 0, 0.62), (sign * 0.53 + off, 0, 0.55), 0.008, f"finger{f + 1}.{s}", SKIN, 6)

# Jeans + shoes.
for s, sign in (("L", -1), ("R", 1)):
    cyl(f"Jeans.Thigh.{s}", (sign * 0.09, 0, 0.86), (sign * 0.1, 0, 0.47), 0.07, f"thigh.{s}", JEANS)
    cyl(f"Jeans.Shin.{s}", (sign * 0.1, 0, 0.47), (sign * 0.1, 0, 0.1), 0.06, f"shin.{s}", JEANS)
    box(f"Shoe.{s}", (sign * 0.1, -0.05, 0.05), (0.11, 0.2, 0.09), f"foot.{s}", SHOE)
    box(f"Sole.{s}", (sign * 0.1, -0.05, 0.012), (0.115, 0.21, 0.03), f"foot.{s}", SOLE)

# ---------------------------------------------------------------- shape keys
def add_keys(ob, keys):
    ob.shape_key_add(name="Basis", from_mix=False)
    for key_name, fn in keys.items():
        kb = ob.shape_key_add(name=key_name, from_mix=False)
        for i, pt in enumerate(kb.data):
            pt.co = fn(Vector(pt.co))


for s, sign in (("L", -1), ("R", 1)):
    eye = bpy.data.objects[f"Eye.{s}"]
    add_keys(eye, {
        "Blink": lambda co: Vector((co.x, co.y, co.z * 0.12)),
        "Wide": lambda co: Vector((co.x * 1.15, co.y, co.z * 1.18)),
    })
    lid = bpy.data.objects[f"Eyelid.{s}"]
    add_keys(lid, {
        "Blink": lambda co: Vector((co.x, co.y, co.z - 0.028)),
    })
    brow = bpy.data.objects[f"Brow.{s}"]
    add_keys(brow, {
        "Up": lambda co: co + Vector((0, 0, 0.028)),
        "Down": lambda co: co + Vector((0, 0, -0.022)),
        "Angry": lambda co: co + Vector((0, 0, -0.03 * (1.0 - (co.x * sign + 0.06) / 0.12))),
    })

mouth = bpy.data.objects["Mouth"]
add_keys(mouth, {
    "Smile": lambda co: Vector((co.x, co.y, co.z + co.x * co.x * 6.0)),
    "Frown": lambda co: Vector((co.x, co.y, co.z - co.x * co.x * 6.0)),
    "Open": lambda co: Vector((co.x * 1.1, co.y, co.z * 2.6)),
})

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


idle = make_action("Idle", [
    (1, {"spine": (0.02, 0, 0), "head": (0, 0, 0), "upper_arm.L": (0, 0, 0.1), "upper_arm.R": (0, 0, -0.1)}),
    (20, {"spine": (0.05, 0, 0.02), "head": (-0.05, 0.06, 0.03), "upper_arm.L": (0.05, 0, 0.12), "upper_arm.R": (-0.05, 0, -0.12)}),
    (40, {"spine": (0.02, 0, 0), "head": (0, 0, 0), "upper_arm.L": (0, 0, 0.1), "upper_arm.R": (0, 0, -0.1)}),
])

walk = make_action("Walk", [
    (1, {"thigh.L": (0.5, 0, 0), "shin.L": (-0.2, 0, 0), "thigh.R": (-0.5, 0, 0), "shin.R": (-0.1, 0, 0),
         "upper_arm.L": (-0.4, 0, 0.1), "upper_arm.R": (0.4, 0, -0.1), "spine": (0.04, 0, 0)}),
    (8, {"thigh.L": (0, 0, 0), "shin.L": (-0.5, 0, 0), "thigh.R": (0, 0, 0), "shin.R": (0, 0, 0),
         "upper_arm.L": (0, 0, 0.1), "upper_arm.R": (0, 0, -0.1), "spine": (0.06, 0, 0)}),
    (15, {"thigh.L": (-0.5, 0, 0), "shin.L": (-0.1, 0, 0), "thigh.R": (0.5, 0, 0), "shin.R": (-0.2, 0, 0),
          "upper_arm.L": (0.4, 0, 0.1), "upper_arm.R": (-0.4, 0, -0.1), "spine": (0.04, 0, 0)}),
    (22, {"thigh.L": (0, 0, 0), "shin.L": (0, 0, 0), "thigh.R": (0, 0, 0), "shin.R": (-0.5, 0, 0),
          "upper_arm.L": (0, 0, 0.1), "upper_arm.R": (0, 0, -0.1), "spine": (0.06, 0, 0)}),
    (30, {"thigh.L": (0.5, 0, 0), "shin.L": (-0.2, 0, 0), "thigh.R": (-0.5, 0, 0), "shin.R": (-0.1, 0, 0),
          "upper_arm.L": (-0.4, 0, 0.1), "upper_arm.R": (0.4, 0, -0.1), "spine": (0.04, 0, 0)}),
])

turn = make_action("Turn", [
    (1, {"hips": (0, 0, 0), "spine": (0, 0, 0), "head": (0, 0, 0)}),
    (10, {"hips": (0, 0, 0.5), "spine": (0, 0, 0.25), "head": (0, 0, 0.3)}),
    (20, {"hips": (0, 0, 0.9), "spine": (0, 0, 0.1), "head": (0, 0, -0.1)}),
    (30, {"hips": (0, 0, 0.9), "spine": (0, 0, 0), "head": (0, 0, 0)}),
])

react = make_action("React", [
    (1, {"spine": (0, 0, 0), "head": (0, 0, 0), "upper_arm.L": (0, 0, 0.1), "upper_arm.R": (0, 0, -0.1)}),
    (5, {"spine": (-0.18, 0, 0), "head": (-0.2, 0, 0), "upper_arm.L": (-1.4, 0, 0.7), "upper_arm.R": (-1.4, 0, -0.7)}),
    (14, {"spine": (-0.1, 0, 0), "head": (-0.1, 0, 0), "upper_arm.L": (-1.2, 0, 0.6), "upper_arm.R": (-1.2, 0, -0.6)}),
    (24, {"spine": (0.03, 0, 0), "head": (0.02, 0, 0), "upper_arm.L": (0, 0, 0.1), "upper_arm.R": (0, 0, -0.1)}),
])

# Stash in NLA tracks so the exporter emits every clip.
arm.animation_data.action = None
for act in (idle, walk, turn, react):
    track = arm.animation_data.nla_tracks.new()
    track.name = act.name
    track.strips.new(act.name, 1, act)
    track.mute = True

# ---------------------------------------------------------------- save + export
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
