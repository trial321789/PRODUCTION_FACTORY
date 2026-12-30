# World Pack — our own situation assets as static GLBs (Blender, Z-up, fronts -Y):
# VillageHut (village), TempleGopuram (town/heritage), CityBuilding (city),
# Rocket (universe), WorldGlobe (world). Run: blender --background --python build_world_pack.py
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
        b.inputs["Emission Strength"].default_value = 1.4
    return m

M = {
    "mud": mat("MudWall", (0.82, 0.68, 0.50)), "thatch": mat("Thatch", (0.72, 0.55, 0.28)),
    "wood": mat("Wood", (0.48, 0.32, 0.18)), "door": mat("Door", (0.35, 0.20, 0.10)),
    "window": mat("WindowGlow", (1.0, 0.85, 0.45), emit=(1.0, 0.75, 0.35)),
    "stone": mat("Stone", (0.55, 0.55, 0.58)), "gold": mat("Gold", (0.95, 0.72, 0.20), 0.4),
    "terra1": mat("Terra1", (0.85, 0.45, 0.30)), "terra2": mat("Terra2", (0.90, 0.62, 0.30)),
    "terra3": mat("Terra3", (0.45, 0.65, 0.55)), "terra4": mat("Terra4", (0.55, 0.45, 0.75)),
    "glass": mat("Glass", (0.45, 0.75, 0.95), 0.25), "concrete": mat("Concrete", (0.62, 0.64, 0.68)),
    "sign": mat("NeonSign", (1.0, 0.35, 0.75), emit=(1.0, 0.25, 0.65)),
    "rocket": mat("RocketBody", (0.92, 0.92, 0.94), 0.35), "fin": mat("Fin", (0.85, 0.25, 0.20)),
    "porthole": mat("Porthole", (0.35, 0.80, 1.0), emit=(0.3, 0.75, 1.0)),
    "ocean": mat("Ocean", (0.15, 0.45, 0.85), 0.35), "land": mat("Land", (0.35, 0.72, 0.35)),
    "stand": mat("Stand", (0.40, 0.28, 0.16)),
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

def sphere(name, g, loc, scale, material):
    bpy.ops.mesh.primitive_uv_sphere_add(location=loc, segments=20, ring_count=14)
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

# ---------- Village Hut ----------
g = grp("VillageHut")
box("HutWalls", g, (0, 0, 0.55), (0.85, 0.65, 0.55), M["mud"])
cone("ThatchRoof", g, (0, 0, 1.42), 1.35, 0.12, 0.65, M["thatch"], verts=4)
# rotate roof 45deg so flat sides align with walls
roof = bpy.data.objects["ThatchRoof"]; roof.rotation_euler = (0, 0, math.radians(45))
box("HutDoor", g, (-0.25, -0.66, 0.42), (0.18, 0.04, 0.42), M["door"])
box("HutWindow", g, (0.35, -0.66, 0.68), (0.20, 0.04, 0.18), M["window"])
cyl("HutPot", g, (0.75, -0.55, 0.16), 0.16, 0.32, M["terra1"])

# ---------- Temple Gopuram (stepped tower) ----------
g = grp("TempleGopuram")
tiers = [("terra1", 1.05, 0.30), ("terra2", 0.85, 0.62), ("terra3", 0.65, 0.92), ("terra4", 0.45, 1.20)]
for i, (cm, half, z) in enumerate(tiers):
    box(f"Tier{i}", g, (0, 0, z), (half, half * 0.8, 0.17), M[cm])
    # little statue bumps along the front edge of each tier
    n = 3 + i
    for k in range(n):
        x = -half * 0.7 + (1.4 * half) * k / max(n - 1, 1)
        sphere(f"Statue{i}_{k}", g, (x, -half * 0.8 - 0.02, z + 0.10), (0.07, 0.07, 0.10), M["gold"])
cone("GopuramTop", g, (0, 0, 1.55), 0.38, 0.05, 0.45, M["gold"], verts=4)
cone("Kalasham", g, (0, 0, 1.88), 0.10, 0.01, 0.25, M["gold"])
box("TempleDoor", g, (0, -0.86, 0.28), (0.22, 0.05, 0.28), M["door"])

# ---------- City Building ----------
g = grp("CityBuilding")
box("Tower", g, (0, 0, 1.15), (0.55, 0.45, 1.15), M["concrete"])
box("TowerTop", g, (0, 0, 2.42), (0.62, 0.52, 0.14), M["concrete"])
box("NeonSign", g, (0, -0.47, 2.05), (0.42, 0.03, 0.16), M["sign"])
for row in range(5):
    for col in range(3):
        lit = (row * 3 + col) % 3 != 1
        box(f"Win{row}_{col}", g, (-0.30 + col * 0.30, -0.46, 0.45 + row * 0.38),
            (0.10, 0.02, 0.13), M["window"] if lit else M["glass"])
box("Entrance", g, (0, -0.46, 0.22), (0.20, 0.03, 0.22), M["glass"])

# ---------- Rocket ----------
g = grp("Rocket")
cyl("RocketBody", g, (0, 0, 0.95), 0.30, 1.15, M["rocket"])
cone("RocketNose", g, (0, 0, 1.75), 0.30, 0.02, 0.50, M["fin"])
cyl("RocketBand", g, (0, 0, 0.55), 0.315, 0.12, M["fin"])
sphere("Porthole1", g, (0, -0.29, 1.15), (0.11, 0.05, 0.11), M["porthole"])
sphere("Porthole2", g, (0, -0.29, 0.75), (0.09, 0.05, 0.09), M["porthole"])
for i, a in enumerate((0, 2.094, 4.189)):
    x, y = 0.34 * math.sin(a), 0.34 * math.cos(a)
    fin = box(f"Fin{i}", g, (x, y, 0.32), (0.05, 0.22, 0.30), M["fin"])
    fin.rotation_euler = (0, 0, -a)
cone("Flame", g, (0, 0, 0.18), 0.22, 0.02, 0.40, M["mustard"] if "mustard" in M else M["fin"], rot=(math.pi, 0, 0))

# ---------- World Globe ----------
g = grp("WorldGlobe")
sphere("OceanBall", g, (0, 0, 1.05), (0.62, 0.62, 0.62), M["ocean"])
# blobby continents: flattened spheres stuck on the surface
blobs = [(-0.30, -0.45, 1.25, 0.30), (0.35, -0.40, 0.85, 0.26), (0.10, -0.55, 1.35, 0.20),
         (-0.45, -0.25, 0.75, 0.18), (0.48, -0.28, 1.30, 0.16), (0.0, -0.60, 0.95, 0.14)]
for i, (x, y, z, r) in enumerate(blobs):
    sphere(f"Land{i}", g, (x, y, z), (r, r * 0.5, r * 0.8), M["land"])
cyl("GlobeStandCol", g, (0, 0, 0.22), 0.07, 0.45, M["stand"])
cyl("GlobeBase", g, (0, 0, 0.05), 0.42, 0.10, M["stand"])
cyl("GlobeAxis", g, (0, 0, 1.05), 0.03, 1.55, M["gold"], rot=(0.4, 0, 0))

# ---------- export one GLB per asset ----------
for name, empty in groups.items():
    if name == "Rocket":
        # flame material fix: mustard not defined in this script's palette -> fin red used above
        pass
    bpy.ops.object.select_all(action='DESELECT')
    for o in [empty] + list(empty.children_recursive): o.select_set(True)
    bpy.context.view_layer.objects.active = empty
    path = os.path.join(HERE, f"{name}.glb")
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True,
                              export_apply=True, export_yup=True)
    print(f"WROTE {path} ({os.path.getsize(path)//1024} KB)")
