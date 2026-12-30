# Batch 2 Pack B — interiors, underground, waterfront, transit, parks, rooftop (110 static GLBs).
# Run: blender --background --python build_batch2.py
import bpy, os, math
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "batch2"); os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)

_cache = {}
def M(rgb, rough=0.8, emit=None):
    key = (rgb, emit is not None)
    if key not in _cache:
        m = bpy.data.materials.new(f"M{len(_cache)}"); m.use_nodes = True
        b = m.node_tree.nodes["Principled BSDF"]
        b.inputs["Base Color"].default_value = (*(c ** 2.2 for c in rgb), 1.0)
        b.inputs["Roughness"].default_value = rough
        if emit:
            b.inputs["Emission Color"].default_value = (*emit, 1.0); b.inputs["Emission Strength"].default_value = 1.3
        _cache[key] = m
    return _cache[key]

FLOOR=(0.62,0.50,0.38); WALL=(0.88,0.84,0.76); WOOD=(0.48,0.32,0.18); DARK=(0.16,0.16,0.20)
METAL=(0.62,0.66,0.70); WHITE=(0.95,0.94,0.90); GLASS=(0.55,0.82,0.95); CONC=(0.66,0.66,0.68)
RED=(0.82,0.22,0.18); BLUE=(0.25,0.45,0.90); GREEN=(0.35,0.68,0.32); YEL=(0.98,0.80,0.20); ORANGE=(0.95,0.45,0.15)
ASPH=(0.23,0.23,0.27); SIDE=(0.68,0.68,0.70); WATER=(0.25,0.60,0.90); STONE=(0.58,0.58,0.60)
MARBLE=(0.92,0.90,0.85); GOLD=(0.95,0.72,0.20); GLASSD=(0.20,0.32,0.50); LEAF=(0.30,0.62,0.28); TRUNK=(0.42,0.28,0.16)

cur = None
def grp(n):
    global cur
    e = bpy.data.objects.new(n, None); bpy.context.collection.objects.link(e); cur = e; return e
def B(n, loc, sc, rgb, rot=(0,0,0), emit=None):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot); o = bpy.context.active_object; o.name = n; o.scale = sc
    bpy.ops.object.transform_apply(scale=True)
    md = o.modifiers.new("b",'BEVEL'); md.width = min(0.02, min(sc)*0.4); md.segments = 2
    bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier=md.name)
    o.data.materials.append(M(rgb, emit=emit)); o.parent = cur; return o
def S(n, loc, sc, rgb, rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(location=loc, segments=18, ring_count=12, rotation=rot); o = bpy.context.active_object; o.name = n; o.scale = sc
    bpy.ops.object.transform_apply(scale=True)
    for p in o.data.polygons: p.use_smooth = True
    o.data.materials.append(M(rgb)); o.parent = cur; return o
def C(n, loc, r, d, rgb, rot=(0,0,0), v=16):
    bpy.ops.mesh.primitive_cylinder_add(location=loc, radius=r, depth=d, vertices=v, rotation=rot); o = bpy.context.active_object; o.name = n
    for p in o.data.polygons: p.use_smooth = True
    o.data.materials.append(M(rgb)); o.parent = cur; return o
def K(n, loc, r1, r2, d, rgb, rot=(0,0,0), v=18):
    bpy.ops.mesh.primitive_cone_add(location=loc, radius1=r1, radius2=r2, depth=d, vertices=v, rotation=rot); o = bpy.context.active_object; o.name = n
    for p in o.data.polygons: p.use_smooth = True
    o.data.materials.append(M(rgb)); o.parent = cur; return o
def T(n, loc, maj, mnr, rgb, rot=(0,0,0), sc=(1,1,1)):
    bpy.ops.mesh.primitive_torus_add(location=loc, major_radius=maj, minor_radius=mnr, major_segments=24, minor_segments=9, rotation=rot)
    o = bpy.context.active_object; o.name = n; o.scale = sc; bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(M(rgb)); o.parent = cur; return o

cyl = C
sph = S
def export(name):
    path = os.path.join(OUT, f"{name}.glb")
    if not os.path.exists(path):
        bpy.ops.object.select_all(action='DESELECT')
        for o in [cur] + list(cur.children_recursive): o.select_set(True)
        bpy.context.view_layer.objects.active = cur
        bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=True, export_yup=True)
        print(f"WROTE {name}", flush=True)
    bpy.ops.object.select_all(action='DESELECT')
    for o in [cur] + list(cur.children_recursive): o.select_set(True)
    bpy.ops.object.delete()

def room(name, w=2.4, d=1.9):
    grp(name)
    B("Floor", (0,0,0.04), (w/2, d/2, 0.04), FLOOR)
    B("BackWall", (0,d/2,1.1), (w/2,0.06,1.1), WALL)
    B("SideWallL", (-w/2,0,1.1), (0.06,d/2,1.1), WALL)
    return w, d

def bed(x, y, blanket=(0.75,0.35,0.40)):
    B(f"Bed{x}", (x,y,0.28), (0.45,0.85,0.18), WOOD)
    B(f"Mattress{x}", (x,y,0.48), (0.42,0.80,0.10), WHITE)
    B(f"Blanket{x}", (x,y+0.25,0.56), (0.43,0.45,0.06), blanket)
    B(f"Pillow{x}", (x,y-0.62,0.58), (0.30,0.16,0.08), WHITE)
    B(f"Headboard{x}", (x,y-0.88,0.62), (0.46,0.05,0.45), WOOD)
def sofa(x, y, col=(0.45,0.55,0.75), ry=0):
    B(f"SofaBase{x}", (x,y,0.35), (0.85,0.32,0.22), col, rot=(0,0,ry))
    B(f"SofaBack{x}", (x,y+0.28,0.62), (0.85,0.14,0.35), col, rot=(0,0,ry))
def table_chairs(x, y, z=0.42):
    C(f"TableTop{x}", (x,y,z+0.35), 0.42, 0.05, WOOD)
    C(f"TableLeg{x}", (x,y,z+0.12), 0.05, 0.5, DARK)
    for i,a in enumerate((0,1.57,3.14,4.71)):
        cx, cy = x+0.62*math.sin(a), y+0.62*math.cos(a)
        B(f"Chair{x}_{i}", (cx,cy,z+0.05), (0.20,0.20,0.24), WOOD, rot=(0,0,-a))
def shelf(x, y, z=0.9, w=1.2, ry=0):
    for lvl in range(3):
        B(f"Shelf{x}_{lvl}", (x,y,z-0.45+lvl*0.4), (w/2,0.14,0.03), WOOD, rot=(0,0,ry))
        for k in range(4):
            B(f"Books{x}_{lvl}_{k}", (x-w/2+0.2+k*(w-0.4)/3, y-0.05, z-0.30+lvl*0.4), (0.07,0.10,0.14), [RED,BLUE,GREEN,YEL][(k+lvl)%4], rot=(0,0,ry))
def counter(x, y, w=1.2, col=None):
    B(f"Counter{x}", (x,y,0.50), (w/2,0.30,0.50), col or CONC)
    B(f"CounterTop{x}", (x,y,1.02), (w/2+0.05,0.34,0.04), WOOD)

# ================= INTERIORS =================
def interior(name, kind):
    w, d = room(name)
    if kind == "studio":
        bed(-0.75,-0.2)
        B("Desk", (0.7,-0.5,0.45), (0.5,0.3,0.05), WOOD); B("DeskLeg", (0.7,-0.35,0.2), (0.45,0.05,0.2), DARK)
        B("Monitor", (0.7,-0.55,0.75), (0.28,0.02,0.18), DARK); B("MonitorScr", (0.7,-0.57,0.75), (0.24,0.01,0.14), (0.45,0.85,1.0))
        B("Kitchenette", (0.95,0.55,0.45), (0.35,0.30,0.45), CONC); B("SinkTop", (0.95,0.55,0.92), (0.30,0.25,0.03), METAL)
        for i in range(3): B(f"Clutter{i}", (-1.05+i*0.25,0.55,0.15), (0.09,0.09,0.15), [RED,BLUE,YEL][i])
    elif kind == "living":
        sofa(-0.4,-0.45)
        B("CoffeeTable", (-0.4,-1.05,0.30), (0.50,0.28,0.05), WOOD)
        B("TVStand", (0.7,0.55,0.35), (0.65,0.22,0.35), WOOD)
        B("TV", (0.7,0.45,0.85), (0.55,0.04,0.32), DARK); B("TVScreen", (0.7,0.42,0.85), (0.48,0.015,0.26), (0.45,0.75,1.0))
        B("Rug", (-0.4,-0.6,0.10), (1.0,0.65,0.02), (0.75,0.35,0.35))
    elif kind == "bedroom":
        bed(0,-0.1,(0.40,0.55,0.80))
        B("Nightstand", (0.65,-0.75,0.35), (0.22,0.20,0.35), WOOD)
        C("BedLampBase", (0.65,-0.75,0.62), 0.05, 0.25, DARK)
        K("BedLampShade", (0.65,-0.75,0.85), 0.16, 0.10, 0.20, YEL)
        B("Wardrobe", (-0.95,0.45,0.85), (0.30,0.45,0.85), WOOD)
    elif kind == "kitchen":
        counter(-0.5,0.45,1.4)
        B("Stove", (0.75,0.45,0.48), (0.30,0.28,0.48), WHITE)
        for i in range(4): C(f"Burner{i}", (0.65+(i%2)*0.2,0.35+(i//2)*0.2,0.98), 0.07, 0.03, DARK)
        B("Fridge", (1.05,-0.4,0.75), (0.28,0.30,0.75), (0.85,0.90,0.92))
        B("SinkUnit", (-0.5,0.45,1.05), (0.35,0.25,0.03), METAL)
        C("Faucet", (-0.5,0.65,1.20), 0.025, 0.25, METAL)
    elif kind == "bathroom":
        C("ToiletBowl", (-0.7,0.4,0.28), 0.22, 0.45, WHITE)
        B("ToiletTank", (-0.7,0.68,0.62), (0.24,0.10,0.30), WHITE)
        B("SinkPed", (0.2,0.55,0.45), (0.28,0.22,0.45), WHITE)
        C("SinkBasin", (0.2,0.55,0.80), 0.20, 0.08, WHITE)
        B("Mirror", (0.2,0.82,1.35), (0.30,0.02,0.40), GLASS)
        B("ShowerGlass", (0.95,0.55,0.95), (0.35,0.02,0.95), GLASS)
        B("ShowerBase", (0.95,0.55,0.08), (0.45,0.45,0.08), WHITE)
    elif kind == "dining":
        table_chairs(0,0)
        C("PendantCord", (0,0,1.85), 0.02, 0.9, DARK)
        K("PendantShade", (0,0,1.35), 0.30, 0.10, 0.22, YEL)
        S("PendantBulb", (0,0,1.28), (0.07,0.07,0.07), (1.0,0.9,0.6))
    elif kind == "homeoffice":
        B("DeskTop", (0,0.3,0.72), (0.75,0.35,0.05), WOOD)
        for sx in (-0.65,0.65): B(f"DeskLeg{sx}", (sx,0.3,0.35), (0.05,0.30,0.35), DARK)
        B("Monitor2", (0,0.45,1.05), (0.38,0.03,0.26), DARK); B("MonitorScr2", (0,0.43,1.05), (0.34,0.015,0.22), (0.55,0.85,1.0))
        B("OfficeChairSeat", (0,-0.35,0.48), (0.28,0.28,0.06), DARK)
        B("OfficeChairBack", (0,-0.62,0.82), (0.28,0.05,0.45), DARK)
        C("CableClutter", (0.5,0.5,0.10), 0.08, 0.12, DARK)
    elif kind == "laundry":
        B("WasherLow", (0,0.45,0.40), (0.38,0.32,0.40), WHITE)
        B("DryerUp", (0,0.45,1.10), (0.38,0.32,0.32), (0.85,0.85,0.88))
        C("WasherDoor", (0,0.12,0.42), 0.20, 0.04, GLASS, rot=(math.radians(90),0,0))
        B("LaundryShelf", (0.8,0.6,1.30), (0.35,0.20,0.04), WOOD)
        for i in range(3): B(f"Detergent{i}", (0.65+i*0.15,0.6,1.42), (0.06,0.08,0.16), [BLUE,RED,YEL][i])
    elif kind == "entryway":
        for lvl in range(3): B(f"ShoeRack{lvl}", (-0.6,0.5,0.25+lvl*0.25), (0.40,0.15,0.03), WOOD)
        for i in range(4): B(f"ShoePair{i}", (-0.85+(i%2)*0.45,0.42,0.35+(i//2)*0.25), (0.16,0.10,0.08), [RED,BLUE][i%2])
        B("CoatBoard", (0.3,0.88,1.35), (0.60,0.04,0.14), WOOD)
        for i,x in enumerate((0.05,0.3,0.55)):
            C(f"CoatHook{i}", (x,0.82,1.30), 0.02, 0.14, METAL, rot=(math.radians(70),0,0))
            B(f"Coat{i}", (x,0.78,1.05), (0.14,0.04,0.45), [BLUE,GREEN,RED][i])
        C("UmbrellaStand", (0.85,0.4,0.30), 0.14, 0.55, METAL)
    elif kind == "balconyroom":
        B("FoldChair1", (-0.4,-0.2,0.35), (0.32,0.05,0.45), METAL, rot=(0.25,0,0))
        B("FoldChair2", (0.35,0.25,0.35), (0.32,0.05,0.45), METAL, rot=(0.25,0,0.4))
        C("BalconyPlanter", (0.8,-0.4,0.25), 0.22, 0.35, (0.80,0.45,0.30))
        S("BalconyPlant", (0.8,-0.4,0.58), (0.26,0.26,0.24), GREEN)
        for s in (-1,1): C(f"DryingRackPost{s}", (0.6*s,0.65,0.85), 0.025, 1.7, METAL)
        B("DryingCloth1", (-0.25,0.65,1.45), (0.40,0.015,0.45), WHITE)
        B("DryingCloth2", (0.35,0.65,1.40), (0.34,0.015,0.38), (0.95,0.65,0.60))
    elif kind == "bodega":
        shelf(-0.7,0.55,1.0,1.0); shelf(0.6,0.55,1.0,1.0)
        counter(0,-0.5,1.5,(0.75,0.65,0.50))
        B("BodegaCooler", (1.0,-0.45,0.55), (0.30,0.30,0.55), (0.55,0.85,0.95))
        for i in range(3): C(f"BodegaCan{i}", (-0.2+i*0.2,-0.5,1.12), 0.05, 0.14, [RED,BLUE,YEL][i])
    elif kind == "diner":
        for x in (-0.8,0.0,0.8):
            B(f"BoothSeat{x}", (x,-0.45,0.45), (0.55,0.25,0.45), RED)
            B(f"BoothTable{x}", (x,-0.85,0.62), (0.55,0.20,0.05), WHITE)
        counter(0,0.65,2.0,(0.85,0.85,0.88))
        for i in range(4): C(f"Stool{i}", (-0.75+i*0.5,0.15,0.45), 0.16, 0.08, RED)
        B("Jukebox", (1.05,-0.5,0.65), (0.35,0.30,0.65), (0.95,0.65,0.25))
        S("JukeboxArch", (1.05,-0.5,1.05), (0.35,0.30,0.22), (0.95,0.45,0.30))
    elif kind == "bar":
        B("BarCounter", (0,-0.3,0.55), (1.1,0.32,0.55), WOOD)
        B("BackBar", (0,0.75,0.95), (1.15,0.20,0.95), DARK)
        for lvl in range(2):
            for i in range(6):
                C(f"Bottle{lvl}_{i}", (-0.9+i*0.36,0.62,0.95+lvl*0.45), 0.045, 0.28, [(0.35,0.75,0.45),(0.75,0.45,0.20),(0.45,0.65,0.95)][(i+lvl)%3])
        for i in range(3):
            C(f"Tap{i}", (-0.4+i*0.4,-0.05,1.05), 0.03, 0.30, METAL)
            S(f"TapHandle{i}", (-0.4+i*0.4,-0.05,1.22), (0.04,0.04,0.04), RED)
    elif kind == "barbershop":
        B("BarberChair", (0,0.2,0.55), (0.45,0.45,0.55), (0.75,0.25,0.22))
        C("BarberPoleBase", (0,0.2,1.05), 0.16, 0.5, WHITE)
        B("BarberMirror", (0,0.82,1.15), (0.65,0.03,0.55), GLASS)
        B("WaitingBench", (-0.7,-0.3,0.40), (0.55,0.22,0.35), WOOD)
        C("BarberPoleStand", (0.7,-0.4,0.85), 0.05, 1.7, METAL)
        C("BarberPole", (0.7,-0.4,1.35), 0.09, 0.45, WHITE)
        for i,z in enumerate((1.25,1.45)): T(f"BarberStripe{i}", (0.7,-0.4,z), 0.09, 0.03, RED)
    elif kind == "laundromat":
        for i in range(4):
            B(f"LaundWasher{i}", (-0.85+i*0.45,0.45,0.45), (0.20,0.28,0.45), WHITE)
            C(f"LaundDoor{i}", (-0.85+i*0.45,0.15,0.45), 0.14, 0.04, GLASSD, rot=(math.radians(90),0,0))
        B("FoldTableL", (0.3,-0.5,0.55), (0.7,0.4,0.05), METAL)
        B("ChangeMachine", (0.95,0.45,0.65), (0.22,0.20,0.65), BLUE)
    elif kind == "pawn":
        for x in (-0.6,0.5):
            B(f"DisplayCase{x}", (x,-0.2,0.55), (0.55,0.35,0.55), GLASS)
            B(f"CaseBase{x}", (x,-0.2,0.18), (0.58,0.38,0.18), WOOD)
        counter(0,0.6,1.6,WOOD)
        for i in range(5): B(f"BarWin{i}", (-0.6+i*0.3,0.88,1.45), (0.035,0.02,0.5), DARK)
    elif kind == "bank":
        counter(0,0.3,2.0,MARBLE)
        for i,x in enumerate((-0.75,0,0.75)):
            B(f"TellerWin{i}", (x,0.62,1.15), (0.45,0.03,0.55), GLASS)
        for i,x in enumerate((-0.7,-0.25,0.25,0.7)):
            C(f"QueuePost{i}", (x,-0.55,0.45), 0.035, 0.9, METAL)
        C("QueueRope", (0,-0.55,0.82), 0.03, 1.5, RED, rot=(0,0,math.radians(90)))
        C("VaultDoor", (0.95,0.85,0.85), 0.45, 0.12, METAL, rot=(math.radians(90),0,0))
        T("VaultWheel", (0.95,0.75,0.85), 0.16, 0.03, GOLD if False else (0.95,0.72,0.20), rot=(0,0,0))
    elif kind == "convenience":
        shelf(-0.75,0.55,1.0,0.9); shelf(0.65,0.55,1.0,0.9)
        B("FridgeWallConv", (0,0.82,0.85), (1.6,0.22,0.85), (0.55,0.85,0.95))
        B("CheckoutConv", (0,-0.5,0.50), (0.8,0.35,0.50), CONC)
        B("CheckoutScreen", (0.2,-0.5,1.0), (0.30,0.03,0.22), DARK)
    elif kind == "nightclub":
        B("ClubBar", (0,0.4,0.55), (1.1,0.35,0.55), DARK)
        B("DJBooth", (0.85,-0.5,0.65), (0.5,0.4,0.65), DARK)
        for s in (-1,1):
            B(f"SpeakerClub{s}", (0.9,0.3*s if False else -0.5+0.5*s,1.45), (0.30,0.28,0.45), DARK)
        for x in (-0.7,-0.25,0.25):
            B(f"ClubBooth{x}", (x,-0.55,0.45), (0.4,0.3,0.45), (0.55,0.15,0.40))
        B("ClubSignInt", (0,0.88,1.65), (1.2,0.03,0.25), (0.95,0.35,0.85))
    elif kind == "gym":
        B("WeightRack", (0,0.65,0.55), (1.2,0.25,0.55), DARK)
        for i in range(6):
            C(f"Plate{i}", (-0.85+i*0.34,0.45,0.55), 0.16, 0.05, (0.25,0.25,0.28), rot=(math.radians(90),0,0))
        B("Treadmill", (0.7,-0.3,0.45), (0.45,0.85,0.08), DARK, rot=(0.25,0,0))
        B("GymBench", (-0.6,-0.3,0.35), (0.9,0.28,0.12), (0.45,0.30,0.18))
        S("Kettlebell", (0.9,0.5,0.18), (0.14,0.14,0.16), (0.30,0.30,0.35))
    elif kind == "library":
        shelf(-0.85,0.55,1.0,0.8); shelf(0.85,0.55,1.0,0.8)
        B("ReadingTable1", (-0.5,-0.45,0.45), (0.7,0.4,0.06), WOOD)
        B("ReadingTable2", (0.6,-0.45,0.45), (0.7,0.4,0.06), WOOD)
        B("CardCatalog", (0,0.75,0.65), (0.60,0.25,0.65), WOOD)
        for r in range(3):
            for c in range(4): B(f"CardDrawer{r}_{c}", (-0.2+c*0.14,0.61,0.50+r*0.18), (0.10,0.015,0.12), (0.70,0.55,0.35))
    elif kind == "classroom":
        for r in range(2):
            for c in range(3):
                B(f"Desk{r}_{c}", (-0.7+c*0.65,-0.3+r*0.55,0.42), (0.32,0.24,0.05), WOOD)
                B(f"DeskChair{r}_{c}", (-0.7+c*0.65,-0.55+r*0.55,0.30), (0.28,0.18,0.25), BLUE)
        B("Chalkboard", (0,0.88,1.25), (1.6,0.04,0.85), (0.20,0.42,0.35))
        B("ChalkTray", (0,0.80,0.85), (1.6,0.10,0.04), WOOD)
        B("Podium", (0.85,-0.1,0.60), (0.35,0.30,0.60), WOOD)
    elif kind == "hospitalward":
        for x in (-0.75,0.0,0.75):
            B(f"HospBed{x}", (x,-0.2,0.45), (0.45,0.85,0.18), WHITE)
            B(f"HospBlanket{x}", (x,-0.05,0.58), (0.44,0.50,0.06), (0.55,0.80,0.85))
            B(f"HospHead{x}", (x,-0.68,0.65), (0.46,0.06,0.45), METAL)
        for x in (-0.35,0.35):
            C(f"CurtainPole{x}", (x,0.55,1.05), 0.025, 2.1, METAL, rot=(0,0,math.radians(90)))
            B(f"Curtain{x}", (x,0.55,1.55), (0.35,0.03,0.85), (0.75,0.88,0.90))
        B("MonitorCart", (1.0,0.3,0.55), (0.35,0.30,0.55), WHITE)
        B("MonitorScrH", (1.0,0.12,0.95), (0.28,0.03,0.22), (0.45,0.95,0.75))
    elif kind == "clinicroom":
        B("ExamTable", (0,0,0.50), (0.55,0.95,0.18), WHITE)
        B("ExamCabinet", (0.8,0.6,0.55), (0.45,0.30,0.55), METAL)
        B("ClinicSink", (0.8,-0.2,0.55), (0.40,0.30,0.55), WHITE)
        B("ClinicStool", (-0.6,-0.5,0.35), (0.30,0.30,0.35), BLUE)
    elif kind == "policestation":
        for x in (-0.6,0.1,0.8):
            B(f"PoliceDesk{x}", (x,-0.2,0.45), (0.55,0.35,0.45), (0.45,0.50,0.62))
            B(f"PoliceScr{x}", (x,-0.05,0.80), (0.30,0.03,0.22), DARK)
        for i in range(5): C(f"CellBar{i}", (-0.95+i*0.18,0.55,0.85), 0.025, 1.7, METAL)
        B("CellFrameTop", (-0.6,0.55,1.72), (0.85,0.05,0.06), METAL)
        B("CellFrameBot", (-0.6,0.55,0.12), (0.85,0.05,0.20), METAL)
        for i in range(3): B(f"Locker{i}", (0.55+i*0.28,0.72,0.75), (0.22,0.20,0.75), (0.35,0.45,0.65))
    elif kind == "firestation":
        for i in range(4): B(f"FireLocker{i}", (-0.85+i*0.32,0.6,0.70), (0.24,0.20,0.70), RED)
        for i,x in enumerate((-0.7,-0.25,0.2)):
            S(f"Helmet{i}", (x,0.35,1.15), (0.16,0.16,0.14), YEL)
        C("FirePole", (0.85,-0.2,1.05), 0.05, 2.1, METAL)
        B("GearBench", (0,-0.5,0.35), (1.1,0.35,0.35), WOOD)
    elif kind == "courtroom":
        B("JudgeBench", (0,0.55,0.75), (1.3,0.35,0.75), WOOD)
        B("WitnessStand", (0.85,0.2,0.60), (0.45,0.40,0.60), WOOD)
        for r in range(2):
            for c in range(3): B(f"GallerySeat{r}_{c}", (-0.7+c*0.55,-0.45-r*0.45,0.45), (0.42,0.30,0.45), (0.55,0.38,0.25))
        B("CourtRail", (0,-0.05,0.75), (1.6,0.06,0.75), WOOD)
    elif kind == "church":
        for r in range(3):
            for s in (-1,1): B(f"Pew{r}_{s}", (0.55*s,-0.6+r*0.55,0.42), (0.45,0.28,0.42), WOOD)
        B("Altar", (0,0.70,0.55), (0.85,0.35,0.55), MARBLE if False else WHITE)
        B("AltarCloth", (0,0.68,0.85), (0.80,0.30,0.12), (0.92,0.90,0.84))
        B("Pulpit", (0.7,0.45,0.80), (0.35,0.35,0.80), WOOD)
        B("CrossAltar", (0,0.85,1.35), (0.06,0.03,0.42), GOLD if False else YEL)
        B("CrossAltarH", (0,0.85,1.40), (0.26,0.03,0.06), YEL)
    elif kind == "mosque":
        for r in range(3):
            for c in range(3):
                B(f"PrayerRug{r}_{c}", (-0.6+c*0.6,-0.5+r*0.5,0.10), (0.45,0.35,0.025), RED if (r+c)%2 else BLUE)
        B("Mihrab", (0,0.85,1.05), (0.55,0.08,1.05), (0.85,0.80,0.70))
        B("MihrabArch", (0,0.80,1.35), (0.30,0.03,0.45), (0.35,0.75,0.70))
        for i in range(3): B(f"ShoeRackM{i}", (-0.9,-0.3+i*0.3,0.25), (0.20,0.16,0.12), WOOD)
    elif kind == "temple":
        B("TempleAltar", (0,0.60,0.55), (0.95,0.35,0.55), RED)
        C("IncenseBurnerT", (0,0.25,0.45), 0.22, 0.5, GOLD if False else (0.85,0.65,0.30))
        S("IncenseSmoke", (0,0.25,0.85), (0.12,0.12,0.20), (0.85,0.85,0.85))
        for i in range(4): S(f"Cushion{i}", (-0.72+i*0.48,-0.45,0.14), (0.20,0.20,0.10), (0.85,0.55,0.30))
        B("TempleStatue", (0,0.75,1.15), (0.35,0.25,0.55), GOLD if False else (0.95,0.75,0.30))
    elif kind == "trainstation":
        counter(0,0.5,1.6,WOOD)
        B("DepartureBoard", (0,0.88,1.55), (1.3,0.04,0.45), DARK)
        B("DepartureScr", (0,0.85,1.55), (1.15,0.015,0.32), (1.0,0.80,0.35))
        for x in (-0.75,0.75): B(f"StationBench{x}", (x,-0.5,0.40), (0.62,0.28,0.40), WOOD)
    elif kind == "subwayplatform":
        B("TileWall", (0,0.90,1.05), (2.4,0.08,1.05), (0.80,0.85,0.85))
        for i in range(6): B(f"TileAccent{i}", (-1.0+(i%3)*0.8,0.84,0.75+(i//3)*0.5), (0.45,0.015,0.30), (0.35,0.65,0.75))
        B("PlatformBenchS", (0,-0.3,0.40), (0.9,0.25,0.40), METAL)
        B("PlatformMap", (-0.8,0.80,1.25), (0.55,0.03,0.65), WHITE)
        B("PlatformEdgeStrip", (0,-0.85,0.09), (2.4,0.18,0.03), YEL)
    elif kind == "parkinggarageint":
        B("GarageFloorP", (0,0,0.05), (1.2,0.95,0.05), ASPH)
        for i in range(4): B(f"BayLine{i}", (-0.9+i*0.55,0,0.09), (0.04,1.6,0.012), WHITE)
        for x in (-0.7,0.0,0.7):
            C(f"BollardG{x}", (x,0.75,0.35), 0.09, 0.7, YEL)
            B(f"ColumnSign{x}", (x,0.75,1.25), (0.3,0.03,0.25), BLUE)
    elif kind == "warehouseint":
        for x in (-0.8,0.0,0.8):
            B(f"RackPost{x}", (x,0.55,0.90), (0.08,0.08,1.8), METAL)
            for lvl in range(3): B(f"RackShelf{x}_{lvl}", (x,0.55,0.35+lvl*0.65), (0.65,0.45,0.05), METAL)
            for k in range(2): B(f"RackBox{x}_{lvl}_{k}", (x-0.15+k*0.3,0.55,0.55+lvl*0.65), (0.22,0.30,0.35), WOOD)
        B("BayDoorW", (0,-0.95,0.85), (1.2,0.06,0.85), METAL)
    elif kind == "factoryfloor":
        B("ConveyorBelt", (0,0,0.62), (1.6,0.40,0.08), DARK)
        for i in range(5): B(f"ConveyorBox{i}", (-0.7+i*0.35,0,0.78), (0.20,0.25,0.22), WOOD)
        B("WorkbenchF", (-0.6,-0.55,0.45), (0.8,0.35,0.45), METAL)
        B("MachHousing", (0.75,0.35,0.75), (0.55,0.45,0.75), (0.45,0.55,0.65))
        C("MachPipe", (0.75,0.35,1.45), 0.08, 0.7, METAL)
    elif kind == "motelroom":
        bed(-0.5,-0.1,(0.75,0.45,0.35))
        B("MotelDresser", (0.75,0.55,0.50), (0.55,0.30,0.50), WOOD)
        B("MotelTV", (0.75,0.35,1.05), (0.45,0.04,0.30), DARK)
        B("MotelDoor", (0.95,-0.85,0.75), (0.35,0.03,0.75), WOOD)
        B("MotelBathDoor", (-1.05,0.85,0.75), (0.30,0.03,0.75), WHITE)
    elif kind == "backroom":
        shelf(-0.6,0.55,1.0,0.9); shelf(0.6,0.55,1.0,0.9)
        B("FreezerChest", (0,-0.45,0.45), (0.85,0.45,0.45), WHITE)
        B("BackDoorB", (0.95,-0.9,0.75), (0.35,0.03,0.75), (0.40,0.42,0.45))
    export(name)

# ================= UNDERGROUND =================
def underground(name, kind):
    grp(name)
    if kind == "tunnel":
        B("TunnelFloor", (0,0,0.08), (1.5,1.1,0.08), CONC)
        B("TunnelWallL", (-1.05,0,0.75), (0.15,1.1,0.75), CONC)
        B("TunnelWallR", (1.05,0,0.75), (0.15,1.1,0.75), CONC)
        C("TunnelArch", (0,0,1.55), 1.15, 2.2, CONC, rot=(math.radians(90),0,0))
        B("TunnelTrackBed", (0,0,0.18), (0.75,1.1,0.06), ASPH)
    elif kind == "tracks":
        for s in (-1,1): B(f"Rail{s}", (0.35*s,0,0.22), (0.05,1.4,0.08), METAL)
        for i in range(7): B(f"Sleeper{i}", (0,-1.05+i*0.35,0.10), (0.55,0.12,0.06), WOOD)
        B("ThirdRail", (0.55,0,0.32), (0.07,1.4,0.06), YEL)
    elif kind == "subwaycar":
        B("CarBody", (0,0,0.95), (1.5,0.42,0.55), (0.75,0.78,0.82))
        B("CarStripe", (0,-0.43,0.75), (1.45,0.015,0.14), BLUE)
        B("CarWindows", (0,-0.43,1.15), (1.35,0.015,0.28), GLASSD)
        for x in (-0.5,0.5): B(f"CarDoor{x}", (x,-0.43,0.85), (0.28,0.015,0.70), METAL)
        for sx in (-1.0,1.0):
            for sy in (-0.3,0.3): C(f"CarWheel{sx}_{sy}", (sx,sy,0.22), 0.22, 0.10, DARK, rot=(math.radians(90),0,0))
        B("CarRoofBox", (0,0,1.55), (1.2,0.5,0.10), CONC)
    elif kind == "platformedge":
        B("EdgeSlab", (0,0,0.15), (1.6,0.7,0.15), CONC)
        B("EdgeYellow", (0,-0.62,0.31), (1.6,0.16,0.02), YEL)
        for i in range(12):
            for j in range(2): C(f"Tactile{i}_{j}", (-1.4+i*0.25,-0.62+(j-0.5)*0.09,0.33), 0.035, 0.02, YEL)
    elif kind == "sewer":
        B("SewerFloor", (0,0,0.08), (1.1,1.1,0.08), CONC)
        for s in (-1,1): B(f"SewerWall{s}", (0.75*s,0,0.65), (0.15,1.1,0.65), (0.55,0.48,0.42))
        T("SewerArch", (0,0,0.95), 0.75, 0.14, (0.60,0.52,0.45), rot=(0,math.radians(90),0), sc=(1,1,1))
        B("SewerChannel", (0,0,0.14), (0.40,1.1,0.05), WATER)
    elif kind == "gratelarge":
        B("GrateFrameL", (0,0,0.04), (0.9,0.65,0.04), DARK)
        for i in range(6): B(f"GrateBar{i}", (0,-0.45+i*0.18,0.07), (0.85,0.07,0.02), METAL)
    elif kind == "manholeshaft":
        C("ShaftTube", (0,0,0.95), 0.55, 1.9, (0.45,0.42,0.40))
        C("ShaftDark", (0,0,0.95), 0.48, 1.92, DARK)
        for i in range(6): B(f"ShaftRung{i}", (0,-0.42,0.30+i*0.27), (0.35,0.04,0.04), METAL)
        C("ShaftRim", (0,0,1.92), 0.62, 0.08, METAL)
    elif kind == "outfall":
        B("OutfallWall", (0,0.35,0.85), (1.3,0.25,0.85), CONC)
        C("OutfallPipe", (0,-0.05,0.65), 0.34, 0.8, CONC, rot=(math.radians(90),0,0))
        C("OutfallMouth", (0,-0.42,0.65), 0.28, 0.06, DARK, rot=(math.radians(90),0,0))
        B("OutfallWater", (0,-0.7,0.08), (0.8,0.7,0.05), WATER)
    elif kind == "utilitytunnel":
        B("UtilFloor", (0,0,0.06), (1.2,1.2,0.06), CONC)
        B("UtilWallL", (-1.0,0,0.80), (0.12,1.2,0.80), CONC)
        B("UtilWallR", (1.0,0,0.80), (0.12,1.2,0.80), CONC)
        for i,z in enumerate((0.65,0.95,1.25)):
            C(f"UtilPipe{i}", (-0.85,0,z), 0.07, 2.4, METAL, rot=(math.radians(90),0,0))
    elif kind == "piperack":
        for sx in (-0.8,0.8):
            for sy in (-0.3,0.3): C(f"RackPost{sx}_{sy}", (sx,sy,0.70), 0.05, 1.4, METAL)
        for i,z in enumerate((0.55,0.85,1.15)):
            C(f"RackPipe{i}", (0,0,z), 0.08, 1.9, METAL if i!=1 else (0.75,0.45,0.25), rot=(0,0,math.radians(90)))
    elif kind == "valve":
        C("ValvePipeRun", (0,0,0.55), 0.14, 1.8, METAL, rot=(0,0,math.radians(90)))
        C("ValveStem", (0,0,0.95), 0.06, 0.7, METAL)
        T("ValveWheelU", (0,0,1.32), 0.30, 0.05, RED, rot=(math.radians(90),0,0))
        for i in range(3):
            a=i/3*math.tau; C(f"ValveSpoke{i}", (0.15*math.sin(a),0,1.32+0.15*math.cos(a)), 0.02, 0.3, RED, rot=(a,0,0))
    elif kind == "elecvault":
        B("VaultFloor", (0,0,0.05), (1.2,1.0,0.05), CONC)
        B("VaultWall", (0,0.85,0.95), (1.2,0.10,0.95), CONC)
        for i,x in enumerate((-0.7,-0.1,0.5)):
            B(f"Breaker{i}", (x,0.55,0.75), (0.24,0.22,0.75), (0.45,0.55,0.60))
            S(f"BreakerLight{i}", (x,0.42,1.05), (0.04,0.02,0.04), RED if i==1 else (0.45,1.0,0.55))
    elif kind == "cabletray":
        for s in (-1,1): B(f"TrayRail{s}", (0,0.22*s,1.25), (1.4,0.04,0.10), METAL)
        for i in range(8): B(f"TrayRung{i}", (-1.2+i*0.34,0,1.25), (0.05,0.48,0.03), METAL)
        for k in range(3): C(f"TrayCable{k}", (0,-0.12+k*0.12,1.33), 0.035, 2.6, DARK, rot=(0,0,math.radians(90)))
        for sx in (-1.0,1.0): B(f"TrayBracket{sx}", (sx,0,0.95), (0.05,0.05,0.6), METAL)
    elif kind == "parkingrampug":
        B("RampSlabUG", (0,0,0.55), (0.75,1.5,0.07), ASPH, rot=(0.30,0,0))
        for s in (-1,1): B(f"RampWallUG{s}", (0.78*s,0,0.55), (0.06,1.5,0.55), CONC, rot=(0.30,0,0))
        B("RampSignUG", (0,-1.35,1.25), (0.6,0.04,0.3), YEL)
    elif kind == "bunkerdoor":
        B("BunkerFrame", (0,0,1.0), (1.05,0.30,1.0), CONC)
        B("BunkerDoorPanel", (0,-0.18,1.0), (0.85,0.10,1.70), (0.38,0.44,0.48))
        T("BunkerWheel", (0,-0.28,1.0), 0.30, 0.05, RED, rot=(math.radians(90),0,0))
        for i,(x,z) in enumerate(((-0.35,1.65),(0.35,1.65),(-0.35,0.35),(0.35,0.35))):
            S(f"BunkerRivet{i}", (x,-0.24,z), (0.05,0.03,0.05), METAL)
    elif kind == "cagedladder":
        for s in (-1,1): C(f"CageRail{s}", (0.22*s,0,1.1), 0.035, 2.2, METAL)
        for i in range(8): C(f"CageRung{i}", (0,0,0.25+i*0.24), 0.025, 0.44, METAL, rot=(0,0,math.radians(90)))
        for i,z in enumerate((0.7,1.3,1.9)): T(f"CageHoop{i}", (0,0.18,z), 0.38, 0.025, METAL, rot=(0,0,0), sc=(1,0.6,1))
    elif kind == "sumppump":
        B("PumpBase", (0,0,0.18), (0.35,0.35,0.18), METAL)
        C("PumpBody", (0,0,0.55), 0.18, 0.55, BLUE)
        C("PumpPipe", (0.25,0,0.95), 0.05, 0.8, METAL)
        S("PumpFloat", (0.32,0.2,0.30), (0.09,0.09,0.09), RED)
    elif kind == "floodlight":
        for i,a in enumerate((0.4,2.5,4.6)):
            C(f"TripodLeg{i}", (0.30*math.sin(a),0.30*math.cos(a),0.45), 0.03, 0.95, DARK, rot=(0.45*math.cos(a),0.45*math.sin(a),0))
        B("FloodHead", (0,0,1.05), (0.38,0.22,0.28), DARK)
        B("FloodLens", (0,-0.12,1.05), (0.30,0.02,0.20), (1.0,0.95,0.75))
    elif kind == "exitsign":
        B("ExitWall", (0,0.15,1.0), (1.1,0.12,2.0), CONC)
        B("ExitBox", (0,-0.06,1.75), (0.55,0.08,0.26), (0.25,0.95,0.45))
        B("ExitArrow", (0.18,-0.11,1.75), (0.20,0.015,0.07), WHITE)
    elif kind == "undergroundsigns":
        C("UGSignPost", (0,0,0.95), 0.045, 1.9, METAL)
        for i,(cm,z) in enumerate(((BLUE,1.75),(GREEN,1.45),(YEL,1.15))):
            B(f"UGSign{i}", (0,-0.03,z), (0.55,0.02,0.22), cm)
    export(name)

# ================= WATERFRONT =================
def waterfront(name, kind):
    grp(name)
    if kind == "pier":
        B("PierDeck", (0,0,0.55), (0.85,1.6,0.08), WOOD)
        for sx in (-0.7,0.7):
            for sy in (-1.4,-0.5,0.5,1.4): C(f"PierPost{sx}_{sy}", (sx,sy,0.25), 0.07, 0.5, WOOD)
        for s in (-1,1):
            C(f"PierRail{s}", (0.80*s,0,1.15), 0.035, 3.2, WOOD, rot=(math.radians(90),0,0))
            for i in range(5): C(f"PierRailPost{s}_{i}", (0.80*s,-1.4+i*0.7,0.85), 0.03, 0.6, WOOD)
        B("PierWater", (0,0,-0.05), (2.2,2.0,0.05), WATER)
    elif kind == "dockslip":
        for i in range(4):
            B(f"FloatDock{i}", (0,-1.05+i*0.7,0.18), (0.85,0.55,0.12), WOOD)
            S(f"Cleat{i}", (0.35,-1.05+i*0.7,0.28), (0.06,0.10,0.06), METAL)
        C("DockLadderRailL", (0.5,-1.05,0.35), 0.025, 0.7, METAL)
        C("DockLadderRailR", (0.72,-1.05,0.35), 0.025, 0.7, METAL)
        for i in range(3): C(f"DockRung{i}", (0.61,-1.05,0.18+i*0.2), 0.02, 0.22, METAL, rot=(0,0,math.radians(90)))
        B("DockWater", (0,0,-0.02), (2.0,2.2,0.04), WATER)
    elif kind == "fishingboat":
        B("BoatHull", (0,0,0.45), (0.55,1.25,0.30), (0.75,0.45,0.30))
        K("BoatBow", (0,-1.45,0.45), 0.02, 0.50, 0.55, (0.75,0.45,0.30), rot=(math.radians(90),0,0), v=4)
        B("BoatSeat1", (0,-0.3,0.68), (0.85,0.25,0.06), WOOD); B("BoatSeat2", (0,0.45,0.68), (0.85,0.25,0.06), WOOD)
        B("Outboard", (0,1.35,0.55), (0.28,0.18,0.45), DARK)
        B("BoatWater", (0,0,-0.05), (2.4,3.2,0.05), WATER)
    elif kind == "ferry":
        B("FerryHull", (0,0,0.50), (0.85,1.75,0.45), (0.85,0.85,0.88))
        B("FerryCabin", (0,0.25,1.15), (0.70,1.05,0.45), WHITE)
        B("FerryWindows", (0,-0.78,1.20), (0.60,0.02,0.25), GLASS)
        B("FerryRamp", (0,-1.85,0.45), (0.80,0.55,0.08), METAL, rot=(0.25,0,0))
        B("FerryRoof", (0,0.25,1.42), (0.78,1.15,0.08), RED)
        B("FerryWater", (0,0,-0.05), (2.6,4.2,0.05), WATER)
    elif kind == "barge":
        B("BargeHull", (0,0,0.30), (1.05,1.90,0.30), (0.40,0.36,0.34))
        B("BargeCargo", (0,0.3,0.65), (0.85,1.0,0.40), (0.65,0.45,0.30))
        for i,y in enumerate((-1.5,-0.5,0.5,1.5)):
            S(f"BargeBollard{i}", (0.48,y,0.55), (0.07,0.07,0.12), METAL)
            S(f"BargeBollardL{i}", (-0.48,y,0.55), (0.07,0.07,0.12), METAL)
        B("BargeWater", (0,0,-0.05), (2.6,4.4,0.05), WATER)
    elif kind == "canalwall":
        B("CanalWallStone", (0,0.45,0.75), (1.8,0.22,0.75), STONE)
        B("CanalWaterStrip", (0,-0.55,0.25), (1.8,0.9,0.15), WATER)
        for i in range(6): C(f"CanalRailPost{i}", (-1.5+i*0.6,0.62,1.75), 0.03, 0.55, METAL)
        C("CanalRailTop", (0,0.62,2.02), 0.03, 3.1, METAL, rot=(0,0,math.radians(90)))
    elif kind == "bridgerailing":
        B("BridgeRailDeck", (0,0,0.30), (1.6,0.45,0.10), CONC)
        for s in (-1,1):
            C(f"BridgeRailTop{s}", (0,0.42*s,1.15), 0.035, 3.2, METAL, rot=(0,0,math.radians(90)))
            for i in range(6): C(f"BridgeRailPost{s}_{i}", (-1.35+i*0.54,0.42*s,0.75), 0.03, 0.8, METAL)
    elif kind == "overpass":
        B("OverpassDeck", (0,0,1.25), (1.7,0.65,0.10), METAL)
        for s in (-1,1):
            for i in range(4): B(f"OverpassStep{s}_{i}", (0,s*(1.05+i*0.28),0.25+i*0.28), (0.65,0.28,0.08), METAL)
            C(f"OverpassRail{s}", (0.80*s,0,1.75), 0.03, 3.2, METAL, rot=(math.radians(90),0,0))
        for sx in (-1,1):
            for sy in (-1,1): C(f"OverpassLeg{sx}_{sy}", (1.3*sx,0.4*sy,0.6), 0.06, 1.2, METAL)
    elif kind == "suspensiontower":
        for s in (-1,1):
            for sx in (-1,1): C(f"SuspTowerLeg{s}_{sx}", (0.45*sx,0.9*s,1.45), 0.09, 2.9, (0.75,0.78,0.82))
            B(f"SuspCross{s}", (0,0.9*s,2.55), (1.05,0.12,0.18), (0.75,0.78,0.82))
        B("SuspDeck", (0,0,0.85), (0.9,3.2,0.12), ASPH)
        for s in (-1,1):
            C(f"SuspCable{s}", (0,0.35*s,2.35), 0.025, 3.4, DARK, rot=(math.radians(78),0,0))
    elif kind == "buoy":
        K("BuoyCone", (0,0,0.45), 0.02, 0.42, 0.85, RED)
        C("BuoyBase", (0,0,0.02), 0.45, 0.10, RED)
        S("BuoyLight", (0,0,1.0), (0.10,0.10,0.10), (1.0,0.85,0.35))
        B("BuoyWater", (0,0,-0.08), (1.6,1.6,0.05), WATER)
    elif kind == "lighthouse":
        for i,(cm,z,h) in enumerate(((WHITE,0.45,0.9),(RED,1.35,0.9),(WHITE,2.25,0.9))):
            C(f"LightBand{i}", (0,0,z), 0.55-0.06*i, h, cm)
        C("LampRoom", (0,0,2.95), 0.38, 0.45, DARK)
        C("LampGlass", (0,0,2.95), 0.42, 0.30, (1.0,0.92,0.60))
        K("LightRoof", (0,0,3.35), 0.50, 0.03, 0.40, RED)
        C("LightBase", (0,0,0.08), 0.75, 0.16, STONE)
    elif kind == "harborcrane":
        for sx in (-1,1):
            for sy in (-1,1): C(f"CraneLeg{sx}_{sy}", (0.55*sx,0.45*sy,1.1), 0.07, 2.2, YEL)
        B("CraneBeamH", (0,0,2.25), (1.45,0.55,0.14), YEL)
        B("CraneJib", (0.9,-0.3,2.75), (1.6,0.10,0.12), YEL, rot=(0,-0.5,0))
        B("CraneCab", (0.35,-0.3,1.95), (0.35,0.35,0.35), GLASSD)
        C("CraneCableH", (1.45,-0.55,2.2), 0.02, 1.2, DARK)
        B("CraneHookBlock", (1.45,-0.55,1.55), (0.18,0.18,0.18), DARK)
    export(name)

# ================= TRANSIT =================
def transit(name, kind):
    grp(name)
    if kind == "roadstraight":
        B("RoadStraightSlab", (0,0,0.05), (1.05,1.85,0.05), ASPH)
        for i in range(4): B(f"LaneDash{i}", (0,-1.35+i*0.9,0.11), (0.06,0.35,0.012), WHITE)
        for s in (-1,1): B(f"RoadEdgeT{s}", (0.95*s,0,0.08), (0.10,1.85,0.08), SIDE)
    elif kind == "roadcurved":
        T("CurveRing", (0,0,0.06), 0.95, 0.55, ASPH, rot=(0,0,0), sc=(1,1,0.12))
        T("CurveSidewalk", (0,0,0.05), 1.55, 0.18, SIDE, sc=(1,1,0.10))
        for i in range(3):
            a=i/3*1.4+0.3; B(f"CurveDash{i}", (0.95*math.sin(a),0.95*math.cos(a),0.12), (0.28,0.06,0.012), WHITE, rot=(0,0,-a))
    elif kind == "intersection":
        B("InterSlab", (0,0,0.05), (1.55,1.55,0.05), ASPH)
        B("InterRoadH", (0,0,0.11), (1.55,0.52,0.015), ASPH)
        B("InterRoadV", (0,0,0.115), (0.52,1.55,0.015), ASPH)
        for s in (-1,1):
            for i in range(3):
                B(f"InterZebraH{s}_{i}", (0.95*s,-0.34+i*0.34,0.13), (0.28,0.10,0.012), WHITE)
                B(f"InterZebraV{s}_{i}", (-0.34+i*0.34,0.95*s,0.13), (0.10,0.28,0.012), WHITE)
    elif kind == "roundabout":
        T("RoundAsphalt", (0,0,0.06), 1.05, 0.55, ASPH, sc=(1,1,0.12))
        C("RoundIsland", (0,0,0.10), 0.55, 0.20, GREEN)
        S("RoundTree", (0,0,0.55), (0.35,0.35,0.35), LEAF)
        C("RoundTrunk", (0,0,0.28), 0.05, 0.4, TRUNK)
        for i in range(8):
            a=i/8*math.tau; B(f"RoundDash{i}", (1.05*math.sin(a),1.05*math.cos(a),0.12), (0.22,0.05,0.012), WHITE, rot=(0,0,-a))
    elif kind == "sidewalkseg":
        B("SidewalkSegSlab", (0,0,0.08), (1.5,0.55,0.08), SIDE)
        B("SidewalkCurbSeg", (0,-0.58,0.06), (1.5,0.08,0.12), CONC)
        for i in range(4): B(f"SidewalkGroove{i}", (-1.05+i*0.7,0,0.17), (0.03,0.55,0.01), CONC)
    elif kind == "crosswalkset":
        B("CrosswalkSlab", (0,0,0.04), (1.1,0.9,0.04), ASPH)
        for i in range(5): B(f"CrossStripe{i}", (-0.44+i*0.22,0,0.07), (0.12,0.85,0.012), WHITE)
    elif kind == "busshelterdeluxe":
        for sx in (-0.85,0.85):
            for sy in (-0.35,0.35): C(f"DeluxePost{sx}_{sy}", (sx,sy,0.75), 0.05, 1.5, METAL)
        B("DeluxeRoof", (0,0,1.58), (1.05,0.55,0.07), BLUE)
        B("DeluxeGlass", (0,0.38,0.95), (0.95,0.03,0.75), GLASS)
        B("DeluxeBench", (0,0.15,0.48), (0.90,0.22,0.06), WOOD)
        B("DeluxeAdPanel", (0.95,-0.1,0.95), (0.05,0.45,0.85), (0.95,0.60,0.30))
    elif kind == "tramstop":
        B("TramPlatform", (0,0,0.18), (1.5,0.55,0.18), CONC)
        B("TramTrack", (0,-0.75,0.06), (1.5,0.25,0.05), ASPH)
        for s in (-1,1): C(f"TramPole{s}", (0.8*s,0.3,1.45), 0.05, 2.9, METAL)
        C("TramWire", (0,0.3,2.85), 0.02, 2.0, DARK, rot=(0,0,math.radians(90)))
        B("TramShelter", (-0.7,0.35,0.85), (0.7,0.35,0.85), GLASS)
    elif kind == "bikelane":
        B("BikeLaneSlab", (0,0,0.05), (1.1,1.7,0.05), (0.30,0.65,0.45))
        for i in range(3):
            B(f"BikeMark{i}", (0,-0.9+i*0.9,0.08), (0.10,0.30,0.012), WHITE)
            S(f"BikeWheelMark{i}", (0,-1.05+i*0.9,0.08), (0.09,0.09,0.01), WHITE)
        B("BikeLaneEdge", (0.52,0,0.07), (0.06,1.7,0.04), WHITE)
    elif kind == "trafficisland":
        B("IslandSlab", (0,0,0.12), (0.45,1.15,0.12), CONC)
        for i,y in enumerate((-0.7,-0.25,0.25,0.7)):
            C(f"IslandBollard{i}", (0,y,0.45), 0.07, 0.65, YEL)
            C(f"IslandBand{i}", (0,y,0.62), 0.075, 0.12, DARK)
    elif kind == "tollbooth":
        B("TollBoothBox", (0,0,0.55), (0.42,0.42,0.55), WHITE)
        B("TollWindow", (0,-0.22,0.75), (0.30,0.015,0.28), GLASSD)
        B("TollRoof", (0,0,1.18), (0.55,0.55,0.08), BLUE)
        C("TollArmPivot", (0.45,-0.3,0.75), 0.05, 0.5, DARK)
        B("TollArm", (0.95,-0.3,0.98), (0.55,0.06,0.08), RED, rot=(0,0.35,0))
    elif kind == "parkingmarkings":
        B("ParkMarkSlab", (0,0,0.04), (1.6,1.1,0.04), ASPH)
        for i in range(4): B(f"ParkMarkLine{i}", (-1.2+i*0.8,0,0.07), (0.05,0.9,0.012), WHITE)
        B("ParkMarkArrowShaft", (0.9,-0.6,0.07), (0.08,0.45,0.012), YEL)
        K("ParkMarkArrowHead", (0.9,-0.35,0.07), 0.14, 0.01, 0.02, YEL, v=4)
    elif kind == "speedcamera":
        C("SpeedPole", (0,0,1.05), 0.05, 2.1, METAL)
        B("SpeedCamBox", (0.25,-0.15,2.0), (0.35,0.18,0.22), WHITE)
        S("SpeedFlash", (0.25,-0.26,2.05), (0.07,0.03,0.07), (1.0,0.95,0.75))
        B("SpeedSign", (0,-0.05,1.55), (0.30,0.02,0.30), RED)
    elif kind == "signgantry":
        for s in (-1,1): C(f"GantryPost{s}", (1.25*s,0,1.35), 0.06, 2.7, METAL)
        B("GantryBeam", (0,0,2.65), (1.35,0.07,0.12), METAL)
        for i,x in enumerate((-0.55,0.55)):
            B(f"GantryBoard{i}", (x,-0.05,2.35), (0.55,0.03,0.38), GREEN)
            for k in range(3): B(f"GantryLine{i}_{k}", (x,-0.08,2.25+k*0.12), (0.40,0.01,0.05), WHITE)
    elif kind == "ledstreetlight":
        C("LEDPole", (0,0,1.05), 0.05, 2.1, (0.35,0.38,0.42))
        C("LEDArm", (0.35,0,2.12), 0.035, 0.75, (0.35,0.38,0.42), rot=(0,0,math.radians(90)))
        B("LEDHead", (0.72,0,2.08), (0.30,0.14,0.07), (0.85,0.92,1.0))
        B("LEDTimerBox", (0,-0.08,0.80), (0.14,0.08,0.22), DARK)
    elif kind == "doubleutilitypole":
        for s in (-1,1):
            C(f"DoublePole{s}", (0.55*s,0,1.45), 0.07, 2.9, TRUNK)
            B(f"DoubleCross{s}", (0.55*s,0,2.65), (0.55,0.06,0.08), TRUNK)
            C(f"DoubleTrans{s}", (0.55*s+0.18,0,2.35), 0.13, 0.40, METAL)
        C("DoubleWire", (0,0,2.80), 0.018, 1.15, DARK, rot=(0,0,math.radians(90)))
    export(name)

# ================= PARKS =================
def parks(name, kind):
    grp(name)
    if kind == "pavilion":
        cyl("PavilionBase", (0,0,0.08), 0.95, 0.16, CONC)
        for i in range(6):
            a=i/6*math.tau; C(f"PavilionPost{i}", (0.80*math.sin(a),0.80*math.cos(a),0.75), 0.05, 1.4, WOOD)
        K("PavilionRoof", (0,0,1.75), 1.15, 0.08, 0.55, (0.45,0.62,0.50), v=6)
        for i in range(3):
            a=i/3*math.tau+0.5; B(f"PavilionBench{i}", (0.40*math.sin(a),0.40*math.cos(a),0.45), (0.55,0.18,0.06), WOOD, rot=(0,0,-a))
    elif kind == "playground":
        B("PlaySlide", (-0.6,0,0.55), (0.35,0.9,0.06), RED, rot=(0.55,0,0))
        C("PlayLadderL", (-0.85,-0.35,0.45), 0.03, 0.9, METAL); C("PlayLadderR", (-0.35,-0.35,0.45), 0.03, 0.9, METAL)
        for i in range(4): C(f"PlayRung{i}", (-0.6,-0.35,0.25+i*0.2), 0.02, 0.5, METAL, rot=(0,0,math.radians(90)))
        for s in (-1,1):
            C(f"SwingSeat{s}", (0.55*s,-0.3,0.75), 0.02, 1.5, METAL)
            C(f"SwingChainA{s}", (0.55*s-0.14,-0.3,1.15), 0.012, 0.7, DARK)
            C(f"SwingChainB{s}", (0.55*s+0.14,-0.3,1.15), 0.012, 0.7, DARK)
            B(f"SwingSeatPad{s}", (0.55*s,-0.3,0.80), (0.30,0.16,0.04), BLUE)
        C("SwingBar", (0,-0.3,1.52), 0.03, 1.5, METAL, rot=(0,0,math.radians(90)))
    elif kind == "sandboxp":
        for s in (-1,1):
            B(f"SandboxSide{s}", (0,0.42*s,0.16), (1.0,0.08,0.16), WOOD)
            B(f"SandboxEnd{s}", (0.95*s,0,0.16), (0.08,0.45,0.16), WOOD)
        B("SandboxSand", (0,0,0.16), (0.92,0.42,0.10), (0.92,0.80,0.55))
        C("SandboxBucket", (0.3,-0.1,0.32), 0.11, 0.22, RED)
        K("SandCastle", (-0.35,0.1,0.38), 0.18, 0.03, 0.35, (0.92,0.80,0.55))
    elif kind == "basketballhoop":
        C("HoopPole", (0,0.3,1.45), 0.06, 2.9, DARK)
        B("Backboard", (0,-0.05,2.55), (0.75,0.04,0.55), WHITE)
        B("BackboardSquare", (0,-0.08,2.50), (0.30,0.015,0.25), RED)
        T("HoopRim", (0,-0.35,2.30), 0.20, 0.025, ORANGE)
        for i in range(4):
            a=i/4*math.tau+0.4; C(f"NetStrand{i}", (0.18*math.sin(a),-0.35+0.18*math.cos(a),2.12), 0.008, 0.35, WHITE, rot=(0.3*math.sin(a),0.3*math.cos(a),0))
        B("HoopBase", (0,0.45,0.12), (0.45,0.35,0.12), DARK)
    elif kind == "soccergoal":
        for s in (-1,1): C(f"GoalPost{s}", (0.85*s,0,0.65), 0.045, 1.3, WHITE)
        C("GoalBar", (0,0,1.28), 0.045, 1.75, WHITE, rot=(0,0,math.radians(90)))
        for i in range(4): B(f"GoalNetBack{i}", (-0.6+i*0.4,0.35,0.65), (0.02,0.02,1.25), WHITE)
        B("GoalNetTop", (0,0.35,1.28), (1.7,0.02,0.02), WHITE)
    elif kind == "skateramp":
        for i in range(5):
            B(f"RampSlat{i}", (0,-0.55+i*0.28,0.28+i*0.16), (0.95,0.28,0.06), (0.45,0.55,0.70), rot=(0.55-i*0.12,0,0))
        C("RampCoping", (0,0.62,1.12), 0.04, 1.0, METAL, rot=(0,0,math.radians(90)))
        B("RampSideL", (-0.50,0,0.45), (0.05,1.15,0.9), (0.38,0.48,0.62))
        B("RampSideR", (0.50,0,0.45), (0.05,1.15,0.9), (0.38,0.48,0.62))
    elif kind == "grindrail":
        C("GrindBar", (0,0,0.42), 0.035, 1.5, METAL, rot=(0,0,math.radians(90)))
        for s in (-1,1):
            C(f"GrindLeg{s}", (0.55*s,0,0.20), 0.03, 0.42, METAL)
            B(f"GrindFoot{s}", (0.55*s,0,0.03), (0.25,0.25,0.05), METAL)
    elif kind == "picnictable":
        B("PicnicTop", (0,0,0.62), (0.85,0.38,0.06), WOOD)
        for s in (-1,1):
            B(f"PicnicBench{s}", (0,0.55*s,0.38), (0.85,0.18,0.05), WOOD)
            B(f"PicnicLeg{s}", (0.5*s,0,0.30), (0.08,0.85,0.06), WOOD)
    elif kind == "grill":
        C("GrillBowl", (0,0,0.62), 0.32, 0.22, DARK)
        C("GrillGrate", (0,0,0.74), 0.30, 0.03, METAL)
        for i,a in enumerate((0.4,2.5,4.6)):
            C(f"GrillLeg{i}", (0.22*math.sin(a),0.22*math.cos(a),0.30), 0.025, 0.6, METAL, rot=(0.3*math.cos(a),0.3*math.sin(a),0))
        S("GrillCharcoal", (0,0,0.66), (0.22,0.22,0.08), (0.25,0.22,0.22))
    elif kind == "parkfountain":
        C("ParkFountainStem2", (0,0,0.40), 0.13, 0.8, CONC)
        C("ParkFountainBowl2", (0,0,0.85), 0.32, 0.12, CONC)
        S("ParkWaterArc2", (0,-0.10,1.0), (0.05,0.18,0.18), WATER)
    elif kind == "parklamp":
        C("ParkLampPost", (0,0,0.95), 0.05, 1.9, DARK)
        S("ParkLampGlobe", (0,0,2.0), (0.16,0.16,0.18), (1.0,0.92,0.70))
        C("ParkLampBase", (0,0,0.10), 0.16, 0.20, DARK)
        C("ParkLampCap", (0,0,2.20), 0.10, 0.08, DARK)
    elif kind == "ornatebench":
        for s in (-1,1):
            T(f"OrnateArm{s}", (0.62*s,-0.05,0.55), 0.16, 0.035, DARK, rot=(0,math.radians(90),0))
            B(f"OrnateLeg{s}", (0.62*s,0,0.22), (0.07,0.30,0.44), DARK)
        for i in range(3): B(f"OrnateSlat{i}", (0,0,0.45+i*0.02), (0.65,0.26,0.05), WOOD)
        for i in range(2): B(f"OrnateBack{i}", (0,0.25,0.72+i*0.22), (0.65,0.04,0.14), WOOD)
    elif kind == "largefountain":
        C("LargeBasin", (0,0,0.35), 1.05, 0.65, STONE)
        C("LargeWater", (0,0,0.62), 0.92, 0.06, WATER)
        C("LargeTier1", (0,0,0.95), 0.55, 0.18, STONE)
        C("LargeStem", (0,0,1.25), 0.14, 0.70, STONE)
        C("LargeTier2", (0,0,1.62), 0.32, 0.14, STONE)
        S("LargeTopBall", (0,0,1.85), (0.14,0.14,0.14), STONE)
        K("LargeJet", (0,0,2.05), 0.08, 0.01, 0.35, WATER)
    elif kind == "pondedge":
        C("PondWaterDisc", (0,0,0.08), 0.85, 0.10, WATER)
        for i in range(14):
            a=i/14*math.tau
            S(f"PondStone{i}", (0.92*math.sin(a),0.92*math.cos(a),0.14), (0.16,0.14,0.12), STONE)
        C("PondReed", (0.7,0.5,0.35), 0.025, 0.7, GREEN)
        S("PondReedTop", (0.7,0.5,0.75), (0.05,0.05,0.12), (0.45,0.30,0.18))
    elif kind == "dogparkfence":
        for x in (-1.2,-0.4,0.4,1.2):
            for s in (-1,1): C(f"DogFencePost{x}_{s}", (x,0.85*s,0.45), 0.04, 0.9, METAL)
        for s in (-1,1):
            C(f"DogFenceRail{s}", (0,0.85*s,0.82), 0.025, 2.6, METAL, rot=(0,0,math.radians(90)))
            B(f"DogFenceMesh{s}", (0,0.85*s,0.45), (1.3,0.015,0.45), (0.75,0.80,0.85))
        B("DogGate", (1.35,0,0.45), (0.04,0.5,0.8), METAL, rot=(0,0,0.3))
    export(name)

# ================= ROOFTOP =================
def rooftop(name, kind):
    grp(name)
    if kind == "helipad":
        C("HelipadDisc", (0,0,0.08), 0.95, 0.12, ASPH)
        B("HelipadHstem", (0,0,0.16), (0.18,0.55,0.02), WHITE)
        B("HelipadHbar", (0,0,0.16), (0.42,0.12,0.02), WHITE)
        for i in range(8):
            a=i/8*math.tau; S(f"HelipadLight{i}", (0.88*math.sin(a),0.88*math.cos(a),0.16), (0.05,0.05,0.05), (0.45,1.0,0.65))
    elif kind == "billboardlarge":
        B("BigBoard", (0,0,1.85), (1.45,0.06,0.85), CONC)
        B("BigBoardAd", (0,-0.05,1.85), (1.30,0.02,0.70), (0.95,0.55,0.30))
        for s in (-1,1): C(f"BigBoardPost{s}", (0.9*s,0,0.85), 0.06, 1.7, METAL)
        B("BigCatwalk", (0,-0.25,1.42), (1.45,0.28,0.05), METAL)
    elif kind == "celltower":
        for i,a in enumerate((0.5,2.6,4.7)):
            C(f"CellLeg{i}", (0.35*math.sin(a),0.35*math.cos(a),0.95), 0.045, 1.9, METAL, rot=(0.22*math.cos(a),0.22*math.sin(a),0))
        for z in (1.5,1.9,2.3):
            T(f"CellRing{z}", (0,0,z), 0.30-(z-1.5)*0.15, 0.02, METAL)
        for i,(x,y) in enumerate(((-0.3,0),(0.25,-0.15),(0,0.28))):
            B(f"CellAntenna{i}", (x,y,2.15), (0.10,0.05,0.45), WHITE)
    elif kind == "ventcluster":
        for i,(x,y) in enumerate(((-0.5,0),(0,0.25),(0.5,-0.1))):
            B(f"VentBox{i}", (x,y,0.45), (0.28,0.28,0.45), METAL)
            C(f"VentFan{i}", (x,y,0.92), 0.20, 0.08, DARK)
            C(f"VentStack{i}", (x-0.2,y+0.2,0.80), 0.07, 0.7, METAL)
    elif kind == "skylightrow":
        B("SkyBaseSlab", (0,0,0.15), (1.1,0.6,0.15), CONC)
        for i,x in enumerate((-0.65,0,0.65)):
            B(f"Skylight{i}", (x,0,0.42), (0.42,0.40,0.22), GLASS, rot=(0.35,0,0))
    elif kind == "rooftoppool":
        B("PoolShell", (0,0,0.35), (0.85,0.60,0.35), WHITE)
        B("PoolWaterT", (0,0,0.55), (0.75,0.50,0.06), (0.35,0.80,0.95))
        for i,x in enumerate((-0.5,0.5)):
            B(f"DeckChair{i}", (x,0.85,0.30), (0.35,0.55,0.06), BLUE, rot=(0.5,0,0))
    elif kind == "pergola":
        for sx in (-1,1):
            for sy in (-1,1): C(f"PergolaPost{sx}_{sy}", (0.75*sx,0.55*sy,0.85), 0.05, 1.7, WOOD)
        for i in range(5): B(f"PergolaSlat{i}", (0,-0.5+i*0.25,1.75), (0.85,0.09,0.05), WOOD)
        B("PergolaBench", (0,0,0.45), (0.8,0.35,0.08), WOOD)
    elif kind == "neonroofsign":
        B("NeonRoofFrame", (0,0,0.55), (1.2,0.10,0.55), DARK)
        for i,x in enumerate((-0.45,-0.15,0.15,0.45)):
            B(f"NeonLetter{i}", (x,-0.07,0.55), (0.20,0.02,0.38), [(1.0,0.35,0.75),(0.35,0.85,1.0),(0.45,1.0,0.60),(1.0,0.80,0.30)][i])
        for s in (-1,1): C(f"NeonRoofLeg{s}", (0.45*s,0,0.18), 0.04, 0.36, METAL)
    elif kind == "bulkhead":
        B("BulkheadBody", (0,0,0.65), (0.55,0.50,0.65), CONC)
        B("BulkheadRoof", (0,0,1.35), (0.62,0.57,0.08), DARK)
        B("BulkheadDoor", (0,-0.51,0.55), (0.28,0.03,0.55), METAL)
        S("BulkheadLight", (0.35,-0.52,1.15), (0.06,0.04,0.06), YEL)
    elif kind == "satarray":
        B("SatArrayFrame", (0,0,0.70), (1.25,0.50,0.08), METAL)
        for sx in (-1,1): C(f"SatArrayLeg{sx}", (0.55*sx,0,0.35), 0.04, 0.7, METAL)
        for i,x in enumerate((-0.45,0,0.45)):
            K(f"RoofDish{i}", (x,0,1.05), 0.30, 0.04, 0.16, WHITE, rot=(math.radians(115),0,0))
            C(f"RoofDishArm{i}", (x,-0.15,0.95), 0.02, 0.35, METAL, rot=(math.radians(60),0,0))
    export(name)

INTERIORS = [("StudioApartmentSet","studio"),("LivingRoomSet","living"),("BedroomSet","bedroom"),("KitchenSet","kitchen"),
 ("BathroomSet","bathroom"),("DiningSet","dining"),("HomeOfficeDesk","homeoffice"),("LaundryCloset","laundry"),
 ("EntrywaySet","entryway"),("BalconySet","balconyroom"),("BodegaInteriorKit","bodega"),("DinerInteriorKit","diner"),
 ("BarInteriorKit","bar"),("BarbershopInteriorKit","barbershop"),("LaundromatInteriorKit","laundromat"),
 ("PawnShopInteriorKit","pawn"),("BankInteriorKit","bank"),("ConvenienceStoreKit","convenience"),
 ("NightclubInteriorKit","nightclub"),("GymInteriorKit","gym"),("LibraryInteriorKit","library"),
 ("ClassroomKit","classroom"),("HospitalWardKit","hospitalward"),("ClinicExamRoomKit","clinicroom"),
 ("PoliceStationInteriorKit","policestation"),("FireStationInteriorKit","firestation"),("CourtroomKit","courtroom"),
 ("ChurchInteriorKit","church"),("MosqueInteriorKit","mosque"),("TempleInteriorKit","temple"),
 ("TrainStationInteriorKit","trainstation"),("SubwayPlatformKit","subwayplatform"),("ParkingGarageInteriorKit","parkinggarageint"),
 ("WarehouseInteriorKit","warehouseint"),("FactoryFloorKit","factoryfloor"),("MotelRoomKit","motelroom"),("BackRoomKit","backroom")]
UNDERGROUND = [("SubwayTunnelSegment","tunnel"),("SubwayTrackSet","tracks"),("SubwayCar","subwaycar"),("SubwayPlatformEdge","platformedge"),
 ("SewerTunnelSegment","sewer"),("SewerGrateLarge","gratelarge"),("ManholeShaft","manholeshaft"),("StormDrainOutfall","outfall"),
 ("UtilityTunnelSegment","utilitytunnel"),("PipeRackSet","piperack"),("ValveWheelAssembly","valve"),("ElectricalVault","elecvault"),
 ("CableTraySet","cabletray"),("UndergroundParkingRamp","parkingrampug"),("BunkerDoor","bunkerdoor"),
 ("MaintenanceLadder","cagedladder"),("SumpPumpUnit","sumppump"),("FloodLightRig","floodlight"),("EmergencyExitSign","exitsign"),
 ("UndergroundSignSet","undergroundsigns")]
WATERFRONT = [("FishingPier","pier"),("BoatSlipDock","dockslip"),("FishingBoat","fishingboat"),("FerryBoat","ferry"),
 ("CargoBarge","barge"),("CanalWallSegment","canalwall"),("BridgeRailingSegment","bridgerailing"),
 ("PedestrianOverpass","overpass"),("SuspensionBridgeTower","suspensiontower"),("RiverBuoy","buoy"),("Lighthouse","lighthouse"),("HarborCrane","harborcrane")]
TRANSIT = [("RoadSegmentStraight","roadstraight"),("RoadSegmentCurved","roadcurved"),("RoadIntersection4Way","intersection"),
 ("Roundabout","roundabout"),("SidewalkSegment","sidewalkseg"),("CrosswalkSet","crosswalkset"),("BusShelterDeluxe","busshelterdeluxe"),
 ("TramStop","tramstop"),("BikeLaneSegment","bikelane"),("TrafficIsland","trafficisland"),("TollBooth","tollbooth"),
 ("ParkingLotMarkings","parkingmarkings"),("SpeedCameraPole","speedcamera"),("OverheadSignGantry","signgantry"),
 ("LEDStreetlight","ledstreetlight"),("DoubleUtilityPole","doubleutilitypole")]
PARKS = [("ParkPavilion","pavilion"),("PlaygroundSet","playground"),("SandboxPark","sandboxp"),("BasketballHoop","basketballhoop"),
 ("SoccerGoal","soccergoal"),("SkateRamp","skateramp"),("GrindRail","grindrail"),("PicnicTableSet","picnictable"),
 ("BarbecueGrill","grill"),("ParkDrinkingFountain","parkfountain"),("ParkLampPost","parklamp"),("OrnateParkBench","ornatebench"),
 ("LargeParkFountain","largefountain"),("PondEdgeSegment","pondedge"),("DogParkFence","dogparkfence")]
ROOFTOP = [("RooftopHelipad","helipad"),("RooftopBillboardLarge","billboardlarge"),("RooftopCellTower","celltower"),
 ("RooftopVentCluster","ventcluster"),("RooftopSkylightRow","skylightrow"),("RooftopPool","rooftoppool"),
 ("RooftopPergola","pergola"),("RooftopNeonSign","neonroofsign"),("RooftopStairBulkhead","bulkhead"),("RooftopSatelliteArray","satarray")]

for n,k in INTERIORS: interior(n,k)
for n,k in UNDERGROUND: underground(n,k)
for n,k in WATERFRONT: waterfront(n,k)
for n,k in TRANSIT: transit(n,k)
for n,k in PARKS: parks(n,k)
for n,k in ROOFTOP: rooftop(n,k)
print("BATCH2 DONE")
