# EXTERNAL ANIMATION BRAIN

Merged animation knowledge from open-source sources, kept separate from our
own docs.

## Sources

### stickman-video-director
- Repository: https://github.com/doorlessai/stickman-video-director
- License: MIT (see `stickman-video-director/LICENSE`)
- Merged: `SKILL.md`, `references/` (120+ docs), `DESIGN.md`, `IMPLEMENTATION.md`, `evaluation-rubric.md`
- What it is: an agent skill for directing stickman videos (2D/3D-aware motion, styles, audio, production QA, review loops).
- The working clone lives in `LABS/stickman-video-director` (gitignored).

## Curriculum map - from basic to advanced, 2D and 3D

Use our own docs first; the external references go deeper per topic.

### Level 1 - Fundamentals (2D and 3D)
- `../ANIMATION_BIBLE.md` - principles: timing, spacing, arcs, weight, overlap, appeal.
- `../PERFORMANCE_SYSTEM/CHARACTER_LIFE.md` - always-alive layer.
- External: `references/getting-started.md`, `references/b3-semantic-motion.md`.

### Level 2 - Character construction
- `../PERFORMANCE_SYSTEM/BODY_MECHANICS.md`, `../PERFORMANCE_SYSTEM/FACIAL_ACTING.md`.
- External: `references/b6-character-binding.md`, `references/b6-puppet-api.md`, `references/b6-character-preflight.md`.

### Level 3 - 2D animation production
- `../MOTION_RECIPES/` (idle, reach, turn, walk, surprise, talking, interaction).
- External: `references/b4-picture-animation.md`, `references/b1-minimal-handdrawn.md`, `references/b2-colorful-handdrawn.md`, `references/rubber-hose.md`, `references/b7-pixel-theater.md`.

### Level 4 - 3D animation production
- `../MOTION_INTELLIGENCE/` (planning, contacts, planting, balance, anticipation, follow-through, overlap, variation, validation).
- `../../godot/3d/MOTION_LAB/README.md` - skinned characters + clips.
- `../PERFORMANCE_SYSTEM/PERFORMANCE_CONTROLLER.md`.
- External: `references/b6-motion-review.md`, `references/b6-code-runtime.md`.

### Level 5 - Acting and performance
- `../PERFORMANCE_SYSTEM/` (life, mechanics, face, coordination, secondary motion).
- External: `references/b-action-review.md`, `references/b5-character-explainer.md`, `references/b5-avatar-motion.md`.

### Level 6 - Direction, story and editing
- `../CONTENT_INTELLIGENCE/` (hook, script, storyboard, scene planner, retention).
- `../PRODUCTION_INTELLIGENCE/` (camera, shots, editing, workflow).
- External: `references/a1-a5-direction.md`, `references/narrative-blueprints.md`, `references/storyboard-template.md`, `references/b8-visual-quality-gates.md`.

### Level 7 - Styles
- External: `references/style-catalog.md`, `references/style-selection.md`, `references/b-style-profiles.json`, `references/historical-cartoon.md`, `references/amber-noir.md`, `references/prehistoric-dark-comedy.md`.

### Level 8 - Audio and sound design
- `../CONTENT_INTELLIGENCE/AUDIO_DESIGN.md`.
- External: `references/b-audio-library.md`, `references/b4-audio-direction.md`, `references/a-audio-timeline-and-review.md`, `references/music-sourcing-and-license.md`.

### Level 9 - Production, QC and delivery
- `../QUALITY_CONTROL/` scorecards, `../../PRODUCTION_FACTORY` workflow docs.
- External: `references/b5-production-gate.md`, `references/b5-visual-acceptance.md`, `references/autopilot-production-qa.md`, `references/b-delivery-completeness.md`, `references/b8-local-delivery.md`.

## Rules

- External docs are reference material, not our decisions. Our brain stays the authority.
- Check each source's license before using code or assets commercially.
- Do not copy a creator's script, character or exact scene.
