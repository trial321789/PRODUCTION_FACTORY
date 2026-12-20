# 01 - STICKMAN COMEDY

Reference: relatable 10-second stickman joke shorts (e.g. youtube.com/shorts/75m6GSYts3Q).

## Goal

A tiny relatable joke with a clean setup, an overreaction and a punchline.
Expression and timing do the work, not complex motion.

## Rules

- One joke, one character, one location.
- Setup in 2 s, escalation in 4 s, punchline at the end.
- Big facial reactions, small body movement.
- No robotic walk if the joke does not need walking.
- Caption = the spoken line.
- 9:16, 30 FPS, 10 s.

## Spec

- Engine: TEST PROJECT director (procedural stickman actor).
- Scene file: `scene.json` (this folder).
- Render command from PRODUCTION_FACTORY:
  `godot --path "godot\3d\STICK MAN\TEST PROJECT" --write-movie "renders\comedy-10s.avi" --fixed-fps 30 --quit-after 300 -- --scene "<absolute path to this scene.json>"`

## Status

- [x] Spec
- [x] Scene (2D flat renderer: `TEST PROJECT/scripts/comedy_2d.gd`)
- [x] Render (`renders/comedy-01-2d-10s.mp4`)
