import os
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from recipes.character import make_character, walk_frames
from recipes.house import make_house
from recipes.tree import make_tree

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ASSETS")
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

    # ---- walk cycle: sprite sheet + animated GIF ----
    frames = walk_frames("happy", 8, "retro")
    fw, fh = frames[0].size

    walk_sheet = Image.new("RGBA", (fw * len(frames), fh), (0, 0, 0, 0))
    for i, frame in enumerate(frames):
        walk_sheet.paste(frame.flatten(), (i * fw, 0))
    walk_sheet = walk_sheet.resize((walk_sheet.width * SCALE, walk_sheet.height * SCALE), Image.NEAREST)
    walk_sheet.save(os.path.join(OUT, "walk_sheet.png"))

    gif_frames = [f.flatten().resize((fw * SCALE, fh * SCALE), Image.NEAREST) for f in frames]
    gif_frames[0].save(
        os.path.join(OUT, "walk.gif"),
        save_all=True,
        append_images=gif_frames[1:],
        duration=100,
        loop=0,
    )

    # ---- style profiles ----
    styles = ["retro", "synthwave", "cozy"]
    row = Image.new("RGBA", ((56 + 8) * len(styles) + 8, 72 + 8), (43, 33, 64, 255))
    for i, style in enumerate(styles):
        ch = make_character("happy", style=style).flatten()
        row.alpha_composite(ch, (8 + i * (56 + 8), 4))
    row = row.resize((row.width * SCALE, row.height * SCALE), Image.NEAREST)
    row.save(os.path.join(OUT, "style_sheet.png"))

    print(f"OK {len(assets)} assets + walk sheet + gif + style sheet -> {OUT}")


if __name__ == "__main__":
    main()
