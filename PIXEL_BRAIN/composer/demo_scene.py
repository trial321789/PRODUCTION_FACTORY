import os
import sys

from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, ROOT)

from composer.scene_builder import Scene
from recipes.character import walk_frames
from recipes.house import make_house
from recipes.tree import make_tree

OUT = os.path.join(ROOT, "OUTPUT", "scene_frames")
W, H = 180, 320


def _lerp(a, b, u):
    return tuple(round(a[i] + (b[i] - a[i]) * u) for i in range(3))


def _sky():
    img = Image.new("RGBA", (W, H))
    d = ImageDraw.Draw(img)
    top, mid, low, warm = (40, 24, 62), (110, 44, 88), (220, 110, 96), (250, 180, 110)
    for y in range(H):
        u = y / (H * 0.75)
        if u < 0.5:
            c = _lerp(top, mid, u * 2)
        elif u < 0.8:
            c = _lerp(mid, low, (u - 0.5) / 0.3)
        elif u < 1.0:
            c = _lerp(low, warm, (u - 0.8) / 0.2)
        else:
            c = warm
        d.line([(0, y), (W, y)], fill=(*c, 255))
    return img


def _mountains():
    img = Image.new("RGBA", (W, 120))
    d = ImageDraw.Draw(img)
    d.polygon([(0, 120), (0, 70), (30, 40), (60, 72), (90, 34), (130, 74), (160, 44), (180, 66), (180, 120)], fill=(70, 40, 70, 255))
    d.polygon([(0, 120), (0, 92), (40, 64), (80, 96), (120, 60), (160, 90), (180, 74), (180, 120)], fill=(44, 26, 50, 255))
    return img


def _foreground():
    img = Image.new("RGBA", (W, 40))
    d = ImageDraw.Draw(img)
    d.rectangle([0, 16, W, 40], fill=(24, 12, 30, 255))
    for i in range(30):
        x = (i * 13) % W
        d.line([(x, 16), (x - 2, 8)], fill=(24, 12, 30, 255), width=1)
        d.line([(x, 16), (x + 2, 9)], fill=(24, 12, 30, 255), width=1)
    return img


def main():
    os.makedirs(OUT, exist_ok=True)

    scene = Scene(W, H)
    scene.add("sky", _sky(), depth=0.05)
    scene.add("mountains", _mountains(), x=0, y=160, depth=0.15)

    sun = Image.new("RGBA", (64, 64))
    ImageDraw.Draw(sun).ellipse([8, 8, 56, 56], fill=(250, 235, 170, 255))
    scene.add("sun", sun, x=118, y=44, depth=0.08)

    for i, x in enumerate((14, 118, 62)):
        scene.add(f"tree_{i}", make_tree(7 + i * 5).flatten(), x=x, y=196, depth=0.35 + i * 0.05)

    scene.add("house", make_house(3).flatten(), x=16, y=206, depth=0.55)

    frames = [f.flatten() for f in walk_frames("happy", 8, "retro")]
    scene.add("foreground", _foreground(), x=0, y=284, depth=1.4)
    scene.add("actor", frames[0], x=74, y=232, depth=1.0)

    total = 120
    for i in range(total):
        t = i / 30.0
        scene.set_image("actor", frames[int(t * 8) % len(frames)])
        frame = scene.render(camera_x=t * 10.0)
        frame.resize((720, 1280), Image.NEAREST).save(os.path.join(OUT, f"frame_{i:04d}.png"))

    print(f"OK {total} frames -> {OUT}")


if __name__ == "__main__":
    main()
