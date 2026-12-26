# AGENTS.md - Production Factory

Central instructions for any agent working in this repository.

## Read first

<<<<<<< HEAD
1. `CUBOS/brains/animation-brain/ANIMATION_BIBLE.md` - animation standards.
2. `CUBOS/brains/animation-brain/REVIEW_PROTOCOL.md` - mandatory review workflow.
3. `CUBOS/brains/animation-brain/LIFELESSNESS_DIAGNOSTIC.md` - robotic-motion checklist.
=======
1. `ANIMATION_BRAIN/ANIMATION_BIBLE.md` - animation standards.
2. `ANIMATION_BRAIN/REVIEW_PROTOCOL.md` - mandatory review workflow.
3. `ANIMATION_BRAIN/LIFELESSNESS_DIAGNOSTIC.md` - robotic-motion checklist.
>>>>>>> fb8208b

## Stack

- Godot 4.8 (GL Compatibility), **GDScript**. Do not convert projects to C#/.NET unless the user explicitly asks.
- Browser engines: vanilla HTML/CSS/JS (Canvas 2D, Three.js, PixiJS, GSAP).
- Hardware target: Intel i5-12400, 8 GB RAM, Intel UHD 730, Windows 10. Keep it light.

## Rules

- Never replace `project.godot`, existing scenes or scripts wholesale. Inspect, then make focused changes.
- An animation is not done because the code runs. Render a preview and inspect it.
- Never claim a visual result you did not see in a rendered frame or video.
<<<<<<< HEAD
- Renders/exports are local only — do not commit render media (regenerable via `?frame=N` capture). At most ONE review JPEG collage per project.
- Reusable assets go in `CUBOS/assets/library/`, never copied into a project. CUBOS/ is the main timeline; `branches/` holds experiments and older stories.
=======
- Renders go inside the project that made them: `<project>/renders/`.
- Keep video output there (`.mp4` / `.avi`) plus at most ONE review JPEG: a contact-sheet collage of sampled frames. No individual frame images.
- Reusable assets go in `ASSETS_LIBRARY/`, never copied into a project.
>>>>>>> fb8208b
- One feature at a time. Preview -> critic review -> user approval -> next.
- The user must approve before a final render.
