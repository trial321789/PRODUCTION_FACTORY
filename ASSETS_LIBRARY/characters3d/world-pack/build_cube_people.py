"""Fresh rigid cube NPC batch.
Keeps the existing People Pack names, but replaces the old rounded primitives
with independent beveled blocks and a shared rigid humanoid skeleton.
"""
import bpy, os, re, hashlib

HERE=os.path.dirname(os.path.abspath(__file__))
OUT=os.path.join(HERE,"npcs"); os.makedirs(OUT,exist_ok=True)
source=open(os.path.join(HERE,"build_npcs.py"),encoding="utf-8").read()
NAMES=re.findall(r'^\s+\("([^"]+)",',source,re.M)
bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(name,rgb):
    m=bpy.data.materials.new(name); m.diffuse_color=(*rgb,1); m.use_nodes=True
    b=m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value=(*rgb,1); b.inputs["Roughness"].default_value=.75
    return m
SKIN=mat("Skin",(.82,.56,.34)); BLACK=mat("Black",(.025,.02,.025)); WHITE=mat("White",(.95,.95,.9))
NAVY=mat("Navy",(.06,.11,.20)); BOOT=mat("Boot",(.04,.035,.03)); GOLD=mat("Gold",(1,.68,.05))
PALETTES=[(.20,.48,.85),(.85,.22,.12),(.15,.65,.45),(.72,.30,.72),(.90,.50,.10),(.25,.65,.75),(.55,.45,.22),(.32,.38,.55)]
HAIR=mat("Hair",(.08,.045,.025)); BROWN=mat("BagBrown",(.35,.18,.08)); METAL=mat("AccessoryMetal",(.45,.5,.55))

def make(name, top_rgb):
    bpy.ops.object.select_all(action="SELECT"); bpy.ops.object.delete(use_global=False)
    top=mat(name+"Top",top_rgb)
    parts=[]; groups={}
    def B(n,loc,size,material,group,rot=(0,0,0)):
        bpy.ops.mesh.primitive_cube_add(location=loc,rotation=rot)
        o=bpy.context.object; o.name=n; o.scale=tuple(x/2 for x in size)
        bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
        bevel=o.modifiers.new("bevel","BEVEL"); bevel.width=.018; bevel.segments=2
        bpy.context.view_layer.objects.active=o; bpy.ops.object.modifier_apply(modifier=bevel.name)
        o.data.materials.append(material); groups.setdefault(group,[]).append(o); parts.append(o)
    B("Torso",(0,0,.53),(.34,.22,.30),top,"spine")
    B("Belt",(0,0,.38),(.36,.23,.045),BLACK,"spine")
    B("Stripe",(0,-.116,.54),(.35,.018,.04),GOLD,"spine")
    for side in (-1,1):
        x=.105*side; B("Leg",(x,0,.22),(.13,.13,.23),NAVY,f"leg.{side}")
        B("Boot",(x,-.025,.06),(.16,.20,.11),BOOT,f"leg.{side}")
        B("Arm",(.255*side,0,.53),(.11,.11,.27),top,f"arm.{side}",(0,0,-.26*side))
        B("Cuff",(.305*side,0,.38),(.115,.115,.045),WHITE,f"arm.{side}")
        B("Hand",(.315*side,0,.32),(.115,.115,.10),SKIN,f"arm.{side}")
    B("Neck",(0,0,.70),(.15,.15,.09),SKIN,"head")
    B("Head",(0,0,.94),(.42,.38,.40),SKIN,"head")
    for side in (-1,1):
        B("Ear",(.225*side,0,.94),(.06,.09,.11),SKIN,"head")
        B("Eye",(.10*side,-.197,.98),(.075,.018,.10),BLACK,"head")
        B("Highlight",(.115*side,-.208,1.01),(.022,.008,.025),WHITE,"head")
        B("Brow",(.10*side,-.197,1.08),(.10,.018,.025),BLACK,"head",(0,0,-.14*side))
    B("Nose",(0,-.205,.94),(.05,.03,.05),SKIN,"head")
    B("Mouth",(0,-.198,.82),(.10,.015,.025),BLACK,"head")
    helmet_roles={"Firefighter","ConstructionWorker","Foreman","BikeCourier","TrafficCop"}
    cap_roles={"CommuterMale","CommuterFemale","TaxiDriver","BusDriver","DeliveryCourier","FoodRider","PoliceOfficer","Paramedic","Teacher","Doctor","TouristMale","TouristFemale","Jogger","DogWalker","Skateboarder","StreetMusician","GraffitiArtist","RushWorker","MallShopper","ParkingAttendant","SanitationWorker","MailCarrier","NeighborhoodKid","TeenagerPhone"}
    if name in helmet_roles:
        B("HelmetBrim",(0,-.01,1.16),(.48,.42,.045),top,"head")
        B("HelmetDome",(0,.01,1.25),(.44,.40,.14),top,"head")
        B("Badge",(0,-.215,1.25),(.12,.018,.13),GOLD,"head")
    elif name in cap_roles:
        B("CapBrim",(0,-.20,1.10),(.34,.16,.035),top,"head")
        B("CapTop",(0,.01,1.16),(.34,.30,.09),top,"head")
    else:
        B("HairBlock",(0,.02,1.14),(.34,.30,.08),HAIR,"head")
    # Role silhouettes: every prop is a rigid block attached to a single bone.
    if any(x in name for x in ("Courier","MailCarrier","SchoolStudent","CollegeStudent","NeighborhoodKid")):
        B("Backpack",(0,.16,.68),(.28,.10,.24),BROWN,"spine")
    if any(x in name for x in ("Doctor","Nurse","Paramedic")):
        B("MedicalBadge",(0,-.13,.58),(.08,.018,.08),WHITE,"spine")
    if any(x in name for x in ("Police","Security","Parking","Valet")):
        B("Radio",(.12,-.13,.60),(.06,.025,.10),BLACK,"spine")
    if any(x in name for x in ("Teacher","Librarian","BankTeller","Priest","Imam")):
        B("Clipboard",(.22,-.08,.48),(.13,.035,.18),BROWN,"arm.1")
    if any(x in name for x in ("Tourist","Photographer")):
        B("Camera",(.18,-.13,.58),(.10,.05,.08),BLACK,"arm.1")
    if any(x in name for x in ("Barista","Bartender","StreetVendor","Newsvendor")):
        B("Apron",(0,-.125,.55),(.22,.018,.22),BROWN,"spine")
    if any(x in name for x in ("Musician","Guitar")):
        B("Instrument",(.18,-.13,.45),(.16,.035,.24),BROWN,"arm.1")
    if any(x in name for x in ("Bouncer","Foreman","ConstructionWorker")):
        B("ShoulderMark",(.18,-.12,.70),(.08,.025,.08),YELLOW if 'YELLOW' in globals() else GOLD,"spine")
    arm_data=bpy.data.armatures.new(name+"Rig"); arm=bpy.data.objects.new(name+"Rig",arm_data); bpy.context.collection.objects.link(arm)
    bpy.context.view_layer.objects.active=arm; bpy.ops.object.mode_set(mode="EDIT")
    def bone(n,h,t,p=None):
        b=arm_data.edit_bones.new(n); b.head=h; b.tail=t
        if p:b.parent=arm_data.edit_bones[p]
    bone("root",(0,0,0),(0,0,.1)); bone("hips",(0,0,.34),(0,0,.44),"root"); bone("spine",(0,0,.44),(0,0,.68),"hips"); bone("head",(0,0,.68),(0,0,1.1),"spine")
    for side in (-1,1):
        bone(f"leg.{side}",(.1*side,0,.34),(.1*side,0,.08),"hips"); bone(f"arm.{side}",(.24*side,0,.58),(.32*side,0,.32),"spine")
    bpy.ops.object.mode_set(mode="OBJECT")
    for group,items in groups.items():
        for o in items:
            world=o.matrix_world.copy(); o.parent=arm; o.parent_type="BONE"; o.parent_bone=group; o.matrix_world=world
    bpy.ops.object.select_all(action="DESELECT")
    for o in parts:o.select_set(True)
    arm.select_set(True); bpy.context.view_layer.objects.active=arm
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,name+".glb"),export_format="GLB",use_selection=True,export_apply=True,export_yup=True)
    bpy.ops.object.select_all(action="SELECT"); bpy.ops.object.delete(use_global=False)

for i,name in enumerate(NAMES):
    digest=hashlib.md5(name.encode()).digest(); rgb=PALETTES[digest[0]%len(PALETTES)]
    make(name,rgb); print("WROTE",name,flush=True)
print("CUBE PEOPLE DONE",len(NAMES))
