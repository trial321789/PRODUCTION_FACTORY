# Base City Pack — NORMAL city kit + city-block map diorama (Blender Z-up, fronts -Y).
# Plain everyday city only (cat/evil/apocalypse variants come later as add-on packs).
# Run: blender --background --python build_base_city.py
import bpy, os, math
HERE = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(name, rgb, rough=0.8, emit=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*(c ** 2.2 for c in rgb), 1.0)
    b.inputs["Roughness"].default_value = rough
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1.0); b.inputs["Emission Strength"].default_value = 1.2
    return m

M = {
 "asphalt": mat("Asphalt",(0.23,0.23,0.27)), "paint": mat("RoadPaint",(0.95,0.92,0.80)),
 "sidewalk": mat("Sidewalk",(0.68,0.68,0.70)), "grass": mat("Grass",(0.38,0.68,0.32)),
 "brick": mat("Brick",(0.72,0.42,0.32)), "brick2": mat("BrickDark",(0.58,0.36,0.30)),
 "glass_blue": mat("GlassBlue",(0.45,0.75,0.95),0.25), "glass_lit": mat("GlassLit",(1.0,0.85,0.45),emit=(1.0,0.75,0.35)),
 "concrete": mat("Concrete",(0.65,0.66,0.68)), "marble": mat("Marble",(0.92,0.90,0.85)),
 "roof_dark": mat("RoofDark",(0.30,0.30,0.34)), "wood": mat("Wood",(0.48,0.32,0.18)),
 "trunk": mat("Trunk",(0.42,0.28,0.16)), "leaf": mat("Leaf",(0.30,0.62,0.28)),
 "metal": mat("Metal",(0.60,0.65,0.70),0.4), "red": mat(" hydrantRed",(0.82,0.22,0.18)) if False else mat("HydrantRed",(0.82,0.22,0.18)),
 "stop_red": mat("StopRed",(0.85,0.18,0.15)), "white": mat("White",(0.96,0.95,0.92)),
 "bus_blue": mat("BusShelterBlue",(0.30,0.50,0.85),0.5), "map_board": mat("MapBoard",(0.92,0.88,0.75)),
 "map_green": mat("MapGreen",(0.45,0.75,0.45)), "map_blue": mat("MapBlue",(0.45,0.70,0.95)),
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
    bpy.ops.mesh.primitive_uv_sphere_add(location=loc, segments=20, ring_count=14, rotation=rot); o = bpy.context.active_object; o.name = n; o.scale = sc
    bpy.ops.object.transform_apply(scale=True)
    for p in o.data.polygons: p.use_smooth = True
    if mt: o.data.materials.append(mt)
    return put(o, g)
def cyl(n, g, loc, r, d, mt, rot=(0,0,0), v=18):
    bpy.ops.mesh.primitive_cylinder_add(location=loc, radius=r, depth=d, vertices=v, rotation=rot); o = bpy.context.active_object; o.name = n
    for p in o.data.polygons: p.use_smooth = True
    if mt: o.data.materials.append(mt)
    return put(o, g)
def cone(n, g, loc, r1, r2, d, mt, rot=(0,0,0), v=18):
    bpy.ops.mesh.primitive_cone_add(location=loc, radius1=r1, radius2=r2, depth=d, vertices=v, rotation=rot); o = bpy.context.active_object; o.name = n
    for p in o.data.polygons: p.use_smooth = True
    if mt: o.data.materials.append(mt)
    return put(o, g)

# ---------- Road Crossing (4-way junction + zebra stripes) ----------
g = grp("RoadCrossing")
box("CrossSlab", g, (0,0,0.05), (1.55,1.55,0.05), M["asphalt"])
box("CrossRoadH", g, (0,0,0.11), (1.55,0.52,0.015), M["asphalt"])
box("CrossRoadV", g, (0,0,0.115), (0.52,1.55,0.015), M["asphalt"])
for s in (-1,1):
    for i in range(3):
        box(f"ZebraH{s}_{i}", g, (0.95*s, -0.34+i*0.34, 0.13), (0.28,0.10,0.012), M["paint"])
        box(f"ZebraV{s}_{i}", g, (-0.34+i*0.34, 0.95*s, 0.13), (0.10,0.28,0.012), M["paint"])
for sx in (-1,1):
    for sy in (-1,1):
        box(f"CornerWalk{sx}_{sy}", g, (1.28*sx, 1.28*sy, 0.09), (0.28,0.28,0.09), M["sidewalk"])

# ---------- Apartment Block (brick, balconies) ----------
g = grp("ApartmentBlock")
box("AptBody", g, (0,0,0.95), (0.95,0.60,0.95), M["brick"])
box("AptRoof", g, (0,0,1.98), (1.02,0.67,0.10), M["roof_dark"])
for row in range(3):
    for col in range(3):
        lit = (row+col) % 3 != 1
        box(f"AptWin{row}_{col}", g, (-0.58+col*0.58, -0.61, 0.55+row*0.55), (0.20,0.03,0.26), M["glass_lit"] if lit else M["glass_blue"])
        if row > 0:
            box(f"AptBalcony{row}_{col}", g, (-0.58+col*0.58, -0.78, 0.38+row*0.55), (0.44,0.16,0.05), M["concrete"])
box("AptDoor", g, (0,-0.61,0.35), (0.24,0.03,0.35), M["wood"])

# ---------- Office Tower (stepped glass) ----------
g = grp("OfficeTower")
box("OfficeBase", g, (0,0,0.70), (0.85,0.65,0.70), M["glass_blue"])
box("OfficeMid", g, (0,0,1.75), (0.65,0.50,0.40), M["glass_blue"])
box("OfficeTop", g, (0,0,2.35), (0.45,0.38,0.28), M["concrete"])
cyl("OfficeSpire", g, (0,0,2.95), 0.03, 0.65, M["metal"])
for row in range(4):
    box(f"OfficeBand{row}", g, (0,-0.66,0.35+row*0.35), (0.80,0.02,0.08), M["glass_lit"])
box("OfficeEntrance", g, (0,-0.66,0.25), (0.30,0.03,0.25), M["concrete"])

# ---------- Bank Building (columns + pediment) ----------
g = grp("BankBuilding")
box("BankBody", g, (0,0,0.65), (1.10,0.62,0.65), M["marble"])
box("BankSteps", g, (0,-0.85,0.10), (1.15,0.35,0.10), M["concrete"])
for i in range(4):
    cyl(f"BankCol{i}", g, (-0.75+i*0.50, -0.62, 0.85), 0.09, 1.05, M["marble"])
cone("BankPediment", g, (0,-0.30,1.55), 1.05, 0.85, 0.45, M["marble"], v=4)
bpy.data.objects["BankPediment"].rotation_euler = (math.radians(90), 0, math.radians(45))
box("BankDoor", g, (0,-0.63,0.45), (0.34,0.03,0.45), M["wood"])

# ---------- City Park (grass, path, trees, bench) ----------
g = grp("CityPark")
box("ParkGrass", g, (0,0,0.06), (1.45,1.15,0.06), M["grass"])
box("ParkPath", g, (0,0,0.13), (2.90,0.35,0.02), M["sidewalk"])
for i,(x,y) in enumerate(((-1.0,-0.7),(0.9,-0.75),(-0.7,0.75),(1.05,0.7))):
    cyl(f"ParkTrunk{i}", g, (x,y,0.45), 0.07, 0.65, M["trunk"])
    sph(f"ParkCanopy{i}", g, (x,y,1.05), (0.38,0.38,0.36), M["leaf"])
box("ParkBenchSeat", g, (0.4,0.45,0.38), (0.55,0.20,0.06), M["wood"])
box("ParkBenchBack", g, (0.4,0.62,0.62), (0.55,0.05,0.28), M["wood"])
cyl("ParkFountainStem", g, (-0.9,0.15,0.35), 0.10, 0.55, M["concrete"])
sph("ParkFountainBowl", g, (-0.9,0.15,0.68), (0.35,0.35,0.12), M["concrete"])

# ---------- Bus Shelter ----------
g = grp("BusShelter")
for sx in (-0.70,0.70):
    for sy in (-0.28,0.28):
        cyl(f"ShelterPost{sx}_{sy}", g, (sx,sy,0.62), 0.045, 1.24, M["metal"])
box("ShelterRoof", g, (0,0,1.30), (0.95,0.48,0.06), M["bus_blue"])
box("ShelterGlassBack", g, (0,0.30,0.75), (0.85,0.03,0.55), M["glass_blue"])
box("ShelterBench", g, (0,0.12,0.42), (0.80,0.18,0.06), M["wood"])
box("ShelterSign", g, (0.95,-0.30,1.05), (0.04,0.28,0.42), M["bus_blue"])

# ---------- Fire Hydrant ----------
g = grp("FireHydrant")
cyl("HydrantBody", g, (0,0,0.38), 0.17, 0.55, M["red"])
sph("HydrantDome", g, (0,0,0.72), (0.18,0.18,0.14), M["red"])
sph("HydrantTop", g, (0,0,0.88), (0.07,0.07,0.07), M["white"])
for s in (-1,1):
    cyl(f"HydrantNozzle{s}", g, (0.20*s,0,0.48), 0.07, 0.16, M["red"], rot=(0,0,math.radians(90)))
    sph(f"HydrantCap{s}", g, (0.29*s,0,0.48), (0.07,0.07,0.07), M["white"])
cyl("HydrantFront", g, (0,-0.20,0.52), 0.09, 0.12, M["red"], rot=(math.radians(90),0,0))

# ---------- Stop Sign ----------
g = grp("StopSign")
cyl("StopPole", g, (0,0,0.95), 0.045, 1.9, M["metal"])
cyl("StopOctagon", g, (0,-0.03,1.85), 0.34, 0.05, M["stop_red"], rot=(math.radians(90),0,math.radians(22.5)), v=8)
box("StopBar", g, (0,-0.06,1.85), (0.24,0.02,0.09), M["white"])
cyl("StopBase", g, (0,0,0.08), 0.20, 0.16, M["concrete"])

# ---------- City Map Board (information map prop) ----------
g = grp("CityMapBoard")
for s in (-1,1):
    cyl(f"MapLeg{s}", g, (0.55*s,0,0.50), 0.05, 1.0, M["metal"])
box("MapPanel", g, (0,0,1.30), (0.80,0.05,0.55), M["map_board"], rot=(0.18,0,0))
for i,(x,z) in enumerate(((-0.45,1.45),(-0.1,1.55),(0.35,1.40),(0.1,1.15),(-0.4,1.10))):
    box(f"MapBlock{i}", g, (x,-0.07,z), (0.16,0.02,0.12), M["map_green"] if i%2 else M["map_blue"], rot=(0.18,0,0))
box("MapRoadH", g, (0,-0.07,1.32), (1.45,0.02,0.07), M["asphalt"], rot=(0.18,0,0))

# ---------- City Block Map (assembled base-city diorama) ----------
g = grp("CityBlockMap")
box("BlockBase", g, (0,0,0.06), (2.60,2.30,0.06), M["grass"])
box("BlockRoadH", g, (0,0,0.14), (5.20,0.55,0.03), M["asphalt"])
box("BlockRoadV", g, (0,0,0.145), (0.55,4.60,0.03), M["asphalt"])
for i in range(5):
    box(f"BlockDash{i}", g, (-2.0+i*1.0, 0, 0.17), (0.35,0.06,0.015), M["paint"])
buildings = [(-1.85,-1.45,0.55,M["brick"],1.5),(-0.95,-1.5,0.45,M["concrete"],1.1),(-1.8,1.45,0.48,M["glass_blue"],1.8),
             (0.95,-1.5,0.5,M["brick2"],1.25),(1.9,-1.45,0.42,M["concrete"],0.95),(1.85,1.5,0.55,M["glass_blue"],1.6),(0.95,1.45,0.45,M["brick"],1.05)]
for i,(x,y,w,cm,h) in enumerate(buildings):
    box(f"BlockBld{i}", g, (x,y,0.12+h/2), (w,w*0.8,h/2), cm)
    box(f"BlockRoof{i}", g, (x,y,0.14+h), (w*1.05,w*0.85,0.05), M["roof_dark"])
for i,(x,y) in enumerate(((-1.2,0.95),(-0.5,1.0),(1.3,0.9),(-1.9,0.75))):
    cyl(f"BlockTrunk{i}", g, (x,y,0.35), 0.05, 0.45, M["trunk"])
    sph(f"BlockCanopy{i}", g, (x,y,0.78), (0.26,0.26,0.24), M["leaf"])
for sx in (-1,1):
    for sy in (-1,1):
        cyl(f"BlockLamp{sx}_{sy}", g, (0.45*sx,0.45*sy,0.40), 0.03, 0.55, M["metal"])
        sph(f"BlockLampTop{sx}_{sy}", g, (0.45*sx,0.45*sy,0.72), (0.07,0.07,0.07), M["glass_lit"])

for name, empty in groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in [empty] + list(empty.children_recursive): o.select_set(True)
    bpy.context.view_layer.objects.active = empty
    path = os.path.join(HERE, f"{name}.glb")
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=True, export_yup=True)
    print(f"WROTE {path} ({os.path.getsize(path)//1024} KB)")
