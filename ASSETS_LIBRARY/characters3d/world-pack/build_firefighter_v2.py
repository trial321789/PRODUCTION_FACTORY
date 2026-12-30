# Firefighter #182 v2 — sculpted chibi vinyl proof (Blender Z-up, front -Y).
# Layered coat, reflective bands, belt+buckle, sculpted helmet+shield, expressive face.
# Run: blender --background --python build_firefighter_v2.py
import bpy, os, math
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "npcs", "Firefighter.glb")
os.makedirs(os.path.dirname(OUT), exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(name, rgb, rough=0.7, emit=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*(c ** 2.2 for c in rgb), 1.0)
    b.inputs["Roughness"].default_value = rough
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1.0); b.inputs["Emission Strength"].default_value = 1.2
    return m

SKIN = mat("Skin", (0.92,0.68,0.48), 0.65)
COAT = mat("TurnoutCoat", (0.88,0.38,0.16), 0.75)
COAT_D = mat("CoatDark", (0.72,0.28,0.12), 0.8)
PANTS = mat("PantsNavy", (0.16,0.20,0.32), 0.85)
BOOT = mat("BootBlack", (0.10,0.10,0.12), 0.55)
HELMET = mat("HelmetRed", (0.85,0.18,0.14), 0.45)
HELMET_D = mat("HelmetTrim", (0.62,0.12,0.10), 0.5)
GOLD = mat("Gold", (0.95,0.72,0.20), 0.35)
SILVER = mat("ReflectSilver", (0.85,0.88,0.90), 0.35, emit=(0.6,0.62,0.65))
YELBAND = mat("ReflectYellow", (0.98,0.85,0.25), 0.5, emit=(0.9,0.7,0.2))
DARKM = mat("DarkTrim", (0.14,0.13,0.15), 0.6)
WHITE = mat("EyeWhite", (0.98,0.97,0.94), 0.3)
IRIS = mat("Iris", (0.10,0.07,0.06), 0.35)
BROW = mat("BrowHair", (0.28,0.18,0.12), 0.8)
BLUSH = mat("Blush", (0.98,0.62,0.55), 0.8)
METAL = mat("TankMetal", (0.75,0.78,0.82), 0.35)

parts = []
def finish(o, mt, bone):
    if mt: o.data.materials.append(mt)
    vg = o.vertex_groups.new(name=bone); vg.add(list(range(len(o.data.vertices))), 1.0, 'REPLACE')
    parts.append(o); return o
def box(n, loc, sc, mt, bone, rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot); o = bpy.context.active_object; o.name = n; o.scale = sc
    bpy.ops.object.transform_apply(scale=True)
    md = o.modifiers.new("b",'BEVEL'); md.width = min(0.025, min(sc)*0.45); md.segments = 2
    bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier=md.name)
    return finish(o, mt, bone)
def sph(n, loc, sc, mt, bone, rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(location=loc, segments=24, ring_count=16, rotation=rot); o = bpy.context.active_object; o.name = n; o.scale = sc
    bpy.ops.object.transform_apply(scale=True)
    for p in o.data.polygons: p.use_smooth = True
    return finish(o, mt, bone)
def cyl(n, loc, r, d, mt, bone, rot=(0,0,0), v=20):
    bpy.ops.mesh.primitive_cylinder_add(location=loc, radius=r, depth=d, vertices=v, rotation=rot); o = bpy.context.active_object; o.name = n
    for p in o.data.polygons: p.use_smooth = True
    return finish(o, mt, bone)
def cone(n, loc, r1, r2, d, mt, bone, rot=(0,0,0), v=20):
    bpy.ops.mesh.primitive_cone_add(location=loc, radius1=r1, radius2=r2, depth=d, vertices=v, rotation=rot); o = bpy.context.active_object; o.name = n
    for p in o.data.polygons: p.use_smooth = True
    return finish(o, mt, bone)
def torus(n, loc, maj, mnr, mt, bone, rot=(0,0,0), sc=(1,1,1)):
    bpy.ops.mesh.primitive_torus_add(location=loc, major_radius=maj, minor_radius=mnr, major_segments=28, minor_segments=10, rotation=rot)
    o = bpy.context.active_object; o.name = n; o.scale = sc; bpy.ops.object.transform_apply(scale=True)
    return finish(o, mt, bone)

# ----- legs: cuffed navy pants + chunky boots -----
for side, s in (("L",-1),("R",1)):
    x = 0.105*s
    cone(f"Thigh{side}", (x,0,0.43), 0.075, 0.090, 0.20, PANTS, f"thigh.{side}")
    cone(f"Shin{side}", (x,0,0.21), 0.062, 0.075, 0.22, PANTS, f"shin.{side}")
    cyl(f"Cuff{side}", (x,0,0.13), 0.072, 0.07, DARKM, f"shin.{side}")
    box(f"Boot{side}", (x,-0.045,0.055), (0.085,0.135,0.055), BOOT, f"shin.{side}")
    sph(f"BootToe{side}", (x,-0.16,0.05), (0.085,0.07,0.05), BOOT, f"shin.{side}")

# ----- hips + tapered turnout coat -----
sph("Hips", (0,0,0.55), (0.24,0.18,0.13), PANTS, "hips")
cone("CoatSkirt", (0,0,0.66), 0.30, 0.25, 0.34, COAT, "spine")
sph("CoatChest", (0,0,0.88), (0.275,0.20,0.20), COAT, "spine")
# collar
torus("CoatCollar", (0,0,1.00), 0.145, 0.032, DARKM, "spine", sc=(1.15,0.9,1))
# reflective bands (torus scaled elliptical) + belt
torus("BandLow", (0,0,0.68), 0.285, 0.028, YELBAND, "spine", sc=(1.08,0.82,1))
torus("BandLowSilver", (0,0,0.735), 0.28, 0.016, SILVER, "spine", sc=(1.08,0.82,1))
torus("Belt", (0,0,0.58), 0.275, 0.035, DARKM, "hips", sc=(1.08,0.82,1))
box("BeltBuckle", (0,-0.24,0.58), (0.07,0.02,0.05), GOLD, "hips")
torus("BandChest", (0,0,0.95), 0.255, 0.025, YELBAND, "spine", sc=(1.12,0.85,1))
# pocket flaps + radio
box("CoatPocketL", (-0.16,-0.20,0.72), (0.09,0.03,0.10), COAT_D, "spine")
box("CoatPocketR", (0.16,-0.20,0.72), (0.09,0.03,0.10), COAT_D, "spine")
box("Radio", (0.21,-0.20,0.86), (0.05,0.04,0.09), DARKM, "spine")
cyl("RadioAntenna", (0.21,-0.20,1.00), 0.012, 0.20, DARKM, "spine")
box("Badge", (-0.14,-0.21,0.97), (0.05,0.015,0.07), GOLD, "spine")
# air tank on back + straps
cyl("AirTank", (0,0.27,0.82), 0.095, 0.52, METAL, "spine")
sph("AirTankTop", (0,0.27,1.10), (0.095,0.095,0.07), METAL, "spine")
for s in (-1,1):
    box(f"TankStrap{s}", (0.10*s,-0.02,0.92), (0.07,0.30,0.05), DARKM, "spine", rot=(0.5,0,0))

# ----- arms: tapered sleeves, reflective cuff band, mitten hands + thumb -----
for side, s in (("L",-1),("R",1)):
    cone(f"UpperArm{side}", (0.30*s,0,0.78), 0.055, 0.075, 0.24, COAT, f"upper_arm.{side}", rot=(0,0.22*s,0))
    cone(f"Forearm{side}", (0.335*s,0,0.56), 0.048, 0.062, 0.20, COAT, f"forearm.{side}", rot=(0,0.10*s,0))
    cyl(f"SleeveBand{side}", (0.345*s,0,0.50), 0.058, 0.045, SILVER, f"forearm.{side}")
    sph(f"Hand{side}", (0.35*s,0,0.42), (0.065,0.06,0.07), SKIN, f"forearm.{side}")
    sph(f"Thumb{side}", (0.30*s,-0.055,0.47), (0.028,0.028,0.04), SKIN, f"forearm.{side}")

# ----- head: egg/pear, ears, nose, expressive face -----
sph("HeadMain", (0,0,1.06), (0.30,0.27,0.28), SKIN, "head")
sph("HeadCheeks", (0,-0.03,0.97), (0.295,0.26,0.20), SKIN, "head")
sph("Nose", (0,-0.27,1.02), (0.045,0.04,0.04), SKIN, "head")
for s in (-1,1):
    sph(f"Ear{s}", (0.30*s,0,1.04), (0.06,0.045,0.075), SKIN, "head")
    sph(f"EyeWhite{s}", (0.115*s,-0.235,1.08), (0.055,0.032,0.075), WHITE, "head")
    sph(f"Iris{s}", (0.115*s,-0.262,1.08), (0.030,0.02,0.046), IRIS, "head")
    sph(f"Highlight{s}", (0.10*s,-0.278,1.11), (0.013,0.01,0.013), WHITE, "head")
    box(f"Brow{s}", (0.115*s,-0.245,1.20), (0.075,0.018,0.024), BROW, "head", rot=(0,0,-0.28*s))
    sph(f"Blush{s}", (0.19*s,-0.205,0.97), (0.055,0.028,0.035), BLUSH, "head")
# smile: torus arc half-buried in face
torus("Smile", (0,-0.24,0.99), 0.075, 0.016, BROW, "head", rot=(math.radians(90),0,0), sc=(1,1,0.7))

# ----- sculpted fire helmet: dome + brim + ridge + shield + neck guard -----
sph("HelmetDome", (0,0.02,1.28), (0.335,0.31,0.22), HELMET, "head")
cyl("HelmetBrim", (0,-0.02,1.21), 0.38, 0.04, HELMET, "head", rot=(0.10,0,0))
box("HelmetRidge", (0,0.01,1.42), (0.045,0.30,0.05), HELMET_D, "head", rot=(0.30,0,0))
box("HelmetShield", (0,-0.29,1.26), (0.095,0.02,0.13), GOLD, "head", rot=(0.35,0,0))
box("HelmetShieldIn", (0,-0.305,1.26), (0.065,0.01,0.09), HELMET_D, "head", rot=(0.35,0,0))
sph("NeckGuard", (0,0.24,1.08), (0.30,0.12,0.22), HELMET_D, "head")

# ----- armature (same chibi skeleton as NPC pack) -----
bpy.ops.object.select_all(action='DESELECT')
for o in parts: o.select_set(True)
bpy.context.view_layer.objects.active = parts[0]
bpy.ops.object.join()
body = bpy.context.active_object; body.name = "FirefighterBody"
arm_data = bpy.data.armatures.new("FirefighterRig")
arm = bpy.data.objects.new("FirefighterRig", arm_data); bpy.context.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT')
def bone(nm, hd, tl, parent=None):
    b = arm_data.edit_bones.new(nm); b.head, b.tail = hd, tl
    if parent: b.parent = arm_data.edit_bones[parent]
bone("hips",(0,0,0.52),(0,0,0.62)); bone("spine",(0,0,0.62),(0,0,0.88),"hips"); bone("head",(0,0,0.88),(0,0,1.30),"spine")
for side, s in (("L",-1),("R",1)):
    bone(f"thigh.{side}",(0.105*s,0,0.52),(0.105*s,0,0.32),"hips")
    bone(f"shin.{side}",(0.105*s,0,0.32),(0.105*s,0,0.10),f"thigh.{side}")
    bone(f"upper_arm.{side}",(0.26*s,0,0.88),(0.28*s,0,0.66),"spine")
    bone(f"forearm.{side}",(0.28*s,0,0.66),(0.28*s,0,0.46),f"upper_arm.{side}")
bpy.ops.object.mode_set(mode='OBJECT')
mod = body.modifiers.new("Armature",'ARMATURE'); mod.object = arm
bpy.ops.object.select_all(action='DESELECT'); body.select_set(True); arm.select_set(True)
bpy.context.view_layer.objects.active = arm
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_apply=True, export_yup=True)
print(f"WROTE {OUT} ({os.path.getsize(OUT)//1024} KB)")
