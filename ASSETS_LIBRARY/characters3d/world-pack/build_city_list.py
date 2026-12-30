# City List Pack — ~200 UNIQUE named assets from the city list (Blender Z-up, fronts -Y).
# Replaces the procedural duplicates: every asset gets its own identifying features.
# Run: blender --background --python build_city_list.py
import bpy, os, math, random
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "city-list"); os.makedirs(OUT, exist_ok=True)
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

BRICK=(0.72,0.42,0.32); BRICK2=(0.58,0.36,0.30); CONC=(0.66,0.66,0.68); MARBLE=(0.92,0.90,0.85)
GLASS=(0.45,0.75,0.95); GLASSD=(0.20,0.32,0.50); LIT=(1.0,0.85,0.50); WOOD=(0.48,0.32,0.18); DARK=(0.16,0.16,0.20)
METAL=(0.62,0.66,0.70); RED=(0.82,0.22,0.18); WHITE=(0.96,0.95,0.92); GOLD=(0.95,0.72,0.20)
GREEN=(0.35,0.68,0.32); LEAF=(0.30,0.62,0.28); TRUNK=(0.42,0.28,0.16); ASPH=(0.23,0.23,0.27); SIDE=(0.68,0.68,0.70)
YEL=(0.98,0.80,0.20); BLUE=(0.25,0.45,0.90); ORANGE=(0.95,0.45,0.15)

groups = {}; cur = None
def grp(n):
    global cur
    e = bpy.data.objects.new(n, None); bpy.context.collection.objects.link(e); groups[n] = e; cur = e; return e
def B(n, loc, sc, rgb, rot=(0,0,0), emit=None):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot); o = bpy.context.active_object; o.name = n; o.scale = sc
    bpy.ops.object.transform_apply(scale=True)
    md = o.modifiers.new("b",'BEVEL'); md.width = min(0.025, min(sc)*0.4); md.segments = 2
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
cyl = C
sph = S
def K(n, loc, r1, r2, d, rgb, rot=(0,0,0), v=18):
    bpy.ops.mesh.primitive_cone_add(location=loc, radius1=r1, radius2=r2, depth=d, vertices=v, rotation=rot); o = bpy.context.active_object; o.name = n
    for p in o.data.polygons: p.use_smooth = True
    o.data.materials.append(M(rgb)); o.parent = cur; return o
def T(n, loc, maj, mnr, rgb, rot=(0,0,0), sc=(1,1,1)):
    bpy.ops.mesh.primitive_torus_add(location=loc, major_radius=maj, minor_radius=mnr, major_segments=22, minor_segments=9, rotation=rot)
    o = bpy.context.active_object; o.name = n; o.scale = sc; bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(M(rgb)); o.parent = cur; return o

def export(name):
    path = os.path.join(OUT, f"{name}.glb")
    if os.path.exists(path): return
    bpy.ops.object.select_all(action='DESELECT')
    for o in [cur] + list(cur.children_recursive): o.select_set(True)
    bpy.context.view_layer.objects.active = cur
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=True, export_yup=True)
    bpy.ops.object.select_all(action='DESELECT')
    for o in [cur] + list(cur.children_recursive): o.select_set(True)
    bpy.ops.object.delete()
    print(f"WROTE {name}", flush=True)

def windows(w, d, h, rows=3, cols=3, lit=True):
    for r in range(rows):
        for c in range(cols):
            on = lit and ((r*3+c) % 3 != 1)
            B(f"W{r}_{c}", (-w/2+0.22+c*(w-0.44)/max(cols-1,1), -d/2-0.015, 0.45+r*(h-0.8)/max(rows-1,1)),
              (0.10,0.012,0.14), LIT if on else GLASSD)

# ================= BUILDINGS =================
# spec: name, w, d, h, color, roof('flat','pyr','dome','saw'), feature
BLDG = [
 ("StudioApartments",1.2,0.9,1.5,CONC,"flat","stair_laundry"),
 ("SuburbanDuplex",1.5,0.9,0.8,(0.85,0.72,0.55),"pyr","duplex"),
 ("HighRiseCondo",1.1,0.9,3.0,GLASS,"flat","balconies_pool"),
 ("RooftopShanty",1.0,0.8,1.1,BRICK2,"flat","shanty"),
 ("RowhouseTerrace",2.2,0.8,1.3,(0.80,0.55,0.45),"flat","rowhouses"),
 ("BoardingHouse",1.1,0.9,1.4,(0.62,0.55,0.45),"pyr","boardingsign"),
 ("CapsuleHotel",1.3,0.8,1.6,(0.35,0.38,0.45),"flat","pods_neon"),
 ("AbandonedTenement",1.2,0.9,1.7,BRICK2,"flat","boarded_graffiti"),
 ("CornerBodega",1.1,0.9,0.95,(0.85,0.70,0.50),"flat","shutter_crates"),
 ("Diner24h",1.6,0.9,0.8,(0.85,0.85,0.88),"flat","diner_neon"),
 ("PawnShop",1.0,0.8,0.9,(0.55,0.45,0.35),"flat","pawn_balls"),
 ("Laundromat",1.3,0.9,0.85,(0.75,0.85,0.88),"flat","washers"),
 ("Barbershop",0.9,0.8,0.85,(0.88,0.80,0.70),"flat","barber_pole"),
 ("ConvenienceStore",1.4,0.9,0.9,WHITE,"flat","ice_posters"),
 ("Nightclub",1.4,1.0,1.1,(0.15,0.15,0.20),"flat","club_rope"),
 ("StripMallUnit",1.6,0.9,0.85,CONC,"flat","rollgate_pole"),
 ("BankBranch",1.3,0.9,1.0,MARBLE,"flat","columns_atm"),
 ("GasStation",1.8,1.2,0.9,WHITE,"flat","canopy_pumps"),
 ("AutoGarage",1.5,1.1,1.0,BRICK2,"flat","bay_tires"),
 ("CarWash",1.6,1.1,1.0,GLASS,"flat","tunnel_brushes"),
 ("Motel",2.0,0.9,1.1,(0.85,0.70,0.55),"flat","corridor_sign"),
 ("ParkingGarage",1.8,1.3,1.5,CONC,"flat","decks_ramp"),
 ("CityHall",1.8,1.1,1.4,MARBLE,"flat","hall_flag"),
 ("PolicePrecinct",1.3,1.0,1.1,(0.55,0.60,0.70),"flat","squad_bay"),
 ("FireStation",1.4,1.0,1.2,BRICK,"pyr","fire_bays_tower"),
 ("PublicLibrary",1.5,1.0,1.0,GLASS,"flat","bookdrop_garden"),
 ("PostOffice",1.3,0.9,1.0,(0.80,0.72,0.58),"flat","mailboxes"),
 ("Courthouse",1.7,1.1,1.3,MARBLE,"flat","statue_steps"),
 ("ElementarySchool",1.8,1.0,1.0,BRICK,"flat","playground"),
 ("HighSchool",2.2,1.2,1.2,BRICK2,"flat","gym_field"),
 ("Hospital",2.2,1.3,1.6,WHITE,"flat","helipad_er"),
 ("Clinic",1.0,0.8,0.8,(0.80,0.88,0.88),"flat","clinic_cross"),
 ("CommunityCenter",1.6,1.1,0.8,(0.75,0.68,0.55),"pyr","court_board"),
 ("Church",1.0,1.4,1.2,(0.85,0.80,0.72),"pyr","steeple"),
 ("Mosque",1.3,1.1,1.0,(0.92,0.88,0.78),"dome","minaret"),
 ("TempleGate",1.2,0.8,1.1,(0.85,0.50,0.35),"pyr","gate_incense"),
 ("TrainStation",2.0,1.0,1.2,BRICK,"pyr","clock_platform"),
 ("BusDepot",1.8,1.2,0.9,CONC,"flat","shelters_signs"),
 ("SubwayEntrance",0.9,0.9,0.7,METAL,"flat","globe_lamp"),
 ("FerryTerminal",1.8,1.0,1.0,(0.70,0.75,0.80),"flat","pier_bollards"),
 ("Warehouse",2.0,1.3,1.1,(0.60,0.62,0.65),"saw","dock_doors"),
 ("Factory",2.2,1.4,1.3,(0.62,0.58,0.52),"saw","stacks_pipes"),
 ("ContainerYard",2.2,1.6,0.8,(0.55,0.58,0.62),"flat","containers_crane"),
 ("Brewery",1.6,1.1,1.2,BRICK,"flat","tanks_bay"),
 ("RecyclingPlant",1.8,1.2,1.0,(0.55,0.62,0.58),"flat","conveyor_bins"),
 ("PowerSubstation",1.5,1.2,0.7,(0.45,0.48,0.50),"flat","transformers"),
 ("WaterTankPlant",1.2,1.2,1.3,CONC,"flat","tank_catwalk"),
 ("ScrapYard",2.0,1.5,0.7,(0.50,0.48,0.45),"flat","crushed_cars_crane"),
]

def building(spec):
    name, w, d, h, col, roof, feat = spec
    grp(name)
    B("Body", (0,0,h/2), (w/2, d/2, h/2), col)
    if roof == "pyr":
        K("Roof", (0,0,h+0.28), max(w,d)*0.75, 0.05, 0.55, (0.30,0.30,0.34), v=4)
        bpy.data.objects["Roof"].rotation_euler = (0,0,math.radians(45))
    elif roof == "dome":
        S("Dome", (0,0,h+0.05), (w*0.42, d*0.42, h*0.30), (0.35,0.75,0.70))
        C("Finial", (0,0,h+h*0.30+0.12), 0.04, 0.25, GOLD)
    elif roof == "saw":
        for i in range(3):
            B(f"Saw{i}", (-w/2+0.3+i*(w-0.6)/2, 0, h+0.16), (w*0.20, d/2+0.04, 0.16), (0.35,0.38,0.42), rot=(0,0.5,0))
    else:
        B("RoofSlab", (0,0,h+0.06), (w/2+0.07, d/2+0.07, 0.07), (0.32,0.32,0.36))
    if feat not in ("containers_crane",):
        windows(w, d, h, rows=max(2,int(h/0.5)), cols=max(2,int(w/0.5)))
    B("Door", (0,-d/2-0.02,0.30), (0.16,0.03,0.30), WOOD)
    # --- identifying features ---
    if feat == "stair_laundry":
        for i in range(4): B(f"FireStair{i}", (w/2+0.15,-d/4, 0.5+i*0.35), (0.16,0.5,0.03), DARK)
        for i,x in enumerate((-0.3,0.0,0.3)): B(f"Laundry{i}", (x,-d/2-0.35,1.15), (0.16,0.02,0.22), WHITE)
    elif feat == "duplex":
        B("DuplexWallMid", (0,-d/2-0.01,0.35), (0.03,0.03,0.35), col)
        B("Driveway", (0.9,-d/2-0.5,0.03), (0.55,0.5,0.03), ASPH)
    elif feat == "balconies_pool":
        for i in range(3): B(f"Balcony{i}", (0,-d/2-0.15,1.0+i*0.9), (w*0.42,0.15,0.05), CONC)
        B("Pool", (0,0,h+0.16), (w*0.32,d*0.32,0.06), (0.35,0.75,0.95))
    elif feat == "shanty":
        for i,(x,z) in enumerate(((-0.25,0.2),(0.2,0.45))):
            B(f"Shanty{i}", (x,-0.1,h+0.25+z*0.4), (0.30,0.25,0.22), (0.62,0.58,0.52), rot=(0,0,0.15*i))
    elif feat == "rowhouses":
        for i in range(4): B(f"Stoop{i}", (-w/2+0.3+i*(w-0.6)/3, -d/2-0.18, 0.25), (0.16,0.18,0.25), CONC)
    elif feat == "boardingsign":
        B("BoardSign", (0,-d/2-0.06,h-0.15), (0.45,0.03,0.14), (0.55,0.45,0.30))
    elif feat == "pods_neon":
        for r in range(3):
            for c in range(3): B(f"Pod{r}_{c}", (-w/2+0.3+c*0.35, -d/2-0.04, 0.45+r*0.45), (0.15,0.03,0.20), GLASSD)
        B("PodNeon", (0,-d/2-0.07,h-0.12), (0.55,0.03,0.10), (1.0,0.35,0.75))
    elif feat == "boarded_graffiti":
        for i,(x,z) in enumerate(((-0.2,0.8),(0.25,1.1))):
            B(f"Board{i}", (x,-d/2-0.03,z), (0.28,0.02,0.30), WOOD, rot=(0,0,0.3*i))
        B("GrafWall", (-w*0.3,-d/2-0.025,h-0.3), (0.35,0.01,0.25), (0.95,0.45,0.75))
    elif feat == "shutter_crates":
        B("Shutter", (-w*0.22,-d/2-0.03,0.55), (0.35,0.02,0.55), METAL)
        for i,x in enumerate((0.25,0.5)):
            B(f"FruitCrate{i}", (x,-d/2-0.25,0.18), (0.16,0.16,0.18), WOOD)
            S(f"Fruit{i}", (x,-d/2-0.25,0.38), (0.13,0.13,0.10), ORANGE)
        B("BodegaAwning", (0,-d/2-0.22,1.0), (w*0.48,0.22,0.04), RED, rot=(0.4,0,0))
    elif feat == "diner_neon":
        B("DinerSign", (0,-d/2-0.08,h-0.05), (0.65,0.04,0.16), (1.0,0.45,0.75))
        B("DinerBand", (0,-d/2-0.015,0.85), (w*0.48,0.015,0.18), (1.0,0.45,0.75))
    elif feat == "pawn_balls":
        for i,x in enumerate((-0.25,0,0.25)): S(f"PawnBall{i}", (x,-d/2-0.18,1.15), (0.10,0.10,0.10), GOLD)
        for x in (-0.3,0.3): B(f"BarWin{x}", (x,-d/2-0.03,0.7), (0.03,0.02,0.4), DARK)
    elif feat == "washers":
        for i in range(3):
            B(f"Washer{i}", (-0.35+i*0.35,-d/2-0.20,0.30), (0.14,0.12,0.30), WHITE)
            C(f"WasherDoor{i}", (-0.35+i*0.35,-d/2-0.33,0.32), 0.09, 0.03, GLASSD, rot=(math.radians(90),0,0))
    elif feat == "barber_pole":
        C("PolePost", (0.55,-d/2-0.15,0.95), 0.07, 0.55, WHITE)
        C("PoleTop", (0.55,-d/2-0.15,1.28), 0.09, 0.08, RED); C("PoleBot", (0.55,-d/2-0.15,0.64), 0.09, 0.08, RED)
    elif feat == "ice_posters":
        B("IceCooler", (-w*0.35,-d/2-0.20,0.35), (0.22,0.14,0.35), (0.85,0.90,0.95))
        B("PosterWin", (w*0.22,-d/2-0.03,0.65), (0.35,0.015,0.40), (0.95,0.85,0.45))
    elif feat == "club_rope":
        for s in (-1,1):
            C(f"RopePost{s}", (0.5*s,-d/2-0.4,0.45), 0.04, 0.9, GOLD)
            S(f"RopeBall{s}", (0.5*s,-d/2-0.4,0.92), (0.06,0.06,0.06), GOLD)
        C("VelvetRope", (0,-d/2-0.4,0.72), 0.035, 0.95, RED, rot=(0,0,math.radians(90)))
        B("ClubSign", (0,-d/2-0.06,h-0.12), (0.60,0.03,0.14), (0.70,0.30,1.0))
    elif feat == "rollgate_pole":
        B("RollGate", (-w*0.2,-d/2-0.03,0.55), (0.45,0.02,0.55), METAL)
        C("LotLightPole", (w*0.45,-d/2-0.5,0.9), 0.04, 1.8, DARK)
    elif feat == "columns_atm":
        for i in range(3): C(f"BankCol{i}", (-0.4+i*0.4,-d/2-0.25,0.75), 0.07, 1.1, MARBLE)
        B("ATM", (w*0.32,-d/2-0.10,0.35), (0.16,0.10,0.35), DARK)
    elif feat == "canopy_pumps":
        B("GasCanopy", (0,-d/2-0.75,1.05), (w*0.55,0.55,0.07), RED)
        for sx in (-0.6,0.6):
            C(f"GasPole{sx}", (sx,-d/2-0.75,0.5), 0.05, 1.0, METAL)
            B(f"GasPump{sx}", (sx*0.6,-d/2-0.75,0.45), (0.16,0.14,0.45), WHITE)
    elif feat == "bay_tires":
        B("BayDoor", (-0.3,-d/2-0.03,0.55), (0.55,0.02,0.55), METAL)
        for i in range(3): T(f"Tire{i}", (0.55+i*0.05,-d/2-0.3,0.18+i*0.26), 0.15, 0.06, DARK, rot=(0,math.radians(90),0))
    elif feat == "tunnel_brushes":
        B("CarWashArch", (0,-d/2-0.2,0.75), (0.85,0.25,0.75), GLASS)
        C("Brush", (0,-d/2-0.2,0.6), 0.16, 0.7, BLUE)
        B("VacSign", (0.7,-d/2-0.1,1.0), (0.2,0.03,0.3), (0.35,0.80,0.95))
    elif feat == "corridor_sign":
        B("MotelWalk", (0,-d/2-0.25,0.85), (w*0.48,0.25,0.05), CONC)
        B("VacancySign", (0,-d/2-0.10,h-0.08), (0.40,0.03,0.16), (1.0,0.55,0.25))
    elif feat == "decks_ramp":
        for i in range(3): B(f"Deck{i}", (0,0,0.45+i*0.5), (w/2+0.05,d/2+0.05,0.07), CONC)
        B("Ramp", (w*0.35,-0.2,0.7), (0.5,0.7,0.05), CONC, rot=(0.5,0,0))
        B("TicketBooth", (0,-d/2-0.3,0.4), (0.3,0.25,0.4), YEL)
    elif feat == "hall_flag":
        C("FlagPole", (0.8*d,0,1.6), 0.03, 3.2, METAL)
        B("Flag", (0.8*d+0.22,0,2.9), (0.22,0.02,0.14), BLUE)
        for i in range(4): C(f"HallCol{i}", (-0.6+i*0.4,-d/2-0.22,0.7), 0.07, 1.1, MARBLE)
        for i in range(3): B(f"HallStep{i}", (0,-d/2-0.3-i*0.15,0.08+i*0.06), (w*0.5,0.15,0.03), CONC)
    elif feat == "squad_bay":
        B("SquadBay", (0.35,-d/2-0.25,0.5), (0.5,0.3,0.5), DARK)
        for x in (-0.3,0,0.3): B(f"Bar{i if False else x}", (x,-d/2-0.03,0.8), (0.03,0.02,0.5), DARK)
    elif feat == "fire_bays_tower":
        for s in (-0.3,0.3): B(f"FireBay{s}", (s*w*0.5,-d/2-0.03,0.45), (0.42,0.02,0.45), RED)
        B("HoseTower", (w*0.38,-0.1,h*0.75), (0.25,0.25,h*0.5), BRICK)
    elif feat == "bookdrop_garden":
        B("BookDrop", (-0.5,-d/2-0.15,0.4), (0.2,0.12,0.4), BLUE)
        B("ReadingGarden", (0.5,-d/2-0.4,0.05), (0.5,0.4,0.05), GREEN)
    elif feat == "mailboxes":
        for i in range(3): B(f"Mailbox{i}", (-0.35+i*0.3,-d/2-0.25,0.4), (0.18,0.18,0.4), BLUE)
    elif feat == "statue_steps":
        for i in range(4): B(f"CourtStep{i}", (0,-d/2-0.15-i*0.18,0.07+i*0.07), (w*0.55,0.18,0.035), CONC)
        C("StatuePed", (0.8,-d/2-0.5,0.35), 0.12, 0.7, CONC)
        S("StatueTop", (0.8,-d/2-0.5,0.85), (0.14,0.14,0.22), GOLD)
    elif feat == "playground":
        B("PlayFence", (0,-d/2-0.7,0.35), (w*0.55,0.03,0.35), METAL)
        B("Slide", (0.5,-d/2-0.9,0.4), (0.15,0.7,0.05), RED, rot=(0.6,0,0))
        C("CrossSignPost", (-0.7,-d/2-0.7,0.9), 0.03, 1.8, METAL)
        B("CrossSign", (-0.7,-d/2-0.7,1.8), (0.3,0.03,0.2), YEL)
    elif feat == "gym_field":
        B("GymBlock", (w*0.35,0,h*0.6), (0.5,0.6,h*0.6), BRICK2)
        B("TrackField", (-w*0.2,-d/2-0.8,0.03), (1.2,0.7,0.03), (0.75,0.40,0.30))
        C("SchoolFlagPole", (0,-d/2-0.5,1.5), 0.03, 3.0, METAL)
    elif feat == "helipad_er":
        C("Helipad", (0,0,h+0.14), 0.55, 0.08, DARK)
        B("HelipadH1", (0,0,h+0.19), (0.08,0.4,0.02), WHITE)
        B("HelipadH2", (-0.15,0,h+0.19), (0.22,0.08,0.02), WHITE); B("HelipadH3", (0.15,0,h+0.19), (0.22,0.08,0.02), WHITE)
        B("ERCanopy", (0,-d/2-0.4,0.85), (0.7,0.4,0.06), RED)
        B("CrossSignH", (0,-d/2-0.04,h-0.15), (0.3,0.02,0.3), RED)
    elif feat == "clinic_cross":
        B("ClinicCrossV", (0,-d/2-0.05,0.95), (0.10,0.02,0.30), RED)
        B("ClinicCrossH", (0,-d/2-0.05,0.95), (0.30,0.02,0.10), RED)
        B("ClinicBench", (0.4,-d/2-0.3,0.3), (0.35,0.15,0.08), WOOD)
    elif feat == "court_board":
        B("CourtSlab", (0.7,-d/2-0.8,0.04), (0.9,0.7,0.04), (0.85,0.60,0.35))
        C("CourtHoopPole", (1.05,-d/2-0.8,0.9), 0.04, 1.8, METAL)
        B("CourtBoard", (1.05,-d/2-0.8,1.85), (0.45,0.04,0.35), WHITE)
        T("CourtRim", (1.05,-d/2-0.95,1.72), 0.16, 0.025, ORANGE)
    elif feat == "steeple":
        B("SteepleTower", (0,d*0.3,h*0.85), (0.30,0.30,h*0.95), col)
        K("SteepleSpire", (0,d*0.3,h*1.55), 0.30, 0.02, h*0.7, (0.35,0.38,0.42), v=4)
        B("StainedGlass", (0,-d/2-0.03,0.85), (0.22,0.02,0.42), (0.45,0.65,1.0))
    elif feat == "minaret":
        C("Minaret", (w*0.45,d*0.25,1.5), 0.09, 3.0, MARBLE)
        K("MinaretCap", (w*0.45,d*0.25,3.15), 0.16, 0.02, 0.35, (0.35,0.75,0.70))
        T("CourtyardFountain", (0,-d/2-0.6,0.25), 0.30, 0.06, (0.45,0.75,0.95))
    elif feat == "gate_incense":
        for s in (-1,1): C(f"GatePost{s}", (0.5*s,-d/2-0.3,0.8), 0.09, 1.6, RED)
        B("GateBeam", (0,-d/2-0.3,1.65), (1.5,0.14,0.18), RED)
        C("IncenseBurner", (0,-d/2-0.55,0.35), 0.18, 0.5, GOLD)
    elif feat == "clock_platform":
        B("ClockTower", (0.7,d*0.25,1.6), (0.35,0.35,1.9), BRICK)
        C("ClockFace", (0.7,d*0.25-0.2,2.15), 0.20, 0.05, WHITE, rot=(math.radians(90),0,0))
        K("ClockRoof", (0.7,d*0.25,2.75), 0.32, 0.02, 0.5, (0.30,0.30,0.34), v=4)
        B("Platform", (-0.4,-d/2-0.6,0.15), (1.6,0.7,0.15), CONC)
        B("PlatformCanopy", (-0.4,-d/2-0.6,1.05), (1.6,0.7,0.06), (0.35,0.45,0.40))
    elif feat == "shelters_signs":
        for i,x in enumerate((-0.6,0,0.6)):
            B(f"Shelter{i}", (x,-d/2-0.5,0.55), (0.45,0.06,0.7), GLASS)
            B(f"ShelterRoof{i}", (x,-d/2-0.5,1.0), (0.5,0.35,0.05), BLUE)
        B("TicketKiosk", (0.9,-d/2-0.3,0.5), (0.35,0.3,0.5), YEL)
    elif feat == "globe_lamp":
        C("SubwayGlobePost", (0,-d/2-0.3,0.5), 0.05, 1.0, DARK)
        S("SubwayGlobe", (0,-d/2-0.3,1.1), (0.16,0.16,0.16), (0.45,1.0,0.65))
        for i in range(3): B(f"SubwayStep{i}", (0,-d/2-0.3-i*0.05,0.12-i*0.05), (0.5,0.25,0.06), CONC)
    elif feat == "pier_bollards":
        B("PierDeck", (0,-d/2-0.7,0.12), (w*0.55,0.7,0.12), WOOD)
        for i in range(4): C(f"Bollard{i}", (-0.6+i*0.4,-d/2-1.0,0.30), 0.07, 0.35, DARK)
        B("PierWaiting", (-0.5,-d/2-0.1,0.6), (0.5,0.4,0.6), GLASS)
    elif feat == "dock_doors":
        for s in (-0.35,0.35): B(f"DockDoor{s}", (s*w,-d/2-0.03,0.5), (0.45,0.02,0.5), METAL)
        B("DockPlatform", (0,-d/2-0.35,0.18), (w*0.7,0.35,0.18), CONC)
    elif feat == "stacks_pipes":
        for i,x in enumerate((-0.5,0.1,0.6)):
            C(f"Stack{i}", (x,0.2,h+0.5), 0.10, 1.1, BRICK2)
        C("PipeRun", (0,-d/2-0.2,0.8), 0.08, w*0.9, METAL, rot=(0,0,math.radians(90)))
    elif feat == "containers_crane":
        cols=[RED,BLUE,(0.35,0.75,0.40),ORANGE]
        for i,(x,z) in enumerate(((-0.6,0.35),(0.1,0.35),(0.75,0.35),(-0.25,0.95))):
            B(f"Container{i}", (x,-0.2,z), (0.55,0.45,0.30), cols[i%4])
        C("CranePost", (0.9,0.5,0.9), 0.06, 1.8, YEL)
        B("CraneBeam", (0.4,0.5,1.85), (1.3,0.08,0.10), YEL)
    elif feat == "tanks_bay":
        for i,x in enumerate((-0.4,0.05,0.5)):
            C(f"BrewTank{i}", (x,d*0.3,0.65), 0.18, 1.1, METAL)
        B("BrewBay", (0,-d/2-0.35,0.3), (0.6,0.35,0.3), CONC)
    elif feat == "conveyor_bins":
        B("Conveyor", (0,-d/2-0.4,0.75), (1.2,0.25,0.10), DARK, rot=(0.25,0,0))
        for i,x in enumerate((-0.4,0,0.4)): B(f"SortBin{i}", (x,-d/2-0.5,0.25), (0.25,0.25,0.25), [RED,BLUE,GREEN][i])
    elif feat == "transformers":
        for i,x in enumerate((-0.4,0.05,0.5)):
            B(f"Transformer{i}", (x,0,0.35), (0.28,0.28,0.35), (0.42,0.46,0.48))
            for k in range(3): C(f"Insulator{i}_{k}", (x-0.08+k*0.08,0,0.62), 0.03, 0.18, WHITE)
        B("WarnSign", (0,-d/2-0.45,0.7), (0.5,0.03,0.3), YEL)
    elif feat == "tank_catwalk":
        C("BigTank", (0,0,h*0.55), 0.55, h*0.9, CONC)
        T("Catwalk", (0,0,h*0.95), 0.62, 0.04, METAL)
        T("ValveWheel", (0.58,-0.2,0.7), 0.14, 0.03, RED, rot=(0,math.radians(90),0))
    elif feat == "crushed_cars_crane":
        for i,(x,z,r) in enumerate(((-0.5,0.35,0.2),(0.3,0.35,-0.15),(0.0,0.85,0.4))):
            B(f"Crushed{i}", (x,-0.3,z), (0.55,0.32,0.18), METAL, rot=(0,0,r))
        C("MagnetPost", (0.8,0.3,0.9), 0.06, 1.8, YEL)
        C("MagnetDisc", (0.8,0.3,1.85), 0.22, 0.07, DARK)
    export(name)

# ================= VEHICLES =================
def vehicle(name, kind, col):
    grp(name)
    L = 1.5 if kind in ("bus","schoolbus") else 1.15 if kind in ("van","ambulance","boxtruck","foodtruck","icecream","garbage") else 0.95
    B("VehBody", (0,0,0.48), (L/2,0.38,0.26), col)
    if kind in ("bus","schoolbus","van","ambulance","boxtruck","foodtruck","icecream","garbage","suv"):
        B("VehUpper", (-0.05,0,0.88), (L*0.42,0.36,0.22), col)
        B("VehGlass", (-0.05,-0.37,0.88), (L*0.36,0.015,0.18), GLASSD)
    else:
        B("VehCabin", (-0.08,0,0.82), (L*0.30,0.34,0.20), GLASSD)
    for sx in (-L*0.32, L*0.32):
        for sy in (-0.40,0.40):
            C(f"Wheel{sx}_{sy}", (sx,sy,0.22), 0.22, 0.12, DARK, rot=(math.radians(90),0,0))
    B("VehLightF", (L/2-0.02,-0.2,0.55), (0.03,0.10,0.09), LIT)
    B("VehLightF2", (L/2-0.02,0.2,0.55), (0.03,0.10,0.09), LIT)
    if kind == "taxi":
        B("TaxiSign", (0,0,1.08), (0.30,0.12,0.12), YEL)
    elif kind == "police":
        B("PoliceBarR", (-0.1,-0.12,1.02), (0.30,0.12,0.09), RED)
        B("PoliceBarB", (-0.1,0.12,1.02), (0.30,0.12,0.09), BLUE)
        B("PushBar", (L/2+0.08,0,0.45), (0.06,0.55,0.30), DARK)
    elif kind == "ambulance":
        B("AmbCrossV", (0,-0.40,0.95), (0.10,0.015,0.30), RED)
        B("AmbCrossH", (0,-0.40,0.95), (0.30,0.015,0.10), RED)
        B("AmbBar", (-0.1,0,1.14), (0.35,0.30,0.08), RED)
    elif kind == "fireengine":
        B("FireLadder", (-0.15,0,1.12), (L*0.45,0.10,0.08), METAL)
        B("FireHoseBed", (-L*0.3,0,0.92), (0.5,0.4,0.10), (0.85,0.75,0.55))
    elif kind == "schoolbus":
        B("StopArmSign", (L*0.3,-0.45,0.75), (0.22,0.02,0.16), RED)
        for i in range(2): S(f"SchoolLight{i}", (L*0.28,-0.2+i*0.4,1.08), (0.07,0.07,0.07), RED)
    elif kind == "garbage":
        B("GarbageRear", (-L*0.38,0,0.80), (0.38,0.40,0.42), (0.30,0.55,0.35))
    elif kind == "sweeper":
        C("SweeperBroom", (L/2+0.15,0,0.18), 0.16, 0.55, YEL, rot=(math.radians(90),0,0))
    elif kind == "towtruck":
        B("TowBed", (-L*0.2,0,0.42), (L*0.55,0.40,0.06), METAL, rot=(0,0.10,0))
        C("TowWinch", (L*0.15,0,0.62), 0.10, 0.40, DARK, rot=(math.radians(90),0,0))
    elif kind == "foodtruck":
        B("FoodWindow", (0,-0.40,0.85), (0.55,0.015,0.35), DARK)
        B("FoodAwning", (0,-0.55,1.12), (0.65,0.30,0.04), RED, rot=(0.4,0,0))
        B("FoodMenu", (0.4,-0.40,0.70), (0.25,0.015,0.35), WHITE)
    elif kind == "icecream":
        K("IceConeRoof", (0,0,1.25), 0.18, 0.02, 0.30, (0.95,0.70,0.45))
        C("IceSpeaker", (0.5,-0.2,1.05), 0.08, 0.12, DARK, rot=(math.radians(90),0,0))
    elif kind == "pickup":
        B("PickupBedL", (-L*0.35,-0.36,0.68), (0.55,0.04,0.22), col)
        B("PickupBedR", (-L*0.35,0.36,0.68), (0.55,0.04,0.22), col)
        B("PickupToolbox", (-L*0.42,0,0.72), (0.30,0.55,0.22), METAL)
    elif kind == "suv":
        B("SUVGlass", (0,0,0.92), (L*0.38,0.37,0.18), GLASSD)
    elif kind == "hatchback":
        B("HatchRoof", (0,0,1.0), (L*0.38,0.34,0.06), col)
        B("RoofRack", (0,0,1.06), (0.45,0.30,0.04), DARK)
    elif kind == "forklift":
        for s in (-1,1): B(f"ForkMast{s}", (L/2+0.05,0.22*s,0.75), (0.06,0.06,0.75), DARK)
        for s in (-1,1): B(f"ForkBlade{s}", (L/2+0.30,0.18*s,0.08), (0.45,0.08,0.04), METAL)
        B("ForkGuard", (0,0,1.15), (0.5,0.55,0.05), DARK)
    elif kind == "loader":
        B("LoaderArmL", (L*0.3,-0.3,0.75), (0.55,0.08,0.12), YEL, rot=(0,-0.4,0))
        B("LoaderBucket", (L/2+0.25,0,0.35), (0.35,0.55,0.30), DARK)
    elif kind == "mixer":
        C("MixerDrum", (0,0,0.95), 0.30, 0.85, WHITE, rot=(0,math.radians(65),0))
    elif kind == "crane":
        B("CraneBoom", (L*0.2,0,1.35), (1.1,0.10,0.10), YEL, rot=(0,0.65,0))
        C("CraneCable", (L*0.55,0,0.95), 0.02, 0.8, DARK)
    elif kind == "boomlift":
        B("LiftBase", (0,0,0.55), (0.6,0.5,0.35), ORANGE)
        B("LiftArm1", (0.2,0,1.0), (0.7,0.09,0.09), ORANGE, rot=(0,-0.7,0))
        B("LiftArm2", (0.65,0,1.45), (0.6,0.08,0.08), ORANGE, rot=(0,0.5,0))
        B("LiftBasket", (0.95,0,1.55), (0.35,0.35,0.25), METAL)
    elif kind == "motorcycle":
        for sx in (-0.42,0.42): T(f"MotoWheel{sx}", (sx,0,0.24), 0.20, 0.055, DARK, rot=(0,math.radians(90),0))
        C("MotoFrame", (0,0,0.45), 0.05, 0.85, RED, rot=(0,0,math.radians(80)))
        S("MotoHelmet", (0.1,0,0.72), (0.13,0.13,0.13), WHITE)
    elif kind == "scooter":
        for sx in (-0.30,0.30): T(f"ScootWheel{sx}", (sx,0,0.18), 0.15, 0.045, DARK, rot=(0,math.radians(90),0))
        B("ScootBody", (0,0,0.42), (0.35,0.16,0.18), BLUE)
        B("ScootBox", (-0.35,0,0.65), (0.28,0.28,0.28), RED)
    elif kind == "cargobike":
        for sx in (-0.35,0.35): T(f"BikeWheel{sx}", (sx,0,0.22), 0.20, 0.035, DARK, rot=(0,math.radians(90),0))
        B("BikeBasket", (0.48,0,0.55), (0.28,0.30,0.25), WOOD)
        C("BikeFrame", (0,0,0.45), 0.03, 0.8, GREEN, rot=(0,0,math.radians(75)))
    export(name)

VEHICLES = [
 ("TaxiCab","taxi",YEL),("CivilianSedan","sedan",(0.45,0.55,0.75)),("Hatchback","hatchback",(0.75,0.35,0.30)),
 ("FamilySUV","suv",(0.35,0.45,0.38)),("PickupTruck","pickup",(0.55,0.35,0.22)),("DeliveryVan","van",(0.85,0.85,0.80)),
 ("BoxTruck","boxtruck",(0.88,0.88,0.85)),("CityBusVehicle","bus",BLUE),("SchoolBus","schoolbus",YEL),
 ("Ambulance","ambulance",WHITE),("FireEngine","fireengine",RED),("PoliceCruiser","police",WHITE),
 ("GarbageTruck","garbage",(0.35,0.55,0.35)),("StreetSweeper","sweeper",ORANGE),("TowTruck","towtruck",YEL),
 ("FoodTruck","foodtruck",(0.95,0.75,0.45)),("IceCreamTruck","icecream",(0.95,0.85,0.90)),("Motorcycle","motorcycle",RED),
 ("DeliveryScooter","scooter",BLUE),("CargoBike","cargobike",GREEN),("FrontLoader","loader",YEL),
 ("Forklift","forklift",ORANGE),("CementMixer","mixer",WHITE),("BoomLift","boomlift",ORANGE),("CraneTruck","crane",YEL),
]

# ================= PROPS / misc single-purpose builders =================
def simple(name, fn):
    grp(name); fn(); export(name)

def bench_park():
    for i in range(3): B(f"Slat{i}", (0,0,0.45+i*0.16), (0.70,0.04,0.11), WOOD)
    B("Seat", (0,-0.12,0.42), (0.70,0.26,0.05), WOOD)
    for s in (-1,1):
        B(f"IronArm{s}", (0.72*s,-0.05,0.62), (0.06,0.34,0.05), DARK)
        B(f"IronLeg{s}", (0.68*s,-0.05,0.20), (0.06,0.30,0.20), DARK)
def bench_busstop():
    B("MoldSeat", (0,0,0.45), (0.70,0.24,0.07), BLUE)
    B("MoldBack", (0,0.16,0.68), (0.70,0.05,0.30), BLUE)
    for s in (-1,1): B(f"Bolt{s}", (0.60*s,0,0.22), (0.08,0.20,0.22), METAL)
def bin_street():
    C("BinBody", (0,0,0.38), 0.26, 0.65, METAL); S("BinDome", (0,0,0.74), (0.27,0.27,0.14), DARK)
def bin_park():
    for i in range(5):
        a=i/5*math.tau; B(f"BinSlat{i}", (0.24*math.sin(a),0.24*math.cos(a),0.38), (0.14,0.04,0.62), WOOD, rot=(0,0,-a))
    C("BinLiner", (0,0,0.72), 0.20, 0.10, DARK)
def recycle_bin():
    for i,cm in enumerate((BLUE,GREEN,YEL)):
        B(f"RecBin{i}", (-0.35+i*0.35,0,0.38), (0.15,0.18,0.38), cm)
        B(f"RecSlot{i}", (-0.35+i*0.35,-0.19,0.55), (0.16,0.015,0.08), DARK)
def hydrant2():
    C("Body", (0,0,0.36), 0.16, 0.55, RED); S("Dome", (0,0,0.70), (0.17,0.17,0.14), RED)
    for s in (-1,1):
        C(f"Noz{s}", (0.19*s,0,0.46), 0.06, 0.14, RED, rot=(0,0,math.radians(90)))
    T("Chain", (0.1,-0.14,0.55), 0.09, 0.018, METAL, rot=(math.radians(90),0,0))
def lamp_cobra():
    C("Pole", (0,0,0.95), 0.05, 1.9, METAL)
    C("Arm", (0.35,0,1.88), 0.04, 0.75, METAL, rot=(0,0,math.radians(90)))
    B("LampHead", (0.72,0,1.84), (0.22,0.12,0.07), LIT, emit=LIT)
def lamp_decorative():
    C("Pole", (0,0,0.9), 0.06, 1.8, DARK)
    for s in (-1,1):
        S(f"Lantern{s}", (0.28*s,0,1.85), (0.11,0.11,0.14), LIT)
        C(f"LanternPost{s}", (0.16*s,0,1.70), 0.03, 0.35, DARK, rot=(0,0,math.radians(90 if s>0 else -90)))
    S("TopBall", (0,0,2.05), (0.08,0.08,0.08), DARK)
def traffic_light2():
    C("Pole", (0,0,0.9), 0.05, 1.8, DARK)
    B("SignalBox", (0,0,1.75), (0.16,0.14,0.45), DARK)
    for i,(rgb,z) in enumerate((((1.0,0.25,0.15),1.92),((1.0,0.8,0.2),1.75),((0.35,1.0,0.45),1.58))):
        S(f"Signal{i}", (0,-0.15,z), (0.075,0.03,0.075), rgb)
    B("WalkBox", (0.3,-0.1,1.2), (0.10,0.12,0.28), DARK)
    S("WalkMan", (0.3,-0.17,1.28), (0.05,0.02,0.09), (1.0,0.85,0.45))
def cone_prop():
    K("Cone", (0,0,0.30), 0.19, 0.025, 0.58, ORANGE)
    T("ConeStripe", (0,0,0.32), 0.115, 0.035, WHITE)
    B("ConeBase", (0,0,0.03), (0.22,0.22,0.03), ORANGE)
def barricade_prop():
    B("BarTop", (0,0,0.85), (0.85,0.05,0.15), RED); B("BarStripe", (0,-0.06,0.85), (0.85,0.015,0.07), WHITE)
    for s in (-1,1): B(f"BarLeg{s}", (0.6*s,0,0.42), (0.06,0.30,0.42), METAL)
    S("BarLight", (0,0,1.02), (0.06,0.06,0.06), YEL)
def parking_meter2():
    C("Pole", (0,0,0.55), 0.04, 1.1, METAL); B("MeterHead", (0,0,1.22), (0.18,0.12,0.24), (0.85,0.80,0.35))
    C("MeterCoin", (0,-0.07,1.28), 0.04, 0.03, DARK, rot=(math.radians(90),0,0))
def newspaper_box():
    B("NewsBox", (0,0,0.45), (0.28,0.26,0.45), BLUE)
    B("NewsWindow", (0,-0.27,0.62), (0.20,0.015,0.24), WHITE)
    B("NewsMast", (0,-0.27,0.82), (0.22,0.015,0.07), DARK)
def mailbox_box():
    for sx in (-0.2,0.2):
        for sy in (-0.15,0.15): C(f"MailLeg{sx}_{sy}", (sx,sy,0.2), 0.03, 0.4, DARK)
    B("MailBox", (0,0,0.62), (0.42,0.38,0.45), BLUE)
    B("MailSlot", (0,-0.20,0.72), (0.30,0.015,0.06), DARK)
def payphone():
    B("PhoneBooth2", (0,0,0.85), (0.42,0.42,0.85), (0.45,0.75,0.95))
    B("PhoneBox", (0,0.1,1.0), (0.22,0.14,0.4), DARK)
    B("PhoneShelf", (0,-0.05,0.72), (0.34,0.30,0.04), METAL)
def atm_kiosk():
    B("ATMBody", (0,0,0.65), (0.42,0.32,0.65), (0.55,0.60,0.68))
    B("ATMScreen", (0,-0.17,0.85), (0.26,0.015,0.22), (0.45,0.95,0.85))
    B("ATMScreenFrame", (0,-0.16,0.85), (0.32,0.01,0.30), DARK)
def bike_rack():
    for i,x in enumerate((-0.35,0,0.35)):
        T(f"RackU{i}", (x,0,0.30), 0.22, 0.03, METAL, rot=(0,math.radians(90),0))
    cyl("BikeFrameRack", (-0.0,-0.0,0.35), 0.03, 0.5, BLUE, rot=(0,0,math.radians(75)))
def bollard_prop():
    C("BollardPost", (0,0,0.38), 0.10, 0.75, METAL)
    C("BollardBand", (0,0,0.62), 0.105, 0.10, YEL)
    S("BollardTop", (0,0,0.76), (0.10,0.10,0.06), METAL)
def manhole_prop():
    C("Manhole", (0,0,0.03), 0.42, 0.05, DARK)
    T("ManholeRing", (0,0,0.06), 0.28, 0.025, METAL)
    B("ManholeSeal", (0,0,0.06), (0.20,0.05,0.015), METAL)
def drain_grate():
    B("GrateFrame", (0,0,0.04), (0.55,0.35,0.05), DARK)
    for i in range(4): B(f"GrateSlot{i}", (0,-0.24+i*0.16,0.07), (0.48,0.06,0.015), ASPH)
def utility_box():
    B("UtilBox", (0,0,0.55), (0.45,0.35,0.55), GREEN)
    B("UtilWarn", (0,-0.36,0.75), (0.20,0.015,0.14), YEL)
    B("UtilDoor", (0,-0.36,0.35), (0.36,0.015,0.45), (0.30,0.55,0.30))
def phone_pole():
    C("Pole", (0,0,1.6), 0.07, 3.2, TRUNK)
    B("Crossarm", (0,0,2.95), (0.85,0.06,0.08), TRUNK)
    C("Transformer", (0.35,0,2.65), 0.16, 0.45, METAL)
def bus_sign():
    C("Pole", (0,0,0.9), 0.04, 1.8, METAL)
    B("BusSignBoard", (0,-0.03,1.72), (0.34,0.03,0.30), BLUE)
    B("BusSignWhite", (0,-0.06,1.72), (0.24,0.01,0.10), WHITE)
def street_sign2():
    C("Pole", (0,0,0.95), 0.04, 1.9, METAL)
    B("StreetSignH", (0.18,-0.03,1.85), (0.42,0.02,0.12), GREEN)
    B("StreetSignV", (-0.18,-0.03,1.62), (0.12,0.02,0.36), BLUE)
def traffic_mirror():
    C("Pole", (0,0,0.9), 0.04, 1.8, METAL)
    C("Mirror", (0,-0.08,1.75), 0.30, 0.04, METAL, rot=(math.radians(80),0,0))
    C("MirrorFace", (0,-0.12,1.75), 0.26, 0.045, (0.80,0.92,1.0), rot=(math.radians(80),0,0))
def drinking_fountain():
    C("Stem", (0,0,0.35), 0.12, 0.7, METAL)
    C("Bowl", (0,0,0.75), 0.28, 0.12, METAL)
    C("Bubbler", (0,0,0.88), 0.04, 0.16, METAL)
    sph("WaterArc", (0,0.08,0.95), (0.03,0.10,0.10), (0.55,0.85,1.0))
def planter_box():
    B("Planter", (0,0,0.25), (0.55,0.35,0.25), CONC)
    for i,x in enumerate((-0.3,0,0.3)):
        S(f"Shrub{i}", (x,0,0.62), (0.20,0.20,0.18), LEAF)
    C("PlanterLitter", (0.55,0.2,0.05), 0.06, 0.10, WHITE)
def tree_guard():
    C("GuardTrunk", (0,0,0.45), 0.09, 0.9, TRUNK)
    S("GuardCanopy", (0,0,1.15), (0.42,0.42,0.40), LEAF)
    T("TreeGuardRing", (0,0,0.22), 0.42, 0.035, METAL)
    for i in range(4):
        a=i*math.pi/2; B(f"GuardSpoke{i}", (0.30*math.sin(a),0.30*math.cos(a),0.08), (0.05,0.30,0.03), METAL, rot=(0,0,-a))
def cafe_set():
    C("CafeTableTop", (0,0,0.62), 0.42, 0.05, WHITE)
    C("CafeTableLeg", (0,0,0.30), 0.04, 0.6, METAL)
    for s in (-1,1):
        B(f"CafeChair{s}", (0.75*s,0,0.28), (0.28,0.28,0.05), WOOD)
        B(f"CafeChairBack{s}", (0.95*s,0,0.58), (0.05,0.28,0.45), WOOD)
    C("CafeUmbrellaPole", (0,0,0.95), 0.03, 1.2, METAL)
    K("CafeUmbrella", (0,0,1.62), 0.75, 0.04, 0.30, RED)
def vending_machine():
    B("VendBody", (0,0,0.75), (0.45,0.35,0.75), RED)
    B("VendGlass", (0,-0.36,0.85), (0.34,0.015,0.55), (0.75,0.92,1.0))
    for i in range(3): B(f"VendRow{i}", (0,-0.37,0.70+i*0.22), (0.30,0.01,0.09), YEL if i%2 else BLUE)
    B("VendSlot", (0,-0.37,0.30), (0.24,0.015,0.16), DARK)
def ice_machine():
    B("IceChest", (0,0,0.55), (0.65,0.45,0.55), WHITE)
    B("IceSign", (0,-0.46,0.95), (0.50,0.02,0.22), BLUE)
    B("IceSlot", (0.2,-0.46,0.45), (0.14,0.02,0.18), DARK)
def propane_cage():
    for sx in (-0.35,0.35):
        C(f"PropTank{sx}", (sx,0,0.45), 0.16, 0.75, (0.85,0.85,0.88))
        S(f"PropValve{sx}", (sx,0,0.90), (0.07,0.07,0.07), GOLD)
    B("CageTop", (0,0,1.05), (0.95,0.55,0.05), METAL)
    for sx in (-0.48,0.48): B(f"CageSide{sx}", (sx,0,0.55), (0.04,0.55,1.0), METAL)
def sandwich_board():
    B("BoardA", (0,-0.12,0.42), (0.42,0.03,0.45), DARK, rot=(0.28,0,0))
    B("BoardB", (0,0.12,0.42), (0.42,0.03,0.45), DARK, rot=(-0.28,0,0))
    B("BoardChalk", (0,-0.20,0.48), (0.32,0.015,0.32), (0.20,0.25,0.22), rot=(0.28,0,0))
def menu_stand():
    C("MenuPole", (0,0,0.45), 0.035, 0.9, METAL)
    B("MenuBoard", (0,-0.05,1.05), (0.42,0.03,0.55), WHITE, rot=(0.25,0,0))
    B("MenuSleeve", (0,-0.09,1.05), (0.32,0.015,0.40), (0.95,0.90,0.75), rot=(0.25,0,0))
def parked_bicycle():
    for sx in (-0.42,0.42): T(f"BikeWheel{sx}", (sx,0,0.30), 0.28, 0.03, DARK, rot=(0,math.radians(90),0))
    C("BikeTop", (0,0,0.62), 0.025, 0.75, RED, rot=(0,0,math.radians(85)))
    C("BikePost", (-0.30,0,0.55), 0.025, 0.45, RED, rot=(0,0.3,0))
    B("BikeBasket", (0.55,0,0.65), (0.16,0.20,0.18), WOOD)
    B("BikeSeat", (-0.32,0,0.78), (0.16,0.10,0.05), DARK)
def parked_scooter():
    for sx in (-0.35,0.35): T(f"ScootWheel{sx}", (sx,0,0.22), 0.20, 0.04, DARK, rot=(0,math.radians(90),0))
    C("ScootDeck", (0,0,0.32), 0.05, 0.7, (0.35,0.75,0.85), rot=(0,0,math.radians(85)))
    C("ScootStem", (0.32,0,0.62), 0.03, 0.55, METAL, rot=(0,0.35,0))
def shopping_cart():
    B("CartBasket", (0,0,0.62), (0.42,0.28,0.22), METAL)
    for s in (-1,1):
        cyl(f"CartHandle{s}", (-0.55,0.22*s,0.85), 0.025, 0.45, METAL, rot=(math.radians(90),0,0))
        cyl(f"CartLeg{s}", (0.30,0.20*s,0.30), 0.025, 0.55, METAL, rot=(0.3,0,0))
    for sx in (-0.35,0.35):
        for sy in (-0.2,0.2): S(f"CartWheel{sx}_{sy}", (sx,sy,0.08), (0.07,0.07,0.07), DARK)
def pallet_stack():
    for lvl in range(3):
        for i in range(5):
            B(f"Pallet{lvl}_{i}", (0,-0.36+i*0.18,0.12+lvl*0.22), (0.55,0.07,0.04), WOOD)
def dumpster_prop():
    B("DumpBody", (0,0,0.55), (0.75,0.45,0.50), (0.30,0.55,0.38))
    B("DumpLid", (0,0.08,1.08), (0.78,0.42,0.06), (0.26,0.48,0.34), rot=(0.15,0,0))
    for sx in (-0.55,0.55):
        for sy in (-0.3,0.3): S(f"DumpWheel{sx}_{sy}", (sx,sy,0.08), (0.08,0.08,0.08), DARK)
def cardboard_pile():
    B("Box1", (0,0,0.25), (0.35,0.35,0.25), (0.78,0.62,0.42))
    B("Box2", (0.1,0.05,0.68), (0.30,0.30,0.22), (0.72,0.56,0.38), rot=(0,0,0.3))
    B("Box3", (-0.45,-0.1,0.20), (0.28,0.28,0.20), (0.80,0.66,0.45), rot=(0,0,-0.2))

PROPS = [
 ("BusShelterProp", bench_busstop), ("ParkBenchProp", bench_park), ("StreetBin", bin_street),
 ("ParkBin", bin_park), ("RecyclingBins", recycle_bin), ("FireHydrantProp", hydrant2),
 ("CobraStreetlight", lamp_cobra), ("DecorativeStreetlight", lamp_decorative),
 ("TrafficLightProp", traffic_light2), ("TrafficCone", cone_prop), ("RoadBarricade", barricade_prop),
 ("ParkingMeterProp", parking_meter2), ("NewspaperBox", newspaper_box), ("MailboxProp", mailbox_box),
 ("PayphoneBooth", payphone), ("ATMKioskProp", atm_kiosk), ("BikeRackProp", bike_rack),
 ("BollardProp", bollard_prop), ("ManholeCover", manhole_prop), ("StormDrainGrate", drain_grate),
 ("UtilityBox", utility_box), ("PhonePole", phone_pole), ("RooftopBillboard", lambda: (B("Board",(0,0,2.0),(1.2,0.06,0.7),CONC), C("PostL",(-0.8,0,1.0),0.06,2.0,METAL), C("PostR",(0.8,0,1.0),0.06,2.0,METAL), B("Catwalk",(0,0.15,1.55),(1.2,0.25,0.05),METAL))),
 ("BusStopSignProp", bus_sign), ("StreetNameSign", street_sign2), ("TrafficMirror", traffic_mirror),
 ("DrinkingFountain", drinking_fountain), ("PlanterBoxProp", planter_box), ("TreePitGuard", tree_guard),
 ("CafeSetProp", cafe_set), ("VendingMachineProp", vending_machine), ("IceMachineProp", ice_machine),
 ("PropaneCage", propane_cage), ("SandwichBoard", sandwich_board), ("MenuStandProp", menu_stand),
 ("ParkedBicycle", parked_bicycle), ("ParkedScooter", parked_scooter), ("ShoppingCartProp", shopping_cart),
 ("PalletStack", pallet_stack), ("DumpsterProp", dumpster_prop), ("CardboardPile", cardboard_pile),
]

# ================= NATURE =================
def nature(name, kind):
    grp(name)
    if kind == "deciduous":
        C("Trunk", (0,0,0.55), 0.09, 1.1, TRUNK)
        for i,(x,z) in enumerate(((-0.3,1.5),(0.3,1.6),(0,1.9))): S(f"Can{i}", (x,0,z), (0.42,0.42,0.38), LEAF)
        T("PitGrate", (0,0,0.03), 0.45, 0.04, METAL, sc=(1,1,0.4))
    elif kind == "bare":
        C("Trunk", (0,0,0.8), 0.09, 1.6, TRUNK)
        for i,a in enumerate((0.6,1.8,3.2,4.6,5.7)):
            C(f"Branch{i}", (0.3*math.sin(a),0.3*math.cos(a),1.7), 0.035, 0.9, TRUNK, rot=(0.7*math.sin(a),0.7*math.cos(a),0))
    elif kind == "palm":
        for i in range(4): C(f"PalmSeg{i}", (0.08*i,0,0.4+i*0.5), 0.07, 0.55, TRUNK, rot=(0,0.18,0))
        for i,a in enumerate((0.4,1.5,2.7,3.9,5.1)):
            K(f"Frond{i}", (0.5*math.sin(a),0.5*math.cos(a),2.35), 0.04, 0.28, 1.0, GREEN, rot=(1.1*math.cos(a),1.1*math.sin(a),0))
    elif kind == "shrub":
        B("ShrubPlanter", (0,0,0.18), (0.55,0.35,0.18), CONC)
        for i,x in enumerate((-0.35,0,0.35)): S(f"Shrub{i}", (x,0,0.48), (0.24,0.24,0.20), LEAF)
    elif kind == "flowerbed":
        B("BedSoil", (0,0,0.15), (0.7,0.4,0.15), (0.42,0.28,0.16))
        for i in range(9):
            x=-0.55+(i%3)*0.55; y=-0.25+(i//3)*0.25
            S(f"Flower{i}", (x,y,0.38), (0.09,0.09,0.09), RED if i%3==0 else YEL if i%3==1 else (0.95,0.55,0.75))
            C(f"Stem{i}", (x,y,0.25), 0.02, 0.25, GREEN)
    elif kind == "grasspatch":
        B("GrassSlab", (0,0,0.06), (0.8,0.6,0.06), GREEN)
        B("GrassEdge", (0,-0.62,0.08), (0.8,0.05,0.08), CONC)
    elif kind == "bencharea":
        bench_park()
        C("AreaTrunk", (-0.9,-0.5,0.5), 0.07, 1.0, TRUNK)
        S("AreaCanopy", (-0.9,-0.5,1.25), (0.45,0.45,0.40), LEAF)
        C("AreaBin", (0.9,-0.3,0.35), 0.20, 0.6, METAL)
    elif kind == "pigeons":
        for i,(x,y) in enumerate(((-0.3,0),(0,0.15),(0.3,-0.05),(0.15,0.35))):
            S(f"PigeonBody{i}", (x,y,0.16), (0.11,0.14,0.11), (0.55,0.58,0.65))
            S(f"PigeonHead{i}", (x,y-0.12,0.30), (0.06,0.06,0.06), (0.40,0.45,0.60))
    elif kind == "straycat":
        S("CatBody", (0,0.05,0.28), (0.22,0.20,0.24), (0.45,0.45,0.50))
        S("CatHead", (0,-0.08,0.55), (0.17,0.15,0.15), (0.45,0.45,0.50))
        for s in (-1,1): K(f"CatEar{s}", (0.09*s,-0.06,0.72), 0.05, 0.01, 0.12, (0.45,0.45,0.50))
        T("CatTail", (0.20,0.12,0.22), 0.14, 0.035, (0.45,0.45,0.50), rot=(math.radians(70),0,0))
        B("CatDumpsterMini", (0.55,0.3,0.25), (0.35,0.30,0.25), (0.30,0.55,0.38))
    elif kind == "rat":
        S("RatBody", (0,0,0.12), (0.10,0.18,0.09), (0.45,0.42,0.40))
        S("RatHead", (0,-0.20,0.14), (0.07,0.08,0.07), (0.45,0.42,0.40))
        T("RatTail", (0,0.28,0.08), 0.16, 0.015, (0.90,0.65,0.60), rot=(math.radians(80),0,0))
    elif kind == "potted":
        C("Pot", (0,0,0.22), 0.20, 0.35, (0.80,0.45,0.30))
        S("PotPlant", (0,0,0.62), (0.30,0.30,0.32), LEAF)
    elif kind == "hangingbasket":
        C("BasketPole", (0,0,0.9), 0.04, 1.8, METAL)
        C("BasketArm", (0.30,-0.1,1.78), 0.03, 0.65, METAL, rot=(0,0,0))
        C("BasketChain", (0.55,-0.1,1.62), 0.015, 0.3, METAL)
        S("BasketBall", (0.55,-0.1,1.42), (0.24,0.24,0.20), GREEN)
        for i in range(5):
            a=i/5*math.tau; S(f"BasketFl{i}", (0.55+0.18*math.sin(a),-0.1+0.18*math.cos(a),1.55), (0.06,0.06,0.06), RED if i%2 else YEL)
    elif kind == "ivywall":
        B("IvyWall", (0,0,0.80), (0.85,0.12,0.80), BRICK)
        for i in range(14):
            x=random.Random(i*7).uniform(-0.75,0.75); z=random.Random(i*13).uniform(0.25,1.45)
            S(f"Ivy{i}", (x,-0.16,z), (0.16,0.06,0.16), LEAF if i%2 else (0.25,0.55,0.25))
    export(name)

NATURE = [("StreetTreeDeciduous","deciduous"),("StreetTreeBare","bare"),("PalmTree","palm"),
 ("PlanterShrub","shrub"),("FlowerBed","flowerbed"),("GrassPatch","grasspatch"),
 ("ParkBenchArea","bencharea"),("PigeonFlock","pigeons"),("StrayCat","straycat"),("AlleyRat","rat"),
 ("PottedPlant","potted"),("HangingBasket","hangingbasket"),("IvyWallPatch","ivywall")]

# ================= INFRASTRUCTURE =================
def ramp_module():
    B("RampSlab", (0,0,0.45), (0.45,1.5,0.06), CONC, rot=(0.32,0,0))
    for s in (-1,1):
        C(f"RampRail{s}", (0.42*s,-0.1,0.95), 0.03, 2.6, METAL, rot=(math.radians(72),0,0))
        for i in range(3): C(f"RampPost{s}_{i}", (0.42*s,-0.7+i*0.7,0.45), 0.03, 0.9, METAL)

def infra(name, kind):
    grp(name)
    if kind == "fireescape":
        for lvl in range(2):
            B(f"EscapeDeck{lvl}", (0,-0.55,0.8+lvl*0.85), (0.75,0.45,0.05), DARK)
            for i in range(5): B(f"EscapeRail{lvl}_{i}", (-0.35+i*0.175,-0.75,1.05+lvl*0.85), (0.03,0.03,0.45), DARK)
        for i in range(6): B(f"EscapeRung{i}", (0.45,-0.35,0.5+i*0.28), (0.35,0.04,0.04), DARK)
    elif kind == "watertankroof":
        for sx in (-1,1):
            for sy in (-1,1): C(f"TankLeg{sx}_{sy}", (0.4*sx,0.4*sy,0.4), 0.05, 0.8, DARK)
        C("TankBody", (0,0,1.05), 0.52, 0.9, WOOD)
        K("TankCone", (0,0,1.65), 0.58, 0.05, 0.4, DARK)
    elif kind == "acunit":
        B("ACBox", (0,0,0.45), (0.55,0.45,0.45), METAL)
        C("ACFan", (0,-0.47,0.50), 0.26, 0.04, DARK, rot=(math.radians(90),0,0))
        for i in range(4): B(f"ACSlat{i}", (0,-0.46,0.30+i*0.18), (0.80,0.015,0.05), DARK)
    elif kind == "dish":
        C("DishPole", (0,0,0.5), 0.05, 1.0, METAL)
        K("DishDome", (0,-0.15,1.15), 0.45, 0.08, 0.18, WHITE, rot=(math.radians(115),0,0))
        C("DishArm", (0,-0.35,1.05), 0.02, 0.5, METAL, rot=(math.radians(60),0,0))
    elif kind == "antennamast":
        C("Mast", (0,0,1.3), 0.04, 2.6, METAL)
        for i,z in enumerate((2.2,1.9,1.6)):
            B(f"MastBar{i}", (0,0,z), (0.7-i*0.15,0.03,0.03), METAL)
            C(f"MastTip{i}", (0.35-i*0.07,0,z), 0.04, 0.18, METAL, rot=(0,0,math.radians(90)))
    elif kind == "solararray":
        for r in range(2):
            for c in range(3):
                B(f"Solar{r}_{c}", (-0.7+c*0.7, -0.3+r*0.6, 0.55), (0.30,0.22,0.03), (0.15,0.35,0.85), rot=(0.45,0,0))
        C("SolarPost", (0,0,0.25), 0.06, 0.5, METAL)
    elif kind == "skylight":
        B("SkyFrame", (0,0,0.15), (0.65,0.50,0.15), METAL)
        B("SkyGlass", (0,0,0.32), (0.55,0.40,0.06), GLASS, rot=(0,0,0))
    elif kind == "loadingdock":
        B("DockPlatform", (0,0,0.45), (0.9,0.55,0.45), CONC)
        B("DockBumper", (0,-0.56,0.55), (0.7,0.06,0.25), DARK)
        for i in range(3): B(f"DockStep{i}", (0.7,-0.3,0.12+i*0.16), (0.4,0.3,0.06), CONC)
    elif kind == "rollupdoor":
        B("RollDoor", (0,0,0.75), (0.55,0.06,0.75), METAL)
        for i in range(6): B(f"RollSlat{i}", (0,-0.05,0.25+i*0.2), (0.52,0.015,0.04), DARK)
    elif kind == "awning":
        B("AwnBase", (0,0.1,1.05), (0.75,0.45,0.05), RED, rot=(0.5,0,0))
        for i in range(4): B(f"AwnStripe{i}", (-0.55+i*0.37,-0.08,1.02), (0.16,0.06,0.055), WHITE, rot=(0.5,0,0))
    elif kind == "neonsign":
        B("NeonBoard", (0,0,1.0), (0.85,0.06,0.45), DARK)
        for i,cm in enumerate((RED,(1.0,0.55,0.85),BLUE)):
            B(f"NeonTube{i}", (-0.5+i*0.5,-0.05,1.0), (0.22,0.02,0.22), cm)
    elif kind == "projectingsign":
        C("BladeBracket", (0,0,1.35), 0.03, 0.8, METAL, rot=(0,0,math.radians(90)))
        B("BladeSign", (0.55,-0.1,1.15), (0.05,0.35,0.42), YEL)
    elif kind == "graffitiset":
        B("GrafWall", (0,0,0.9), (1.1,0.15,0.9), BRICK2)
        cols=[(0.95,0.45,0.75),(0.35,0.85,1.0),YEL,(0.45,0.95,0.45)]
        for i in range(8):
            B(f"Tag{i}", (-0.8+ (i%4)*0.5, -0.17, 0.55+(i//4)*0.65), (0.30,0.015,0.22), cols[i%4], rot=(0,0,0.2*((i%3)-1)))
    elif kind == "postercluster":
        B("PosterWall", (0,0,0.9), (1.1,0.12,0.9), CONC)
        for i in range(9):
            x=-0.7+(i%3)*0.7; z=0.5+(i//3)*0.55
            B(f"Poster{i}", (x,-0.08,z), (0.26,0.012,0.36), [RED,BLUE,YEL,WHITE][i%4], rot=(0,0,0.06*((i%3)-1)))
    elif kind == "chainlink":
        for i in range(6): C(f"ChainPost{i}", (-1.25+i*0.5,0,0.55), 0.035, 1.1, METAL)
        B("ChainTop", (0,0,1.08), (1.35,0.025,0.025), METAL)
        B("ChainMesh", (0,0,0.55), (1.35,0.005,0.95), (0.75,0.80,0.85))
    elif kind == "woodfence":
        for i in range(7): B(f"Picket{i}", (-1.05+i*0.35,0,0.45), (0.13,0.04,0.45), WOOD)
        B("FenceRail", (0,0,0.55), (1.25,0.03,0.07), WOOD)
    elif kind == "guardrail":
        B("RailBar", (0,0,0.62), (1.5,0.05,0.16), METAL)
        for i in range(5): B(f"RailPost{i}", (-1.2+i*0.6,0,0.30), (0.06,0.05,0.60), DARK)
    elif kind == "curbseg":
        B("CurbStone", (0,0,0.12), (1.2,0.22,0.12), SIDE)
        B("CurbGutter", (0,-0.25,0.04), (1.2,0.18,0.04), ASPH)
    elif kind == "sidewalktiles":
        for r in range(2):
            for c in range(3):
                B(f"Tile{r}_{c}", (-0.8+c*0.8,-0.4+r*0.8,0.05), (0.38,0.38,0.05), SIDE if (r+c)%2 else (0.62,0.62,0.64))
    elif kind == "roadmarkings":
        B("MarkSlab", (0,0,0.03), (1.4,1.0,0.03), ASPH)
        for i in range(4): B(f"CrossStripe{i}", (-0.3+i*0.2,-0.7,0.06), (0.10,0.35,0.012), WHITE)
        B("StopLineMark", (0.5,0,0.06), (0.12,0.9,0.012), WHITE)
        B("ArrowShaft", (-0.8,0.3,0.06), (0.08,0.5,0.012), YEL)
        K("ArrowHead", (-0.8,0.55,0.06), 0.16, 0.01, 0.02, YEL, v=4)
    elif kind == "speedbump":
        C("BumpBody", (0,0,0.02), 0.28, 1.3, DARK, rot=(0,0,math.radians(90)))
        for i in range(4): B(f"BumpStripe{i}", (-0.45+i*0.3,0,0.16), (0.12,1.0,0.10), YEL)
    elif kind == "sewergrate":
        B("SewerFrame", (0,0,0.03), (0.9,0.55,0.04), DARK)
        for i in range(6): B(f"SewerSlot{i}", (-0.35+i*0.14,0,0.06), (0.06,0.45,0.015), ASPH)
    export(name)

INFRA = [("FireEscape","fireescape"),("RooftopWaterTank","watertankroof"),("RooftopACUnit","acunit"),
 ("SatelliteDish","dish"),("AntennaMast","antennamast"),("SolarPanelArray","solararray"),("Skylight","skylight"),
 ("LoadingDock","loadingdock"),("RollUpDoorProp","rollupdoor"),("StripedAwning","awning"),("NeonSignProp","neonsign"),
 ("ProjectingSign","projectingsign"),("GraffitiDecalSet","graffitiset"),("PosterCluster","postercluster"),
 ("ChainLinkFence","chainlink"),("WoodenFenceSeg","woodfence"),("GuardrailSeg","guardrail"),("CurbSegment","curbseg"),
 ("SidewalkTileSet","sidewalktiles"),("RoadMarkingSet","roadmarkings"),("SpeedBump","speedbump"),("SewerGrate","sewergrate")]

# ================= MARKET =================
def market(name, kind):
    grp(name)
    if kind == "fruitstall":
        for sx in (-0.6,0.6):
            for sy in (-0.3,0.3): C(f"StallPost{sx}_{sy}", (sx,sy,0.55), 0.04, 1.1, WOOD)
        K("StallCanopy", (0,0,1.35), 1.05, 0.55, 0.35, RED, v=4)
        bpy.data.objects["StallCanopy"].rotation_euler = (0,0,math.radians(45))
        for i,x in enumerate((-0.4,0,0.4)):
            B(f"FruitCrate{i}", (x,-0.15,0.45), (0.28,0.30,0.30), WOOD)
            for k in range(3): S(f"Fruit{i}_{k}", (x-0.08+k*0.08,-0.15,0.68), (0.07,0.07,0.07), ORANGE if i%2 else RED)
    elif kind == "vegcart":
        B("VegCartBody", (0,0,0.60), (0.55,0.40,0.30), METAL)
        for sx in (-0.45,0.45):
            for sy in (-0.3,0.3): C(f"VegWheel{sx}_{sy}", (sx,sy,0.22), 0.22, 0.06, DARK, rot=(math.radians(90),0,0))
        for i in range(4): S(f"VegBasket{i}", (-0.35+i*0.23,0,0.85), (0.10,0.10,0.12), (0.45,0.80,0.35) if i%2 else ORANGE)
    elif kind == "fishtable":
        B("FishTable", (0,0,0.55), (0.85,0.45,0.08), METAL)
        B("FishIce", (0,0,0.62), (0.80,0.40,0.06), WHITE)
        for i,x in enumerate((-0.45,-0.15,0.15,0.45)):
            K(f"Fish{i}", (x,0,0.72), 0.07, 0.01, 0.35, (0.65,0.80,0.95), rot=(0,math.radians(90),0))
            K(f"FishTail{i}", (x+0.22,0,0.72), 0.08, 0.02, 0.12, (0.55,0.72,0.88), rot=(0,math.radians(-90),0))
    elif kind == "foodcartm":
        B("FoodCartBody", (0,0,0.62), (0.62,0.42,0.32), YEL)
        K("CartUmbrellaM", (0,0,1.72), 0.85, 0.04, 0.35, RED, v=12)
        C("CartPoleM", (0,0,1.15), 0.035, 1.1, METAL)
        for sx in (-0.45,0.45): C(f"FoodWheel{sx}", (sx,0,0.22), 0.22, 0.07, DARK, rot=(math.radians(90),0,0))
        B("FoodCartWindow", (0,-0.43,0.75), (0.45,0.015,0.30), DARK)
    elif kind == "coffeekiosk":
        B("KioskCounter", (0,0,0.55), (0.60,0.40,0.55), WOOD)
        B("KioskMachine", (-0.25,0.1,0.95), (0.25,0.25,0.30), METAL)
        for i in range(3): C(f"KioskCup{i}", (0.25,-0.15+i*0.15,0.92), 0.05, 0.12, WHITE)
        B("KioskSign", (0,-0.42,1.35), (0.55,0.03,0.18), (0.55,0.35,0.20))
    elif kind == "flowerstand":
        for i,x in enumerate((-0.45,-0.15,0.15,0.45)):
            C(f"Bucket{i}", (x,0,0.30), 0.13, 0.45, METAL)
            for k in range(3): S(f"Flower{i}_{k}", (x-0.07+k*0.07,0,0.68), (0.06,0.06,0.06), [RED,YEL,(0.95,0.55,0.75)][(i+k)%3])
        B("FlowerAwning", (0,0,1.25), (1.05,0.55,0.05), GREEN, rot=(0.3,0,0))
    elif kind == "newsstand":
        B("NewsKiosk", (0,0,0.60), (0.70,0.45,0.60), BLUE)
        B("NewsRoof", (0,0,1.25), (0.80,0.55,0.06), DARK)
        for i in range(4): B(f"NewsStack{i}", (-0.27+i*0.18,-0.28,0.55), (0.14,0.10,0.30), WHITE if i%2 else YEL)
    elif kind == "tshirtstall":
        B("TeeTable", (0,0,0.50), (0.75,0.45,0.06), WHITE)
        C("TeePoleL", (-0.7,0,0.85), 0.03, 1.7, METAL); C("TeePoleR", (0.7,0,0.85), 0.03, 1.7, METAL)
        for i,x in enumerate((-0.45,-0.15,0.15,0.45)):
            B(f"Shirt{i}", (x,-0.1,1.15), (0.24,0.03,0.40), [RED,BLUE,YEL,GREEN][i])
    elif kind == "souvenircart":
        B("SouvCart", (0,0,0.58), (0.55,0.38,0.30), WOOD)
        C("SouvRackPole", (0,0,1.15), 0.03, 1.1, METAL)
        for i in range(6):
            a=i/6*math.tau
            B(f"Postcard{i}", (0.35*math.sin(a),0.35*math.cos(a),1.15), (0.14,0.015,0.18), [RED,BLUE,YEL,GREEN,ORANGE,WHITE][i], rot=(0,0,a))
    elif kind == "bookcart":
        B("BookCartBody", (0,0,0.55), (0.60,0.40,0.35), WOOD)
        for i in range(6):
            B(f"Book{i}", (-0.35+i*0.14,-0.15,0.85), (0.10,0.16,0.28), [RED,BLUE,GREEN,YEL,ORANGE,WHITE][i], rot=(0.15,0,0))
        for sx in (-0.4,0.4): C(f"BookWheel{sx}", (sx,0,0.20), 0.20, 0.06, DARK, rot=(math.radians(90),0,0))
    elif kind == "musician":
        B("GuitarCase", (0,0,0.18), (0.55,0.30,0.12), DARK, rot=(0,0,0.3))
        B("AmpBox", (0.55,0.1,0.30), (0.30,0.28,0.35), (0.25,0.22,0.20))
        C("AmpCone", (0.55,-0.05,0.32), 0.11, 0.03, DARK, rot=(math.radians(90),0,0))
        C("TipJar", (-0.45,-0.2,0.15), 0.09, 0.25, GLASSD)
        S("TipCoins", (-0.45,-0.2,0.28), (0.07,0.07,0.03), GOLD)
    elif kind == "easel":
        for i,a in enumerate((-0.4,0.4)):
            C(f"EaselLeg{i}", (0.35*a,-0.1,0.55), 0.03, 1.3, WOOD, rot=(0.15,0.35*a,0))
        C("EaselBackLeg", (0,0.30,0.55), 0.03, 1.3, WOOD, rot=(0.45,0,0))
        B("EaselCanvas", (0,-0.15,0.95), (0.42,0.03,0.50), WHITE, rot=(0.15,0,0))
        B("EaselPainting", (0,-0.18,0.95), (0.34,0.015,0.40), (0.85,0.55,0.35), rot=(0.15,0,0))
    elif kind == "tentpopup":
        for sx in (-0.7,0.7):
            for sy in (-0.5,0.5): C(f"TentPole{sx}_{sy}", (sx,sy,0.70), 0.035, 1.4, METAL)
        K("TentCanopy", (0,0,1.60), 1.15, 0.55, 0.45, BLUE, v=4)
        bpy.data.objects["TentCanopy"].rotation_euler = (0,0,math.radians(45))
        B("TentTable", (0,0,0.45), (0.8,0.5,0.06), WHITE)
    elif kind == "portabletoilet":
        B("ToiletBody", (0,0,0.65), (0.42,0.42,0.65), BLUE)
        B("ToiletDoor", (0,-0.43,0.60), (0.32,0.02,0.95), (0.20,0.40,0.85))
        B("ToiletRoof", (0,0,1.35), (0.48,0.48,0.10), WHITE)
    elif kind == "barricadeline":
        for i,x in enumerate((-1.1,0,1.1)):
            B(f"Barrier{i}", (x,0,0.75), (0.85,0.05,0.14), METAL)
            for s in (-1,1):
                C(f"BarricadeLeg{i}_{s}", (x+0.38*s,0,0.38), 0.03, 0.75, METAL, rot=(0.4*s,0,0))
    elif kind == "stageplatform":
        B("StageDeck", (0,0,0.45), (1.15,0.80,0.08), WOOD)
        for i in range(3): B(f"StageStep{i}", (0,-0.95-i*0.25,0.10+i*0.12), (0.7,0.25,0.20), WOOD)
        B("StageBack", (0,0.75,1.05), (2.3,0.06,1.15), DARK)
    elif kind == "speakerstack":
        for s in (-1,1):
            C(f"SpeakerTripod{s}", (0.55*s,0,0.60), 0.035, 1.2, DARK, rot=(0.25*s,0,0))
            B(f"Speaker{s}", (0.55*s,0,1.35), (0.38,0.34,0.55), DARK)
            C(f"SpeakerCone{s}", (0.55*s,-0.18,1.35), 0.16, 0.03, (0.40,0.40,0.45), rot=(math.radians(90),0,0))
    elif kind == "stringlights":
        for s in (-1,1): C(f"StringPole{s}", (0.85*s,0,1.0), 0.04, 2.0, WOOD)
        for i in range(9):
            x=-0.85+i*0.21; z=1.95-0.35*math.sin(i/8*math.pi)
            S(f"FestoonBulb{i}", (x,0,z), (0.045,0.045,0.06), YEL)
    elif kind == "streetbanner":
        for s in (-1,1): C(f"BannerPole{s}", (0.95*s,0,1.1), 0.045, 2.2, METAL)
        B("BannerCloth", (0,0,1.75), (0.95,0.03,0.55), RED)
        B("BannerStripe", (0,-0.03,1.75), (0.95,0.015,0.18), WHITE)
    export(name)

MARKET = [("FruitStall","fruitstall"),("VegetableCart","vegcart"),("FishMarketTable","fishtable"),
 ("StreetFoodCart","foodcartm"),("CoffeeKiosk","coffeekiosk"),("FlowerStand","flowerstand"),
 ("NewspaperStand","newsstand"),("TShirtStall","tshirtstall"),("SouvenirCart","souvenircart"),
 ("BookCart","bookcart"),("StreetMusicianSetup","musician"),("ArtistEasel","easel"),
 ("PopupTent","tentpopup"),("PortableToilet","portabletoilet"),("BarricadeLine","barricadeline"),
 ("StagePlatform","stageplatform"),("SpeakerStack","speakerstack"),("StringLightSet","stringlights"),
 ("StreetBanner","streetbanner")]

# ================= ROOFTOP / ALLEY =================
def alley(name, kind):
    grp(name)
    if kind == "rooftopgarden":
        for i,(x,y) in enumerate(((-0.5,-0.3),(0.3,-0.35),(-0.1,0.3))):
            B(f"RoofBed{i}", (x,y,0.25), (0.45,0.30,0.25), WOOD)
            S(f"RoofCrop{i}", (x,y,0.55), (0.35,0.25,0.20), GREEN)
        for sx in (-0.7,0.7):
            C(f"TrellisPost{sx}", (sx,0.45,0.75), 0.03, 1.5, WOOD)
        B("TrellisBar", (0,0.45,1.45), (1.5,0.04,0.04), WOOD)
    elif kind == "clothesline":
        for s in (-1,1): C(f"LinePole{s}", (0.85*s,0,0.85), 0.035, 1.7, METAL)
        C("LineRope", (0,0,1.55), 0.015, 1.75, WHITE, rot=(0,0,math.radians(90)))
        for i,x in enumerate((-0.55,-0.15,0.25,0.6)):
            B(f"Laundry{i}", (x,0,1.25), (0.30,0.02,0.55), [WHITE,(0.95,0.55,0.45),BLUE,WHITE][i], rot=(0,0,0.06*((i%2)*2-1)))
    elif kind == "loungechair":
        B("LoungeSeat", (0,0,0.35), (0.35,0.65,0.05), (0.85,0.60,0.35), rot=(0.15,0,0))
        B("LoungeBack", (0,0.55,0.65), (0.35,0.05,0.55), (0.85,0.60,0.35), rot=(0.6,0,0))
        B("Cooler", (0.55,-0.2,0.22), (0.28,0.22,0.22), BLUE)
        B("CoolerLid", (0.55,-0.2,0.36), (0.30,0.24,0.05), WHITE)
    elif kind == "dumpsterset":
        dumpster_prop()
        for i,(x,y) in enumerate(((-0.9,-0.3),(0.9,0.35))):
            S(f"TrashBag{i}", (x,y,0.28), (0.26,0.26,0.30), DARK)
            C(f"BagKnot{i}", (x,y,0.55), 0.05, 0.15, DARK)
        B("AlleyPallet", (0.4,-0.6,0.08), (0.6,0.5,0.08), WOOD)
    elif kind == "ladder":
        B("LadderWall", (0,0.18,0.9), (0.55,0.10,0.9), BRICK2)
        for s in (-1,1): C(f"LadderRail{s}", (0.18*s,-0.05,0.9), 0.03, 1.8, METAL)
        for i in range(7): C(f"LadderRung{i}", (0,-0.05,0.25+i*0.22), 0.022, 0.36, METAL, rot=(0,0,math.radians(90)))
    elif kind == "pipes":
        B("PipeWall", (0,0.22,0.9), (0.70,0.10,0.9), CONC)
        for i,x in enumerate((-0.25,0.05,0.35)):
            C(f"DrainPipe{i}", (x,-0.05,0.9), 0.055, 1.8, METAL)
        T("ValveWheelAlley", (0.35,-0.18,1.1), 0.11, 0.025, RED, rot=(math.radians(90),0,0))
    elif kind == "graffwall":
        B("GrafWallSeg", (0,0,0.9), (1.15,0.12,0.9), CONC)
        cols=[(0.95,0.45,0.75),(0.35,0.85,1.0),YEL,GREEN]
        for i in range(7):
            B(f"GrafTag{i}", (-0.8+(i%4)*0.5,-0.08,0.55+(i//4)*0.65), (0.34,0.015,0.30), cols[i%4], rot=(0,0,0.25*((i%3)-1)))
    elif kind == "backdoor":
        B("ServiceWall", (0,0.10,0.9), (0.85,0.12,0.9), BRICK2)
        B("ServiceDoor", (0,-0.06,0.55), (0.30,0.03,0.55), METAL)
        B("DoorStep", (0,-0.30,0.06), (0.45,0.35,0.06), CONC)
        S("DoorLight", (0.35,-0.12,1.25), (0.07,0.05,0.07), YEL)
    elif kind == "kitchenvent":
        B("VentWall", (0,0.15,1.0), (0.75,0.12,1.0), CONC)
        B("VentDuct", (0.2,-0.15,1.45), (0.30,0.30,0.55), METAL)
        C("VentFan", (0.2,-0.32,1.45), 0.16, 0.04, DARK, rot=(math.radians(90),0,0))
    elif kind == "cablebundle":
        for s in (-1,1): C(f"CablePole{s}", (0.9*s,0,1.15), 0.06, 2.3, TRUNK)
        for k in range(3):
            for i in range(5):
                x=-0.9+i*0.45; z=2.25-0.28*math.sin(i/4*math.pi)-0.12*k
                C(f"Cable{k}_{i}", (x,0.06*k,z), 0.016, 0.48, DARK, rot=(0,0,math.radians(90)+0.35*math.cos(i/4*math.pi)))
    elif kind == "rooftopshed":
        B("ShedBody", (0,0,0.55), (0.65,0.55,0.55), METAL)
        B("ShedRoof", (0,0,1.18), (0.72,0.62,0.07), DARK)
        B("ShedDoor", (0,-0.56,0.50), (0.30,0.03,0.55), (0.40,0.42,0.45))
    export(name)

ALLEY = [("RooftopGardenSet","rooftopgarden"),("RooftopClothesline","clothesline"),("RooftopLoungeChair","loungechair"),
 ("AlleyDumpsterSet","dumpsterset"),("AlleyLadder","ladder"),("AlleyPipes","pipes"),("AlleyGraffitiWall","graffwall"),
 ("BackDoorSet","backdoor"),("KitchenVent","kitchenvent"),("CableBundle","cablebundle"),("RooftopShed","rooftopshed")]

# ================= SIGNAGE =================
def signage(name, kind):
    grp(name)
    if kind == "shopsigns":
        for i in range(10):
            x=-0.9+(i%5)*0.45; z=1.15+(i//5)*0.5
            B(f"ShopSign{i}", (x,0,z), (0.18,0.03,0.14), [RED,BLUE,YEL,GREEN,(0.95,0.55,0.75)][i%5])
        B("SignBackBoard", (0,0.05,1.35), (1.05,0.04,0.65), DARK)
    elif kind == "streetnames":
        C("StreetNamePole", (0,0,0.95), 0.04, 1.9, METAL)
        for i,(cm,z,ry) in enumerate(((GREEN,1.85,0),(BLUE,1.60,90))):
            B(f"StreetName{i}", (0,0,z), (0.45,0.02,0.13), cm, rot=(0,0,math.radians(ry)))
    elif kind == "warningsigns":
        C("WarnPole", (0,0,0.8), 0.04, 1.6, METAL)
        for i,x in enumerate((-0.35,0.35)):
            B(f"WarnTri{i}", (x,-0.03,1.55), (0.26,0.02,0.26), YEL, rot=(0,0,math.radians(45)))
    elif kind == "parkingsigns":
        C("ParkPole", (0,0,0.9), 0.04, 1.8, METAL)
        B("NoParkSign", (-0.25,0,1.7), (0.30,0.02,0.30), WHITE)
        T("NoParkCircle", (-0.25,-0.03,1.7), 0.13, 0.02, RED)
        B("PermitSign", (0.30,0,1.45), (0.28,0.02,0.28), BLUE)
    elif kind == "transitsigns":
        C("TransitPole", (0,0,0.95), 0.04, 1.9, METAL)
        B("BusSign2", (0,-0.03,1.80), (0.34,0.02,0.28), BLUE)
        B("SubwaySign", (0,-0.03,1.45), (0.34,0.02,0.24), (0.20,0.70,0.45))
        S("TransitGlobe", (0,0,2.05), (0.08,0.08,0.08), (0.45,1.0,0.65))
    elif kind == "aframemenu":
        B("AFrameMenuA", (0,-0.14,0.45), (0.48,0.03,0.48), DARK, rot=(0.28,0,0))
        B("AFrameMenuB", (0,0.14,0.45), (0.48,0.03,0.48), WOOD, rot=(-0.28,0,0))
        B("AFrameChalk", (0,-0.22,0.50), (0.36,0.015,0.34), (0.95,0.94,0.88), rot=(0.28,0,0))
    elif kind == "windowdecals":
        B("DecalGlass", (0,0,0.95), (0.95,0.03,0.95), GLASS)
        B("DecalOpen", (-0.25,-0.04,1.25), (0.34,0.012,0.16), (0.45,1.0,0.65))
        B("DecalHours", (0.25,-0.04,0.85), (0.28,0.012,0.22), YEL)
        B("DecalPromo", (0.25,-0.04,1.35), (0.26,0.012,0.18), RED)
    elif kind == "billboardads":
        B("BillBoardBack", (0,0,1.15), (1.35,0.06,0.85), DARK)
        cols=[RED,BLUE,YEL,GREEN,(0.95,0.55,0.75)]
        for i in range(5): B(f"AdPanel{i}", (-0.52+i*0.26,-0.05,1.15), (0.20,0.015,0.65), cols[i])
        for s in (-1,1): C(f"AdPost{s}", (0.55*s,0,0.35), 0.05, 0.7, METAL)
    elif kind == "posterpack":
        B("PosterWall2", (0,0.10,0.95), (1.25,0.10,0.95), CONC)
        rng2 = __import__("random").Random(7)
        for i in range(20):
            x=-0.95+(i%5)*0.48; z=0.45+(i//5)*0.45
            B(f"Poster{i}", (x,-0.02,z), (0.34,0.012,0.38), [RED,BLUE,YEL,GREEN,WHITE,ORANGE][i%6], rot=(0,0,rng2.uniform(-0.12,0.12)))
    elif kind == "graffititags":
        B("TagWall", (0,0.08,0.95), (1.25,0.10,0.95), BRICK2)
        cols=[(0.95,0.45,0.75),(0.35,0.85,1.0),YEL,(0.45,0.95,0.45),(0.95,0.60,0.30)]
        for i in range(15):
            x=-0.95+(i%5)*0.48; z=0.45+(i//5)*0.48
            B(f"Tag{i}", (x,-0.06,z), (0.32,0.012,0.22), cols[i%5], rot=(0,0,0.3*((i%3)-1)))
    elif kind == "arrowsign":
        C("ArrowPole", (0,0,0.9), 0.04, 1.8, METAL)
        for i,(z,ry) in enumerate(((1.75,0),(1.45,90))):
            B(f"ArrowBoard{i}", (0,-0.03,z), (0.44,0.02,0.16), BLUE, rot=(0,0,math.radians(ry)))
            B(f"ArrowHead{i}", (0.28,-0.03,z), (0.14,0.02,0.14), WHITE, rot=(0,0,math.radians(45+ry)))
    elif kind == "digitalboard":
        C("DigitalPole", (0,0,0.9), 0.05, 1.8, METAL)
        B("DigitalBoard", (0,0,1.85), (0.75,0.05,0.45), DARK)
        B("DigitalScreen", (0,-0.04,1.85), (0.65,0.015,0.35), (0.40,0.95,0.85))
        for i in range(4): B(f"DigitRow{i}", (-0.24+i*0.16,-0.06,1.85), (0.09,0.01,0.20), (0.15,0.85,0.75))
    export(name)

SIGNAGE = [("ShopSignSet","shopsigns"),("StreetNameSignSet","streetnames"),("WarningSignSet","warningsigns"),
 ("ParkingSignSet","parkingsigns"),("TransitSignSet","transitsigns"),("AFrameMenuBoard","aframemenu"),
 ("WindowDecalSet","windowdecals"),("BillboardAdSet","billboardads"),("PosterPack","posterpack"),
 ("GraffitiTagPack","graffititags"),("DirectionalArrowSign","arrowsign"),("DigitalDisplayBoard","digitalboard")]

# ================= MODULAR =================
def modular(name, kind):
    grp(name)
    if kind == "facade":
        # wall panel frame with window hole (4 boxes around opening)
        B("FacadeTop", (0,0,1.45), (1.0,0.12,0.55), BRICK)
        B("FacadeBot", (0,0,0.35), (1.0,0.12,0.35), BRICK)
        B("FacadeL", (-0.80,0,0.95), (0.20,0.12,0.55), BRICK)
        B("FacadeR", (0.80,0,0.95), (0.20,0.12,0.55), BRICK)
        B("FacadeSill", (0,0,0.62), (1.05,0.16,0.06), CONC)
    elif kind == "storefront":
        B("StorePillarL", (-0.85,0,0.60), (0.15,0.12,0.60), CONC)
        B("StorePillarR", (0.85,0,0.60), (0.15,0.12,0.60), CONC)
        B("StoreHeader", (0,0,1.35), (1.0,0.12,0.30), CONC)
        B("StoreGlass", (0,0,0.65), (0.80,0.03,0.55), GLASS)
        B("StoreSill", (0,0,0.12), (1.0,0.14,0.12), CONC)
    elif kind == "parapet":
        B("ParapetMain", (0,0,0.25), (1.4,0.18,0.25), CONC)
        B("ParapetCornice", (0,0,0.53), (1.45,0.24,0.08), CONC)
        for i in range(5): B(f"ParapetTooth{i}", (-1.1+i*0.55,0,0.62), (0.18,0.18,0.12), CONC)
    elif kind == "corner":
        B("CornerWallA", (-0.45,0,0.80), (0.55,0.12,0.80), BRICK)
        B("CornerWallB", (0.42,0.45,0.80), (0.12,0.55,0.80), BRICK)
        B("CornerWindow", (-0.45,-0.07,1.05), (0.35,0.02,0.35), GLASSD)
    elif kind == "alleywall":
        B("AlleyWallPanel", (0,0,0.85), (1.25,0.12,0.85), (0.60,0.56,0.50))
        B("AlleyStain", (0.3,-0.08,0.8), (0.5,0.015,0.7), (0.45,0.42,0.38))
        B("AlleyVentSlat", (-0.5,-0.08,1.25), (0.35,0.015,0.18), DARK)
    elif kind == "stairmodule":
        for i in range(6): B(f"StairStep{i}", (0,-0.75+i*0.30,0.15+i*0.28), (0.65,0.30,0.07), CONC)
        C("StairRailL", (-0.36,-0.1,1.05), 0.03, 2.1, METAL, rot=(math.radians(58),0,0))
        C("StairRailR", (0.36,-0.1,1.05), 0.03, 2.1, METAL, rot=(math.radians(58),0,0))
    elif kind == "rampmodule":
        ramp_module()
    elif kind == "bridgeseg":
        B("BridgeDeck", (0,0,0.75), (1.5,0.55,0.08), WOOD)
        for i in range(5): B(f"BridgePlank{i}", (-1.2+i*0.6,0,0.82), (0.25,0.55,0.04), WOOD)
        for s in (-1,1):
            C(f"BridgeRail{s}", (0,0.55*s,1.25), 0.035, 3.0, WOOD, rot=(0,0,math.radians(90)))
            for i in range(4): C(f"BridgePost{s}_{i}", (-1.2+i*0.8,0.55*s,1.0), 0.035, 0.55, WOOD)
        B("BridgePierL", (-1.3,0,0.35), (0.18,0.6,0.35), STONE if False else CONC)
        B("BridgePierR", (1.3,0,0.35), (0.18,0.6,0.35), CONC)
    elif kind == "tunnel":
        B("TunnelTop", (0,0,1.55), (1.15,0.30,0.35), CONC)
        B("TunnelL", (-0.95,0,0.75), (0.40,0.30,0.75), CONC)
        B("TunnelR", (0.95,0,0.75), (0.40,0.30,0.75), CONC)
        B("TunnelDark", (0,0.05,0.75), (0.85,0.20,1.15), DARK)
        B("TunnelSign", (0,-0.16,1.62), (0.6,0.02,0.18), YEL)
    export(name)

MODULAR = [("FacadeModule","facade"),("StorefrontModule","storefront"),("RoofParapetModule","parapet"),
 ("CornerModule","corner"),("AlleyWallModule","alleywall"),("StairModule","stairmodule"),
 ("RampModule","rampmodule"),("BridgeSegment","bridgeseg"),("TunnelEntrance","tunnel")]

# ================= RUN =================
for spec in BLDG: building(spec)
for n, k, c in VEHICLES: vehicle(n, k, c)
for n, fn in PROPS: simple(n, fn)
for n, k in NATURE: nature(n, k)
for n, k in INFRA: infra(n, k)
for n, k in MARKET: market(n, k)
for n, k in ALLEY: alley(n, k)
for n, k in SIGNAGE: signage(n, k)
for n, k in MODULAR: modular(n, k)
print("CITY LIST DONE")
