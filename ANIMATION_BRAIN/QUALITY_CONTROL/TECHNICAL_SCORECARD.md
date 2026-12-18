# TECHNICAL SCORECARD

| # | Criterion | 1 | 3 | 5 |
|---|---|---|---|---|
| 1 | Frame consistency | glitches | minor | clean |
| 2 | Audio synchronization | out of sync | close | exact |
| 3 | Caption readability | unreadable | okay | clear and safe |
| 4 | Rendering reliability | crashes | retries | one clean run |
| 5 | Performance / memory | heavy | okay | light on 8 GB / UHD 730 |

## Evidence to collect

- Video duration, resolution, FPS, codecs.
- Audio stream present, loudness.
- Render time and file size.
- Any script errors from the Godot log.

## Pass rules

- No script errors in the final render.
- Duration matches the plan (+/- 0.1 s).
- Captions inside the safe area.

## Notes

```
Weakest: ...
Evidence: ...
Fix: ...
```
