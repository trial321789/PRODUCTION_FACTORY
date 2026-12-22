# SCENE DIRECTOR

Structured, deterministic stickman video production. No generative AI needed
at render time: the script is data, the character is procedural, the animation
comes from an action library.

## Pipeline

```
JSON script -> director -> action library -> stickman rig -> Godot render -> FFmpeg
```

## Scene format

```json
{
  "title": "The Procrastinator",
  "fps": 30,
  "resolution": [720, 1280],
  "scenes": [
    {
      "duration": 3.5,
      "action": "notice_right",
      "emotion": "neutral",
      "caption": "Just five more minutes.",
      "camera": "medium"
    }
  ]
}
```

## Fields

| Field | Values |
|---|---|
| `duration` | seconds (used only when `duration_lock` is true) |
| `duration_lock` | true = keep `duration` exactly; default false |
| `action` | idle, notice_right, reach, surprise, shrug, laugh, point, jump, walk |
| `emotion` | neutral, happy, sad, angry, surprised, confused, excited, laugh |
| `caption` | one short line |
| `camera` | wide, medium, close, low |
| `beat` | optional override: hook, explain, action, reaction, emotional, payoff |
| `pacing` | optional hint: fast, slow, hold |

The compiler writes `camera_cut_at`, `camera_after` and a `pacing` block
(category, narration seconds, natural beat, locked) into the compiled scene.
Durations come from `scripts/pacing.gd`: the action's natural beat or the
measured narration, whichever is longer, scaled per category.

## Rules

- One scene = one idea.
- Actions include their own anticipation and recovery.
- The life layer (breath, blink, weight) always runs underneath.
- The director blends scenes over 0.3 s.
- Renders go to `<project>/renders/`; one collage JPEG max.

## Extension path

- More actions in `action_library.gd`.
- More environments and props from `ASSETS_LIBRARY/`.
- A 2D renderer can consume the same JSON later.
