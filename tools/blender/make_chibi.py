"""Headless Blender: chunky chibi character (big head, stubby limbs).

Same part-naming style as the other generators; rigid weights to a small rig.
Run:
  blender --background --python tools/blender/make_chibi.py
"""

import os

import bpy
from mathutils import Euler

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ASSET_DIR = os.path.join(ROOT, "ASSETS_LIBRARY", "characters", "3d", "chibi")
OUT_BLEND = os.path.join(ASSET_DIR, "chibi.blend")
OUT_GLB = os.path.join(ROOT, "godot", "3d", "STICK MAN", "TEST PROJECT", "assets", "characters", "chibi.glb")

os.makedirs(ASSET_DIR, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.render.fps = 30


def mat(name, color, rough=0.6):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = rough
    return m


SKIN = mat("Skin", (0.85, 0.58, 0.4))
SKIN_LIGHT = mat("SkinLight", (0.9, 0.65, 0.47))
HAIR = mat("Hair", (0.35, 0.2, 0.1))
INK = mat("Ink", (0.06, 0.05, 0.06))
WHITE = mat("White", (0.98, 0.97, 0.94))
SHIRT = mat("Shirt", (0.95, 0.94, 0.92))
SHORTS = mat("Shorts", (0.4, 0.26, 0.14))
SHOE = mat("Shoe", (0.45, 0.28, 0.14))
SOLE = mat("Sole", (0.9, 0.88, 0.84))
GLASS = mat("Glass", (0.1, 0.1, 0.12))

J = {
    "body": (0, 0, 0.30), "body_top": (0, 0, 0.62),
    "head": (0, 0, 0.62), "head_top": (0, 0, 1.32),
    "arm.L": (0.2, 0, 0.55), "arm_end.L": (0.27, 0, 0.3),
    "arm.R": (-0.2, 0, 0.55), "arm_end.R": (-0.27, 0, 0.3),
    "leg.L": (0.1, 0, 0.32), "leg_end.L": (0.1, 0, 0.06),
    "leg.R": (-0.1, 0, 0.32), "leg_end.R": (-0.1, 0, 0.06),
}

arm_data = bpy.data.armatures.new("ChibiRig")
arm = bpy.data.objects.new("ChibiRig", arm_data)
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
bone("head", J["head"], J["head_top"], "body")
for s in ("L", "R"):
    bone(f"arm.{s}", J[f"arm.{s}"], J[f"arm_end.{s}"], "body")
    bone(f"leg.{s}", J[f"leg.{s}"], J[f"leg_end.{s}"], "body")
bpy.ops.object.mode_set(mode="OBJECT")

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


def sphere(name, pos, scale, bone_name, material, segs=20, rings=12):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1.0, location=pos, segments=segs, ring_count=rings)
    ob = bpy.context.object
    ob.scale = scale
    return finish(ob, name, bone_name, material)


def cylinder(name, a, b, r, bone_name, material, verts=12):
    a_v, b_v = __import__("mathutils").Vector(a), __import__("mathutils").Vector(b)
    vec = b_v - a_v
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=vec.length, location=(a_v + b_v) / 2, vertices=verts)
    ob = bpy.context.object
    ob.rotation_mode = "QUATERNION"
    ob.rotation_quaternion = vec.to_track_quat("Z", "Y")
    return finish(ob, name, bone_name, material)


def box(name, pos, scale, bone_name, material, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=pos)
    ob = bpy.context.object
    ob.scale = scale
    ob.rotation_euler = Euler(rot, "XYZ")
    return finish(ob, name, bone_name, material)


# ---- head (huge) ----
sphere("Head", (0, 0, 0.97), (0.38, 0.36, 0.36), "head", SKIN_LIGHT)
sphere("Hair", (0, 0.03, 1.24), (0.4, 0.37, 0.16), "head", HAIR)
for i in range(5):
    sphere(f"HairTuft{i + 1}", (-0.16 + i * 0.08, -0.1, 1.28 + (i % 2) * 0.03), (0.07, 0.06, 0.05), "head", HAIR, 10, 6)
box("HairFringe", (0, -0.33, 1.18), (0.5, 0.05, 0.07), "head", HAIR)

# ---- face ----
for s, sign in (("L", -1), ("R", 1)):
    x = sign * 0.14
    sphere(f"Eye.{s}", (x, -0.31, 1.0), (0.08, 0.04, 0.09), "head", WHITE, 14, 10)
    sphere(f"Pupil.{s}", (x, -0.35, 1.0), (0.035, 0.015, 0.045), "head", INK, 12, 8)
    box(f"Brow.{s}", (x, -0.34, 1.13), (0.14, 0.03, 0.025), "head", HAIR, (0, sign * 0.12, 0))
    box(f"Glasses.{s}", (x, -0.345, 1.0), (0.17, 0.02, 0.12), "head", GLASS)
box("GlassesBridge", (0, -0.345, 1.0), (0.08, 0.02, 0.02), "head", GLASS)
box("Mouth", (0, -0.35, 0.82), (0.13, 0.02, 0.03), "head", INK)

# ---- body ----
sphere("Body", (0, 0, 0.47), (0.2, 0.14, 0.2), "body", SHIRT, 16, 10)
sphere("Shorts", (0, 0, 0.33), (0.21, 0.15, 0.12), "body", SHORTS, 16, 10)

# ---- arms / legs ----
for s, sign in (("L", -1), ("R", 1)):
    cylinder(f"Arm.{s}", (sign * 0.19, 0, 0.53), (sign * 0.26, 0, 0.31), 0.055, f"arm.{s}", SKIN)
    sphere(f"Hand.{s}", (sign * 0.27, 0, 0.29), (0.06, 0.06, 0.06), f"arm.{s}", SKIN_LIGHT, 12, 8)
    cylinder(f"Leg.{s}", (sign * 0.1, 0, 0.33), (sign * 0.1, 0, 0.08), 0.065, f"leg.{s}", SKIN)
    box(f"Shoe.{s}", (sign * 0.1, -0.04, 0.05), (0.13, 0.2, 0.09), f"leg.{s}", SHOE)
    box(f"Sole.{s}", (sign * 0.1, -0.04, 0.012), (0.135, 0.21, 0.025), f"leg.{s}", SOLE)

# ---- actions ----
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
    (1, {"body": (0, 0, 0), "head": (0, 0, 0), "arm.L": (0, 0, 0.1), "arm.R": (0, 0, -0.1)}),
    (20, {"body": (0.03, 0, 0.02), "head": (-0.05, 0.06, 0.04), "arm.L": (0.06, 0, 0.14), "arm.R": (-0.06, 0, -0.14)}),
    (40, {"body": (0, 0, 0), "head": (0, 0, 0), "arm.L": (0, 0, 0.1), "arm.R": (0, 0, -0.1)}),
])

walk = make_action("Walk", [
    (1, {"leg.L": (0.7, 0, 0), "leg.R": (-0.7, 0, 0), "arm.L": (-0.6, 0, 0.1), "arm.R": (0.6, 0, -0.1), "body": (0.03, 0, 0), "root": {"l": (0, 0, 0.02)}}),
    (7, {"leg.L": (0, 0, 0), "leg.R": (0, 0, 0), "arm.L": (0, 0, 0.1), "arm.R": (0, 0, -0.1), "body": (0.05, 0, 0), "root": {"l": (0, 0, 0.06)}}),
    (13, {"leg.L": (-0.7, 0, 0), "leg.R": (0.7, 0, 0), "arm.L": (0.6, 0, 0.1), "arm.R": (-0.6, 0, -0.1), "body": (0.03, 0, 0), "root": {"l": (0, 0, 0.02)}}),
    (19, {"leg.L": (0, 0, 0), "leg.R": (0, 0, 0), "arm.L": (0, 0, 0.1), "arm.R": (0, 0, -0.1), "body": (0.05, 0, 0), "root": {"l": (0, 0, 0.06)}}),
    (24, {"leg.L": (0.7, 0, 0), "leg.R": (-0.7, 0, 0), "arm.L": (-0.6, 0, 0.1), "arm.R": (0.6, 0, -0.1), "body": (0.03, 0, 0), "root": {"l": (0, 0, 0.02)}}),
])

wave = make_action("Wave", [
    (1, {"arm.L": (0, 0, 0.1), "head": (0, 0, 0)}),
    (6, {"arm.L": (0, 0, -2.2), "head": (0, 0, 0.1)}),
    (10, {"arm.L": (0, 0, -2.5), "head": (0, 0, 0.12)}),
    (14, {"arm.L": (0, 0, -2.1), "head": (0, 0, 0.1)}),
    (18, {"arm.L": (0, 0, -2.5), "head": (0, 0, 0.12)}),
    (24, {"arm.L": (0, 0, 0.1), "head": (0, 0, 0)}),
])

jump = make_action("Jump", [
    (1, {"root": {"l": (0, 0, 0)}, "leg.L": (0, 0, 0), "leg.R": (0, 0, 0), "body": (0, 0, 0)}),
    (4, {"root": {"l": (0, 0, -0.08)}, "leg.L": (0.5, 0, 0), "leg.R": (0.5, 0, 0), "body": (0.16, 0, 0)}),
    (8, {"root": {"l": (0, 0, 0.32)}, "leg.L": (-0.3, 0, 0), "leg.R": (-0.3, 0, 0), "body": (-0.08, 0, 0), "arm.L": (0, 0, -1.6), "arm.R": (0, 0, 1.6)}),
    (14, {"root": {"l": (0, 0, 0.12)}, "leg.L": (0.3, 0, 0), "leg.R": (0.3, 0, 0), "body": (0.04, 0, 0)}),
    (17, {"root": {"l": (0, 0, -0.06)}, "leg.L": (0.6, 0, 0), "leg.R": (0.6, 0, 0), "body": (0.18, 0, 0)}),
    (24, {"root": {"l": (0, 0, 0)}, "leg.L": (0, 0, 0), "leg.R": (0, 0, 0), "body": (0, 0, 0)}),
])

arm.animation_data.action = None
for act in (idle, walk, wave, jump):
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
)
print("SAVED:", OUT_BLEND)
print("EXPORTED:", OUT_GLB)
