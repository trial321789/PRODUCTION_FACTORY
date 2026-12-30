# More Pack 2 — CityBus (city), VillageShrine (village), AlienPlant (universe).
# Static GLBs, Blender Z-up. Run: blender --background --python build_more2_pack.py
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
    "bus_yellow": mat("BusYellow", (0.98, 0.75, 0.20), 0.5),
    "bus_glass": mat("BusGlass", (0.45, 0.78, 0.95), 0.25, emit=(0.25, 0.6, 0.9)),
    "tire": mat("Tire", (0.10, 0.10, 0.12)), "hub": mat("Hub", (0.80, 0.82, 0.85), 0.35),
    "stone": mat("ShrineStone", (0.62, 0.60, 0.58)), "gold": mat("Gold", (0.95, 0.72, 0.20), 0.4),
    "flame": mat("LampFlame", (1.0, 0.80, 0.35), emit=(1.0, 0.65, 0.25)),
    "terra": mat("TerraRed", (0.82, 0.42, 0.28)),
    "alien_stem": mat("AlienStem", (0.45, 0.90, 0.85), 0.4, emit=(0.2, 0.8, 0.7)),
    "alien_cap": mat("AlienCap", (0.65, 0.45, 0.98), 0.4, emit=(0.45, 0.25, 0.9)),
    "alien_orb": mat("AlienOrb", (0.55, 1.0, 0.90), 0.3, emit=(0.35, 1.0, 0.85)),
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

# ---------- City Bus (long in X, front -Y... build along X axis) ----------
g = grp("CityBus")
box("BusBody", g, (0, 0, 0.72), (1.35, 0.42, 0.52), M["bus_yellow"])
box("BusWindshield", g, (1.05, -0.20, 0.92), (0.34, 0.26, 0.30), M["bus_glass"], rot=(0, 0.35, 0))
for i in range(5):
    box(f"BusWindow{i}", g, (-0.95 + i * 0.48, -0.43, 0.92), (0.17, 0.02, 0.22), M["bus_glass"])
box("BusStripe", g, (0, -0.43, 0.52), (1.28, 0.02, 0.10), M["bus_glass"])
for sx in (-0.85, 0.85):
    for sy in (-0.42, 0.42):
        cyl(f"BusWheel{sx}_{sy}", g, (sx, sy, 0.26), 0.26, 0.12, M["tire"], rot=(math.radians(90), 0, 0))
        cyl(f"BusHub{sx}_{sy}", g, (sx, sy * 1.02, 0.26), 0.11, 0.14, M["hub"], rot=(math.radians(90), 0, 0))
box("BusSign", g, (1.18, -0.30, 1.12), (0.22, 0.20, 0.10), M["bus_glass"])

# ---------- Village Shrine ----------
g = grp("VillageShrine")
box("ShrineBase", g, (0, 0, 0.30), (0.55, 0.45, 0.30), M["stone"])
box("ShrineMid", g, (0, 0, 0.78), (0.42, 0.34, 0.22), M["terra"])
cone("ShrineRoof", g, (0, 0, 1.18), 0.72, 0.06, 0.42, M["gold"], verts=4)
bpy.data.objects["ShrineRoof"].rotation_euler = (0, 0, math.radians(45))
sphere("ShrineFinial", g, (0, 0, 1.45), (0.09, 0.09, 0.12), M["gold"])
sphere("ShrineFlame", g, (0, -0.30, 0.72), (0.09, 0.07, 0.14), M["flame"])
box("ShrineNiche", g, (0, -0.36, 0.78), (0.20, 0.04, 0.20), M["stone"])

# ---------- Alien Plant ----------
g = grp("AlienPlant")
cyl("AlienRock", g, (0, 0, 0.10), 0.55, 0.20, M["stone"])
cyl("AlienStem", g, (0, 0, 0.65), 0.09, 0.95, M["alien_stem"], rot=(0.12, 0.08, 0))
sphere("AlienBulb", g, (0.06, 0, 1.18), (0.30, 0.30, 0.26), M["alien_cap"])
for i, a in enumerate((0.6, 2.5, 4.4)):
    x, y = 0.34 * math.sin(a), 0.34 * math.cos(a)
    sphere(f"AlienOrb{i}", g, (x, y, 1.02 + 0.12 * math.sin(a * 2)), (0.11, 0.11, 0.11), M["alien_orb"])
    cyl(f"AlienStalk{i}", g, (x * 0.55, y * 0.55, 0.85), 0.03, 0.5, M["alien_stem"], rot=(0.5 * math.cos(a), 0.5 * math.sin(a), 0))

for name, empty in groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in [empty] + list(empty.children_recursive): o.select_set(True)
    bpy.context.view_layer.objects.active = empty
    path = os.path.join(HERE, f"{name}.glb")
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True,
                              export_apply=True, export_yup=True)
    print(f"WROTE {path} ({os.path.getsize(path)//1024} KB)")
