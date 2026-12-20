# PIXEL BRAIN

Procedural pixel-art asset and scene engine (Python + Pillow).

## Folder roles

| Folder | Contents |
|---|---|
| `OUTPUT/` | **Renders only** - the final video (`.mp4`) |
| `ASSETS/` | Generated assets - PNGs, sprite sheets, GIFs, style sheets |
| `FRAMES/` | Intermediate frame sequences (PNG) used to build videos |
| `recipes/` | Generators: tree, house, character |
| `composer/` | Layered scene builder with parallax camera |

## Run

```powershell
python PIXEL_BRAIN\main.py                 # assets -> ASSETS/
python PIXEL_BRAIN\composer\demo_scene.py  # frames -> FRAMES/
ffmpeg -framerate 30 -i "PIXEL_BRAIN\FRAMES\scene_frames\frame_%04d.png" `
  -c:v libx264 -crf 18 -pix_fmt yuv420p "PIXEL_BRAIN\OUTPUT\pixel_scene.mp4"
```
