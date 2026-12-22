# ACTION DESCRIPTION SYSTEM (ADS)

The script never controls body-part coordinates. It describes **what is
happening**; the renderer translates that into mechanics, face, timing and
camera.

```
story JSON (ADS) -> action library -> body mechanics / face / camera -> render
```

## Beat schema

```json
{
  "duration": 2.0,
  "action": "clean_wipe",
  "emotion": "frustrated",
  "caption": "Clean! Clean! Clean!",
  "shout": "",
  "move_x": 95,
  "prop": "mop",
  "mess": 0.55,
  "room": "living",
  "shot": "medium",
  "guest": false
}
```

| Field | Meaning | Translated to |
|---|---|---|
| `duration` | beat length (s) | timeline |
| `action` | intent name | pose tracks, gestures, gait |
| `emotion` | feeling | face channels + posture |
| `caption` | spoken/subtitle line | subtitle + TTS |
| `shout` | big title text | title overlay |
| `move_x` | where the character travels | target position, damped |
| `prop` | object used | in-hand prop drawing |
| `mess` | mess amount 0-1 | pile/papers scale |
| `room` | environment | set drawing |
| `shot` | camera language | zoom + focus |
| `guest` | second character present | guest figure |

## Rules

- One beat = one idea.
- Intensity is implied by action + emotion; add `intensity` only if needed.
- The renderer owns mechanics; the story owns intent.
- Unknown actions fall back to idle; unknown emotions to neutral.
- Every beat must be renderable with or without AI - the pipeline is
  deterministic.

## Extending

- New action: add to `action_library.gd`.
- New emotion: add to the face/pose presets.
- New shot: add to the camera preset table.
- New room/prop: add to the stage library.
- The story JSON stays the same format across formats and engines.
