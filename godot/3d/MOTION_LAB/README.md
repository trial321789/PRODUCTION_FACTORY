# MOTION LAB

Tests real skeletal animation clips against the procedural stickman approach,
and hosts the **hybrid character base**: natural body from a skinned character
+ authored clip, expressive cartoon face from our own acting layer
(`face_overlay.gd`, attached to the head bone).

## Contents

- `RobotExpressive.glb` - skinned robot with 14 clips: Idle, Walking, Running,
  Jump, Wave, Dance, Sitting, Standing, Yes, No, ThumbsUp, Punch, Death, WalkJump.
- `CesiumMan.glb` - skinned humanoid with a walk clip.
- `Fox.glb` - skinned fox with Survey / Walk / Run clips.
- `scripts/clip_actor.gd` - maps director action names to clips and blends.
- `scripts/face_overlay.gd` - 2D face drawn in a SubViewport, shown as a
  billboard on the character's head; blends between expression presets.

## Sources and licences

| Model | Source | Licence |
|---|---|---|
| CesiumMan | Khronos glTF Sample Assets | Cesium, CC BY 4.0 (verify before commercial use) |
| Fox | Khronos glTF Sample Assets (PixelMannen) | CC0 (verify) |

Downloaded from `github.com/KhronosGroup/glTF-Sample-Assets`.

## Run

Open this folder as a Godot 4.8 project and press play, or render:

```
godot --path . --write-movie renders/motion-lab.avi --fixed-fps 30 --quit-after 300
```

## Why

The procedural stickman is fully controllable but reads robotic. Skinned
characters with authored clips give natural weight and overlap immediately.
The long-term plan is to compare both and pick the best base for production.
