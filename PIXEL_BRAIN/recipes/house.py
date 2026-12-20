from pixel_brain import Canvas, Palette

HOUSE_PALETTE = Palette({
    "wall": "#d9b38c",
    "wall_dark": "#b48a62",
    "roof": "#7a3b33",
    "roof_dark": "#5a2a24",
    "door": "#5a3a22",
    "window": "#ffe28a",
})


def make_house(seed=3, size=(96, 88)):
    c = Canvas(size[0], size[1], HOUSE_PALETTE, seed)

    c.rect(16, 36, 64, 48, HOUSE_PALETTE.rgba("wall"))
    c.rect(16, 36, 64, 6, HOUSE_PALETTE.rgba("wall_dark"))

    c.polygon([(8, 38), (48, 8), (88, 38)], HOUSE_PALETTE.rgba("roof"))
    c.polygon([(8, 38), (48, 8), (48, 38)], HOUSE_PALETTE.rgba("roof_dark"))

    c.rect(40, 56, 16, 28, HOUSE_PALETTE.rgba("door"))
    c.rect(52, 70, 2, 2, (255, 220, 120, 255))

    for wx in (24, 64):
        c.rect(wx, 48, 14, 12, HOUSE_PALETTE.rgba("window"))
        c.rect(wx, 48, 14, 2, HOUSE_PALETTE.rgba("wall_dark"))
        c.line([(wx + 7, 48), (wx + 7, 60)], HOUSE_PALETTE.rgba("wall_dark"))

    c.rect(66, 14, 8, 16, HOUSE_PALETTE.rgba("roof_dark"))
    c.outline((30, 20, 30, 255))
    return c
