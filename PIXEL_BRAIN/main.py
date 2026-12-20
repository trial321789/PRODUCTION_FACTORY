import os
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from recipes.character import make_character
from recipes.house import make_house
from recipes.tree import make_tree

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "OUTPUT")
SCALE = 4


def main():
    os.makedirs(OUT, exist_ok=True)

    assets = {
        "tree_01.png": make_tree(7),
        "tree_02.png": make_tree(21),
        "house_01.png": make_house(3),
        "char_happy.png": make_character("happy"),
        "char_sad.png": make_character("sad"),
        "char_surprised.png": make_character("surprised"),
    }

    tiles = []
    for name, canvas in assets.items():
        canvas.save(os.path.join(OUT, name), scale=SCALE)
        tiles.append(canvas.flatten().resize((canvas.size[0] * SCALE, canvas.size[1] * SCALE), Image.NEAREST))

    pad = 12
    width = sum(t.width for t in tiles) + pad * (len(tiles) + 1)
    height = max(t.height for t in tiles) + pad * 2
    sheet = Image.new("RGBA", (width, height), (43, 33, 64, 255))
    x = pad
    for tile in tiles:
        sheet.alpha_composite(tile, (x, pad))
        x += tile.width + pad
    sheet.save(os.path.join(OUT, "contact_sheet.png"))

    print(f"OK {len(assets)} assets -> {OUT}")


if __name__ == "__main__":
    main()
