# City Pack — basic city bundle (Blender Z-up, fronts -Y):
# GiantCatStatue (landmark hero), RoadTile, SidewalkSlab, ShopFront, ParkingLot, RooftopGarden.
# Run: blender --background --python build_city_pack.py
import bpy, os, math
HERE = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(name, rgb, rough=0.8, emit=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*(c ** 2.2 for c in rgb), 1.0)
    b.inputs["Roughness"].default_value = rough
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1.0); b.inputs["Emission Strength"].default_value = 1.3
    return m

M = {
 "cat_orange": mat("CatOrange",(0.95,0.60,0.25)), "cat_cream": mat("CatCream",(0.98,0.88,0.70)),
 "cat_pink": mat("CatPink",(0.98,0.55,0.65)), "dark": mat("Dark",(0.10,0.10,0.12)),
 "gold": mat("Gold",(0.95,0.72,0.20),0.35), "pedestal": mat("Pedestal",(0.45,0.45,0.50)),
 "asphalt": mat("Asphalt",(0.22,0.22,0.26)), "roadpaint": mat("RoadPaint",(0.95,0.92,0.80)),
 "sidewalk": mat("Sidewalk",(0.68,0.68,0.70)), "curb": mat("Curb",(0.55,0.55,0.58)),
 "shop": mat("ShopWall",(0.85,0.65,0.45)), "awning": mat("Awning",(0.85,0.30,0.25)),
 "glass": mat("ShopGlass",(0.50,0.80,0.95),0.25,emit=(0.3,0.6,0.9)),
 "sign": mat("ShopSign",(0.98,0.85,0.30),emit=(1.0,0.75,0.25)),
 "grass": mat("ParkGrass",(0.35,0.68,0.32)), "soil": mat("Soil",(0.45,0.32,0.20)),
}

groups = {}
def grp(n):
    e = bpy.data.objects.new(n, None); bpy.context.collection.objects.link(e); groups[n] = e; return e
def put(o, g): o.parent = groups[g] if isinstance(g, str) else g; return o
def box(n, g, loc, sc, mt, rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot); o = bpy.context.active_object; o.name = n; o.scale = sc
    bpy.ops.object.transform_apply(scale=True)
    mod = o.modifiers.new("b",'BEVEL'); mod.width = min(0.03, min(sc)*0.4); mod.segments = 2
    bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier=mod.name)
    if mt: o.data.materials.append(mt)
    return put(o, g)
def sph(n, g, loc, sc, mt, rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(location=loc, segments=22, ring_count=16, rotation=rot); o = bpy.context.active_object; o.name = n; o.scale = sc
    bpy.ops.object.transform_apply(scale=True)
    for p in o.data.polygons: p.use_smooth = True
    if mt: o.data.materials.append(mt)
    return put(o, g)
def cyl(n, g, loc, r, d, mt, rot=(0,0,0), v=20):
    bpy.ops.mesh.primitive_cylinder_add(location=loc, radius=r, depth=d, vertices=v, rotation=rot); o = bpy.context.active_object; o.name = n
    for p in o.data.polygons: p.use_smooth = True
    if mt: o.data.materials.append(mt)
    return put(o, g)
def cone(n, g, loc, r1, r2, d, mt, rot=(0,0,0), v=20):
    bpy.ops.mesh.primitive_cone_add(location=loc, radius1=r1, radius2=r2, depth=d, vertices=v, rotation=rot); o = bpy.context.active_object; o.name = n
    for p in o.data.polygons: p.use_smooth = True
    if mt: o.data.materials.append(mt)
    return put(o, g)
def torus(n, g, loc, maj, mnr, mt, rot=(0,0,0), sc=(1,1,1)):
    bpy.ops.mesh.primitive_torus_add(location=loc, major_radius=maj, minor_radius=mnr, major_segments=28, minor_segments=10, rotation=rot)
    o = bpy.context.active_object; o.name = n; o.scale = sc; bpy.ops.object.transform_apply(scale=True)
    if mt: o.data.materials.append(mt)
    return put(o, g)

# ---------- Giant Cat Statue (city landmark, sitting cat + crown) ----------
g = grp("GiantCatStatue")
cyl("CatPedestal", g, (0,0,0.28), 1.05, 0.55, M["pedestal"])
cyl("CatPedestalTop", g, (0,0,0.60), 0.88, 0.12, M["stone_d"] if "stone_d" in M else M["pedestal"])
sph("CatBody", g, (0,0.05,1.25), (0.78,0.68,0.78), M["cat_orange"])
sph("CatBelly", g, (0,-0.38,1.15), (0.48,0.30,0.58), M["cat_cream"])
sph("CatHead", g, (0,-0.05,2.22), (0.62,0.55,0.55), M["cat_orange"])
sph("CatMuzzle", g, (0,-0.48,2.08), (0.30,0.20,0.22), M["cat_cream"])
for s in (-1,1):
    cone(f"CatEar{s}", g, (0.34*s,0.02,2.78), 0.20, 0.02, 0.42, M["cat_orange"], rot=(0,0.25*s,0))
    cone(f"CatEarIn{s}", g, (0.34*s,-0.10,2.74), 0.11, 0.01, 0.26, M["cat_pink"], rot=(0,0.25*s,0))
    sph(f"CatEye{s}", g, (0.24*s,-0.52,2.30), (0.09,0.05,0.13), M["dark"])
    sph(f"CatPaw{s}", g, (0.48*s,-0.52,0.75), (0.20,0.28,0.16), M["cat_orange"])
    cyl(f"CatLeg{s}", g, (0.48*s,-0.35,0.95), 0.17, 0.55, M["cat_orange"])
sph("CatNose", g, (0,-0.66,2.16), (0.07,0.04,0.05), M["cat_pink"])
torus("CatTail", g, (0.72,0.25,0.95), 0.42, 0.11, M["cat_orange"], rot=(math.radians(65),0,0.4))
cyl("CatCrownBand", g, (0,-0.02,2.72), 0.42, 0.16, M["gold"])
for i,a in enumerate((0,1.26,2.51,3.77,5.03)):
    cone(f"CrownPoint{i}", g, (0.40*math.sin(a),-0.02+0.40*math.cos(a),2.92), 0.09, 0.01, 0.28, M["gold"])
box("CatPlaque", g, (0,-0.92,0.32), (0.45,0.05,0.18), M["gold"])

# ---------- Road Tile (asphalt slab + centre dashes + kerb lines) ----------
g = grp("RoadTile")
box("RoadSlab", g, (0,0,0.06), (1.60,1.05,0.06), M["asphalt"])
for i in range(4):
    box(f"RoadDash{i}", g, (-1.20+i*0.80, 0, 0.13), (0.22,0.05,0.015), M["roadpaint"])
for s in (-1,1):
    box(f"RoadEdge{s}", g, (0, 1.02*s, 0.09), (1.60,0.05,0.06), M["roadpaint"])

# ---------- Sidewalk Slab ----------
g = grp("SidewalkSlab")
box("WalkSlab", g, (0,0,0.07), (1.60,0.85,0.07), M["sidewalk"])
for i in range(4):
    box(f"WalkGroove{i}", g, (-1.20+i*0.80, 0, 0.145), (0.025,0.85,0.008), M["curb"])
box("WalkCurb", g, (0,-0.88,0.05), (1.60,0.07,0.10), M["curb"])

# ---------- Shop Front ----------
g = grp("ShopFront")
box("ShopBuilding", g, (0,0,0.95), (1.15,0.55,0.95), M["shop"])
box("ShopWindow", g, (-0.35,-0.56,0.80), (0.42,0.03,0.45), M["glass"])
box("ShopDoor", g, (0.45,-0.56,0.55), (0.28,0.03,0.55), M["wood"] if "wood" in M else M["dark"])
box("ShopAwning", g, (0,-0.72,1.38), (1.05,0.35,0.06), M["awning"], rot=(0.35,0,0))
box("ShopSign", g, (0,-0.58,1.72), (0.70,0.04,0.20), M["sign"])
box("ShopRoofTrim", g, (0,0,1.95), (1.22,0.62,0.09), M["awning"])
cyl("ShopPlanter", g, (-0.95,-0.55,0.18), 0.16, 0.30, M["terra"] if "terra" in M else M["shop"])
sph("ShopBush", g, (-0.95,-0.55,0.48), (0.22,0.22,0.20), M["grass"] if "grass" in M else M["shop"])

# ---------- Parking Lot ----------
g = grp("ParkingLot")
box("ParkSlab", g, (0,0,0.05), (1.60,1.05,0.05), M["asphalt"])
for i in range(4):
    box(f"ParkLine{i}", g, (-1.20+i*0.80, 0, 0.11), (0.04,0.85,0.012), M["roadpaint"])
box("ParkStopBar", g, (0,0.95,0.10), (3.20,0.06,0.03), M["roadpaint"])

# ---------- Rooftop Garden ----------
g = grp("RooftopGarden")
box("RoofBase", g, (0,0,1.0), (1.05,0.85,0.06), M["concrete"] if "concrete" in M else M["sidewalk"])
cyl("RoofTowerBit", g, (0.75,0.55,1.35), 0.28, 0.55, M["sidewalk"])
for i,(x,y) in enumerate(((-0.6,-0.4),(0.1,-0.45),(-0.35,0.05),(0.45,-0.25))):
    cyl(f"RoofPot{i}", g, (x,y,1.18), 0.14, 0.24, M["shop"])
    sph(f"RoofBush{i}", g, (x,y,1.42), (0.20,0.20,0.18), M["grass"] if "grass" in M else M["shop"])
box("RoofPath", g, (0,0.35,1.08), (1.05,0.25,0.03), M["sidewalk"])

for name, empty in groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in [empty] + list(empty.children_recursive): o.select_set(True)
    bpy.context.view_layer.objects.active = empty
    path = os.path.join(HERE, f"{name}.glb")
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=True, export_yup=True)
    print(f"WROTE {path} ({os.path.getsize(path)//1024} KB)")
