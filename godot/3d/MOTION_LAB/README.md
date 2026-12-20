# MOTION LAB

Tests real skeletal animation clips against the procedural stickman approach.

## Contents

- `CesiumMan.glb` - skinned humanoid with a walk clip.
- `Fox.glb` - skinned fox with Survey / Walk / Run clips.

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
