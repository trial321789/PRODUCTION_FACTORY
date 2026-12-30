# TN Teen Girl — skinned GLB built in Blender (background mode).
# Style matches the Three.js bighead preset tn_teen_girl (teal top, cream pants,
# long black hair, brown skin) but as ONE portable skinned mesh + walk clip.
# Run: blender --background --python build_tn_girl.py
import bpy, math, os
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "TnGirl.glb")

# clean slate
bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(name, rgb):
    m = bpy.data.materials.new(name); m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    lin = tuple(c ** 2.2 for c in rgb)  # authoring values are sRGB; Principled wants linear
    bsdf.inputs["Base Color"].default_value = (*lin, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.8
    return m

SKIN  = mat("Skin",  (0.69, 0.47, 0.28))
SHIRT = mat("Shirt", (0.35, 0.60, 0.54))
PANTS = mat("Pants", (0.91, 0.86, 0.78))
HAIR  = mat("Hair",  (0.08, 0.06, 0.05))
DARK  = mat("Dark",  (0.12, 0.09, 0.08))

parts = []  # (obj, bone_name)

def P(x, up, depth):
    """Authoring coords are Y-up (x, up, depth); Blender is Z-up: (x, -depth, up)."""
    return (x, -depth, up)

def finish(obj, material, bone):
    if material: obj.data.materials.append(material)
    vg = obj.vertex_groups.new(name=bone)
    vg.add(list(range(len(obj.data.vertices))), 1.0, 'REPLACE')
    parts.append(obj)
    return obj

def add_cube(name, loc, scale, material, bone, bevel=0.02):
    bpy.ops.mesh.primitive_cube_add(location=P(*loc))
    o = bpy.context.active_object; o.name = name; o.scale = (scale[0], scale[2], scale[1])
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        mod = o.modifiers.new("bev", 'BEVEL'); mod.width = bevel; mod.segments = 2
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.modifier_apply(modifier=mod.name)
    return finish(o, material, bone)

def add_sphere(name, loc, scale, material, bone):
    bpy.ops.mesh.primitive_uv_sphere_add(location=P(*loc), segments=20, ring_count=14)
    o = bpy.context.active_object; o.name = name; o.scale = (scale[0], scale[2], scale[1])
    bpy.ops.object.transform_apply(scale=True)
    for p in o.data.polygons: p.use_smooth = True
    return finish(o, material, bone)

def add_cyl(name, loc, radius, depth, material, bone, rot=(0,0,0)):
    bpy.ops.mesh.primitive_cylinder_add(location=P(*loc), radius=radius, depth=depth, vertices=14, rotation=rot)
    o = bpy.context.active_object; o.name = name
    for p in o.data.polygons: p.use_smooth = True
    return finish(o, material, bone)

# ---- proportions (big-head style, ~1.62 m) ----
# legs: hip y=0.86, knee 0.46, ankle 0.08 ; torso to shoulders 1.22 ; head center 1.38
for side, s in (("L", -1), ("R", 1)):
    x = 0.11 * s
    add_cyl(f"Thigh{s}", (x, 0.66, 0), 0.075, 0.40, PANTS, f"thigh.{side}")
    add_cyl(f"Shin{s}",  (x, 0.27, 0), 0.060, 0.38, PANTS, f"shin.{side}")
    add_cube(f"Foot{s}", (x, 0.045, 0.06), (0.075, 0.045, 0.14), DARK, f"shin.{side}", 0.015)
    # arms hang down: shoulder 1.18, elbow 0.88, wrist 0.60
    add_cyl(f"UpperArm{s}", (0.30 * s, 1.03, 0), 0.055, 0.30, SHIRT, f"upper_arm.{side}")
    add_cyl(f"ForeArm{s}",  (0.30 * s, 0.74, 0), 0.047, 0.28, SKIN,  f"forearm.{side}")
    add_sphere(f"Hand{s}",  (0.30 * s, 0.58, 0), (0.055, 0.065, 0.055), SKIN, f"forearm.{side}")

add_sphere("Hips", (0, 0.90, 0), (0.23, 0.11, 0.165), PANTS, "hips")
add_sphere("Torso", (0, 1.06, 0), (0.255, 0.21, 0.165), SHIRT, "spine")
add_cyl("Neck", (0, 1.27, 0), 0.055, 0.10, SKIN, "head")
add_sphere("Head", (0, 1.42, 0), (0.29, 0.26, 0.26), SKIN, "head")
# face (front = +depth): oval eyes, brows, small mouth — sits proud of the head sphere
for s in (-1, 1):
    add_sphere(f"Eye{s}", (0.105 * s, 1.44, 0.235), (0.034, 0.052, 0.020), DARK, "head")
    brow = add_cube(f"Brow{s}", (0.085 * s, 1.525, 0.255), (0.042, 0.013, 0.016), DARK, "head", 0.004)
    brow.rotation_euler = (0, 0, 0.18 * s)
add_sphere("Mouth", (0, 1.335, 0.245), (0.042, 0.020, 0.014), DARK, "head")
# hair: cap sits high/back so the face stays clear; long back fall + slim side locks
add_sphere("HairCap", (0, 1.50, -0.055), (0.305, 0.25, 0.275), HAIR, "head")
add_sphere("HairBack", (0, 1.08, -0.19), (0.235, 0.36, 0.10), HAIR, "head")
for s in (-1, 1):
    add_sphere(f"HairSide{s}", (0.265 * s, 1.22, -0.03), (0.045, 0.26, 0.13), HAIR, "head")

# join all parts into one skinned body (materials + vertex groups preserved)
bpy.ops.object.select_all(action='DESELECT')
for o in parts: o.select_set(True)
bpy.context.view_layer.objects.active = parts[0]
bpy.ops.object.join()
body = bpy.context.active_object; body.name = "TnGirlBody"

# ---- armature ----
arm_data = bpy.data.armatures.new("TnGirlRig")
arm = bpy.data.objects.new("TnGirlRig", arm_data)
bpy.context.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm
bpy.ops.object.mode_set(mode='EDIT')

def bone(name, head, tail, parent=None):
    b = arm_data.edit_bones.new(name)
    b.head, b.tail = P(*head), P(*tail)
    if parent: b.parent = arm_data.edit_bones[parent]
    return b

eb = arm_data.edit_bones
bone("hips",    (0, 0.90, 0), (0, 0.98, 0))
bone("spine",   (0, 0.98, 0), (0, 1.18, 0), "hips")
bone("head",    (0, 1.24, 0), (0, 1.62, 0), "spine")
for side, s in (("L", -1), ("R", 1)):
    bone(f"thigh.{side}",     (0.11*s, 0.86, 0), (0.11*s, 0.46, 0), "hips")
    bone(f"shin.{side}",      (0.11*s, 0.46, 0), (0.11*s, 0.08, 0), f"thigh.{side}")
    bone(f"upper_arm.{side}", (0.28*s, 1.18, 0), (0.30*s, 0.88, 0), "spine")
    bone(f"forearm.{side}",   (0.30*s, 0.88, 0), (0.30*s, 0.60, 0), f"upper_arm.{side}")

bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.object.select_all(action='DESELECT')
body.select_set(True); arm.select_set(True)
bpy.context.view_layer.objects.active = arm
bpy.ops.object.mode_set(mode='POSE')
mod = body.modifiers.new("Armature", 'ARMATURE'); mod.object = arm

# ---- walk cycle: 24 frames @24fps = 1s loop, authored on pose bones ----
scene = bpy.context.scene
scene.frame_start, scene.frame_end = 1, 24
scene.render.fps = 24
act = bpy.data.actions.new("Walk"); act.use_fake_user = True
arm.animation_data_create(); arm.animation_data.action = act

def key(frame):
    scene.frame_set(frame)
    ph = (frame - 1) / 24.0 * math.tau
    poses = {
        "hips":      (0.03 * math.cos(ph*2) , 0, 0.04 * math.sin(ph)),
        "spine":     (0.06, 0.10 * math.sin(ph), 0),
        "thigh.L":   ( 0.55 * math.sin(ph), 0, 0),
        "thigh.R":   (-0.55 * math.sin(ph), 0, 0),
        "shin.L":    (max(0.0, -0.70 * math.sin(ph - 0.6)), 0, 0),
        "shin.R":    (max(0.0,  0.70 * math.sin(ph - 0.6)), 0, 0),
        "upper_arm.L": (-0.45 * math.sin(ph), 0,  0.06),
        "upper_arm.R": ( 0.45 * math.sin(ph), 0, -0.06),
        "forearm.L": (-0.35 - 0.15 * math.sin(ph), 0, 0),
        "forearm.R": (-0.35 + 0.15 * math.sin(ph), 0, 0),
        "head":      (0.04, -0.08 * math.sin(ph), 0),
    }
    for name, rot in poses.items():
        pb = arm.pose.bones[name]
        pb.rotation_mode = 'XYZ'
        pb.rotation_euler = (rot[0], rot[2], rot[1])  # authoring Y-up -> Blender Z-up axes
        pb.keyframe_insert("rotation_euler", frame=frame)
    # hips bob via location z
    hb = arm.pose.bones["hips"]
    hb.location = (0, 0, 0.025 * math.cos(ph*2))
    hb.keyframe_insert("location", frame=frame)

for f in (1, 6, 12, 18, 24):
    key(f)
scene.frame_set(1)

# ---- export GLB (mesh + rig + Walk action) ----
bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.object.select_all(action='DESELECT')
body.select_set(True); arm.select_set(True)
bpy.context.view_layer.objects.active = arm
bpy.ops.export_scene.gltf(
    filepath=OUT, export_format='GLB',
    export_animations=True, export_animation_mode='ACTIONS',
    export_apply=True, export_yup=True,
)
print(f"WROTE {OUT} ({os.path.getsize(OUT)//1024} KB)")
