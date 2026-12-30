# NPC Pack — 50 rigged low-poly characters (Blender, static bind pose + armature).
# Each: unique outfit colors + accessory silhouette + build/height variation.
# Run: blender --background --python build_npcs.py
import bpy, os, math
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "npcs"); os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(name, rgb, rough=0.85, emit=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*(c ** 2.2 for c in rgb), 1.0)
    b.inputs["Roughness"].default_value = rough
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1.0); b.inputs["Emission Strength"].default_value = 1.2
    return m

ACC = False
def P(x, up, depth):
    if ACC:  # accessories were authored for old proportions: remap onto chibi body
        up = up * 0.65 + 0.08
    return (x, -depth, up)

MATS = {}
def M(rgb):
    if rgb not in MATS: MATS[rgb] = mat(f"C{len(MATS)}", rgb)
    return MATS[rgb]

parts = []
def grp_reset(): parts.clear()
def finish(obj, material, bone):
    if material: obj.data.materials.append(material)
    vg = obj.vertex_groups.new(name=bone); vg.add(list(range(len(obj.data.vertices))), 1.0, 'REPLACE')
    parts.append(obj); return obj
def box(name, loc, sc, rgb, bone, rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(location=P(*loc), rotation=rot); o = bpy.context.active_object; o.name = name; o.scale = (sc[0], sc[2], sc[1])
    bpy.ops.object.transform_apply(scale=True)
    md = o.modifiers.new("b",'BEVEL'); md.width = min(0.02, min(sc)*0.4); md.segments = 2
    bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier=md.name)
    return finish(o, M(rgb), bone)
def sph(name, loc, sc, rgb, bone):
    bpy.ops.mesh.primitive_uv_sphere_add(location=P(*loc), segments=18, ring_count=12); o = bpy.context.active_object; o.name = name; o.scale = (sc[0], sc[2], sc[1])
    bpy.ops.object.transform_apply(scale=True)
    for p in o.data.polygons: p.use_smooth = True
    return finish(o, M(rgb), bone)
def cyl(name, loc, r, d, rgb, bone, rot=(0,0,0)):
    bpy.ops.mesh.primitive_cylinder_add(location=P(*loc), radius=r, depth=d, vertices=14, rotation=rot); o = bpy.context.active_object; o.name = name
    for p in o.data.polygons: p.use_smooth = True
    return finish(o, M(rgb), bone)
def cone(name, loc, r1, r2, d, rgb, bone, rot=(0,0,0)):
    bpy.ops.mesh.primitive_cone_add(location=P(*loc), radius1=r1, radius2=r2, depth=d, vertices=14, rotation=rot); o = bpy.context.active_object; o.name = name
    for p in o.data.polygons: p.use_smooth = True
    return finish(o, M(rgb), bone)

SKIN_TONES = [(0.69,0.47,0.28),(0.90,0.65,0.45),(0.55,0.38,0.25),(0.95,0.75,0.58)]
HAIR_TONES = [(0.08,0.06,0.05),(0.25,0.16,0.10),(0.45,0.30,0.18),(0.70,0.70,0.72)]

GLASSES_NAMES = {"CommuterMale","Teacher","TouristMale","Hipster","CollegeStudent","BankTeller","Doctor","GraffitiArtist","TeenagerPhone","StudentCollege","Librarian","ElderlyResident","SecurityGuard"}
BEARD_NAMES = {"Barista","Hipster","Bouncer","TaxiDriver","SecurityGuard","TouristMale"}
def human(name, skin, hair, top, bottom, shoe, acc="none", pose="stand", bulk=1.0, hscale=1.0, hair_style="cap", robe=None):
    # CHIBI proportions: total ~1.32, head diameter ~0.60 (45%), stubby limbs, no visible neck
    global ACC
    grp_reset()
    for side, s in (("L",-1),("R",1)):
        x = 0.105*s
        cyl(f"Thigh{side}", (x,0.43,0), 0.075*bulk, 0.20, bottom, f"thigh.{side}")
        cyl(f"Shin{side}", (x,0.20,0), 0.06*bulk, 0.22, bottom, f"shin.{side}")
        box(f"Shoe{side}", (x,0.04,0.05), (0.080,0.04,0.13), shoe, f"shin.{side}")
        cyl(f"UA{side}", (0.27*s*bulk,0.78,0), 0.060*bulk, 0.24, top, f"upper_arm.{side}")
        cyl(f"FA{side}", (0.27*s*bulk,0.57,0), 0.052*bulk, 0.20, skin, f"forearm.{side}")
        sph(f"Hand{side}", (0.27*s*bulk,0.46,0), (0.062,0.07,0.062), skin, f"forearm.{side}")
    if robe:
        cone("Robe", (0,0.62,0), 0.30, 0.20, 0.85, robe, "spine")
    else:
        sph("Torso", (0,0.72,0), (0.26*bulk,0.20,0.175), top, "spine")
    sph("Hips", (0,0.52,0), (0.235*bulk,0.11,0.165), bottom, "hips")
    sph("Head", (0,1.02,0), (0.315,0.30,0.285), skin, "head")
    for s in (-1,1):
        sph(f"EyeW{s}", (0.115*s,1.04,0.245), (0.052,0.072,0.028), (0.97,0.96,0.94), "head")
        sph(f"Eye{s}", (0.115*s,1.04,0.27), (0.030,0.048,0.02), (0.10,0.08,0.08), "head")
        sph(f"Cheek{s}", (0.20*s,0.95,0.21), (0.052,0.032,0.02), (0.98,0.62,0.55), "head")
    box("Mouth", (0,0.94,0.27), (0.055,0.022,0.018), (0.35,0.18,0.16), "head")
    if name in BEARD_NAMES:
        sph("Beard", (0,0.88,0.17), (0.20,0.15,0.10), hair, "head")
    if name in GLASSES_NAMES:
        for s in (-1,1):
            bpy.ops.mesh.primitive_torus_add(location=P(0.115*s,1.04,0.255), major_radius=0.078, minor_radius=0.013, major_segments=20, minor_segments=8, rotation=(math.radians(90),0,0))
            o = bpy.context.active_object; o.name = f"Glasses{s}"; finish(o, M((0.12,0.10,0.10)), "head")
        box("GlassesBridge", (0,1.06,0.26), (0.09,0.018,0.018), (0.12,0.10,0.10), "head")
    # hair / headwear (chunky, sits on the big head)
    if hair_style == "cap":
        sph("Hair", (0,1.16,-0.04), (0.33,0.22,0.31), hair, "head")
    elif hair_style == "long":
        sph("Hair", (0,1.15,-0.05), (0.34,0.24,0.32), hair, "head")
        box("HairBack", (0,0.80,-0.21), (0.25,0.30,0.08), hair, "head")
    elif hair_style == "bun":
        sph("Hair", (0,1.16,-0.04), (0.33,0.22,0.31), hair, "head")
        sph("HairBun", (0,1.32,-0.16), (0.11,0.11,0.11), hair, "head")
    elif hair_style == "bald":
        pass
    elif hair_style == "hat":
        cyl("HatTop", (0,1.28,0), 0.24, 0.17, hair, "head")
        cyl("HatBrim", (0,1.21,0), 0.33, 0.04, hair, "head")
    elif hair_style == "helmet":
        hcol = (0.85,0.25,0.15) if acc == "helmet_tank" else hair
        sph("Helmet", (0,1.14,-0.03), (0.35,0.23,0.33), hcol, "head")
    elif hair_style == "prayercap":
        pass
    # ------- accessories (bound to nearest bone; authored at old scale -> remapped) -------
    ACC = True
    A = acc
    if A == "bag": box("Bag", (-0.42,0.82,0.06), (0.07,0.20,0.16), (0.45,0.30,0.18), "forearm.L")
    elif A == "tote_coffee":
        box("Tote", (0.42,0.82,0.06), (0.07,0.18,0.20), (0.92,0.85,0.70), "forearm.R")
        cyl("CoffeeCup", (0.30,0.62,0.10), 0.04, 0.12, (0.95,0.93,0.88), "forearm.R")
    elif A == "apron":
        box("Apron", (0,0.95,0.20), (0.20,0.30,0.03), (0.92,0.90,0.85), "spine")
    elif A == "apron_tongs":
        box("Apron2", (0,0.95,0.20), (0.20,0.30,0.03), (0.75,0.30,0.25), "spine")
        cyl("Tongs", (0.30,0.60,0.12), 0.015, 0.25, (0.70,0.70,0.72), "forearm.R", rot=(0.5,0,0))
        box("FoodCartAccessory", (0,0.55,0.35), (0.30,0.06,0.30), (0.60,0.62,0.65), "spine")
    elif A == "cap":
        sph("Cap", (0,1.55,0.02), (0.21,0.10,0.20), top, "head")
        box("CapBrim", (0,1.50,0.22), (0.16,0.02,0.12), top, "head")
    elif A == "radio_belt":
        box("Radio", (0.18,1.05,0.18), (0.05,0.09,0.04), (0.12,0.12,0.14), "spine")
        box("BeltGear", (0,0.92,0.19), (0.20,0.07,0.03), DARKC, "spine")
    elif A == "vest_whistle":
        box("HiVisVest", (0,1.06,0.17), (0.24,0.20,0.03), (0.80,0.95,0.30), "spine")
        box("Whistle", (0,1.18,0.22), (0.04,0.03,0.03), (0.85,0.85,0.88), "spine")
    elif A == "helmet_tank":
        sph("FireHelmet", (0,1.52,-0.02), (0.25,0.16,0.24), (0.85,0.25,0.15), "head")
        cyl("AirTank", (0,1.05,-0.24), 0.09, 0.45, (0.85,0.85,0.88), "spine")
    elif A == "med_bag":
        box("MedBag", (0.40,0.68,0.10), (0.12,0.22,0.14), (0.92,0.92,0.90), "forearm.R")
        box("MedCross", (0.40,0.68,0.20), (0.12,0.03,0.12), (0.85,0.20,0.18), "forearm.R")
    elif A == "hardhat_vest":
        sph("HardHat", (0,1.54,-0.02), (0.24,0.14,0.23), (0.98,0.80,0.20), "head")
        box("HiVis2", (0,1.06,0.17), (0.24,0.20,0.03), (0.95,0.55,0.15), "spine")
        box("ToolBelt", (0,0.90,0.17), (0.21,0.06,0.03), (0.45,0.30,0.18), "spine")
    elif A == "parcel_stack":
        box("Parcel1", (0,0.78,0.28), (0.20,0.14,0.12), (0.78,0.62,0.42), "forearm.R")
        box("Parcel2", (0.02,0.95,0.28), (0.16,0.12,0.10), (0.85,0.70,0.50), "forearm.L")
    elif A == "backpack":
        box("Backpack", (0,1.05,-0.24), (0.20,0.28,0.12), (0.85,0.45,0.20), "spine")
    elif A == "deliv_backpack":
        box("DelivBox", (0,1.05,-0.27), (0.22,0.30,0.16), (0.15,0.65,0.85), "spine")
        sph("RiderHelmet", (0,1.52,-0.02), (0.24,0.16,0.22), (0.15,0.65,0.85), "head")
    elif A == "blanket_cart":
        box("Blanket", (0,1.02,-0.20), (0.24,0.26,0.08), (0.60,0.42,0.30), "spine")
        box("HandCart", (0.55,0.45,0.0), (0.28,0.35,0.30), (0.55,0.55,0.58), "spine")
    elif A == "cane_bag":
        cyl("Cane", (-0.38,0.45,0.15), 0.02, 0.9, WOODC, "forearm.L", rot=(0.15,0,0))
        box("ShopBag", (0.40,0.70,0.08), (0.10,0.18,0.16), (0.92,0.90,0.85), "forearm.R")
    elif A == "backpack_uniform":
        box("KidBackpack", (0,1.02,-0.22), (0.18,0.24,0.10), (0.25,0.45,0.90), "spine")
    elif A == "laptop_bag":
        box("LaptopBag", (-0.42,0.80,0.06), (0.07,0.22,0.16), (0.25,0.25,0.28), "forearm.L")
    elif A == "tray":
        cyl("Tray", (0.32,0.82,0.18), 0.16, 0.03, (0.75,0.75,0.78), "forearm.R")
        cyl("TrayCup", (0.32,0.82,0.22), 0.04, 0.09, WHITE_C, "forearm.R")
    elif A == "glass_towel":
        cyl("Glass", (0.30,0.66,0.10), 0.035, 0.11, (0.80,0.92,1.0), "forearm.R")
        box("BarTowel", (-0.30,0.75,-0.05), (0.05,0.22,0.16), WHITE_C, "forearm.L")
    elif A == "earpiece":
        sph("Earpiece", (0.20,1.44,0.02), (0.03,0.03,0.03), DARKC, "head")
        box("BouncerArm", (0,1.02,0.20), (0.25,0.22,0.03), (0.10,0.10,0.12), "spine")
    elif A == "flashlight":
        cyl("Flashlight", (0.30,0.62,0.10), 0.035, 0.16, DARKC, "forearm.R", rot=(0.5,0,0))
        box("Badge", (-0.12,1.18,0.19), (0.08,0.02,0.10), GOLD_C, "spine")
    elif A == "clipboard":
        box("Clipboard", (0.30,0.85,0.20), (0.16,0.02,0.22), (0.78,0.62,0.42), "forearm.R")
    elif A == "stethoscope":
        import __main__ as _m
        sph("ScopeEarL", (-0.10,1.28,0.16), (0.025,0.025,0.025), DARKC, "head")
        sph("ScopeEarR", (0.10,1.28,0.16), (0.025,0.025,0.025), DARKC, "head")
        box("ScopeTube", (0,1.10,0.20), (0.05,0.22,0.02), DARKC, "spine")
        cyl("ScopeChest", (0.08,0.98,0.22), 0.045, 0.03, METAL_C, "spine", rot=(math.radians(90),0,0))
    elif A == "cross":
        box("CrossV", (0,1.12,0.20), (0.025,0.09,0.015), GOLD_C, "spine")
        box("CrossH", (0,1.14,0.20), (0.07,0.025,0.015), GOLD_C, "spine")
    elif A == "prayercap":
        cyl("PrayerCap", (0,1.58,0), 0.16, 0.10, (0.95,0.93,0.88), "head")
    elif A == "camera_map":
        box("Camera", (0,1.02,0.22), (0.10,0.07,0.05), DARKC, "spine")
        cyl("CameraLens", (0,1.02,0.26), 0.035, 0.05, (0.30,0.30,0.35), "spine", rot=(math.radians(90),0,0))
        box("MapPaper", (0.25,0.80,0.15), (0.14,0.02,0.18), WHITE_C, "forearm.R")
    elif A == "phone_selfie":
        box("Phone", (0.28,0.85,0.18), (0.07,0.015,0.13), DARKC, "forearm.R")
        box("PhoneScreen", (0.28,0.85,0.20), (0.055,0.01,0.10), (0.55,0.85,1.0), "forearm.R")
        cyl("Earbud", (0.20,1.44,0), 0.02, 0.03, WHITE_C, "head", rot=(0,0,math.radians(90)))
    elif A == "leash_dog":
        cyl("Leash", (0.35,0.55,0.25), 0.012, 0.75, REDC, "forearm.R", rot=(0.9,0,0.3))
        sph("DogBody", (0.55,0.28,0.55), (0.11,0.20,0.11), (0.85,0.70,0.50), "hips")
        sph("DogHead", (0.55,0.28,0.82), (0.11,0.10,0.11), (0.85,0.70,0.50), "hips")
        sph("DogEarL", (0.47,0.28,0.92), (0.04,0.08,0.03), (0.60,0.42,0.28), "hips")
        sph("DogEarR", (0.63,0.28,0.92), (0.04,0.08,0.03), (0.60,0.42,0.28), "hips")
    elif A == "skateboard":
        box("Skateboard", (0.42,0.85,0.08), (0.10,0.38,0.03), (0.85,0.30,0.25), "forearm.R", rot=(0,0,0.2))
    elif A == "guitar":
        sph("GuitarBody", (0.18,0.95,0.22), (0.20,0.12,0.24), (0.75,0.50,0.25), "spine")
        cyl("GuitarNeck", (0.38,1.15,0.22), 0.03, 0.45, (0.45,0.28,0.15), "spine", rot=(0,0.7,0))
        box("GuitarCase", (-0.45,0.30,0.0), (0.30,0.12,0.45), DARKC, "hips")
    elif A == "spraycan":
        cyl("SprayCan", (0.30,0.72,0.12), 0.035, 0.16, (0.85,0.25,0.65), "forearm.R")
        box("GraffitiBackpack", (0,1.02,-0.24), (0.20,0.26,0.12), (0.20,0.20,0.22), "spine")
    elif A == "briefcase":
        box("Briefcase", (0.38,0.62,0.08), (0.12,0.28,0.20), (0.40,0.25,0.15), "forearm.R")
    elif A == "shopping_bags":
        for i,x in enumerate((-0.38,0.38)):
            box(f"ShopBag{i}", (x,0.62,0.08), (0.10,0.20,0.24), [(0.90,0.45,0.55),(0.45,0.65,0.95)][i], "forearm.L" if x<0 else "forearm.R")
    elif A == "ticket_machine":
        box("TicketMachine", (0.40,0.75,0.15), (0.14,0.20,0.30), (0.85,0.85,0.88), "forearm.R")
        box("TicketPaper", (0.40,0.75,0.32), (0.10,0.02,0.12), WHITE_C, "forearm.R")
    elif A == "keys_bowtie":
        box("Bowtie", (0,1.22,0.20), (0.12,0.05,0.04), REDC, "spine")
        cyl("KeyRing", (0.30,0.68,0.14), 0.05, 0.02, GOLD_C, "forearm.R", rot=(math.radians(90),0,0))
    elif A == "grabber":
        cyl("Grabber", (0.35,0.45,0.35), 0.02, 1.0, (0.85,0.45,0.15), "forearm.R", rot=(0.5,0,0))
        box("HiVisSuit", (0,1.06,0.17), (0.24,0.20,0.03), (0.95,0.75,0.20), "spine")
    elif A == "satchel_parcel":
        box("Satchel", (-0.40,0.85,0.08), (0.08,0.20,0.24), (0.25,0.45,0.85), "forearm.L")
        box("ParcelHand", (0.32,0.72,0.20), (0.16,0.14,0.12), (0.78,0.62,0.42), "forearm.R")
    elif A == "bike_helmet_pack":
        sph("BikeHelmet", (0,1.54,-0.02), (0.24,0.15,0.21), (0.85,0.45,0.15), "head")
        box("BikePack", (0,1.05,-0.24), (0.20,0.28,0.12), (0.15,0.65,0.85), "spine")
    elif A == "ball":
        sph("Ball", (0.40,0.75,0.18), (0.14,0.14,0.14), (0.95,0.90,0.85), "forearm.R")
    elif A == "phone_slouch":
        sph("Earbud2", (0.20,1.44,0), (0.02,0.03,0.02), WHITE_C, "head")
        box("PhoneSlouch", (0.25,0.80,0.18), (0.07,0.015,0.13), DARKC, "forearm.R")
    elif A == "bookcart_acc":
        box("BookCartMini", (0.55,0.45,0.30), (0.25,0.35,0.30), (0.55,0.40,0.25), "hips")
        for i in range(3): box(f"CartBook{i}", (0.45+i*0.10,0.45,0.72), (0.07,0.20,0.24), [(0.85,0.30,0.25),(0.25,0.45,0.85),(0.35,0.75,0.40)][i], "hips")
    ACC = False
    # join + armature
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts: o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    body = bpy.context.active_object; body.name = "Body"
    arm_data = bpy.data.armatures.new(name+"Rig")
    arm = bpy.data.objects.new(name+"Rig", arm_data); bpy.context.collection.objects.link(arm)
    bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT')
    def bone(nm, hd, tl, parent=None):
        b = arm_data.edit_bones.new(nm); b.head, b.tail = P(*hd), P(*tl)
        if parent: b.parent = arm_data.edit_bones[parent]
    bone("hips",(0,0.52,0),(0,0.62,0)); bone("spine",(0,0.62,0),(0,0.86,0),"hips"); bone("head",(0,0.88,0),(0,1.28,0),"spine")
    for side, s in (("L",-1),("R",1)):
        bone(f"thigh.{side}",(0.105*s,0.52,0),(0.105*s,0.32,0),"hips")
        bone(f"shin.{side}",(0.105*s,0.32,0),(0.105*s,0.10,0),f"thigh.{side}")
        bone(f"upper_arm.{side}",(0.26*s*bulk,0.88,0),(0.27*s*bulk,0.66,0),"spine")
        bone(f"forearm.{side}",(0.27*s*bulk,0.66,0),(0.27*s*bulk,0.46,0),f"upper_arm.{side}")
    bpy.ops.object.mode_set(mode='OBJECT')
    mod = body.modifiers.new("Armature",'ARMATURE'); mod.object = arm
    bpy.ops.object.select_all(action='DESELECT'); body.select_set(True); arm.select_set(True)
    bpy.context.view_layer.objects.active = arm
    path = os.path.join(OUT, f"{name}.glb")
    if not os.path.exists(path):
        bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=True, export_yup=True)
        print(f"WROTE {name}", flush=True)
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete()

DARKC=(0.16,0.16,0.20); WHITE_C=(0.95,0.94,0.90); GOLD_C=(0.95,0.72,0.20); WOODC=(0.48,0.32,0.18); METAL_C=(0.65,0.68,0.72); REDC=(0.85,0.22,0.18)

# name, skin#, hair#, top, bottom, shoe, acc, pose(unused-bind), bulk, hscale-note, hairstyle, robe
S = SKIN_TONES; H = HAIR_TONES
NPCS = [
 ("CommuterMale", S[0],H[0],(0.35,0.45,0.75),(0.30,0.30,0.38),DARKC,"bag","stand",1.0,"cap"),
 ("CommuterFemale", S[1],H[1],(0.85,0.60,0.65),(0.30,0.30,0.38),DARKC,"tote_coffee","stand",0.92,"long"),
 ("BodegaOwner", S[0],H[0],(0.90,0.88,0.82),(0.40,0.35,0.30),DARKC,"apron","lean",1.1,"hat"),
 ("StreetVendor", S[2],H[0],(0.85,0.45,0.30),(0.35,0.32,0.30),DARKC,"apron_tongs","stand",1.05,"cap"),
 ("TaxiDriver", S[1],H[1],(0.30,0.35,0.55),(0.25,0.25,0.30),DARKC,"cap","lean",1.0,"hat"),
 ("PoliceOfficer", S[0],H[0],(0.20,0.28,0.55),(0.20,0.25,0.45),DARKC,"radio_belt","stand",1.1,"hat"),
 ("TrafficCop", S[1],H[2],(0.95,0.75,0.25),(0.20,0.20,0.25),DARKC,"vest_whistle","stand",1.0,"hat"),
 ("Firefighter", S[1],H[0],(0.85,0.45,0.15),(0.80,0.40,0.15),(0.25,0.18,0.12),"helmet_tank","stand",1.15,"helmet"),
 ("Paramedic", S[3],H[1],(0.85,0.30,0.25),(0.25,0.30,0.45),DARKC,"med_bag","stand",1.0,"cap"),
 ("ConstructionWorker", S[2],H[0],(0.95,0.80,0.60),(0.45,0.38,0.30),(0.40,0.28,0.18),"hardhat_vest","stand",1.1,"helmet"),
 ("DeliveryCourier", S[0],H[2],(0.25,0.55,0.85),(0.25,0.28,0.35),DARKC,"parcel_stack","walk",1.0,"cap"),
 ("FoodRider", S[1],H[0],(0.20,0.65,0.55),(0.25,0.25,0.30),DARKC,"deliv_backpack","walk",0.95,"helmet"),
 ("BusDriver", S[2],H[0],(0.35,0.45,0.65),(0.25,0.25,0.30),DARKC,"cap","stand",1.05,"hat"),
 ("HomelessPerson", S[2],H[3],(0.45,0.38,0.30),(0.38,0.33,0.28),(0.35,0.28,0.20),"blanket_cart","lean",0.9,"bald"),
 ("ElderlyResident", S[3],H[3],(0.65,0.55,0.70),(0.45,0.40,0.45),(0.30,0.22,0.16),"cane_bag","lean",0.9,"bun"),
 ("SchoolStudent", S[0],H[0],(0.85,0.85,0.88),(0.30,0.35,0.60),WHITE_C,"backpack_uniform","stand",0.78,"long"),
 ("CollegeStudent", S[1],H[1],(0.55,0.45,0.75),(0.30,0.32,0.40),WHITE_C,"laptop_bag","walk",0.95,"bun"),
 ("Barista", S[1],H[2],(0.35,0.28,0.22),(0.25,0.22,0.20),DARKC,"tray","stand",0.95,"cap"),
 ("Bartender", S[3],H[0],(0.18,0.18,0.22),(0.18,0.18,0.22),DARKC,"glass_towel","stand",1.0,"cap"),
 ("Bouncer", S[0],H[0],(0.10,0.10,0.12),(0.12,0.12,0.14),DARKC,"earpiece","stand",1.35,"bald"),
 ("SecurityGuard", S[2],H[0],(0.30,0.35,0.45),(0.22,0.25,0.35),DARKC,"flashlight","stand",1.05,"hat"),
 ("BankTeller", S[1],H[1],(0.75,0.78,0.85),(0.30,0.30,0.38),DARKC,"clipboard","stand",0.95,"long"),
 ("Librarian", S[3],H[3],(0.60,0.45,0.55),(0.40,0.35,0.38),(0.35,0.25,0.20),"bookcart_acc","stand",0.92,"bun"),
 ("Teacher", S[1],H[2],(0.45,0.55,0.75),(0.35,0.32,0.35),DARKC,"clipboard","stand",1.0,"bun"),
 ("Nurse", S[0],H[1],(0.55,0.85,0.80),(0.55,0.85,0.80),WHITE_C,"stethoscope","stand",0.92,"bun"),
 ("Doctor", S[3],H[0],(0.95,0.94,0.90),(0.30,0.32,0.38),DARKC,"clipboard","stand",1.0,"cap"),
 ("Priest", S[1],H[3],(0.15,0.15,0.18),(0.15,0.15,0.18),DARKC,"cross","stand",1.0,"bald"),
 ("Imam", S[2],H[0],(0.92,0.90,0.82),(0.92,0.90,0.82),(0.55,0.45,0.35),"prayercap","stand",1.0,"prayercap"),
 ("Monk", S[0],H[2],(0.95,0.55,0.15),(0.95,0.55,0.15),(0.60,0.40,0.20),"none","stand",0.95,"bald"),
 ("TouristMale", S[3],H[1],(0.45,0.75,0.85),(0.85,0.80,0.60),WHITE_C,"camera_map","stand",1.0,"cap"),
 ("TouristFemale", S[1],H[2],(0.95,0.65,0.45),(0.90,0.85,0.70),WHITE_C,"phone_selfie","stand",0.92,"hat"),
 ("Jogger", S[2],H[0],(0.90,0.35,0.30),(0.20,0.20,0.25),(0.95,0.90,0.85),"phone_selfie","run",0.9,"cap"),
 ("DogWalker", S[1],H[1],(0.55,0.65,0.45),(0.35,0.40,0.55),WHITE_C,"leash_dog","walk",1.0,"bun"),
 ("Skateboarder", S[0],H[2],(0.75,0.45,0.85),(0.30,0.30,0.38),WHITE_C,"skateboard","stand",0.95,"cap"),
 ("StreetMusician", S[2],H[0],(0.60,0.45,0.30),(0.35,0.32,0.30),(0.40,0.28,0.18),"guitar","stand",1.0,"hat"),
 ("GraffitiArtist", S[1],H[0],(0.25,0.25,0.28),(0.30,0.32,0.40),WHITE_C,"spraycan","stand",0.95,"cap"),
 ("PunkPerson", S[3],H[2],(0.15,0.15,0.18),(0.15,0.15,0.18),DARKC,"none","stand",0.92,"cap"),
 ("GothPerson", S[3],H[0],(0.12,0.12,0.16),(0.12,0.12,0.16),DARKC,"none","stand",0.9,"long"),
 ("Hipster", S[1],H[1],(0.65,0.55,0.45),(0.35,0.40,0.55),(0.70,0.50,0.35),"tote_coffee","stand",0.95,"hat"),
 ("RushWorker", S[0],H[0],(0.30,0.32,0.38),(0.25,0.25,0.30),DARKC,"briefcase","run",1.0,"cap"),
 ("MallShopper", S[1],H[2],(0.95,0.55,0.60),(0.30,0.30,0.38),DARKC,"shopping_bags","walk",0.95,"long"),
 ("Newsvendor", S[2],H[3],(0.55,0.50,0.45),(0.40,0.36,0.32),(0.35,0.28,0.20),"apron","stand",1.0,"hat"),
 ("ParkingAttendant", S[1],H[0],(0.95,0.65,0.20),(0.30,0.30,0.35),DARKC,"ticket_machine","stand",1.05,"cap"),
 ("Valet", S[3],H[0],(0.18,0.18,0.22),(0.18,0.18,0.22),DARKC,"keys_bowtie","stand",0.95,"cap"),
 ("Foreman", S[0],H[1],(0.90,0.75,0.55),(0.40,0.35,0.30),(0.40,0.28,0.18),"hardhat_vest","stand",1.1,"helmet"),
 ("SanitationWorker", S[2],H[0],(0.95,0.75,0.20),(0.95,0.75,0.20),DARKC,"grabber","stand",1.05,"cap"),
 ("MailCarrier", S[1],H[2],(0.45,0.65,0.95),(0.45,0.65,0.95),DARKC,"satchel_parcel","walk",1.0,"hat"),
 ("BikeCourier", S[0],H[1],(0.90,0.50,0.20),(0.25,0.25,0.30),DARKC,"bike_helmet_pack","walk",0.9,"helmet"),
 ("NeighborhoodKid", S[1],H[0],(0.95,0.75,0.30),(0.35,0.55,0.85),WHITE_C,"ball","stand",0.72,"cap"),
 ("TeenagerPhone", S[3],H[1],(0.55,0.55,0.60),(0.30,0.32,0.40),WHITE_C,"phone_slouch","lean",0.88,"cap"),
]
for (name, sk, hr, top, bot, shoe, acc, pose, bulk, hs) in NPCS:
    robe = (0.95,0.55,0.15) if name == "Monk" else None
    human(name, sk, hr, top, bot, shoe, acc=acc, bulk=bulk, hair_style=hs, robe=robe)
print("NPC PACK DONE")
