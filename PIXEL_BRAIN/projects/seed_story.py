"""30-second pixel story: "The Seed".

A boy finds a seed, plants it, a tree grows, a storm hits, the tree survives,
and years later it gives him shade.

Renders 900 frames at 180x320 -> upscaled 720x1280 -> FFmpeg.
Run: python PIXEL_BRAIN/projects/seed_story.py
"""

import math
import os
import sys

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, ROOT)

from recipes.character import walk_frames
from recipes.house import make_house

W, H = 180, 320
GROUND = 250
FPS = 30
DURATION = 30
FRAMES_DIR = os.path.join(ROOT, "FRAMES", "seed_story")


def lerp(a, b, u):
    return a + (b - a) * u


def mix(c1, c2, u):
    return tuple(round(lerp(c1[i], c2[i], u)) for i in range(3))


DAY = ((58, 38, 92), (150, 70, 110), (250, 190, 120))
STORM = ((18, 16, 32), (40, 34, 56), (72, 62, 82))
DAWN = ((40, 30, 70), (120, 60, 100), (240, 150, 120))
SUNSET = ((28, 18, 58), (110, 40, 80), (240, 120, 90))

KEYS = [(0, DAY), (13, DAY), (15, STORM), (19, STORM), (21, DAWN), (25, DAWN), (27, SUNSET), (30, SUNSET)]


def mood(t):
    for i in range(len(KEYS) - 1):
        t0, c0 = KEYS[i]
        t1, c1 = KEYS[i + 1]
        if t <= t1:
            u = (t - t0) / max(1e-6, t1 - t0)
            u = u * u * (3 - 2 * u)
            return tuple(mix(c0[j], c1[j], u) for j in range(3))
    return KEYS[-1][1]


def sky_image(t):
    top, mid, low = mood(t)
    strip = Image.new("RGBA", (1, H))
    d = ImageDraw.Draw(strip)
    for y in range(H):
        u = y / GROUND
        if u < 0.55:
            c = mix(top, mid, u / 0.55)
        else:
            c = mix(mid, low, (u - 0.55) / 0.45)
        d.point((0, y), fill=(*c, 255))
    return strip.resize((W, H), Image.NEAREST)


def storm_amount(t):
    if t < 14 or t > 20:
        return 0.0
    if t < 15:
        return (t - 14)
    if t > 19:
        return (20 - t)
    return 1.0


def tree_growth(t):
    if t < 8:
        return 0.0
    if t < 14:
        return (t - 8) / 6.0 * 0.45
    if t < 20:
        return 0.45
    if t < 28:
        return 0.45 + (t - 20) / 8.0 * 0.55
    return 1.0


def draw_tree(d, x, base_y, g, sway):
    if g <= 0.02:
        return
    trunk_h = 10 + 54 * g
    trunk_w = max(2, int(2 + 4 * g))
    d.rectangle([x - trunk_w // 2, base_y - trunk_h, x + trunk_w // 2, base_y], fill=(90, 58, 34, 255))
    d.rectangle([x - trunk_w // 2, base_y - trunk_h, x, base_y], fill=(66, 40, 22, 255))

    for i in range(5):
        a = -math.pi / 2 + (i - 2) * 0.5
        cx = x + math.cos(a) * (8 + 14 * g) + sway
        cy = base_y - trunk_h - 4 + math.sin(a) * (6 + 10 * g)
        r = 6 + 16 * g
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(62, 110, 56, 255))
    r = 9 + 20 * g
    d.ellipse([x - r + sway, base_y - trunk_h - r, x + r + sway, base_y - trunk_h + r * 0.6], fill=(78, 128, 64, 255))


def caption_text(t):
    spans = [
        (0, 5, "A tiny seed."),
        (5, 10, "He planted it."),
        (10, 14, "It grew."),
        (14, 20, "The storm came."),
        (20, 25, "It survived."),
        (25, 30, "And gave him shade."),
    ]
    for a, b, text in spans:
        if a <= t < b:
            return text, min(1.0, (t - a) / 0.4, (b - t) / 0.4)
    return "", 0.0


def main():
    os.makedirs(FRAMES_DIR, exist_ok=True)

    boy_frames = [f.flatten() for f in walk_frames("happy", 8, "retro")]
    house = make_house(3).flatten().resize((72, 66), Image.NEAREST)
    font = ImageFont.load_default()

    total = DURATION * FPS
    for frame in range(total):
        t = frame / FPS

        img = sky_image(t)
        d = ImageDraw.Draw(img)

        # Sun / moon.
        if t < 14:
            d.ellipse([126, 44, 154, 72], fill=(250, 235, 170, 255))
        elif t >= 21:
            if t < 26:
                d.ellipse([24, 50, 46, 72], fill=(235, 230, 200, 255))
            else:
                d.ellipse([126, 84, 158, 116], fill=(250, 220, 160, 255))

        # Stars in the dark moods.
        if t >= 19.5 and t < 27:
            for i in range(26):
                sx = (i * 53) % W
                sy = (i * 29) % 150
                if (i + frame // 10) % 3:
                    d.point((sx, sy), fill=(255, 250, 220, 255))

        # Drifting clouds.
        for i in range(4):
            cx = ((i * 61 + t * 4) % (W + 60)) - 30
            cy = 30 + i * 22
            col = (255, 255, 255, 90) if storm_amount(t) < 0.5 else (120, 120, 140, 160)
            d.rectangle([cx, cy, cx + 28 + i * 6, cy + 5], fill=col)
            d.rectangle([cx + 6, cy - 3, cx + 20 + i * 4, cy + 2], fill=col)

        # Birds.
        if t < 13:
            for b in range(3):
                bx = (t * 16 + b * 48) % (W + 20) - 10
                by = 66 + b * 12 + math.sin(t + b) * 2
                d.line([(bx - 3, by - 1), (bx, by)], fill=(40, 30, 50, 255))
                d.line([(bx, by), (bx + 3, by - 1)], fill=(40, 30, 50, 255))

        # Far hills.
        d.polygon([(0, GROUND), (0, 210), (40, 186), (80, 214), (120, 190), (160, 212), (180, 198), (180, GROUND)], fill=(64, 46, 84, 255))
        d.polygon([(0, GROUND), (0, 228), (50, 206), (100, 232), (150, 208), (180, 224), (180, GROUND)], fill=(48, 34, 66, 255))

        # Ground.
        d.rectangle([0, GROUND, W, H], fill=(72, 112, 62, 255))
        d.rectangle([0, GROUND, W, GROUND + 4], fill=(96, 140, 78, 255))

        # House.
        img.paste(house, (104, GROUND - 66), house)

        # Growing tree.
        sway = math.sin(t * 9.0) * 14.0 * storm_amount(t)
        draw_tree(d, 44, GROUND, tree_growth(t), sway)

        # Flowers after the storm.
        if t >= 24:
            for i in range(18):
                fx = (i * 23 + 9) % W
                fy = GROUND + 8 + (i * 7) % 40
                petal = [(238, 120, 150), (240, 200, 90), (200, 160, 240)][i % 3]
                d.line([(fx, fy), (fx, fy + 4)], fill=(50, 90, 46, 255))
                d.point((fx, fy), fill=(*petal, 255))

        # Sprout before the tree.
        if 8 <= t < 12:
            d.line([(44, GROUND), (44, GROUND - 6)], fill=(60, 120, 50, 255))
            d.rectangle([41, GROUND - 9, 44, GROUND - 6], fill=(90, 170, 80, 255))
            d.rectangle([44, GROUND - 8, 47, GROUND - 5], fill=(90, 170, 80, 255))

        # Boy.
        bx = 22 + min(t, 6) * 5
        walking = t < 6 or (14 < t < 20) or (20 <= t < 24)
        if 14 < t < 20:
            bx = 60 + (t - 14) * 8
        elif 20 <= t < 24:
            bx = 108 - (t - 20) * 12
        elif t >= 24:
            bx = 62
        frame_img = boy_frames[(frame // 4) % len(boy_frames)] if walking else boy_frames[0]
        img.paste(frame_img, (int(bx), GROUND - 72), frame_img)

        # Watering can + droplets.
        if 6 <= t < 10:
            d.rectangle([int(bx) + 26, GROUND - 58, int(bx) + 40, GROUND - 48], fill=(90, 110, 130, 255))
            d.line([(int(bx) + 40, GROUND - 55), (int(bx) + 50, GROUND - 62)], fill=(90, 110, 130, 255))
            for i in range(4):
                dy = (t * 90 + i * 12) % 26
                d.point((int(bx) + 50, GROUND - 62 + dy), fill=(120, 180, 230, 255))

        # Rain.
        sa = storm_amount(t)
        if sa > 0.01:
            for i in range(70):
                rx = (i * 37 + t * 26) % W
                ry = (i * 53 + t * 210) % H
                d.line([(rx, ry), (rx - 2, ry + 5)], fill=(160, 190, 230, int(160 * sa)))

        # Lightning flashes.
        if (16.35 < t < 16.5) or (18.25 < t < 18.35):
            img.paste(Image.new("RGBA", (W, H), (255, 255, 255, 120)), (0, 0), Image.new("RGBA", (W, H), (255, 255, 255, 120)))

        # Caption.
        text, alpha = caption_text(t)
        if text and alpha > 0.01:
            tw = d.textlength(text, font=font)
            d.text(((W - tw) / 2, 300), text, font=font, fill=(255, 245, 220, int(255 * alpha)))

        img.resize((720, 1280), Image.NEAREST).save(os.path.join(FRAMES_DIR, f"frame_{frame:04d}.png"))

    print(f"OK {total} frames -> {FRAMES_DIR}")


if __name__ == "__main__":
    main()
