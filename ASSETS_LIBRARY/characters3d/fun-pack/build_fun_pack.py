# Fun Pack — chunky comedy low-poly characters as static GLBs (Blender, Z-up, faces -Y).
# Inspired by the attached low-poly reference sheet (hotdog guy, carrot with
# sunglasses, robot). Run: blender --background --python build_fun_pack.py
import bpy, os, math

HERE = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(name, rgb, rough=0.75):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*(c ** 2.2 for c in rgb), 1.0)
    b.inputs["Roughness"].default_value = rough
    return m

M = {
    "bun_top": mat("BunTop", (0.92, 0.72, 0.42)), "bun_side": mat("BunSide", (0.85, 0.62, 0.35)),
    "sausage": mat("Sausage", (0.78, 0.32, 0.22)), "mustard": mat("Mustard", (0.98, 0.78, 0.15)),
    "skin": mat("Skin", (0.95, 0.75, 0.55)), "dark": mat("Dark", (0.12, 0.10, 0.12)),
    "white": mat("White", (0.96, 0.95, 0.92)), "shoe": mat("Shoe", (0.35, 0.22, 0.14)),
    "carrot": mat("Carrot", (0.96, 0.48, 0.12)), "leaf": mat("Leaf", (0.25, 0.62, 0.22)),
    "shades": mat("Shades", (0.05, 0.05, 0.08), 0.35), "boot": mat("Boot", (0.30, 0.18, 0.10)),
    "robot": mat("Robot", (0.55, 0.68, 0.78), 0.4), "robot_dark": mat("RobotDark", (0.28, 0.34, 0.42), 0.5),
    "eye_glow": mat("EyeGlow", (0.35, 0.95, 1.0), 0.3), "red": mat("Red", (0.85, 0.20, 0.18)),
    "panel": mat("Panel", (0.20, 0.26, 0.34), 0.5),
}
M["eye_glow"].node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value = (0.35, 0.95, 1.0, 1.0)
M["eye_glow"].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 1.6

groups = {}
def grp(name):
    e = bpy.data.objects.new(name, None); bpy.context.collection.objects.link(e); groups[name] = e; return e

def put(o, g):
    o.parent = g if not isinstance(g, str) else groups[g]; return o

def sphere(name, g, loc, scale, material):
    bpy.ops.mesh.primitive_uv_sphere_add(location=loc, segments=18, ring_count=12)
    o = bpy.context.active_object; o.name = name; o.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    for p in o.data.polygons: p.use_smooth = True
    if material: o.data.materials.append(material)
    return put(o, g)

def box(name, g, loc, scale, material, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name; o.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    mod = o.modifiers.new("bev", 'BEVEL'); mod.width = 0.02; mod.segments = 2
    bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier=mod.name)
    if material: o.data.materials.append(material)
    return put(o, g)

def cyl(name, g, loc, radius, depth, material, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(location=loc, radius=radius, depth=depth, vertices=14, rotation=rot)
    o = bpy.context.active_object; o.name = name
    for p in o.data.polygons: p.use_smooth = True
    if material: o.data.materials.append(material)
    return put(o, g)

def cone(name, g, loc, r1, r2, depth, material, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(location=loc, radius1=r1, radius2=r2, depth=depth, vertices=16, rotation=rot)
    o = bpy.context.active_object; o.name = name
    for p in o.data.polygons: p.use_smooth = True
    if material: o.data.materials.append(material)
    return put(o, g)

def face(g, y, z, dx=0.09, dz_eye=0.0, mouth=True):
    gn = g.name if not isinstance(g, str) else g
    for s in (-1, 1):
        sphere(f"EyeW{gn}{s}", g, (dx * s, y, z + dz_eye), (0.035, 0.02, 0.045), M["white"])
        sphere(f"Eye{gn}{s}", g, (dx * s, y - 0.012, z + dz_eye), (0.020, 0.012, 0.028), M["dark"])
    if mouth:
        sphere(f"Mouth{gn}", g, (0, y - 0.006, z - 0.13), (0.055, 0.018, 0.022), M["dark"])

def stick_limbs(g, hip_z, shoulder_z, arm_mat, leg_mat, shoe_mat, shoe_scale=(0.07, 0.13, 0.05)):
    gn = g.name if not isinstance(g, str) else g
    for s in (-1, 1):
        cyl(f"Arm{gn}{s}", g, (0.34 * s, 0, shoulder_z - 0.18), 0.045, 0.36, arm_mat, rot=(0, 0.18 * s, 0))
        sphere(f"Hand{gn}{s}", g, (0.38 * s, 0, shoulder_z - 0.38), (0.055, 0.055, 0.06), arm_mat)
        cyl(f"Leg{gn}{s}", g, (0.13 * s, 0, hip_z / 2), 0.055, hip_z, leg_mat)
        box(f"Shoe{gn}{s}", g, (0.13 * s, -0.05, 0.045), shoe_scale, shoe_mat)

# ---------- HOTDOG MAN ----------
g = grp("HotdogMan")
sphere("BunTop", g, (0, 0.02, 0.82), (0.34, 0.24, 0.52), M["bun_top"])
sphere("BunL", g, (-0.24, 0.02, 0.78), (0.13, 0.20, 0.46), M["bun_side"])
sphere("BunR", g, (0.24, 0.02, 0.78), (0.13, 0.20, 0.46), M["bun_side"])
sphere("Sausage", g, (0, -0.14, 0.84), (0.20, 0.16, 0.44), M["sausage"])
# mustard squiggle: three tilted tori stacked on the sausage front
for i, z in enumerate((0.95, 0.78, 0.61)):
    bpy.ops.mesh.primitive_torus_add(location=(0, -0.29, z), major_radius=0.10, minor_radius=0.028,
                                     major_segments=20, minor_segments=8, rotation=(math.radians(78), 0, 0))
    o = bpy.context.active_object; o.name = f"Mustard{i}"; o.scale = (1.0, 1.0, 0.62)
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(M["mustard"]); put(o, g)
face(g, -0.30, 1.22, dx=0.085)
stick_limbs(g, 0.42, 1.02, M["skin"], M["skin"], M["shoe"])

# ---------- CARROT MAN (cool shades) ----------
g = grp("CarrotMan")
cone("CarrotBody", g, (0, 0, 0.78), 0.07, 0.30, 0.95, M["carrot"], rot=(math.pi, 0, 0))  # tip down
for i, a in enumerate((-0.5, 0.0, 0.5)):
    cone(f"Leaf{i}", g, (0.10 * math.sin(a * 3), 0, 1.42), 0.07, 0.01, 0.34, M["leaf"], rot=(a * 0.5, a, 0))
box("ShadesBar", g, (0, -0.24, 1.16), (0.24, 0.035, 0.045), M["shades"])
for s in (-1, 1):
    box(f"Lens{s}", g, (0.115 * s, -0.255, 1.16), (0.105, 0.03, 0.075), M["shades"])
    cyl(f"Temple{s}", g, (0.24 * s, -0.10, 1.18), 0.016, 0.26, M["shades"], rot=(math.radians(90), 0, 0))
sphere("Smirk", g, (0.03, -0.235, 0.97), (0.07, 0.02, 0.02), M["dark"])
stick_limbs(g, 0.34, 0.98, M["leaf"], M["leaf"], M["boot"])

# ---------- ROBOT KID ----------
g = grp("RobotKid")
box("RobotBody", g, (0, 0, 0.72), (0.30, 0.20, 0.34), M["robot"])
box("ChestPanel", g, (0, -0.20, 0.74), (0.20, 0.03, 0.20), M["panel"])
for i, (bx, cm) in enumerate(((-0.08, "red"), (0.0, "mustard"), (0.08, "eye_glow"))):
    sphere(f"Button{i}", g, (bx, -0.235, 0.80), (0.032, 0.02, 0.032), M[cm])
box("RobotHead", g, (0, 0, 1.28), (0.26, 0.22, 0.24), M["robot"], )
for s in (-1, 1):
    sphere(f"REye{s}", g, (0.10 * s, -0.225, 1.32), (0.045, 0.02, 0.06), M["eye_glow"])
    cyl(f"Ear{s}", g, (0.30 * s, 0, 1.28), 0.055, 0.08, M["robot_dark"], rot=(0, 0, math.radians(90)))
box("Grille", g, (0, -0.225, 1.13), (0.13, 0.02, 0.035), M["robot_dark"])
cyl("Antenna", g, (0, 0, 1.62), 0.02, 0.22, M["robot_dark"])
sphere("AntennaTip", g, (0, 0, 1.76), (0.055, 0.055, 0.055), M["red"])
stick_limbs(g, 0.40, 0.98, M["robot_dark"], M["robot"], M["robot_dark"], shoe_scale=(0.09, 0.13, 0.05))

# ---------- export one GLB per character ----------
for name, empty in groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    objs = [empty] + list(empty.children_recursive)
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = empty
    path = os.path.join(HERE, f"{name}.glb")
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True,
                              export_apply=True, export_yup=True)
    print(f"WROTE {path} ({os.path.getsize(path)//1024} KB)")
