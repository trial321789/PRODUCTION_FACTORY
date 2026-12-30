# More Pack 3 — 20 own static GLB assets (Blender Z-up). Run in background mode.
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
 "wood": mat("Wood",(0.48,0.32,0.18)), "hay": mat("Hay",(0.92,0.78,0.40)), "rope": mat("Rope",(0.80,0.68,0.45)),
 "stone": mat("Stone",(0.60,0.60,0.62)), "stone_d": mat("StoneD",(0.40,0.40,0.44)),
 "green": mat("LeafGreen",(0.30,0.65,0.28)), "terr": mat("Terra",(0.82,0.42,0.28)),
 "water": mat("Water",(0.25,0.60,0.90),0.25), "metal": mat("Metal",(0.75,0.78,0.82),0.35),
 "dark": mat("Dark",(0.12,0.12,0.14)), "red_l": mat("RedLight",(1.0,0.25,0.15),emit=(1.0,0.15,0.1)),
 "yel_l": mat("YellowLight",(1.0,0.85,0.25),emit=(1.0,0.75,0.2)), "grn_l": mat("GreenLight",(0.35,1.0,0.45),emit=(0.25,1.0,0.4)),
 "gold": mat("Gold",(0.95,0.72,0.20),0.4), "purple": mat("WizardPurple",(0.42,0.30,0.72)),
 "flame": mat("Flame",(1.0,0.65,0.25),emit=(1.0,0.55,0.2)), "log": mat("Log",(0.45,0.30,0.16)),
 "crystal": mat("Crystal",(0.65,0.45,1.0),0.3,emit=(0.5,0.3,1.0)), "egg": mat("Egg",(0.55,0.85,0.55),0.5),
 "ufo": mat("UFO",(0.70,0.75,0.82),0.3), "ufo_glow": mat("UFOGlow",(0.45,1.0,0.85),emit=(0.35,1.0,0.8)),
 "flag": mat("Flag",(0.95,0.35,0.30)), "telescope": mat("Telescope",(0.85,0.65,0.25),0.35),
 "tent": mat("Tent",(0.85,0.60,0.35)), "rock": mat("MoonRock",(0.55,0.55,0.58)),
 "bench": mat("BenchWood",(0.55,0.38,0.22)), "sign": mat("Sign",(0.95,0.85,0.55)),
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
def torus(n, g, loc, maj, mnr, mt, rot=(0,0,0), sc=(1,1,1)):
    bpy.ops.mesh.primitive_torus_add(location=loc, major_radius=maj, minor_radius=mnr, major_segments=24, minor_segments=10, rotation=rot)
    o = bpy.context.active_object; o.name = n; o.scale = sc; bpy.ops.object.transform_apply(scale=True)
    if mt: o.data.materials.append(mt)
    return put(o, g)

# Village: HayCart
g = grp("HayCart")
box("CartBed", g, (0,0,0.55), (0.75,0.45,0.08), M["wood"])
box("CartSideL", g, (0,-0.42,0.75), (0.75,0.04,0.25), M["wood"]); box("CartSideR", g, (0,0.42,0.75), (0.75,0.04,0.25), M["wood"])
sph("HayPile", g, (0,0,0.85), (0.62,0.34,0.30), M["hay"])
for sx in (-0.45,0.45):
    for sy in (-0.48,0.48):
        cyl(f"CartWheel{sx}_{sy}", g, (sx,sy,0.30), 0.30, 0.07, M["wood"], rot=(math.radians(90),0,0))
cyl("CartHandleL", g, (-0.95,-0.25,0.45), 0.035, 0.7, M["wood"], rot=(0,0,math.radians(65)))
cyl("CartHandleR", g, (-0.95,0.25,0.45), 0.035, 0.7, M["wood"], rot=(0,0,math.radians(65)))

# Village: Bridge (plank bridge over gap)
g = grp("VillageBridge")
for i in range(7):
    box(f"Plank{i}", g, (-1.05+i*0.35, 0, 0.55+0.10*math.sin(i/6*math.pi)), (0.16,0.55,0.05), M["wood"], rot=(0,0.18*math.cos(i/6*math.pi),0))
for s in (-1,1):
    cyl(f"BridgePost{s}", g, (0.45*s, 0.52, 0.45), 0.05, 0.9, M["wood"])
    cyl(f"BridgePostB{s}", g, (0.45*s, -0.52, 0.45), 0.05, 0.9, M["wood"])
    cyl(f"BridgeRail{s}", g, (0, 0.52*s, 0.92), 0.035, 1.5, M["wood"], rot=(0,0,math.radians(90)))

# Town: Fountain
g = grp("Fountain")
cyl("FountainBasin", g, (0,0,0.30), 0.85, 0.55, M["stone"])
cyl("FountainWater", g, (0,0,0.55), 0.72, 0.06, M["water"])
cyl("FountainCol", g, (0,0,0.85), 0.14, 0.70, M["stone_d"])
sph("FountainTop", g, (0,0,1.28), (0.28,0.28,0.18), M["stone"])
cone("FountainJet", g, (0,0,1.55), 0.16, 0.02, 0.45, M["water"])

# Town: Park Bench
g = grp("ParkBench")
for i,z in enumerate((0.45,0.62,0.79)):
    box(f"BenchBack{i}", g, (0,0.28,z), (0.75,0.05,0.07), M["bench"])
box("BenchSeat", g, (0,0,0.42), (0.75,0.30,0.06), M["bench"])
for s in (-1,1):
    box(f"BenchLeg{s}", g, (0.62*s,0,0.20), (0.06,0.30,0.20), M["dark"])
    box(f"BenchArm{s}", g, (0.72*s,-0.05,0.62), (0.05,0.34,0.05), M["bench"])

# Town: Flower Stall
g = grp("FlowerStall")
box("StallTable", g, (0,0,0.55), (0.65,0.40,0.06), M["wood"])
for sx in (-0.55,0.55):
    box(f"StallLeg{sx}", g, (sx,0.25,0.28), (0.05,0.05,0.28), M["wood"])
    box(f"StallLegB{sx}", g, (sx,-0.25,0.28), (0.05,0.05,0.28), M["wood"])
cone("StallRoof", g, (0,0,1.55), 0.95, 0.60, 0.35, M["terr"], v=4)
bpy.data.objects["StallRoof"].rotation_euler = (0,0,math.radians(45)); bpy.context.view_layer.objects.active = bpy.data.objects["StallRoof"]
for i,x in enumerate((-0.4,-0.13,0.13,0.4)):
    cyl(f"FlowerPot{i}", g, (x,-0.1,0.72), 0.10, 0.22, M["terr"])
    sph(f"FlowerTop{i}", g, (x,-0.1,0.92), (0.11,0.11,0.10), M["flame"] if i%2 else M["green"])

# City: Traffic Light
g = grp("TrafficLight")
cyl("TrafficPole", g, (0,0,0.95), 0.06, 1.9, M["dark"])
box("TrafficBox", g, (0,0,1.55), (0.16,0.14,0.42), M["dark"])
for i,(cm,z) in enumerate((("red_l",1.82),("yel_l",1.55),("grn_l",1.28))):
    sph(f"TrafficLamp{i}", g, (0,-0.15,z), (0.09,0.04,0.09), M[cm])
box("TrafficBase", g, (0,0,0.10), (0.25,0.25,0.10), M["stone_d"])

# City: Billboard
g = grp("Billboard")
box("BillboardBoard", g, (0,0,1.75), (1.05,0.06,0.55), M["sign"] if "sign" in M else M["gold"])
for s in (-1,1):
    cyl(f"BillboardPost{s}", g, (0.75*s,0,0.65), 0.06, 1.3, M["metal"])
box("BillboardPanel", g, (0,-0.08,1.75), (0.85,0.03,0.40), M["flame"])

# City: Parking Meter
g = grp("ParkingMeter")
cyl("MeterPole", g, (0,0,0.55), 0.045, 1.1, M["metal"])
box("MeterHead", g, (0,0,1.22), (0.16,0.12,0.22), M["sign"] if "sign" in M else M["gold"])
cyl("MeterBase", g, (0,0,0.06), 0.16, 0.12, M["dark"])

# City: Phone Booth
g = grp("PhoneBooth")
box("BoothBody", g, (0,0,0.85), (0.42,0.42,0.85), M["red_l"])
box("BoothGlass", g, (0,-0.40,0.95), (0.30,0.03,0.55), M["water"])
box("BoothSign", g, (0,-0.40,1.58), (0.36,0.03,0.12), M["flame"])
cone("BoothRoof", g, (0,0,1.80), 0.55, 0.30, 0.22, M["red_l"], v=4)
bpy.data.objects["BoothRoof"].rotation_euler = (0,0,math.radians(45))

# World: Castle Tower
g = grp("CastleTower")
cyl("CastleBody", g, (0,0,0.95), 0.62, 1.9, M["stone"])
for i in range(8):
    a = i/8*math.tau; box(f"Crenel{i}", g, (0.58*math.sin(a),0.58*math.cos(a),2.02), (0.11,0.11,0.14), M["stone_d"], rot=(0,0,-a))
cone("CastleRoof", g, (0,0,2.45), 0.78, 0.03, 0.75, M["purple"])
box("CastleDoor", g, (0,-0.60,0.42), (0.22,0.05,0.42), M["wood"])
box("CastleWindow", g, (0,-0.58,1.35), (0.14,0.05,0.20), M["flame"])

# World: Magic Cauldron
g = grp("MagicCauldron")
sph("CauldronBody", g, (0,0,0.55), (0.55,0.55,0.42), M["dark"])
torus("CauldronRim", g, (0,0,0.88), 0.42, 0.06, M["dark"])
cyl("CauldronBrew", g, (0,0,0.86), 0.40, 0.05, M["crystal"])
for i,a in enumerate((0.4,2.5,4.6)):
    x,y = 0.4*math.sin(a),0.4*math.cos(a)
    cyl(f"CauldronLeg{i}", g, (x,y,0.18), 0.05, 0.36, M["dark"], rot=(0.3*math.cos(a),0.3*math.sin(a),0))
sph("CauldronBubble1", g, (0.15,-0.1,0.95), (0.10,0.10,0.08), M["crystal"])
sph("CauldronBubble2", g, (-0.18,0.08,0.93), (0.07,0.07,0.06), M["crystal"])

# World: Wizard Hat
g = grp("WizardHat")
cone("HatCone", g, (0,0,0.62), 0.42, 0.03, 1.05, M["purple"], rot=(0.18,0,0.12))
cyl("HatBrim", g, (0,0,0.14), 0.58, 0.05, M["purple"])
torus("HatBand", g, (0.02,0,0.32), 0.34, 0.045, M["gold"], rot=(0.18,0,0.12))
sph("HatStar", g, (0.30,-0.18,0.85), (0.07,0.07,0.07), M["gold"])

# World: Dragon Egg
g = grp("DragonEgg")
sph("EggBody", g, (0,0,0.55), (0.42,0.42,0.58), M["egg"])
for i,(x,z) in enumerate(((-0.2,0.75),(0.15,0.95),(0.25,0.55),(-0.05,0.45))):
    sph(f"EggSpot{i}", g, (x,-0.38,z), (0.10,0.05,0.12), M["gold"])
cyl("EggNest", g, (0,0,0.10), 0.55, 0.20, M["terr"])

# World: Campfire
g = grp("Campfire")
for i in range(8):
    a=i/8*math.tau; sph(f"FireStone{i}", g, (0.48*math.sin(a),0.48*math.cos(a),0.10), (0.13,0.13,0.11), M["stone_d"])
for i,a in enumerate((0.3,1.8,3.4,5.0)):
    cyl(f"FireLog{i}", g, (0.12*math.sin(a),0.12*math.cos(a),0.16), 0.05, 0.65, M["log"] if "log" in M else M["wood"], rot=(math.radians(70),0,a))
cone("FireFlame", g, (0,0,0.52), 0.26, 0.02, 0.65, M["flame"])
cone("FireFlame2", g, (0.12,0.05,0.45), 0.16, 0.02, 0.45, M["yel_l"] if "yel_l" in M else M["flame"])

# World: Magic Crystal
g = grp("MagicCrystal")
cone("CrystalMain", g, (0,0,0.75), 0.30, 0.02, 1.05, M["crystal"], rot=(0,0,0.15))
cone("CrystalSide1", g, (0.28,0.1,0.45), 0.16, 0.02, 0.65, M["crystal"], rot=(0.3,0.3,0))
cone("CrystalSide2", g, (-0.26,-0.08,0.52), 0.14, 0.02, 0.75, M["crystal"], rot=(-0.25,-0.35,0))
sph("CrystalBase", g, (0,0,0.16), (0.45,0.45,0.22), M["stone_d"])

# Universe: UFO
g = grp("UFO")
sph("UFODome", g, (0,0,0.72), (0.42,0.42,0.30), M["crystal"])
cyl("UFOSaucer", g, (0,0,0.52), 0.85, 0.22, M["ufo"])
torus("UFORing", g, (0,0,0.50), 0.72, 0.07, M["ufo_glow"])
for i in range(6):
    a=i/6*math.tau; sph(f"UFOLight{i}", g, (0.72*math.sin(a),0.72*math.cos(a),0.48), (0.07,0.07,0.07), M["ufo_glow"])
cyl("UFOBeam", g, (0,0,0.18), 0.30, 0.55, M["ufo_glow"])

# Universe: Lunar Flag
g = grp("LunarFlag")
sph("MoonRockBase", g, (0,0,0.18), (0.65,0.65,0.28), M["rock"] if "rock" in M else M["stone"])
cyl("FlagPole", g, (-0.25,0,0.85), 0.03, 1.5, M["metal"])
box("FlagCloth", g, (0.08,0,1.35), (0.38,0.02,0.22), M["flag"])
sph("FlagMoon", g, (0.08,-0.04,1.35), (0.10,0.02,0.10), M["gold"])

# Universe: Alien Eggs
g = grp("AlienEggs")
for i,(x,y,z,s) in enumerate(((-0.3,0,0.35,0.30),(0.1,0.15,0.48,0.38),(0.38,-0.1,0.30,0.26),(0.0,-0.3,0.26,0.22))):
    sph(f"AlienEgg{i}", g, (x,y,z), (s,s,s*1.25), M["alien_cap"] if "alien_cap" in M else M["crystal"])
    sph(f"AlienEggGlow{i}", g, (x,y-0.05,z+0.1), (s*0.5,s*0.3,s*0.5), M["ufo_glow"])

# Universe: Telescope
g = grp("Telescope")
cyl("ScopeTube", g, (0,-0.1,1.05), 0.16, 1.05, M["telescope"], rot=(math.radians(55),0,0))
cyl("ScopeTripodTop", g, (0,0,0.62), 0.08, 0.35, M["dark"])
for i,a in enumerate((0.5,2.6,4.7)):
    cyl(f"ScopeLeg{i}", g, (0.32*math.sin(a),0.32*math.cos(a),0.30), 0.035, 0.75, M["dark"], rot=(0.45*math.cos(a),0.45*math.sin(a),0))
sph("ScopeEye", g, (0,0.42,0.78), (0.07,0.07,0.07), M["crystal"])

# Universe: Space Tent
g = grp("SpaceTent")
cone("TentDome", g, (0,0,0.62), 0.85, 0.25, 1.0, M["tent"] if "tent" in M else M["gold"])
cyl("TentRing", g, (0,0,0.08), 0.95, 0.16, M["metal"])
sph("TentWindow", g, (0,-0.62,0.65), (0.22,0.10,0.28), M["ufo_glow"])
cyl("TentAntenna", g, (0.5,0.3,1.25), 0.025, 0.7, M["metal"], rot=(0.3,-0.3,0))
sph("TentBeacon", g, (0.62,0.38,1.55), (0.06,0.06,0.06), M["red_l"] if "red_l" in M else M["flame"])

# Universe: Moon Rock
g = grp("MoonRock")
sph("MoonRockMain", g, (0,0,0.45), (0.55,0.48,0.45), M["rock"] if "rock" in M else M["stone"])
sph("MoonRockBump", g, (0.35,-0.2,0.70), (0.28,0.25,0.22), M["stone_d"])
sph("MoonCrater", g, (-0.2,-0.35,0.72), (0.16,0.10,0.08), M["stone_d"])

for name, empty in groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in [empty] + list(empty.children_recursive): o.select_set(True)
    bpy.context.view_layer.objects.active = empty
    path = os.path.join(HERE, f"{name}.glb")
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=True, export_yup=True)
    print(f"WROTE {path} ({os.path.getsize(path)//1024} KB)")
