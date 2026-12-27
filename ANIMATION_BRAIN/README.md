# ANIMATION BRAIN

The shared backbone for every animation in this repository: Godot 2D/3D,
the browser vector engine and the hybrid film pipeline.

| File | Purpose |
|---|---|
| `ANIMATION_BIBLE.md` | The principles that make motion feel alive |
| `ACTION_SPEC_TEMPLATE.md` | Fill this before animating any action |
| `LIFELESSNESS_DIAGNOSTIC.md` | Symptom -> cause -> fix checklist |
| `REVIEW_PROTOCOL.md` | Preview -> critic -> user approval workflow |
| `REFERENCE_ANALYSIS_TEMPLATE.md` | Study a reference without copying its defects |
| `ROLES.md` | The five animation roles and what each owns |
| `PERFORMANCE_SYSTEM/` | Life, mechanics, face, coordination, secondary, design, scorecard |
| `MOTION_INTELLIGENCE/` | Planning, contacts, foot planting, balance, anticipation, follow-through, overlap, variation, validation |
| `MOTION_RECIPES/` | Designed sequences per action (idle, reach, turn, walk, surprise, talking, interaction) |
| `TEST_LAB/` | Benchmarks grouped by what they test |
| `INHERITED_SOURCES.md` | License-checked external skills/assets: what was copied, what was concepts-only, and why |
| `vendor/sceneagent/` | MIT skill: stylized scene contract, quality gates, starter kit |
| `vendor/claude-skills/` | MIT skill: web3d realism + performance measurement loop |
| `vendor/threejs-scenes-skill/` | ISC skill excerpts: renderer, noise, instancing, composer patterns |
| `PRODUCTION_INTELLIGENCE/SCENE_CONTRACT_AND_GATES.md` | Scene brief as checkable contract, anti-laziness clauses, deterministic hooks, gate checklist |
| `PRODUCTION_INTELLIGENCE/REALISM_PERFORMANCE_LOOP.md` | Bench → diff → A/B loop, smooth textures, draw-order/batching, baked-light phase |
| `PRODUCTION_INTELLIGENCE/CINEMATIC_VIDEO_LANGUAGE.md` | Fast-cut rhythm, shot sizes, close-ups/faces, camera angles for 30–60s films |
| `PRODUCTION_INTELLIGENCE/CAMERA_ANGLE_LIBRARY.md` | Preset catalog (angles.json): framing/move/cut specs, smart lead-room, auto-frame, physics lint |
| `templates/shot-list.template.json` | Per-film shot list schema + worked example (preset ids, subjects, gates) |
| `PRODUCTION_INTELLIGENCE/ACTION_CAMERA_MOVES.md` | Whip pans, impact frames, dolly-zoom, scenery-only motion blur, flash safety, tall reframing |
| `PRODUCTION_INTELLIGENCE/INSIDE_EXPLAINER_SYSTEM.md` | Cutaway/isolate/x-ray explainer films (inside brain, engine, AI core...) |
| `MOTION_INTELLIGENCE/TWO_BONE_IK_AND_FIXED_BONES.md` | Fixed bone lengths, distance-phased foot planting, layered idle clocks, lead/lag table |
| `vendor/stickman-action-film/` | MIT: cinematic stickman fight camera/action/sound system |
| `vendor/stickman-animation/` | MIT: vertical shorts camera director + composition/QA rules |
| `vendor/YTA/` | ISC: toon/ink shading + shot-by-shot staging-study format |
| `vendor/awesome-stickman-video/` | Apache-2.0: fixed-bone IK stickman rig + script formats |

## The loop for every animation

1. Read the bible.
2. Write the action spec (intention, emotion, keyposes, timing).
3. Implement one focused action.
4. Render a short preview into the project's `renders/` folder.
5. Run the lifelessness diagnostic on the actual frames: extract exactly ONE contact-sheet collage JPEG (grid of sampled frames), never individual frames.
6. Critic review (independent, read-only).
7. Present preview + findings, stop, wait for user approval.

## Project layout rule

- **Code and scenes stay in their project folder.**
- **Reusable assets live in `ASSETS_LIBRARY/`** (characters, audio, fonts, references).
- Projects reference the library; they do not copy it in.

This keeps each project lightweight and lets one asset serve Godot and browser engines.
