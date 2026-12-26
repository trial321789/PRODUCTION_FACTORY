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
