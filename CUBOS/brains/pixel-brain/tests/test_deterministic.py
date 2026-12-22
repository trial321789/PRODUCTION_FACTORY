import hashlib
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from recipes.character import make_character
from recipes.tree import make_tree


def digest(canvas):
    return hashlib.sha256(canvas.flatten().tobytes()).hexdigest()


a = digest(make_tree(7))
b = digest(make_tree(7))
c = digest(make_tree(8))
assert a == b, "same seed must produce identical output"
assert a != c, "different seed must produce different output"

x = digest(make_character("happy"))
y = digest(make_character("happy"))
assert x == y, "character generation must be deterministic"

print("PASS deterministic", a[:12])
