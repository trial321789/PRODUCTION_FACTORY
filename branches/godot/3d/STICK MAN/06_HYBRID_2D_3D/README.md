# 06 - HYBRID 2D / 3D

Reference: "Ricks Clips style" - 2D stickman character inside a 3D world
(see the workflow tutorial: youtube.com/watch?v=b2o7PMNFJgQ).

## Goal

2D-style cartoon character acting in a cinematic 3D environment with real
camera moves, depth and lighting.

## Rules

- Character: expressive 2D-style face and body.
- Environment: 3D stage with props and depth.
- Camera: motivated shots (wide / medium / close / insert), no random motion.
- Story first: every scene adds information.
- 9:16, 30 FPS, 10-20 s.

## Spec

- Engine: `TEST PROJECT/scenes/hybrid_2d3d.tscn`.
  - 3D room + lights + camera: `scripts/hybrid_2d3d.gd` (uses `stage.gd`).
  - 2D character drawn into a SubViewport: `scripts/hybrid_stickman.gd`.
  - The 2D character is shown in the 3D world as a flat cutout (Sprite3D,
    billboard disabled), so it reads as a cartoon sticker in a real set.
- Camera: slow 3D push-in with a subtle drift.
- Mood timeline: neutral -> wave -> surprised -> happy -> laugh.

## Status

- [x] Spec
- [x] Scene (`hybrid_2d3d.tscn`)
- [x] Render (`hybrid_2d_3d.mp4` in this folder + collage JPEG)

## Honest notes

- The 2D character is flat, so it does not receive 3D lighting or cast shadows.
- One character, one room.
- The face and limbs are simplified compared with format 01.
