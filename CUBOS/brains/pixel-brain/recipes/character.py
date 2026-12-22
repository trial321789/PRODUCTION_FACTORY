import math

from pixel_brain import Canvas, Palette
from styles import style_palette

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


def make_character(expression="happy", size=(56, 72), style="retro", pose=None):
    pal = style_palette(CHAR_PALETTE, style)
    c = Canvas(size[0], size[1], pal)
    e = EXPRESSIONS.get(expression, EXPRESSIONS["happy"])
    p = pose or {}

    bob = int(p.get("bob", 0))

    # Head block + hair.
    c.rect(12, 8 - bob, 32, 26, pal.rgba("skin"))
    c.rect(11, 5 - bob, 34, 7, pal.rgba("hair"))
    c.rect(11, 5 - bob, 6, 14, pal.rgba("hair"))
    c.rect(39, 5 - bob, 6, 14, pal.rgba("hair"))

    # Eyes.
    for ex in (20, 32):
        c.rect(ex, 20 - bob, 6, max(1, int(5 * e["eye"])), pal.rgba("white"))
        c.rect(ex + 2, 21 - bob, 2, max(1, int(3 * e["eye"])), pal.rgba("ink"))

    # Brows.
    by = 17 + e["brow"] - bob
    c.rect(19, by, 8, 2, pal.rgba("ink"))
    c.rect(29, by, 8, 2, pal.rgba("ink"))

    # Mouth.
    my = -bob
    if e["mouth"] == "smile":
        c.line([(24, 28 + my), (28, 30 + my), (32, 28 + my)], pal.rgba("mouth"))
    elif e["mouth"] == "frown":
        c.line([(24, 30 + my), (28, 28 + my), (32, 30 + my)], pal.rgba("mouth"))
    else:
        c.rect(26, 28 + my, 6, 4, pal.rgba("mouth"))

    # Body.
    c.rect(18, 34 - bob, 20, 20, pal.rgba("hoodie"))
    c.rect(22, 36 - bob, 12, 16, (247, 242, 232, 255))

    # Arms + hands (swing).
    arm_l = int(p.get("arm_l", 0))
    arm_r = int(p.get("arm_r", 0))
    c.rect(12, 36 - bob + arm_l, 6, 18, pal.rgba("hoodie"))
    c.rect(38, 36 - bob + arm_r, 6, 18, pal.rgba("hoodie"))
    c.rect(12, 52 - bob + arm_l, 6, 8, pal.rgba("skin"))
    c.rect(38, 52 - bob + arm_r, 6, 8, pal.rgba("skin"))

    # Legs + shoes (stride + lift).
    leg_l = int(p.get("leg_l", 0))
    leg_r = int(p.get("leg_r", 0))
    lift_l = int(p.get("lift_l", 0))
    lift_r = int(p.get("lift_r", 0))
    c.rect(20 + leg_l, 54 - bob, 7, 12 - lift_l, pal.rgba("jeans"))
    c.rect(29 + leg_r, 54 - bob, 7, 12 - lift_r, pal.rgba("jeans"))
    c.rect(19 + leg_l, 66 - bob - lift_l, 9, 4, pal.rgba("shoe"))
    c.rect(28 + leg_r, 66 - bob - lift_r, 9, 4, pal.rgba("shoe"))

    c.outline((29, 22, 32, 255))
    return c


def walk_frames(expression="happy", frames=8, style="retro"):
    out = []
    for i in range(frames):
        ph = math.tau * i / frames
        swing = math.sin(ph)
        pose = {
            "leg_l": round(swing * 5),
            "leg_r": round(-swing * 5),
            "lift_l": 3 if swing > 0.5 else 0,
            "lift_r": 3 if swing < -0.5 else 0,
            "arm_l": round(-swing * 3),
            "arm_r": round(swing * 3),
            "bob": 1 if abs(swing) > 0.7 else 0,
        }
        out.append(make_character(expression, style=style, pose=pose))
    return out
