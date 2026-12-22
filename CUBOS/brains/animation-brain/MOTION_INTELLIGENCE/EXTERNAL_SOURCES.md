# EXTERNAL ANIMATION SOURCES

Verified open-source sources for natural motion, and whether they fit our rigs.

## The core constraint

Our main 3D stickman is **procedural**: primitive meshes on joint nodes, no
skinned mesh, no skeleton, no animation clips. Motion-matching and mocap
libraries drive *skeletal clips* - they cannot drive it directly.

Our 2D engines draw layered characters; they can use 2D skeletal runtimes.

## Verified sources

| Source | What it is | Licence | Fits |
|---|---|---|---|
| `ItsAshn/godot-motion-matching` | Pure GDScript motion matching for Godot 4.7: pose + trajectory search, inertialization, foot/hand IK, jump/landing. You bring animations. | MIT | Future skinned 3D humanoid |
| `GuilhermeGSousa/godot-motion-matching` | Motion matching integrated with AnimationTree, C++ GDExtension, Godot 4.4 | MIT | Future skinned 3D humanoid |
| `UXCentury/open-bone` | 2D skeletal animation (Spine-style), state machines, runtimes incl. Godot/C# | MIT | 2D pipeline |
| `jaisurya-dev-art/rigby2d` | 2D skeletal editor: auto-rig PSD, IK, physics, lip-sync, Godot/JS runtimes | MIT/Apache (verify) | 2D pipeline |
| Quaternius Animation Library | 120+ humanoid clips (walk, run, combat, emotes), FBX/GLB | CC0 standard editions (verify) | Skinned 3D character |
| KayKit Character Animations | Movement, combat, reactions packs | CC0 where stated (verify per pack) | Skinned 3D character |
| KinemiQ free-game-animations | 35 humanoid clips: idle, walk, jump, punch | CC0 | Skinned 3D character |
| FreeClipMoCap | Phone-video mocap -> FBX/BVH, Blender workflow | GPL-3.0 | Only with a better PC + Blender |
| AI4AnimationPy | Neural locomotion research | CC BY-NC 4.0 (non-commercial) | Skip |

## What this means for us

1. **Current stickman:** use our own procedural motion - leg IK, arm IK,
   gait, springs, overlapping action. These already exist in this repo
   (`leg_ik.gd`, `arm_ik.gd`, `gait.gd`, `motion_intelligence.gd`).
2. **If we move to a skinned 3D humanoid:** motion matching + Quaternius/KinemiQ
   clips is the right stack.
3. **2D:** OpenBone or Rigby2D runtimes are the best fit for the browser 2D
   engine and Godot 2D.
4. **Do not install everything.** Prove one path first.

## Recommended next experiment

Test the internal IK/motion system on the existing stickman before importing
any external library. If the result is still robotic, the limit is the rig,
not the motion data.

## Tested in MOTION_LAB

Imported Khronos sample GLBs (CesiumMan humanoid walk, Fox walk) into
`godot/3d/MOTION_LAB`. Result: authored skeletal clips give natural weight,
arm swing and contact immediately - clearly less robotic than the procedural
stickman. Trade-off: these clips come with no expressive face or acting system.

Decision: **hybrid** - skinned body from clips + our expressive face overlay.
Implemented as the base in `godot/3d/MOTION_LAB` (`face_overlay.gd` attached to
the head bone, emotion presets blended over the clip-driven walk).

