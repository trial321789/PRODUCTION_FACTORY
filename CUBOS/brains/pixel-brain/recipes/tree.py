from pixel_brain import Canvas, Palette
from styles import style_palette

TREE_PALETTE = Palette({
    "trunk": "#5a3a22",
    "trunk_dark": "#3f2817",
    "leaf": "#3f7a3a",
    "leaf_light": "#5c9a4a",
    "leaf_dark": "#2a5228",
})


def make_tree(seed=7, size=(64, 84), style="retro"):
    pal = style_palette(TREE_PALETTE, style)
    c = Canvas(size[0], size[1], pal, seed)
    ground = size[1] - 4

    c.rect(size[0] // 2 - 3, ground - 30, 6, 30, pal.rgba("trunk"))
    c.rect(size[0] // 2 - 3, ground - 30, 2, 30, pal.rgba("trunk_dark"))

    for _ in range(10):
        rx = c.rng.randint(8, 18)
        ry = c.rng.randint(6, 12)
        cx = size[0] // 2 + c.rng.randint(-18, 18)
        cy = ground - 40 - c.rng.randint(0, 26)
        col = ["leaf", "leaf_light", "leaf_dark"][c.rng.randint(0, 2)]
        c.ellipse(cx, cy, rx, ry, pal.rgba(col))

    c.outline((26, 18, 24, 255))
    return c
