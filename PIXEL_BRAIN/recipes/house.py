from pixel_brain import Canvas, Palette
from styles import style_palette

HOUSE_PALETTE = Palette({
    "wall": "#d9b38c",
    "wall_dark": "#b48a62",
    "roof": "#7a3b33",
    "roof_dark": "#5a2a24",
    "door": "#5a3a22",
    "window": "#ffe28a",
})


def make_house(seed=3, size=(96, 88), style="retro"):
    pal = style_palette(HOUSE_PALETTE, style)
    c = Canvas(size[0], size[1], pal, seed)

    c.rect(16, 36, 64, 48, pal.rgba("wall"))
    c.rect(16, 36, 64, 6, pal.rgba("wall_dark"))

    c.polygon([(8, 38), (48, 8), (88, 38)], pal.rgba("roof"))
    c.polygon([(8, 38), (48, 8), (48, 38)], pal.rgba("roof_dark"))

    c.rect(40, 56, 16, 28, pal.rgba("door"))
    c.rect(52, 70, 2, 2, (255, 220, 120, 255))

    for wx in (24, 64):
        c.rect(wx, 48, 14, 12, pal.rgba("window"))
        c.rect(wx, 48, 14, 2, pal.rgba("wall_dark"))
        c.line([(wx + 7, 48), (wx + 7, 60)], pal.rgba("wall_dark"))

    c.rect(66, 14, 8, 16, pal.rgba("roof_dark"))
    c.outline((30, 20, 30, 255))
    return c
