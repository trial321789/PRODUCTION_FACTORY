"""PIXEL BRAIN - core pixel-art engine (V1).

Layers, palette, primitives, outlines, dithering, seeded RNG, PNG export.
No AI, no GPU, deterministic.
"""

from __future__ import annotations

import random

from PIL import Image, ImageDraw


def hex_rgba(color: str, alpha: int = 255):
    c = color.lstrip("#")
    if len(c) == 3:
        c = "".join(ch * 2 for ch in c)
    return (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16), alpha)


class Palette:
    def __init__(self, colors=None):
        self.colors = dict(colors or {})

    def add(self, name, hex_color):
        self.colors[name] = hex_color
        return self

    def get(self, name, fallback="#ff00ff"):
        return self.colors.get(name, fallback)

    def rgba(self, name, alpha=255):
        return hex_rgba(self.get(name), alpha)


class Layer:
    def __init__(self, size):
        self.image = Image.new("RGBA", size, (0, 0, 0, 0))
        self.draw = ImageDraw.Draw(self.image)


class Canvas:
    def __init__(self, width, height, palette=None, seed=1):
        self.size = (width, height)
        self.palette = palette or Palette()
        self.layers = [Layer(self.size)]
        self.rng = random.Random(seed)

    def seed(self, value):
        self.rng = random.Random(value)
        return self

    @property
    def draw(self):
        return self.layers[-1].draw

    def new_layer(self):
        self.layers.append(Layer(self.size))
        return self

    def fill(self, color):
        self.draw.rectangle([0, 0, self.size[0], self.size[1]], fill=color)
        return self

    def rect(self, x, y, w, h, color, outline=None):
        self.draw.rectangle([x, y, x + w - 1, y + h - 1], fill=color, outline=outline)
        return self

    def ellipse(self, cx, cy, rx, ry, color, outline=None):
        self.draw.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=color, outline=outline)
        return self

    def polygon(self, points, color, outline=None):
        self.draw.polygon(points, fill=color, outline=outline)
        return self

    def line(self, points, color, width=1):
        self.draw.line(points, fill=color, width=width)
        return self

    def pixels(self, positions, color):
        for x, y in positions:
            self.draw.point((x, y), fill=color)
        return self

    def dither(self, x, y, w, h, color, step=2):
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                if (xx + yy) % step == 0:
                    self.draw.point((xx, yy), fill=color)
        return self

    def outline(self, color, width=1):
        """Outline the opaque pixels of the top layer."""
        img = self.layers[-1].image
        w, h = img.size
        px = img.load()
        solid = [(x, y) for y in range(h) for x in range(w) if px[x, y][3] > 0]
        edge = set()
        for x, y in solid:
            for dx in range(-width, width + 1):
                for dy in range(-width, width + 1):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < w and 0 <= ny < h and px[nx, ny][3] == 0:
                        edge.add((nx, ny))
        for x, y in edge:
            px[x, y] = color
        return self

    def flatten(self):
        out = Image.new("RGBA", self.size, (0, 0, 0, 0))
        for layer in self.layers:
            out = Image.alpha_composite(out, layer.image)
        return out

    def save(self, path, scale=1):
        img = self.flatten()
        if scale != 1:
            img = img.resize((img.width * scale, img.height * scale), Image.NEAREST)
        img.save(path)
        return path
