# Little City — Policeman example model (Blender Python)
# Rebuilds the film's policeman character (see ../src/characters.js) as a
# native Blender scene: big head, cap + brim, badge, belt, whistle.
# Run:  blender --background --python build_policeman.py
# Outputs: policeman.blend + policeman.png next to this script.
# Blender coords: X right, Y back (character faces -Y), Z up. Units ~3x film scale.

import bpy
import math
import os
from mathutils import Vector

OUT_DIR = r"C:\Users\MADHAN\Documents\PROJECTS\PRODUCTION HUB\PRODUCTION_FACTORY\LITTLE_CITY\blender_example"

# ---- clean scene ----
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def srgb(hex_int):
    r = ((hex_int >> 16) & 255) / 255.0
    g = ((hex_int >> 8) & 255) / 255.0
    b = (hex_int & 255) / 255.0
    def lin(c):
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (lin(r), lin(g), lin(b), 1.0)

def mat(name, hex_color, roughness=0.85, metallic=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = srgb(hex_color)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    return m

SKIN   = mat("Skin",   0xE8B088, 0.7)
NAVY   = mat("Uniform", 0x2B3A67, 0.85)
DARK   = mat("Dark",   0x241610, 0.6)
SHOE   = mat("Shoe",   0x1E2026, 0.35)
WHITE  = mat("EyeWhite", 0xFFFFFF, 0.25)
PUPIL  = mat("Pupil",  0x241610, 0.25)
MOUTH  = mat("Mouth",  0x4A1F1F, 0.6)
GOLD   = mat("BadgeGold", 0xFFC94D, 0.35, 1.0)
SILVER = mat("WhistleSilver", 0xD8D8E0, 0.3, 0.9)
GROUND = mat("Ground", 0xEDE6D6, 1.0)

def finish(obj, material, smooth=True):
    if material:
        obj.data.materials.append(material)
    if smooth and obj.type == 'MESH':
        for p in obj.data.polygons:
            p.use_smooth = True
    return obj

def sphere(name, loc, scale, material, radius=1.0):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=radius, segments=28, ring_count=18, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    return finish(o, material)

def box(name, loc, size, material, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o = bpy.context.active_object
    o.name = name
    o.dimensions = size
    o.rotation_euler = rot
    return finish(o, material, smooth=False)

def cyl(name, loc, radius, depth, material, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(radius=radius, depth=depth, vertices=24, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.rotation_euler = rot
    return finish(o, material)

def limb(name, p1, p2, r1, r2, material):
    """Tapered limb cylinder between two points."""
    a, b = Vector(p1), Vector(p2)
    mid = (a + b) / 2
    length = (b - a).length
    bpy.ops.mesh.primitive_cone_add(radius1=r1, radius2=r2, depth=length, vertices=16, location=mid)
    o = bpy.context.active_object
    o.name = name
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = (b - a).normalized().to_track_quat('Z', 'Y')
    return finish(o, material)

def look_at(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()

# ---- character (faces -Y) ----
# Torso + belt
sphere("Torso", (0, 0, 0.78), (0.255, 0.209, 0.301), NAVY)
bpy.ops.mesh.primitive_torus_add(major_radius=0.185, minor_radius=0.028, major_segments=28, minor_segments=10, location=(0, 0, 0.58))
belt = bpy.context.active_object
belt.name = "Belt"
belt.scale = (1.0, 0.82, 1.0)
finish(belt, DARK)
box("Buckle", (0, -0.165, 0.58), (0.07, 0.02, 0.05), GOLD)

# Legs + shoes
for s, sx in (("L", -1), ("R", 1)):
    limb(f"Leg{s}", (sx * 0.135, 0, 0.52), (sx * 0.15, 0, 0.1), 0.07, 0.076, NAVY)
    sphere(f"Shoe{s}", (sx * 0.15, -0.055, 0.055), (0.10, 0.155, 0.055), SHOE)

# Arms: left hanging relaxed, right hand-on-hip (hero pose).
# Shoulder points sit INSIDE the torso surface so sleeves emerge from the body.
limb("ArmL_upper", (-0.24, 0, 1.0), (-0.42, -0.03, 0.74), 0.062, 0.055, NAVY)
limb("ArmL_fore", (-0.42, -0.03, 0.74), (-0.44, -0.05, 0.52), 0.048, 0.045, SKIN)
sphere("HandL", (-0.44, -0.05, 0.5), (0.078, 0.078, 0.078), SKIN)
limb("ArmR_upper", (0.24, 0, 1.0), (0.46, -0.02, 0.82), 0.062, 0.055, NAVY)
limb("ArmR_fore", (0.46, -0.02, 0.82), (0.30, -0.15, 0.72), 0.048, 0.045, SKIN)
sphere("HandR", (0.30, -0.16, 0.71), (0.078, 0.078, 0.078), SKIN)

# Neck + head
cyl("Neck", (0, 0, 1.16), 0.10, 0.14, SKIN)
sphere("Skull", (0, 0, 1.34), (0.345, 0.328, 0.362), SKIN)
for s, sx in (("L", -1), ("R", 1)):
    sphere(f"Ear{s}", (sx * 0.34, 0, 1.34), (0.046, 0.067, 0.084), SKIN)

# Police cap + brim (raised so it covers the skull top; domed crown)
cap = cyl("CapTop", (0, 0.01, 1.60), 0.36, 0.22, NAVY, rot=(0.06, 0, 0))
cap.scale = (0.94, 0.94, 1.0)
sphere("CapDome", (0, 0.01, 1.70), (0.33, 0.33, 0.12), NAVY)
box("CapBrim", (0, -0.35, 1.54), (0.40, 0.21, 0.035), DARK, rot=(0.18, 0, 0))

# Face
for s, sx in (("L", -1), ("R", 1)):
    sphere(f"EyeWhite{s}", (sx * 0.135, -0.255, 1.37), (0.093, 0.067, 0.11), WHITE)
    sphere(f"Pupil{s}", (sx * 0.135, -0.31, 1.37), (0.0435, 0.026, 0.054), PUPIL)
    sphere(f"Glint{s}", (sx * 0.135 + 0.018, -0.335, 1.39), (0.015, 0.015, 0.015), WHITE)
    box(f"Brow{s}", (sx * 0.135, -0.30, 1.48), (0.15, 0.035, 0.035), DARK, rot=(0.25, 0, -sx * 0.18))
sphere("Nose", (0, -0.33, 1.28), (0.04, 0.04, 0.04), SKIN)
sphere("Mouth", (0, -0.27, 1.165), (0.10, 0.047, 0.036), MOUTH)

# Badge (chest, character's left) + whistle at mouth corner
box("Badge", (-0.13, -0.155, 0.92), (0.08, 0.02, 0.10), GOLD, rot=(0.5, 0, 0.08))
box("Whistle", (0.07, -0.29, 1.13), (0.04, 0.07, 0.028), SILVER, rot=(0.25, 0.35, 0.15))

# ---- ground + lights + camera ----
bpy.ops.mesh.primitive_circle_add(vertices=48, radius=14, fill_type='NGON', location=(0, 0, 0))
ground = bpy.context.active_object
ground.name = "Ground"
finish(ground, GROUND, smooth=False)

world = bpy.data.worlds.new("Sky")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes["Background"]
bg.inputs[0].default_value = (0.45, 0.65, 0.9, 1.0)
bg.inputs[1].default_value = 0.55

bpy.ops.object.light_add(type='SUN', location=(3, -2, 5))
sun = bpy.context.active_object
sun.name = "Sun"
sun.data.energy = 3.2
sun.data.angle = 0.18
look_at(sun, (0, 0, 0.7))

bpy.ops.object.light_add(type='AREA', location=(-2.6, -2.6, 2.0))
fill = bpy.context.active_object
fill.name = "Fill"
fill.data.energy = 55
fill.data.size = 2.5
look_at(fill, (0, 0, 0.8))

bpy.ops.object.light_add(type='AREA', location=(0.5, 2.8, 2.6))
rim = bpy.context.active_object
rim.name = "Rim"
rim.data.energy = 70
rim.data.size = 2.0
rim.data.color = (0.75, 0.85, 1.0)
look_at(rim, (0, 0, 0.9))

bpy.ops.object.camera_add(location=(1.55, -3.35, 1.3))
cam = bpy.context.active_object
cam.name = "Camera"
cam.data.lens = 52
look_at(cam, (0, 0, 0.82))
scene.camera = cam

# ---- render settings ----
scene.render.engine = 'CYCLES'
scene.cycles.samples = 32
scene.cycles.use_denoising = True
scene.cycles.device = 'CPU'
scene.render.resolution_x = 720
scene.render.resolution_y = 1000
scene.render.resolution_percentage = 100
scene.render.filepath = os.path.join(OUT_DIR, "policeman.png")
scene.view_settings.view_transform = 'AgX'
scene.view_settings.exposure = 0.35

blend_path = os.path.join(OUT_DIR, "policeman.blend")
bpy.ops.wm.save_as_mainfile(filepath=blend_path)
bpy.ops.render.render(write_still=True)
print("BUILT:", blend_path)
print("RENDERED:", scene.render.filepath)
