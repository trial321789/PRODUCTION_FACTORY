"""Headless Blender: chunky chibi base character + modular accessories.

Run:
  blender --background --python tools/blender/make_chunky.py
"""

import os

import bpy
from mathutils import Euler

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ASSET_DIR = os.path.join(ROOT, "ASSETS_LIBRARY", "characters", "3d", "chunky")
OUT_BLEND = os.path.join(ASSET_DIR, "chunky.blend")
OUT_GLB = os.path.join(ROOT, "godot", "3d", "STICK MAN", "TEST PROJECT", "assets", "characters", "chunky.glb")

os.makedirs(ASSET_DIR, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)


def mat(name, color, rough=0.55):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = rough
    return m


SKIN = mat("Skin", (0.82, 0.55, 0.38))
HAIR = mat("Hair", (0.12, 0.08, 0.07))
GLASS = mat("Glasses", (0.08, 0.08, 0.1), 0.3)
WHITE = mat("ShirtWhite", (0.92, 0.92, 0.9))
SHORTS = mat("ShortsBlue", (0.16, 0.22, 0.3))
SHOE = mat("ShoeBlack", (0.05, 0.05, 0.05))
INK = mat("Ink", (0.05, 0.04, 0.05))

objs = []


def smooth(ob, levels=2):
    sub = ob.modifiers.new("Subsurf", "SUBSURF")
    sub.levels = levels
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.modifier_apply(modifier="Subsurf")


def sphere(name, pos, scale, material, segs=24, rings=14):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1.0, location=pos, segments=segs, ring_count=rings)
    ob = bpy.context.object
    ob.name = name
    ob.scale = scale
    ob.data.materials.append(material)
    objs.append(ob)
    return ob


def capsule(name, a, b, r, material):
    from mathutils import Vector
    a_v, b_v = Vector(a), Vector(b)
    vec = b_v - a_v
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=vec.length, location=(a_v + b_v) / 2, vertices=16)
    ob = bpy.context.object
    ob.name = name
    ob.rotation_mode = "QUATERNION"
    ob.rotation_quaternion = vec.to_track_quat("Z", "Y")
    ob.data.materials.append(material)
    objs.append(ob)
    sphere(name + "_endA", a, (r, r, r), material, 12, 8)
    sphere(name + "_endB", b, (r, r, r), material, 12, 8)
    return ob


def box(name, pos, scale, material, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=pos)
    ob = bpy.context.object
    ob.name = name
    ob.scale = scale
    ob.rotation_euler = Euler(rot, "XYZ")
    ob.data.materials.append(material)
    objs.append(ob)
    return ob


# ---- base figure ----
sphere("Head", (0, 0, 1.15), (0.42, 0.4, 0.42), SKIN, 32, 18)
sphere("Ear.L", (-0.42, 0.0, 1.13), (0.07, 0.1, 0.12), SKIN)
sphere("Ear.R", (0.42, 0.0, 1.13), (0.07, 0.1, 0.12), SKIN)
sphere("Body", (0, 0, 0.58), (0.24, 0.18, 0.28), SKIN, 24, 14)

for s, sign in (("L", -1), ("R", 1)):
    capsule(f"Arm.{s}", (sign * 0.18, 0, 0.7), (sign * 0.6, 0, 0.7), 0.065, SKIN)
    capsule(f"Leg.{s}", (sign * 0.11, 0, 0.36), (sign * 0.11, 0, 0.03), 0.075, SKIN)

# ---- modular accessories ----
sphere("Hair", (0, 0.03, 1.45), (0.45, 0.43, 0.18), HAIR, 28, 14)
sphere("HairBack", (0, 0.2, 1.2), (0.44, 0.22, 0.4), HAIR, 28, 14)

for s, sign in (("L", -1), ("R", 1)):
    box(f"GlassesLens.{s}", (sign * 0.17, -0.4, 1.15), (0.2, 0.03, 0.12), GLASS)
    box(f"GlassesArm.{s}", (sign * 0.34, -0.25, 1.15), (0.02, 0.3, 0.02), GLASS)
    sphere(f"Eye.{s}", (sign * 0.16, -0.39, 1.22), (0.045, 0.03, 0.05), INK, 12, 8)
    box(f"Brow.{s}", (sign * 0.16, -0.4, 1.34), (0.14, 0.02, 0.03), HAIR, (0, sign * 0.1, 0))
box("GlassesBridge", (0, -0.4, 1.15), (0.12, 0.03, 0.025), GLASS)

bpy.ops.mesh.primitive_cylinder_add(radius=0.24, depth=0.34, location=(0, 0, 0.62), vertices=24)
shirt = bpy.context.object
shirt.name = "Shirt"
shirt.scale = (1.0, 0.8, 1.0)
shirt.data.materials.append(WHITE)
objs.append(shirt)

bpy.ops.mesh.primitive_cylinder_add(radius=0.21, depth=0.22, location=(0, 0, 0.36), vertices=24)
shorts = bpy.context.object
shorts.name = "Shorts"
shorts.scale = (1.0, 0.85, 1.0)
shorts.data.materials.append(SHORTS)
objs.append(shorts)

for s, sign in (("L", -1), ("R", 1)):
    box(f"Shoe.{s}", (sign * 0.11, -0.04, 0.05), (0.15, 0.24, 0.1), SHOE)
    smooth(bpy.data.objects[f"Shoe.{s}"], 1)

bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND)
bpy.ops.export_scene.gltf(filepath=OUT_GLB, export_format="GLB", export_animations=False, export_yup=True)
print("SAVED:", OUT_BLEND)
print("EXPORTED:", OUT_GLB)
