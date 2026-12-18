# ASSET PLANNER

List everything before building anything.

## Categories

| Type | Where it lives |
|---|---|
| Characters (2D parts, 3D rig) | `ASSETS_LIBRARY/characters/` |
| Environments | `ASSETS_LIBRARY/environments/` |
| Props / metaphors | `ASSETS_LIBRARY/props/` |
| Audio | `ASSETS_LIBRARY/audio/` |
| Fonts / textures | `ASSETS_LIBRARY/fonts`, `textures` |

## Asset sheet

```
ASSET:
TYPE:
USED IN SCENES:
NEW / REUSED:
SOURCE OR AUTHOR:
LICENSE:
ESTIMATED COST (low / medium / high):
```

## Library V1 contents (implemented)

- **Characters:** config-driven colors, head scale, eye scale, hat style (cap / top / none). Example configs: `worker_01.json`, `worker_02.json`.
- **Environments:** studio, bedroom, office, school, hospital, street, park, shop, factory, lab, abstract.
- **Props:** lamp, plant, crate, desk, phone, clock, book, bed, tasks, chair, computer, money, car, wrench, cup, ball.

## Rules

- Reuse before creating.
- Name clearly: `prop_clock_v01`, `char_stickman_v01`.
- Never copy a library asset into a project folder.
- Big files stay local (or Git LFS), not in the normal repo history.
- Build a metaphor once, reuse it in every video.
