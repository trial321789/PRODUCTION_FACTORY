# One-off: build ONLY the chibi Firefighter NPC (user request).
# Reuses build_npcs.py definitions; does not rebuild the other 49.
import os

HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, "build_npcs.py"), encoding="utf-8").read()
cut = src.index("\nfor (name, sk, hr, top, bot, shoe, acc, pose, bulk, hs) in NPCS:")
ns = {"__name__": "__main__", "__file__": os.path.join(HERE, "build_npcs.py")}
exec(src[:cut], ns)

entry = [e for e in ns["NPCS"] if e[0] == "Firefighter"][0]
name, sk, hr, top, bot, shoe, acc, pose, bulk, hs = entry
ns["human"](name, sk, hr, top, bot, shoe, acc=acc, bulk=bulk, hair_style=hs, robe=None)
print("ONE DONE", name)
