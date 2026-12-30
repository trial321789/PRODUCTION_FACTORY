import bpy, os, math
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "npcs", "Firefighter.glb")
os.makedirs(os.path.dirname(OUT), exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)

def material(name, rgb, alpha=1.0):
    m=bpy.data.materials.new(name); m.diffuse_color=(*rgb,alpha); m.use_nodes=True
    p=m.node_tree.nodes["Principled BSDF"]; p.inputs["Base Color"].default_value=(*rgb,alpha)
    p.inputs["Roughness"].default_value=.75
    if alpha<1:
        m.surface_render_method='DITHERED'; p.inputs["Alpha"].default_value=alpha
    return m
SKIN=material("Skin",(0.85,.58,.36)); RED=material("HelmetRed",(.82,.06,.04))
ANGRY=material("AngryHeadRed",(1,.03,.02)); COAT=material("CoatOrange",(.9,.25,.06))
NAVY=material("PantsNavy",(.06,.11,.20)); BLACK=material("Black",(.025,.02,.025))
WHITE=material("White",(.95,.95,.9)); GOLD=material("Gold",(1,.65,.04))
YELLOW=material("ReflectYellow",(1,.78,.08)); PINK=material("LovePink",(1,.08,.35))
BLUE=material("TearBlue",(.05,.55,1)); CYAN=material("IceCyan",(.1,.8,1),.35)
PALE=material("ScaredBlue",(.35,.75,1)); GREY=material("Dust",(.55,.55,.55))
parts=[]; groups={}
def block(name, loc, size, mat, group, rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot)
    o=bpy.context.object; o.name=name; o.scale=(size[0]/2,size[1]/2,size[2]/2)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bev=o.modifiers.new("bevel","BEVEL"); bev.width=.018; bev.segments=2
    bpy.context.view_layer.objects.active=o; bpy.ops.object.modifier_apply(modifier=bev.name)
    o.data.materials.append(mat); groups.setdefault(group,[]).append(o); parts.append(o); return o

# body blocks
block("Torso",(0,0,.53),(.34,.22,.30),COAT,"spine")
block("Belt",(0,-.005,.38),(.36,.235,.045),BLACK,"spine")
block("ChestStripe",(0,-.116,.54),(.35,.018,.045),YELLOW,"spine")
block("ChestZipper",(0,-.122,.50),(.028,.018,.20),YELLOW,"spine")
for x in (-.105,.105): block("Pocket",(x,-.122,.47),(.075,.018,.10),BLACK,"spine")
for side in (-1,1):
    s=side; x=.105*s
    block("Leg",(x,0,.22),(.13,.13,.23),NAVY,f"leg.{s}")
    block("Boot",(x,-.025,.065),(.16,.20,.11),BLACK,f"leg.{s}")
    block("Arm",(.255*s,0,.53),(.11,.11,.27),COAT,f"arm.{s}",(0,0,math.radians(-15*s)))
    block("Cuff",(.305*s,0,.38),(.115,.115,.045),WHITE,f"arm.{s}")
    block("Hand",(.315*s,0,.32),(.115,.115,.10),SKIN,f"arm.{s}")
block("Neck",(0,0,.70),(.15,.15,.09),SKIN,"head")
block("Head",(0,0,.94),(.42,.38,.40),SKIN,"head")
for s in (-1,1): block("Ear",(.225*s,0,.94),(.06,.09,.11),SKIN,"head")
block("HelmetBrim",(0,-.01,1.16),(.48,.42,.045),RED,"head")
block("HelmetDome",(0,.01,1.25),(.44,.40,.14),RED,"head")
block("HelmetBadge",(0,-.215,1.25),(.12,.018,.13),GOLD,"head")
block("HelmetBadgeIn",(0,-.227,1.25),(.07,.008,.08),BLACK,"head")

# expression nodes, each controlled by a separate visibility bone
def face(name, loc, size, mat, state, rot=(0,0,0)): return block(name,loc,size,mat,state,rot)
for s in (-1,1):
    face("DefaultEye",(.10*s,-.197,.98),(.075,.018,.10),BLACK,"face.default")
    face("EyeHighlight",(.115*s,-.208,1.01),(.022,.008,.025),WHITE,"face.default")
    face("DefaultBrow",(.10*s,-.197,1.08),(.10,.018,.025),BLACK,"face.default",(0,0,math.radians(-8*s)))
    face("Blush",(.155*s,-.198,.89),(.07,.012,.05),material("Blush",(.95,.2,.25)),"face.default")
face("DefaultNose",(0,-.205,.94),(.05,.03,.05),SKIN,"face.default")
face("DefaultMouth",(0,-.198,.82),(.10,.015,.025),BLACK,"face.default")
face("AngryHead",(0,0,.94),(.425,.385,.405),ANGRY,"angry")
for s in (-1,1):
    face("AngryBrow",(.10*s,-.215,1.08),(.11,.015,.03),BLACK,"angry",(0,0,math.radians(-32*s)))
    face("AngryEye",(.10*s,-.22,.98),(.085,.015,.025),BLACK,"angry",(0,0,math.radians(-10*s)))
    face("HappyEye",(.10*s,-.218,.98),(.09,.015,.035),BLACK,"happy",(0,0,math.radians(-12*s)))
    face("ShockEye",(.10*s,-.222,.98),(.12,.02,.14),WHITE,"shock")
    face("Pupil",(.10*s,-.235,.98),(.035,.012,.05),BLACK,"shock")
    face("HeartEye",(.10*s,-.22,.98),(.085,.018,.085),PINK,"love",(0,0,math.radians(45)))
    face("SleepEye",(.10*s,-.22,.98),(.09,.015,.025),BLACK,"sleep")
    face("CryEye",(.10*s,-.222,.98),(.09,.015,.025),BLACK,"wail",(0,0,math.radians(28*s)))
    face("ScaredEye",(.10*s,-.22,.98),(.09,.018,.09),WHITE,"scared")
    face("TinyPupil",(.10*s,-.235,.98),(.025,.012,.025),BLACK,"scared")
face("Smile",(0,-.22,.82),(.15,.018,.035),BLACK,"happy")
face("Wail",(0,-.22,.81),(.14,.018,.11),BLACK,"wail")
face("Frown",(0,-.22,.81),(.13,.018,.025),BLACK,"sad")
face("Teeth",(0,-.225,.80),(.13,.018,.055),WHITE,"scared")
face("DizzyX",(0,-.22,.98),(.10,.018,.025),BLACK,"dizzy",(0,0,.7))

# lightweight block FX, hidden by visibility bones
for side in (-1,1):
    for i in range(3): block("Steam",(.31*side,.0,1.02+.06*i),(.07,.07,.07),WHITE,f"steam.{side}")
    for i in range(3): block("Tear",(.11*side,-.25,.86-.08*i),(.045,.045,.08),BLUE,f"tear.{side}")
for i,(x,z) in enumerate(((-.48,1.35),(.48,1.35),(0,1.52),(-.55,1.12),(.55,1.12))):
    block("Star",(x,.0,z),(.10,.04,.10),GOLD,f"star.{i}")
for i in range(5): block("HeartFX",((i-2)*.13,-.02,1.3+.08*(i%2)),(.07,.04,.07),PINK,f"heart.{i}")
for i in range(4): block("Dust",((i-1.5)*.12,-.05,.06),(.08,.06,.06),GREY,f"dust.{i}")
for i in range(6): block("Confetti",((i-2.5)*.12,0,.8+.1*(i%3)),(.045,.045,.045),[PINK,GOLD,BLUE,WHITE][i%4],f"confetti.{i}")
block("IceShell",(0,0,.65),(.62,.48,1.35),CYAN,"ice")

# skeleton and rigid armature modifiers
arm_data=bpy.data.armatures.new("FirefighterRig"); arm=bpy.data.objects.new("FirefighterRig",arm_data); bpy.context.collection.objects.link(arm)
bpy.context.view_layer.objects.active=arm; bpy.ops.object.mode_set(mode="EDIT")
def bone(n,h,t,parent=None):
    b=arm_data.edit_bones.new(n); b.head=h; b.tail=t
    if parent:b.parent=arm_data.edit_bones[parent]
for n,h,t,p in [
("root",(0,0,0),(0,0,.1),None),("hips",(0,0,.34),(0,0,.44),"root"),
("spine",(0,0,.44),(0,0,.68),"hips"),("head",(0,0,.68),(0,0,1.1),"spine")]:
    bone(n,h,t,p)
for s in (-1,1):
    bone(f"leg.{s}",(.1*s,0,.34),(.1*s,0,.08),"hips")
    bone(f"arm.{s}",(.24*s,0,.58),(.32*s,0,.32),"spine")
for n in ["face.default","angry","happy","shock","love","sleep","scared","teeth","wail","sad","dizzy","ice"]:
    bone(n,(0,0,.94),(0,0,1.0),"head")
for n in ["steam.-1","steam.1","tear.-1","tear.1"]:
    bone(n,(0,0,.95),(0,0,1.0),"head")
for i in range(5): bone(f"star.{i}",(0,0,1),(0,0,1.1),"head"); bone(f"heart.{i}",(0,0,1),(0,0,1.1),"head")
for i in range(4): bone(f"dust.{i}",(0,0,.1),(0,0,.2),"root")
for i in range(6): bone(f"confetti.{i}",(0,0,.8),(0,0,.9),"spine")
bpy.ops.object.mode_set(mode="OBJECT")
# Rigid toy blocks use direct bone parenting, not deform modifiers. This keeps
# each cube intact and prevents object-space double transforms.
for group, blocks in groups.items():
    for o in blocks:
        world=o.matrix_world.copy()
        o.parent=arm; o.parent_type="BONE"; o.parent_bone=group
        o.matrix_world=world

# animation helpers
scene=bpy.context.scene; scene.render.fps=24
FX=[n for n in arm.pose.bones.keys() if n not in {"root","hips","spine","head","leg.-1","leg.1","arm.-1","arm.1"}]
def reset():
    for p in arm.pose.bones:
        p.rotation_mode="XYZ"; p.rotation_euler=(0,0,0); p.location=(0,0,0); p.scale=(1,1,1)
def kpose(fr, pose):
    scene.frame_set(fr); reset()
    for n,v in pose.items():
        p=arm.pose.bones[n]; p.rotation_euler=v if len(v)==3 else (0,0,0); p.keyframe_insert("rotation_euler",frame=fr)
def kscale(fr,n,v):
    p=arm.pose.bones[n]; p.scale=v; p.keyframe_insert("scale",frame=fr)
def kloc(fr,n,v):
    p=arm.pose.bones[n]; p.location=v; p.keyframe_insert("location",frame=fr)
def action(name, frames, poses, states=()):
    a=bpy.data.actions.new(name); a.use_fake_user=True; arm.animation_data_create(); arm.animation_data.action=a
    for n in FX: kscale(1,n,(.001,.001,.001))
    for fr,p in poses:kpose(fr,p)
    for fr,state in states:
        for n in state: kscale(fr,n,(1,1,1))
    return a
neutral={"face.default"}; happy={"happy","wail"}
angry={"angry","steam.-1","steam.1"}
cry={"wail","tear.-1","tear.1"}
actions=[
("Relaxed_Stand",[(1,{}),(24,{"head":(0,0,.04)}),(48,{})],neutral),
("Confident_Point",[(1,{"arm.1":(0,0,-1.4),"spine":(0,.2,0)}),(36,{"arm.1":(0,0,-1.4),"spine":(0,.2,0)})],happy),
("Thinking_Question",[(1,{"head":(0,0,.25),"arm.-1":(-1,0,.4)}),(36,{"head":(0,0,.25),"arm.-1":(-1,0,.4)})],neutral),
("Proud_HandsOnHips",[(1,{"spine":(0,-.12,0),"arm.-1":(-.6,0,.8),"arm.1":(-.6,0,-.8)}),(36,{"spine":(0,-.12,0),"arm.-1":(-.6,0,.8),"arm.1":(-.6,0,-.8)})],happy),
("Shrug_Confused",[(1,{"head":(0,0,.25),"arm.-1":(0,0,.9),"arm.1":(0,0,-.9)}),(30,{"head":(0,0,.25),"arm.-1":(0,0,.9),"arm.1":(0,0,-.9)})],neutral),
("Walk_Cartoon",[(1,{"spine":(.2,0,0),"leg.-1":(.5,0,0),"leg.1":(-.5,0,0),"arm.-1":(-.5,0,.2),"arm.1":(.5,0,-.2)}),(12,{"spine":(.2,0,0),"leg.-1":(-.5,0,0),"leg.1":(.5,0,0),"arm.-1":(.5,0,.2),"arm.1":(-.5,0,-.2)}),(24,{"spine":(.2,0,0),"leg.-1":(.5,0,0),"leg.1":(-.5,0,0),"arm.-1":(-.5,0,.2),"arm.1":(.5,0,-.2)})],neutral),
("Run_Panic",[(1,{"spine":(.5,0,0),"leg.-1":(1,0,0),"leg.1":(-1,0,0),"arm.-1":(-1,0,.5),"arm.1":(1,0,-.5)}),(8,{"spine":(.5,0,0),"leg.-1":(-1,0,0),"leg.1":(1,0,0),"arm.-1":(1,0,.5),"arm.1":(-1,0,-.5)}),(16,{"spine":(.5,0,0),"leg.-1":(1,0,0),"leg.1":(-1,0,0),"arm.-1":(-1,0,.5),"arm.1":(1,0,-.5)})],angry),
("Jump_Crouch",[(1,{"leg.-1":(-.8,0,0),"leg.1":(-.8,0,0),"spine":(.35,0,0)}),(12,{"leg.-1":(-.8,0,0),"leg.1":(-.8,0,0),"spine":(.35,0,0)})],neutral),
("Jump_Air",[(1,{"arm.-1":(0,0,2),"arm.1":(0,0,-2),"leg.-1":(.4,0,0),"leg.1":(.4,0,0)}),(18,{"arm.-1":(0,0,2),"arm.1":(0,0,-2)})],happy),
("Jump_Land",[(1,{"leg.-1":(-.9,0,0),"leg.1":(-.9,0,0),"spine":(.4,0,0)}),(18,{"leg.-1":(-.9,0,0),"leg.1":(-.9,0,0),"spine":(.4,0,0)})],neutral),
("Wave_Salute",[(1,{"arm.1":(-1.3,0,-.8),"head":(0,0,-.15)}),(12,{"arm.1":(-1.1,0,-.8),"head":(0,0,-.15)}),(30,{"arm.1":(-1.3,0,-.8),"head":(0,0,-.15)})],happy),
("Big_Wave",[(1,{"arm.1":(0,0,-2.4),"spine":(0,0,-.2)}),(12,{"arm.1":(0,0,-2.0),"spine":(0,0,-.2)}),(30,{"arm.1":(0,0,-2.4),"spine":(0,0,-.2)})],happy),
("Shy_ScratchHead",[(1,{"arm.1":(-1,0,-.7),"head":(0,0,.2)}),(36,{"arm.1":(-1,0,-.7),"head":(0,0,.2)})],{"love"}),
("Shock_HandsOnCheeks",[(1,{"arm.-1":(-1,0,.5),"arm.1":(-1,0,-.5),"spine":(-.3,0,0)}),(30,{"arm.-1":(-1,0,.5),"arm.1":(-1,0,-.5),"spine":(-.3,0,0)})],{"shock","wail"}),
("Point_Shout",[(1,{"arm.1":(0,0,-1.8),"spine":(.3,0,0)}),(30,{"arm.1":(0,0,-1.8),"spine":(.3,0,0)})],{"shock","wail"}),
("Angry_Balloon",[(1,{"spine":(.2,0,0)}),(12,{"spine":(.2,0,0)}),(30,{"spine":(.2,0,0)}),(42,{})],angry),
("Cry_Fountain",[(1,{"arm.-1":(-2,0,.3),"arm.1":(-2,0,-.3),"head":(.3,0,0)}),(36,{"arm.-1":(-2,0,.3),"arm.1":(-2,0,-.3),"head":(.3,0,0)})],cry),
("Laugh_BellyJiggle",[(1,{"head":(-.35,0,0),"arm.-1":(-.7,0,.4),"arm.1":(-.7,0,-.4)}),(12,{"head":(-.35,0,0),"arm.-1":(-.7,0,.4),"arm.1":(-.7,0,-.4)}),(24,{})],happy),
("Scared_Shiver",[(1,{"arm.-1":(-.8,0,.3),"arm.1":(-.8,0,-.3),"spine":(0,0,.12)}),(4,{"arm.-1":(-.8,0,.3),"arm.1":(-.8,0,-.3),"spine":(0,0,-.12)}),(8,{"arm.-1":(-.8,0,.3),"arm.1":(-.8,0,-.3),"spine":(0,0,.12)}),(16,{})],{"scared","teeth"}),
("Dizzy_Stars",[(1,{"head":(0,0,-.3)}),(12,{"head":(0,0,.3)}),(24,{"head":(0,0,-.3)}),(36,{})],{"dizzy","star.0","star.1","star.2","star.3","star.4"}),
("Freeze_IceBlock",[(1,{}),(36,{})],{"scared","ice"}),
("Sneeze_HeadPop",[(1,{"head":(-.3,0,0)}),(8,{"head":(.6,0,0)}),(16,{"head":(.6,0,0)}),(30,{})],{"wail"}),
("Deflate_MeltSad",[(1,{}),(12,{"spine":(.6,0,0)}),(30,{"spine":(.6,0,0)}),(48,{})],{"sad"}),
("Victory_Cheer",[(1,{"arm.-1":(0,0,2.4),"arm.1":(0,0,-2.4),"spine":(-.15,0,0)}),(24,{"arm.-1":(0,0,2.4),"arm.1":(0,0,-2.4),"spine":(-.15,0,0)}),(36,{})],happy|{"confetti.0","confetti.1","confetti.2","confetti.3","confetti.4","confetti.5"}),
("Spin_TwirlDance",[(1,{"arm.-1":(0,0,1.3),"arm.1":(0,0,-1.3)}),(24,{"arm.-1":(0,0,1.3),"arm.1":(0,0,-1.3)}),(48,{})],happy),
]
for name,poses,state in actions:
    act=action(name,max(f for f,_ in poses),poses,[(1,state),(max(f for f,_ in poses),state)])
    # squash/stretch tracks on torso/head make each clip visibly alive
    p=arm.pose.bones["spine"]; p.scale=(1,1.04,1); p.keyframe_insert("scale",frame=1); p.scale=(1,.94,1); p.keyframe_insert("scale",frame=max(1,max(f for f,_ in poses)//2)); p.scale=(1,1,1); p.keyframe_insert("scale",frame=max(f for f,_ in poses))
    if name=="Angry_Balloon":
        p=arm.pose.bones["head"]; p.scale=(1,1,1); p.keyframe_insert("scale",frame=1); p.scale=(1.8,1.8,1.4); p.keyframe_insert("scale",frame=18); p.scale=(1,1,1); p.keyframe_insert("scale",frame=42)

bpy.ops.object.select_all(action="DESELECT")
for o in parts:o.select_set(True)
arm.select_set(True); bpy.context.view_layer.objects.active=arm
bpy.ops.export_scene.gltf(filepath=OUT,export_format="GLB",use_selection=True,export_apply=True,export_yup=True,export_animations=True,export_animation_mode="ACTIONS")
print(f"WROTE {OUT} ({os.path.getsize(OUT)//1024} KB)")
