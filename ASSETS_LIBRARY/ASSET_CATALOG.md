# Asset Catalog — collected GLB assets

No animation work in this pass. Canonical assets live here; project runtime copies (when needed) live under `three-js/3d/public/` and must not replace these originals.

## Original factory-made GLB assets

| Asset | Builder / source | License/owner | Animation data |
|---|---|---|---|
| `characters3d/tn-girl/TnGirl.glb` | `characters3d/tn-girl/build_tn_girl.py` (Blender) | Factory-made | Walk |
| `characters3d/stickman-archer/models/StickmanArcher.glb` | `characters3d/stickman-archer/tools/build_archer.py` | Factory-made; see local LICENSE | Idle, Walk, Run, Jump |
| `characters3d/bighead/` | Three.js procedural characters | Factory-made code asset | JS-driven poses/expressions |
| `characters3d/fun-pack/HotdogMan.glb` | `characters3d/fun-pack/build_fun_pack.py` (Blender) | Factory-made, fun/comedy style | Static mesh |
| `characters3d/fun-pack/CarrotMan.glb` | same builder | Factory-made | Static mesh |
| `characters3d/fun-pack/RobotKid.glb` | same builder | Factory-made | Static mesh |
| `characters3d/world-pack/VillageHut.glb` | `characters3d/world-pack/build_world_pack.py` (Blender) | Factory-made | Static mesh |
| `characters3d/world-pack/TempleGopuram.glb` | same builder | Factory-made | Static mesh |
| `characters3d/world-pack/CityBuilding.glb` | same builder | Factory-made | Static mesh |
| `characters3d/world-pack/Rocket.glb` | same builder | Factory-made | Static mesh |
| `characters3d/world-pack/WorldGlobe.glb` | same builder | Factory-made | Static mesh |

## Situation packs in the GLB gallery (`three-js/3d/asset-preview.html`, 557 assets)
Batch 2 (★NEW now): 50 rigged NPCs (`world-pack/build_npcs.py` → `npcs/`, role outfits/accessories, armature) in PEOPLE pack + 110 static assets (`world-pack/build_batch2.py` → `batch2/`: 37 interiors, 20 underground, 12 waterfront, 16 transit, 15 parks, 10 rooftop) in CITY pack. Delivered as GLB (VRM export would need the Blender VRM addon; rigs use standard bone names).
CITY-LIST batch (`world-pack/build_city_list.py`): 200 UNIQUE named assets from the city list (48 buildings/diner/pawn/gas/fire-station…, 25 vehicles, 42 street props, 13 nature, 22 infrastructure, 19 market, 11 rooftop/alley, 12 signage packs, 9 modular) in `world-pack/city-list/`, copied to preview as `city_<name>.glb`. ★ NEW BUILDS currently = this 200 batch. (The earlier 454 seeded near-duplicate variants were removed at user request.)
Base-city batch (`world-pack/build_base_city.py`, factory, ★NEW now): RoadCrossing, ApartmentBlock, OfficeTower, BankBuilding, CityPark, BusShelter, FireHydrant, StopSign, CityMapBoard, CityBlockMap (assembled diorama). Plain normal city only — cat/evil/apocalypse variants are later add-on packs on this base.
Menu order: 1 People · 2 Village · 3 Town · 4 City · 5 World · 6 Universe · ALL ASSETS · **★ NEW BUILDS** (last row under ALL — shows only the latest batch, flagged `isNew` in `assetPreview.js` and badged ★NEW; clear those flags next build so NEW shows only that build). Latest batch (+60): 39 CC0 picks (9 KayQuer people; village pumpkin/fence/berries/jam/produce; town café floor/wall/clock/delivery/belt/signs; city engineer/brick/floor/belts/supply; dungeon pot/walls/doorway; space cactus/tiles) + 21 factory assets from `world-pack/build_more3_pack.py` (HayCart, Bridge, Fountain, Bench, FlowerStall, TrafficLight, Billboard, ParkingMeter, PhoneBooth, CastleTower, Cauldron, WizardHat, DragonEgg, Campfire, Crystal, UFO, LunarFlag, AlienEggs, Telescope, SpaceTent, MoonRock).
Second batch (`world-pack/build_more_pack.py` + more Pocket Hearth CC0 picks): VillageWell, BananaMan, IceCreamCart, Satellite, HotAirBalloon (factory) + chicken/pumpkin/bush/tiles, café cakes/espresso/counter/boba/pancakes, cyberpunk hoverbike/crates/lantern/runner/civ/balcony, dungeon knight/chest/slime/torch/mushroom/sword/banner/potion, space airlock/pad/marine/mech/hopper/mesa.
Third batch (`world-pack/build_more2_pack.py` + remaining CC0 picks): CityBus, VillageShrine, AlienPlant (factory) + 9 more KayQuer people, village crates/fence/big pumpkin, café cupcake/donut/latte/plant/window, cyberpunk toxic barrel/ramen blade/shutter/jackal/kerb/brick window, dungeon barrel/candles/coins/door/mossy floor/skull, space interceptor/base light/turret/cargo/crater/rock/repair bot.
City bundle (`world-pack/build_city_pack.py`, factory): GiantCatStatue (landmark hero), RoadTile, SidewalkSlab, ShopFront, ParkingLot, RooftopGarden — merged into CITY pack (now 36). Humans frozen (no new human characters); ★ NEW BUILDS cleaned to this batch only (6).
1. PEOPLE — factory TN girl + fun pack + KayQuer CC0 people
2. VILLAGE — Pocket Hearth cozy-farm CC0 (coop, fence, market stall, scarecrow, barrow, farmer woman…) + factory VillageHut
3. TOWN — Pocket Hearth café/cyberpunk CC0 (table, chair, lamp, noodle stall, taxi, barista) + factory TempleGopuram
4. CITY — Pocket Hearth cyberpunk CC0 (street lamp, neon cat, vending, drone, shop, road) + factory CityBuilding
5. WORLD — Pocket Hearth dungeon/factory CC0 (flagstone, gear, tree, picker bot) + factory WorldGlobe
6. UNIVERSE — Pocket Hearth space CC0 (astronaut, rover, base dome, crystal, hover bike) + factory Rocket

## Collected external packs

### KayQuer low-poly characters
- Canonical folder: `characters3d/external/kayquer-characters/`
- License file: includes CC0 text (`LICENSE`)
- Contents: 55 rigged animated GLB people
- Useful shortlist:
  - `models/co_driver_fiona.glb` — woman
  - `models/co_driver_ines.glb` — woman
  - `models/co_driver_lucia.glb` — woman
  - `models/crowd_mechanic_woman_orange_overalls.glb` — woman worker
  - `models/crowd_mechanic_man_navy_overalls.glb` — man worker (currently used as boyfriend runtime copy)
  - `models/crowd_spectator_man_blue_tshirt.glb` — man
  - `models/crowd_spectator_woman_pink_tshirt.glb` — woman

### Pocket Hearth free models
- Canonical folder: `characters3d/external/pocket-hearth-props/`
- License file: includes CC0 text (`LICENSE`)
- Contents: 118 GLB props/models
- Useful shortlist:
  - `models/cafe/table_round.glb`
  - `models/cafe/chair_cafe.glb`
  - `models/cafe/lamp_pendant.glb`
  - `models/cozy-farm/tile_grass.glb`
  - `models/cozy-farm/tree_apple.glb`
  - `models/cozy-farm/watering_can.glb`
  - `models/cyberpunk/street_lamp.glb`
  - `models/dungeon/floor_flagstone.glb`

### Avatar Stage tools
- Canonical folder: `tools/avatar-stage/`
- License: MIT (`tools/avatar-stage/LICENSE`)
- Bundled CC0 example model: `tools/avatar-stage/demo/public/models/demo-avatar.glb` (Quaternius Animated Human; see bundled `MODEL_LICENSE.md`)

## Runtime copies currently used by the pond scene
- `three-js/3d/public/tn-girl.glb` — copy of `characters3d/tn-girl/TnGirl.glb`
- `three-js/3d/public/boy-mechanic.glb` — copy of KayQuer `crowd_mechanic_man_navy_overalls.glb`

## Next asset-making rule
Convert/make future factory characters and props as canonical GLBs in `ASSETS_LIBRARY/` first (with builder script + license/source note), then copy to a project runtime folder only when a scene needs it.
