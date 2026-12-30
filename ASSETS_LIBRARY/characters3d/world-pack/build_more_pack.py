# More Pack — second batch of our own static GLB assets (Blender, Z-up, faces -Y):
# VillageWell (village), BananaMan (people/fun), IceCreamCart (town),
# Satellite (universe), HotAirBalloon (world).
# Run: blender --background --python build_more_pack.py
import bpy, os, math

HERE = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(name, rgb, rough=0.8, emit=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*(c ** 2.2 for c in rgb), 1.0)
    b.inputs["Roughness"].default_value = rough
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1.0)
        b.inputs["Emission Strength"].default_value = 1.3
    return m

M = {
    "stone": mat("Stone", (0.58, 0.58, 0.60)), "stone_d": mat("StoneDark", (0.42, 0.42, 0.46)),
    "wood": mat("Wood", (0.48, 0.32, 0.18)), "rope": mat("Rope", (0.80, 0.68, 0.45)),
    "water": mat("WellWater", (0.20, 0.55, 0.85), 0.25),
    "banana": mat("Banana", (0.98, 0.85, 0.25)), "banana_in": mat("BananaIn", (0.99, 0.94, 0.70)),
    "dark": mat("Dark", (0.12, 0.10, 0.12)), "white": mat("White", (0.96, 0.95, 0.92)),
    "skin": mat("Skin", (0.95, 0.75, 0.55)), "shoe": mat("Shoe", (0.85, 0.30, 0.25)),
    "cart": mat("CartBody", (0.95, 0.55, 0.65)), "cart_top": mat("CartTop", (0.98, 0.95, 0.90)),
    "cone_pink": mat("ConePink", (0.98, 0.45, 0.65)), "ice_swirl": mat("IceSwirl", (0.98, 0.85, 0.55)),
    "metal": mat("SatMetal", (0.75, 0.78, 0.82), 0.35), "panel_blue": mat("SolarPanel", (0.15, 0.35, 0.85), 0.3),
    "gold_foil": mat("GoldFoil", (0.95, 0.70, 0.20), 0.35),
    "balloon": mat("Balloon", (0.90, 0.30, 0.25)), "balloon2": mat("BalloonStripe", (0.98, 0.80, 0.25)),
    "basket": mat("Basket", (0.62, 0.45, 0.28)),
}

groups = {}
def grp(name):
    e = bpy.data.objects.new(name, None); bpy.context.collection.objects.link(e); groups[name] = e; return e

def put(o, g):
    o.parent = g if not isinstance(g, str) else groups[g]; return o

def box(name, g, loc, scale, material, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name; o.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    mod = o.modifiers.new("bev", 'BEVEL'); mod.width = min(0.03, min(scale) * 0.4); mod.segments = 2
    bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier=mod.name)
    if material: o.data.materials.append(material)
    return put(o, g)

def sphere(name, g, loc, scale, material, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(location=loc, segments=20, ring_count=14, rotation=rot)
    o = bpy.context.active_object; o.name = name; o.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    for p in o.data.polygons: p.use_smooth = True
    if material: o.data.materials.append(material)
    return put(o, g)

def cyl(name, g, loc, r, depth, material, rot=(0, 0, 0), verts=18):
    bpy.ops.mesh.primitive_cylinder_add(location=loc, radius=r, depth=depth, vertices=verts, rotation=rot)
    o = bpy.context.active_object; o.name = name
    for p in o.data.polygons: p.use_smooth = True
    if material: o.data.materials.append(material)
    return put(o, g)

def cone(name, g, loc, r1, r2, depth, material, rot=(0, 0, 0), verts=18):
    bpy.ops.mesh.primitive_cone_add(location=loc, radius1=r1, radius2=r2, depth=depth, vertices=verts, rotation=rot)
    o = bpy.context.active_object; o.name = name
    for p in o.data.polygons: p.use_smooth = True
    if material: o.data.materials.append(material)
    return put(o, g)

def torus(name, g, loc, major, minor, material, rot=(0, 0, 0), scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_torus_add(location=loc, major_radius=major, minor_radius=minor,
                                     major_segments=24, minor_segments=10, rotation=rot)
    o = bpy.context.active_object; o.name = name; o.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    if material: o.data.materials.append(material)
    return put(o, g)

# ---------- Village Well ----------
g = grp("VillageWell")
cyl("WellRing", g, (0, 0, 0.35), 0.62, 0.70, M["stone"])
cyl("WellRim", g, (0, 0, 0.73), 0.68, 0.10, M["stone_d"])
cyl("WellWater", g, (0, 0, 0.66), 0.52, 0.04, M["water"])
for s in (-1, 1):
    cyl(f"WellPost{s}", g, (0.62 * s, 0, 1.05), 0.06, 1.45, M["wood"])
cyl("WellRoller", g, (0, 0, 1.45), 0.07, 1.35, M["wood"], rot=(0, 0, math.radians(90)))
cone("WellRoof", g, (0, 0, 1.95), 1.05, 0.08, 0.50, M["wood"], verts=4)
bpy.data.objects["WellRoof"].rotation_euler = (0, 0, math.radians(45))
cyl("WellRope", g, (0, 0, 1.15), 0.025, 0.55, M["rope"])
cyl("WellBucket", g, (0, 0, 0.82), 0.14, 0.22, M["wood"])

# ---------- Banana Man ----------
g = grp("BananaMan")
# crescent body: torus arc look via rotated torus segment (full torus pinched by banana-inner sphere)
torus("BananaBody", g, (0, 0.05, 1.05), 0.42, 0.17, M["banana"], rot=(0, 0, 0), scale=(1, 1, 1.25))
sphere("BananaInner", g, (0, -0.10, 1.08), (0.30, 0.20, 0.48), M["banana_in"])
cyl("BananaStem", g, (0.18, 0.05, 1.52), 0.045, 0.22, M["leaf"] if "leaf" in M else M["wood"], rot=(0, 0.5, 0))
for s in (-1, 1):
    sphere(f"BEye{s}", g, (0.10 * s, -0.26, 1.22), (0.038, 0.02, 0.05), M["dark"])
sphere("BSmile", g, (0, -0.27, 1.02), (0.07, 0.02, 0.025), M["dark"])
for s in (-1, 1):
    cyl(f"BArm{s}", g, (0.42 * s, 0, 0.92), 0.045, 0.34, M["banana"], rot=(0, 0.35 * s, 0))
    cyl(f"BLeg{s}", g, (0.14 * s, 0, 0.30), 0.055, 0.55, M["skin"])
    box(f"BShoe{s}", g, (0.14 * s, -0.06, 0.05), (0.075, 0.13, 0.05), M["shoe"])

# ---------- Ice Cream Cart (town) ----------
g = grp("IceCreamCart")
box("CartBox", g, (0, 0, 0.62), (0.55, 0.38, 0.34), M["cart"])
box("CartCounter", g, (0, -0.05, 1.00), (0.62, 0.48, 0.06), M["cart_top"])
for s in (-1, 1):
    cyl(f"CartPole{s}", g, (0.50 * s, 0.10, 1.45), 0.03, 0.95, M["wood"])
cone("CartUmbrella", g, (0, 0, 2.02), 0.85, 0.04, 0.38, M["cone_pink"], verts=12)
sphere("CartUmbrellaTip", g, (0, 0, 2.24), (0.06, 0.06, 0.06), M["cart_top"])
for i, (x, cm) in enumerate(((-0.25, "cone_pink"), (0.0, "ice_swirl"), (0.25, "cone_pink"))):
    cone(f"ScoopCone{i}", g, (x, -0.28, 1.16), 0.085, 0.015, 0.20, M["cone_pink"], rot=(math.pi, 0, 0))
    sphere(f"Scoop{i}", g, (x, -0.28, 1.30), (0.10, 0.10, 0.09), M[cm])
for sx in (-1, 1):
    for sy in (-1, 1):
        cyl(f"CartWheel{sx}_{sy}", g, (0.58 * sx, 0.28 * sy, 0.24), 0.24, 0.07, M["dark"], rot=(0, 0, math.radians(90)))
box("CartSign", g, (0, -0.40, 0.72), (0.40, 0.03, 0.14), M["cart_top"])

# ---------- Satellite (universe) ----------
g = grp("Satellite")
box("SatBody", g, (0, 0, 0.85), (0.34, 0.34, 0.42), M["gold_foil"])
cyl("SatDishNeck", g, (0, -0.30, 0.85), 0.06, 0.35, M["metal"], rot=(math.radians(90), 0, 0))
cone("SatDish", g, (0, -0.52, 0.85), 0.34, 0.05, 0.18, M["metal"], rot=(-math.radians(90), 0, 0))
for s in (-1, 1):
    box(f"SolarPanel{s}", g, (0.85 * s, 0, 0.85), (0.55, 0.03, 0.34), M["panel_blue"])
    cyl(f"SatBoom{s}", g, (0.40 * s, 0, 0.85), 0.035, 0.35, M["metal"], rot=(0, 0, math.radians(90)))
cyl("SatAntenna", g, (0, 0, 1.45), 0.025, 0.45, M["metal"])
sphere("SatBeacon", g, (0, 0, 1.70), (0.06, 0.06, 0.06), M["cone_pink"])

# ---------- Hot Air Balloon (world) ----------
g = grp("HotAirBalloon")
sphere("BalloonEnvelope", g, (0, 0, 1.55), (0.72, 0.72, 0.85), M["balloon"])
torus("BalloonStripe1", g, (0, 0, 1.55), 0.72, 0.045, M["balloon2"], rot=(0, 0, 0))
torus("BalloonStripe2", g, (0, 0, 1.55), 0.72, 0.045, M["balloon2"], rot=(0, math.radians(90), 0))
cone("BalloonNeck", g, (0, 0, 0.78), 0.30, 0.12, 0.35, M["balloon"])
box("BalloonBasket", g, (0, 0, 0.32), (0.34, 0.34, 0.26), M["basket"])
for sx in (-1, 1):
    for sy in (-1, 1):
        cyl(f"BalloonRope{sx}_{sy}", g, (0.28 * sx, 0.28 * sy, 0.62), 0.018, 0.45, M["rope"])

# ---------- export ----------
for name, empty in groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in [empty] + list(empty.children_recursive): o.select_set(True)
    bpy.context.view_layer.objects.active = empty
    path = os.path.join(HERE, f"{name}.glb")
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True,
                              export_apply=True, export_yup=True)
    print(f"WROTE {path} ({os.path.getsize(path)//1024} KB)")
