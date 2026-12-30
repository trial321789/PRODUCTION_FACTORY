# Procedural City Kit — generates ~450 plain-city GLB variants (seeded).
# Variants: buildings, houses, shops, roads, trees, street props, park tiles.
# Resume-safe: existing files are skipped. Run:
#   blender --background --factory-startup --python gen_city_kit.py
import bpy, os, math, random, sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "gen-city")
os.makedirs(OUT, exist_ok=True)
rng = random.Random(42)

def mat(name, rgb, rough=0.8, emit=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*(c ** 2.2 for c in rgb), 1.0)
    b.inputs["Roughness"].default_value = rough
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1.0); b.inputs["Emission Strength"].default_value = 1.1
    return m

PALETTE = {
 "brick": [(0.72,0.42,0.32),(0.62,0.36,0.30),(0.80,0.55,0.40)],
 "concrete": [(0.65,0.66,0.68),(0.72,0.70,0.66),(0.58,0.60,0.64)],
 "glass": [(0.45,0.75,0.95),(0.55,0.82,0.92),(0.38,0.65,0.88)],
 "pastel": [(0.92,0.78,0.62),(0.75,0.85,0.80),(0.88,0.72,0.72),(0.70,0.78,0.90)],
 "roof": [(0.30,0.30,0.34),(0.55,0.32,0.22),(0.72,0.55,0.28)],
}
MATS = {}
def M(key, rgb=None):
    if key not in MATS:
        if rgb is None: rgb = rng.choice(sum(PALETTE.values(), []))
        MATS[key] = mat(f"{key}_{len(MATS)}", rgb)
    return MATS[key]
MATS["win_lit"] = mat("WinLit", (1.0,0.85,0.50), emit=(1.0,0.78,0.40))
MATS["win_dark"] = mat("WinDark", (0.18,0.30,0.48), 0.3)
MATS["asphalt"] = mat("Asphalt", (0.23,0.23,0.27))
MATS["paint"] = mat("Paint", (0.95,0.92,0.80))
MATS["sidewalk"] = mat("Sidewalk", (0.68,0.68,0.70))
MATS["grass"] = mat("Grass", (0.38,0.68,0.32))
MATS["trunk"] = mat("Trunk", (0.42,0.28,0.16))
MATS["leaf"] = mat("Leaf", (0.30,0.62,0.28))
MATS["leaf2"] = mat("Leaf2", (0.45,0.72,0.30))
MATS["metal"] = mat("Metal", (0.60,0.65,0.70), 0.4)
MATS["dark"] = mat("Dark", (0.15,0.15,0.18))
MATS["wood"] = mat("Wood", (0.48,0.32,0.18))
MATS["sign_red"] = mat("SignRed", (0.85,0.18,0.15), emit=(0.8,0.15,0.12))
MATS["sign_blue"] = mat("SignBlue", (0.20,0.40,0.90), emit=(0.15,0.35,0.9))
MATS["sign_yel"] = mat("SignYel", (0.98,0.80,0.20), emit=(0.95,0.7,0.15))
MATS["cone_orange"] = mat("ConeOrange", (0.95,0.45,0.15))
MATS["white"] = mat("White", (0.95,0.94,0.90))

current = None
def grp(name):
    global current
    e = bpy.data.objects.new(name, None); bpy.context.collection.objects.link(e); current = e; return e

def box(name, loc, sc, mt, rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot); o = bpy.context.active_object; o.name = name; o.scale = sc
    bpy.ops.object.transform_apply(scale=True)
    mod = o.modifiers.new("b",'BEVEL'); mod.width = min(0.03, min(sc)*0.4); mod.segments = 2
    bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier=mod.name)
    if mt: o.data.materials.append(mt)
    o.parent = current; return o

def sph(name, loc, sc, mt):
    bpy.ops.mesh.primitive_uv_sphere_add(location=loc, segments=16, ring_count=12); o = bpy.context.active_object; o.name = name; o.scale = sc
    bpy.ops.object.transform_apply(scale=True)
    for p in o.data.polygons: p.use_smooth = True
    if mt: o.data.materials.append(mt)
    o.parent = current; return o

def cyl(name, loc, r, d, mt, rot=(0,0,0), v=16):
    bpy.ops.mesh.primitive_cylinder_add(location=loc, radius=r, depth=d, vertices=v, rotation=rot); o = bpy.context.active_object; o.name = name
    for p in o.data.polygons: p.use_smooth = True
    if mt: o.data.materials.append(mt)
    o.parent = current; return o

def cone(name, loc, r1, r2, d, mt, rot=(0,0,0), v=16):
    bpy.ops.mesh.primitive_cone_add(location=loc, radius1=r1, radius2=r2, depth=d, vertices=v, rotation=rot); o = bpy.context.active_object; o.name = name
    for p in o.data.polygons: p.use_smooth = True
    if mt: o.data.materials.append(mt)
    o.parent = current; return o

def torus(name, loc, maj, mnr, mt):
    bpy.ops.mesh.primitive_torus_add(location=loc, major_radius=maj, minor_radius=mnr, major_segments=20, minor_segments=8)
    o = bpy.context.active_object; o.name = name
    if mt: o.data.materials.append(mt)
    o.parent = current; return o

def export(name):
    path = os.path.join(OUT, f"{name}.glb")
    if os.path.exists(path): return
    bpy.ops.object.select_all(action='DESELECT')
    for o in [current] + list(current.children_recursive): o.select_set(True)
    bpy.context.view_layer.objects.active = current
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=True, export_yup=True)
    # clear the built objects for the next variant
    bpy.ops.object.select_all(action='DESELECT')
    for o in [current] + list(current.children_recursive): o.select_set(True)
    bpy.ops.object.delete()
    print(f"WROTE {name}", flush=True)

def clear_scene():
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete()

def make_building(i):
    clear_scene(); g = grp(f"CityBldg{i:03d}")
    fam = rng.choice(list(PALETTE.keys()))
    w = rng.uniform(0.7, 1.2); d = rng.uniform(0.6, 0.9); h = rng.uniform(1.2, 3.2)
    col = rng.choice(PALETTE[fam])
    body = mat(f"BldgCol{i}", col); MATS[f"BldgCol{i}"] = body  # unique-ish color per variant family combo
    box("Body", (0,0,h/2), (w/2, d/2, h/2), body)
    roofmt = mat(f"Roof{i}", rng.choice(PALETTE["roof"]))
    if rng.random() < 0.5:
        cone("Roof", (0,0,h+0.25), max(w,d)*0.72, 0.04, 0.5, roofmt, v=4)
        bpy.data.objects["Roof"].rotation_euler = (0,0,math.radians(45))
    else:
        box("RoofSlab", (0,0,h+0.06), (w/2+0.08, d/2+0.08, 0.08), roofmt)
    rows = max(2, int(h/0.45)); cols = max(2, int(w/0.35))
    for r in range(rows):
        for c in range(cols):
            lit = rng.random() < 0.55
            box(f"Win{r}_{c}", (-w/2+0.18 + c*(w-0.36)/max(cols-1,1), -d/2-0.015, 0.35+r*(h-0.6)/max(rows-1,1)),
                (0.09, 0.015, 0.12), MATS["win_lit"] if lit else MATS["win_dark"])
    box("Door", (rng.uniform(-w/4, w/4), -d/2-0.02, 0.28), (0.14, 0.03, 0.28), MATS["wood"])
    export(g.name)

def make_house(i):
    clear_scene(); g = grp(f"House{i:03d}")
    w = rng.uniform(0.9, 1.4); d = rng.uniform(0.8, 1.1); h = rng.uniform(0.55, 0.8)
    col = rng.choice(PALETTE["pastel"] + PALETTE["brick"])
    box("HouseBody", (0,0,h/2), (w/2, d/2, h/2), mat(f"HouseCol{i}", col))
    cone("HouseRoof", (0,0,h+0.30), max(w,d)*0.78, 0.05, 0.55, mat(f"HouseRoof{i}", rng.choice(PALETTE["roof"])), v=4)
    bpy.data.objects["HouseRoof"].rotation_euler = (0,0,math.radians(45))
    box("HouseDoor", (-w*0.2, -d/2-0.02, 0.28), (0.13,0.03,0.28), MATS["wood"])
    for s in (-1,1):
        box(f"HouseWin{s}", (w*0.28*s, -d/2-0.015, h*0.55), (0.14,0.02,0.16), MATS["win_lit"] if rng.random()<0.6 else MATS["win_dark"])
    if rng.random() < 0.5:
        box("HousePorch", (-w*0.2, -d/2-0.25, 0.05), (0.30,0.25,0.05), MATS["sidewalk"])
    export(g.name)

def make_shop(i):
    clear_scene(); g = grp(f"Shop{i:03d}")
    w = rng.uniform(0.9, 1.3); d = rng.uniform(0.7, 0.9); h = rng.uniform(0.7, 1.0)
    box("ShopBody", (0,0,h/2), (w/2, d/2, h/2), mat(f"ShopCol{i}", rng.choice(PALETTE["pastel"])))
    box("ShopGlass", (0,-d/2-0.02,h*0.42), (w*0.38,0.02,h*0.30), MATS["win_dark"])
    box("ShopAwning", (0,-d/2-0.18,h*0.72), (w*0.46,0.20,0.04), mat(f"Awn{i}", rng.choice([(0.85,0.3,0.25),(0.3,0.6,0.85),(0.35,0.75,0.4)])), rot=(0.4,0,0))
    box("ShopSign", (0,-d/2-0.04,h*0.88), (w*0.36,0.03,0.11), rng.choice([MATS["sign_red"],MATS["sign_blue"],MATS["sign_yel"]]))
    box("ShopDoor", (w*0.32,-d/2-0.02,0.30), (0.13,0.03,0.30), MATS["wood"])
    export(g.name)

def make_tree(i):
    clear_scene(); g = grp(f"Tree{i:03d}")
    th = rng.uniform(0.7, 1.1)
    cyl("Trunk", (0,0,th/2), 0.07, th, MATS["trunk"])
    lm = MATS["leaf"] if rng.random()<0.5 else MATS["leaf2"]
    n = rng.choice([1,2,3])
    for k in range(n):
        sph(f"Canopy{k}", (rng.uniform(-0.2,0.2), rng.uniform(-0.2,0.2), th+0.35+k*0.28),
            (rng.uniform(0.3,0.45),)*2 + (rng.uniform(0.28,0.4),), lm)
    export(g.name)

def make_road(i):
    clear_scene(); g = grp(f"Road{i:03d}")
    kind = i % 4
    box("RoadSlab", (0,0,0.05), (1.6,0.85,0.05), MATS["asphalt"])
    if kind == 1:  # vertical road
        box("RoadSlabV", (0,0,0.055), (0.85,1.6,0.05), MATS["asphalt"])
    if kind == 2:  # crossing
        box("RoadSlabV", (0,0,0.055), (0.85,1.6,0.05), MATS["asphalt"])
        for s in (-1,1):
            for k in range(3):
                box(f"Zebra{s}_{k}", (0.95*s, -0.3+k*0.3, 0.11), (0.22,0.09,0.012), MATS["paint"])
    dashes = rng.choice([2,3,4])
    for k in range(dashes):
        box(f"Dash{k}", (-1.2 + 2.4*k/max(dashes-1,1), 0, 0.11), (0.22,0.05,0.012), MATS["paint"])
    if rng.random() < 0.6:
        for s in (-1,1):
            box(f"Kerbside{s}", (0, 0.95*s, 0.09), (1.6,0.12,0.09), MATS["sidewalk"])
    export(g.name)

def make_prop(i):
    clear_scene(); kind = i % 7; g = grp(f"Prop{i:03d}")
    if kind == 0:  # lamp post
        cyl("LampPole", (0,0,0.9), 0.045, 1.8, MATS["metal"])
        sph("LampHead", (0,0,1.85), (0.12,0.12,0.12), MATS["win_lit"])
        cyl("LampBase", (0,0,0.08), 0.14, 0.16, MATS["dark"])
    elif kind == 1:  # bench
        box("BenchSeat", (0,0,0.42), (0.65,0.22,0.06), MATS["wood"])
        box("BenchBack", (0,0.24,0.68), (0.65,0.05,0.28), MATS["wood"])
        for s in (-1,1): box(f"BenchLeg{s}", (0.55*s,0,0.20), (0.06,0.22,0.20), MATS["dark"])
    elif kind == 2:  # trash bin
        cyl("BinBody", (0,0,0.38), 0.26, 0.65, MATS["metal"])
        cyl("BinLid", (0,0,0.74), 0.29, 0.08, MATS["dark"])
    elif kind == 3:  # road sign
        cyl("SignPole", (0,0,0.75), 0.04, 1.5, MATS["metal"])
        box("SignBoard", (0,-0.03,1.45), (0.30,0.03,0.22), rng.choice([MATS["sign_blue"],MATS["sign_yel"],MATS["sign_red"]]))
    elif kind == 4:  # traffic cone
        cone("Cone1", (0,0,0.30), 0.20, 0.03, 0.60, MATS["cone_orange"])
        torus("ConeStripe", (0,0,0.34), 0.11, 0.035, MATS["white"])
        box("ConeBase", (0,0,0.03), (0.24,0.24,0.03), MATS["cone_orange"])
    elif kind == 5:  # planter with bush
        cyl("Planter", (0,0,0.20), 0.32, 0.35, MATS["wood"])
        sph("PlanterBush", (0,0,0.55), (0.38,0.38,0.30), MATS["leaf2"])
    else:  # barrier
        box("BarrierBar", (0,0,0.85), (0.80,0.06,0.14), MATS["sign_red"])
        box("BarrierStripe", (0,-0.07,0.85), (0.80,0.01,0.06), MATS["white"])
        for s in (-1,1): box(f"BarrierLeg{s}", (0.70*s,0,0.42), (0.06,0.18,0.42), MATS["dark"])
    export(g.name)

def make_park_tile(i):
    clear_scene(); g = grp(f"ParkTile{i:03d}")
    box("ParkSlab", (0,0,0.06), (1.4,1.1,0.06), MATS["grass"])
    if rng.random() < 0.6:
        box("ParkPath", (0,0,0.13), (2.8,0.30,0.02), MATS["sidewalk"])
    n = rng.choice([1,2,3])
    for k in range(n):
        x, y = rng.uniform(-1.1,1.1), rng.uniform(-0.8,0.8)
        cyl(f"PTTrunk{k}", (x,y,0.40), 0.06, 0.6, MATS["trunk"])
        sph(f"PTCanopy{k}", (x,y,0.95), (0.34,0.34,0.32), MATS["leaf"] if k%2 else MATS["leaf2"])
    if rng.random() < 0.5:
        box("ParkBench", (rng.uniform(-0.8,0.8), rng.uniform(-0.6,0.6), 0.30), (0.45,0.18,0.08), MATS["wood"])
    export(g.name)

COUNTS = [("CityBldg", make_building, 200), ("House", make_house, 60), ("Shop", make_shop, 40),
          ("Road", make_road, 40), ("Tree", make_tree, 30), ("Prop", make_prop, 74), ("ParkTile", make_park_tile, 10)]
only = sys.argv[sys.argv.index("--")+1] if "--" in sys.argv else None
for prefix, fn, count in COUNTS:
    if only and only not in prefix: continue
    for i in range(1, count+1): fn(i)
print("GEN CITY KIT DONE", only or "all")
