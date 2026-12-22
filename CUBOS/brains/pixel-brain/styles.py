from pixel_brain import Palette

# Style profiles override palette entries. Generators never change.
STYLES = {
    "retro": {},
    "synthwave": {
        "leaf": "#7a3f8a", "leaf_light": "#b05fc0", "leaf_dark": "#4a2458",
        "trunk": "#3a2246", "trunk_dark": "#241428",
        "wall": "#3d2a5c", "wall_dark": "#2a1b42", "roof": "#c23a6e", "roof_dark": "#8a2450",
        "door": "#2a1b42", "window": "#7ef0ff",
        "skin": "#e8a0b8", "hair": "#2a1538", "hoodie": "#c23a8a", "jeans": "#2a3a6a",
        "shoe": "#c23a8a", "ink": "#120a18", "white": "#f0e8ff", "mouth": "#8a2a5a",
    },
    "cozy": {
        "leaf": "#6f8f4a", "leaf_light": "#93b060", "leaf_dark": "#4f6b34",
        "trunk": "#6b4a2e", "trunk_dark": "#4a3018",
        "wall": "#f0d8b0", "wall_dark": "#d4b488", "roof": "#a8553f", "roof_dark": "#7a3a28",
        "door": "#7a4a2a", "window": "#ffe9a8",
        "skin": "#f5cba8", "hair": "#5a3a1e", "hoodie": "#d8603a", "jeans": "#5a7a9a",
        "shoe": "#8a4a2a", "ink": "#2a1e18", "white": "#fff8ee", "mouth": "#8a3a2a",
    },
}


def style_palette(base: Palette, style: str) -> Palette:
    p = Palette(dict(base.colors))
    for key, value in STYLES.get(style, {}).items():
        p.add(key, value)
    return p
