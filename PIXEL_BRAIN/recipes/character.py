from pixel_brain import Canvas, Palette

CHAR_PALETTE = Palette({
    "skin": "#f0c39f",
    "hair": "#4a2a12",
    "hoodie": "#c22a2e",
    "jeans": "#34558a",
    "shoe": "#c22a2e",
    "ink": "#1d1620",
    "white": "#f7f2e8",
    "mouth": "#7a2a2a",
})

EXPRESSIONS = {
    "happy": {"brow": 0, "mouth": "smile", "eye": 1.0},
    "sad": {"brow": 2, "mouth": "frown", "eye": 1.0},
    "surprised": {"brow": -2, "mouth": "open", "eye": 1.3},
}


def make_character(expression="happy", size=(56, 72)):
    c = Canvas(size[0], size[1], CHAR_PALETTE)
    e = EXPRESSIONS.get(expression, EXPRESSIONS["happy"])

    # Head block + hair.
    c.rect(12, 8, 32, 26, CHAR_PALETTE.rgba("skin"))
    c.rect(11, 5, 34, 7, CHAR_PALETTE.rgba("hair"))
    c.rect(11, 5, 6, 14, CHAR_PALETTE.rgba("hair"))
    c.rect(39, 5, 6, 14, CHAR_PALETTE.rgba("hair"))

    # Eyes.
    for ex in (20, 32):
        c.rect(ex, 20, 6, max(1, int(5 * e["eye"])), CHAR_PALETTE.rgba("white"))
        c.rect(ex + 2, 21, 2, max(1, int(3 * e["eye"])), CHAR_PALETTE.rgba("ink"))

    # Brows.
    by = 17 + e["brow"]
    c.rect(19, by, 8, 2, CHAR_PALETTE.rgba("ink"))
    c.rect(29, by, 8, 2, CHAR_PALETTE.rgba("ink"))

    # Mouth.
    if e["mouth"] == "smile":
        c.line([(24, 28), (28, 30), (32, 28)], CHAR_PALETTE.rgba("mouth"))
    elif e["mouth"] == "frown":
        c.line([(24, 30), (28, 28), (32, 30)], CHAR_PALETTE.rgba("mouth"))
    else:
        c.rect(26, 28, 6, 4, CHAR_PALETTE.rgba("mouth"))

    # Body.
    c.rect(18, 34, 20, 20, CHAR_PALETTE.rgba("hoodie"))
    c.rect(22, 36, 12, 16, (247, 242, 232, 255))

    # Arms + hands.
    c.rect(12, 36, 6, 18, CHAR_PALETTE.rgba("hoodie"))
    c.rect(38, 36, 6, 18, CHAR_PALETTE.rgba("hoodie"))
    c.rect(12, 52, 6, 8, CHAR_PALETTE.rgba("skin"))
    c.rect(38, 52, 6, 8, CHAR_PALETTE.rgba("skin"))

    # Legs + shoes.
    c.rect(20, 54, 7, 12, CHAR_PALETTE.rgba("jeans"))
    c.rect(29, 54, 7, 12, CHAR_PALETTE.rgba("jeans"))
    c.rect(19, 66, 9, 4, CHAR_PALETTE.rgba("shoe"))
    c.rect(28, 66, 9, 4, CHAR_PALETTE.rgba("shoe"))

    c.outline((29, 22, 32, 255))
    return c
