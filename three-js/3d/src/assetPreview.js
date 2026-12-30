// GLB gallery — same UI/behavior as ASSETS_LIBRARY/viewer (asset-gallery.js):
// grid view of all models, left menu (packs drill-down + search), click a model
// (grid raycast or index row) -> stage on a disc, drag orbit, wheel/+/- zoom,
// auto-rotate idle on stage, ArrowLeft/Right browse, Esc exit. Models are
// static bind poses (no story animation added by this viewer).

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const ASSETS = [
  { name: 'TnGirl', file: 'TnGirl.glb', kind: 'glb', pack: 'people', src: 'characters3d/tn-girl (Factory Blender builder)' },
  { name: 'Fiona', file: 'co_driver_fiona.glb', kind: 'glb', pack: 'people', src: 'KayQuer CC0 (kayquer-characters)' },
  { name: 'Ines', file: 'co_driver_ines.glb', kind: 'glb', pack: 'people', src: 'KayQuer CC0 (kayquer-characters)' },
  { name: 'Lucia', file: 'co_driver_lucia.glb', kind: 'glb', pack: 'people', src: 'KayQuer CC0 (kayquer-characters)' },
  { name: 'MechanicWoman', file: 'crowd_mechanic_woman_orange_overalls.glb', kind: 'glb', pack: 'people', src: 'KayQuer CC0 (kayquer-characters)' },
  { name: 'MechanicMan', file: 'crowd_mechanic_man_navy_overalls.glb', kind: 'glb', pack: 'people', src: 'KayQuer CC0 (kayquer-characters)' },
  { name: 'SpectatorMan', file: 'crowd_spectator_man_blue_tshirt.glb', kind: 'glb', pack: 'people', src: 'KayQuer CC0 (kayquer-characters)' },
  { name: 'SpectatorWoman', file: 'crowd_spectator_woman_pink_tshirt.glb', kind: 'glb', pack: 'people', src: 'KayQuer CC0 (kayquer-characters)' },
  { name: 'HotdogMan', file: 'HotdogMan.glb', kind: 'glb', pack: 'people', src: 'Factory fun-pack (Blender builder)' },
  { name: 'CarrotMan', file: 'CarrotMan.glb', kind: 'glb', pack: 'people', src: 'Factory fun-pack (Blender builder)' },
  { name: 'RobotKid', file: 'RobotKid.glb', kind: 'glb', pack: 'people', src: 'Factory fun-pack (Blender builder)' },
  { name: 'RoundTable', file: 'table_round.glb', kind: 'prop', pack: 'town', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'CafeChair', file: 'chair_cafe.glb', kind: 'prop', pack: 'town', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'PendantLamp', file: 'lamp_pendant.glb', kind: 'prop', pack: 'town', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'GrassTile', file: 'tile_grass.glb', kind: 'prop', pack: 'village', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'AppleTree', file: 'tree_apple.glb', kind: 'prop', pack: 'village', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'WateringCan', file: 'watering_can.glb', kind: 'prop', pack: 'village', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'StreetLamp', file: 'street_lamp.glb', kind: 'prop', pack: 'city', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'FlagstoneFloor', file: 'floor_flagstone.glb', kind: 'prop', pack: 'world', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'VillageHut', file: 'village_VillageHut.glb', kind: 'prop', pack: 'village', src: 'Factory world-pack (Blender builder)' },
  { name: 'ChickenCoop', file: 'village_chicken_coop.glb', kind: 'prop', pack: 'village', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'FenceGate', file: 'village_fence_gate.glb', kind: 'prop', pack: 'village', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'MarketStall', file: 'village_market_stall.glb', kind: 'prop', pack: 'village', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'Scarecrow', file: 'village_scarecrow.glb', kind: 'prop', pack: 'village', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'Wheelbarrow', file: 'village_wheelbarrow.glb', kind: 'prop', pack: 'village', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'FarmerWoman', file: 'village_farmer_woman.glb', kind: 'glb', pack: 'village', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'TempleGopuram', file: 'town_TempleGopuram.glb', kind: 'prop', pack: 'town', src: 'Factory world-pack (Blender builder)' },
  { name: 'NoodleStall', file: 'town_noodle_stall.glb', kind: 'prop', pack: 'town', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'TownTaxi', file: 'town_taxi.glb', kind: 'prop', pack: 'town', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'Barista', file: 'town_barista.glb', kind: 'glb', pack: 'town', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'CityBuilding', file: 'city_CityBuilding.glb', kind: 'prop', pack: 'city', src: 'Factory world-pack (Blender builder)' },
  { name: 'NeonCat', file: 'city_neon_cat.glb', kind: 'prop', pack: 'city', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'CityVending', file: 'city_vending.glb', kind: 'prop', pack: 'city', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'CityDrone', file: 'city_drone.glb', kind: 'prop', pack: 'city', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'CityShop', file: 'city_shop.glb', kind: 'prop', pack: 'city', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'CityRoad', file: 'city_road.glb', kind: 'prop', pack: 'city', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'WorldGlobe', file: 'world_WorldGlobe.glb', kind: 'prop', pack: 'world', src: 'Factory world-pack (Blender builder)' },
  { name: 'WorldGear', file: 'world_gear.glb', kind: 'prop', pack: 'world', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'WorldTree', file: 'world_tree.glb', kind: 'prop', pack: 'world', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'PickerBot', file: 'world_picker_bot.glb', kind: 'glb', pack: 'world', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'Rocket', file: 'universe_Rocket.glb', kind: 'prop', pack: 'universe', src: 'Factory world-pack (Blender builder)' },
  { name: 'Astronaut', file: 'universe_astronaut.glb', kind: 'glb', pack: 'universe', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'Rover', file: 'universe_rover.glb', kind: 'prop', pack: 'universe', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'BaseDome', file: 'universe_base_dome.glb', kind: 'prop', pack: 'universe', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'SpaceCrystal', file: 'universe_crystal.glb', kind: 'prop', pack: 'universe', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'HoverBike', file: 'universe_hover_bike.glb', kind: 'prop', pack: 'universe', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'Chicken', file: 'village_chicken.glb', kind: 'prop', pack: 'village', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'Pumpkin', file: 'village_pumpkin.glb', kind: 'prop', pack: 'village', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'Bush', file: 'village_bush.glb', kind: 'prop', pack: 'village', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'PathTile', file: 'village_path.glb', kind: 'prop', pack: 'village', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'SoilTile', file: 'village_soil.glb', kind: 'prop', pack: 'village', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'VillageWell', file: 'village_VillageWell.glb', kind: 'prop', pack: 'village', src: 'Factory world-pack (Blender builder)' },
  { name: 'BananaMan', file: 'village_BananaMan.glb', kind: 'glb', pack: 'village', src: 'Factory world-pack (Blender builder)' },
  { name: 'Cake', file: 'town_cake.glb', kind: 'prop', pack: 'town', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'Croissant', file: 'town_croissant.glb', kind: 'prop', pack: 'town', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'EspressoMachine', file: 'town_espresso.glb', kind: 'prop', pack: 'town', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'CafeCounter', file: 'town_counter.glb', kind: 'prop', pack: 'town', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'BobaTea', file: 'town_boba.glb', kind: 'prop', pack: 'town', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'Pancakes', file: 'town_pancakes.glb', kind: 'prop', pack: 'town', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'IceCreamCart', file: 'town_IceCreamCart.glb', kind: 'prop', pack: 'town', src: 'Factory world-pack (Blender builder)' },
  { name: 'CityHoverbike', file: 'city_hoverbike.glb', kind: 'prop', pack: 'city', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'CrateStack', file: 'city_crate_stack.glb', kind: 'prop', pack: 'city', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'LanternPost', file: 'city_lantern.glb', kind: 'prop', pack: 'city', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'HeroRunner', file: 'city_runner.glb', kind: 'glb', pack: 'city', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'CityCiv', file: 'city_civ.glb', kind: 'glb', pack: 'city', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'BrickBalcony', file: 'city_balcony.glb', kind: 'prop', pack: 'city', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'Knight', file: 'world_knight.glb', kind: 'glb', pack: 'world', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'TreasureChest', file: 'world_chest.glb', kind: 'prop', pack: 'world', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'Slime', file: 'world_slime.glb', kind: 'glb', pack: 'world', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'WallTorch', file: 'world_torch.glb', kind: 'prop', pack: 'world', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'GlowMushroom', file: 'world_mushroom.glb', kind: 'prop', pack: 'world', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'SteelSword', file: 'world_sword.glb', kind: 'prop', pack: 'world', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'RedBanner', file: 'world_banner.glb', kind: 'prop', pack: 'world', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'HealthPotion', file: 'world_potion.glb', kind: 'prop', pack: 'world', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'HotAirBalloon', file: 'world_HotAirBalloon.glb', kind: 'prop', pack: 'world', src: 'Factory world-pack (Blender builder)' },
  { name: 'BaseAirlock', file: 'universe_airlock.glb', kind: 'prop', pack: 'universe', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'LandingPad', file: 'universe_pad.glb', kind: 'prop', pack: 'universe', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'Marine', file: 'universe_marine.glb', kind: 'glb', pack: 'universe', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'MechScout', file: 'universe_mech.glb', kind: 'glb', pack: 'universe', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'CreatureHopper', file: 'universe_hopper.glb', kind: 'glb', pack: 'universe', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'DesertMesa', file: 'universe_mesa.glb', kind: 'prop', pack: 'universe', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'Satellite', file: 'universe_Satellite.glb', kind: 'prop', pack: 'universe', src: 'Factory world-pack (Blender builder)' },
  { name: 'Caetano', file: 'people_caetano.glb', kind: 'glb', pack: 'people', src: 'KayQuer CC0 (kayquer-characters)' },
  { name: 'RacingWoman', file: 'people_racing_woman.glb', kind: 'glb', pack: 'people', src: 'KayQuer CC0 (kayquer-characters)' },
  { name: 'Marshal', file: 'people_marshal.glb', kind: 'glb', pack: 'people', src: 'KayQuer CC0 (kayquer-characters)' },
  { name: 'OldManHat', file: 'people_old_man_hat.glb', kind: 'glb', pack: 'people', src: 'KayQuer CC0 (kayquer-characters)' },
  { name: 'OldWoman', file: 'people_old_woman.glb', kind: 'glb', pack: 'people', src: 'KayQuer CC0 (kayquer-characters)' },
  { name: 'WorkerMan', file: 'people_worker.glb', kind: 'glb', pack: 'people', src: 'KayQuer CC0 (kayquer-characters)' },
  { name: 'FarmerBento', file: 'people_farmer_bento.glb', kind: 'glb', pack: 'people', src: 'KayQuer CC0 (kayquer-characters)' },
  { name: 'Mentor', file: 'people_mentor.glb', kind: 'glb', pack: 'people', src: 'KayQuer CC0 (kayquer-characters)' },
  { name: 'RallyWoman', file: 'people_rally_woman.glb', kind: 'glb', pack: 'people', src: 'KayQuer CC0 (kayquer-characters)' },
  { name: 'PumpkinCrate', file: 'village_crate_pumpkin.glb', kind: 'prop', pack: 'village', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'FencePicket', file: 'village_fence.glb', kind: 'prop', pack: 'village', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'BigPumpkin', file: 'village_pumpkin3.glb', kind: 'prop', pack: 'village', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'VillageShrine', file: 'village_VillageShrine.glb', kind: 'prop', pack: 'village', src: 'Factory world-pack (Blender builder)' },
  { name: 'Cupcake', file: 'town_cupcake.glb', kind: 'prop', pack: 'town', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'Donut', file: 'town_donut.glb', kind: 'prop', pack: 'town', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'Latte', file: 'town_latte.glb', kind: 'prop', pack: 'town', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'MonsteraPlant', file: 'town_plant.glb', kind: 'prop', pack: 'town', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'CafeWindowWall', file: 'town_wall_window.glb', kind: 'prop', pack: 'town', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'ToxicBarrel', file: 'city_toxic_barrel.glb', kind: 'prop', pack: 'city', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'RamenBlade', file: 'city_ramen_blade.glb', kind: 'prop', pack: 'city', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'ShopShutter', file: 'city_shutter.glb', kind: 'prop', pack: 'city', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'JackalSlasher', file: 'city_jackal.glb', kind: 'glb', pack: 'city', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'SideKerb', file: 'city_kerb.glb', kind: 'prop', pack: 'city', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'BrickWindowWall', file: 'city_brick_window.glb', kind: 'prop', pack: 'city', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'CityBus', file: 'city_CityBus.glb', kind: 'prop', pack: 'city', src: 'Factory world-pack (Blender builder)' },
  { name: 'Barrel', file: 'world_barrel.glb', kind: 'prop', pack: 'world', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'Candles', file: 'world_candles.glb', kind: 'prop', pack: 'world', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'CoinPile', file: 'world_coins.glb', kind: 'prop', pack: 'world', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'WoodDoor', file: 'world_door.glb', kind: 'prop', pack: 'world', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'MossyFloor', file: 'world_mossy_floor.glb', kind: 'prop', pack: 'world', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'Skull', file: 'world_skull.glb', kind: 'prop', pack: 'world', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'Interceptor', file: 'universe_interceptor.glb', kind: 'prop', pack: 'universe', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'BaseLight', file: 'universe_base_light.glb', kind: 'prop', pack: 'universe', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'BaseTurret', file: 'universe_turret.glb', kind: 'prop', pack: 'universe', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'CargoCrate', file: 'universe_cargo.glb', kind: 'prop', pack: 'universe', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'DesertCrater', file: 'universe_crater.glb', kind: 'prop', pack: 'universe', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'DesertRock', file: 'universe_rock.glb', kind: 'prop', pack: 'universe', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'RepairBot', file: 'universe_repair_bot.glb', kind: 'glb', pack: 'universe', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'AlienPlant', file: 'universe_AlienPlant.glb', kind: 'prop', pack: 'universe', src: 'Factory world-pack (Blender builder)' },
  { name: 'RacingMan', file: 'people_racing_man.glb', kind: 'glb', pack: 'people', src: 'KayQuer CC0 (kayquer-characters)' },
  { name: 'MarshalRed', file: 'people_marshal_red.glb', kind: 'glb', pack: 'people', src: 'KayQuer CC0 (kayquer-characters)' },
  { name: 'SpectatorGray', file: 'people_spectator_gray.glb', kind: 'glb', pack: 'people', src: 'KayQuer CC0 (kayquer-characters)' },
  { name: 'SpectatorBald', file: 'people_spectator_bald.glb', kind: 'glb', pack: 'people', src: 'KayQuer CC0 (kayquer-characters)' },
  { name: 'SpectatorJeans', file: 'people_spectator_jeans.glb', kind: 'glb', pack: 'people', src: 'KayQuer CC0 (kayquer-characters)' },
  { name: 'SuitMan', file: 'people_suit_man.glb', kind: 'glb', pack: 'people', src: 'KayQuer CC0 (kayquer-characters)' },
  { name: 'RedCapMan', file: 'people_red_cap.glb', kind: 'glb', pack: 'people', src: 'KayQuer CC0 (kayquer-characters)' },
  { name: 'WhitePoloMan', file: 'people_white_polo.glb', kind: 'glb', pack: 'people', src: 'KayQuer CC0 (kayquer-characters)' },
  { name: 'OldWomanBlazer', file: 'people_old_woman_blazer.glb', kind: 'glb', pack: 'people', src: 'KayQuer CC0 (kayquer-characters)' },
  { name: 'WomanPurple', file: 'people_woman_purple.glb', kind: 'glb', pack: 'people', src: 'KayQuer CC0 (kayquer-characters)' },
  { name: 'PumpkinStage1', file: 'village_pumpkin1.glb', kind: 'prop', pack: 'village', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'PumpkinStage2', file: 'village_pumpkin2.glb', kind: 'prop', pack: 'village', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'FencePost', file: 'village_fence_post.glb', kind: 'prop', pack: 'village', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'Strawberries', file: 'village_berries.glb', kind: 'prop', pack: 'village', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'BerryJam', file: 'village_jam.glb', kind: 'prop', pack: 'village', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'JamCrate', file: 'village_jam_crate.glb', kind: 'prop', pack: 'village', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'PlantPot', file: 'village_plant_pot.glb', kind: 'prop', pack: 'village', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'JamCooker', file: 'village_jam_cooker.glb', kind: 'prop', pack: 'village', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'HayCart', file: 'village_HayCart.glb', kind: 'prop', pack: 'village', src: 'Factory world-pack (Blender builder)' },
  { name: 'VillageBridge', file: 'village_Bridge.glb', kind: 'prop', pack: 'village', src: 'Factory world-pack (Blender builder)' },
  { name: 'CafeFloor', file: 'town_floor.glb', kind: 'prop', pack: 'town', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'CafeWall', file: 'town_wall.glb', kind: 'prop', pack: 'town', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'WallClock', file: 'town_clock.glb', kind: 'prop', pack: 'town', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'BrickWindowFactory', file: 'town_brick_window.glb', kind: 'prop', pack: 'town', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'DeliveryHatch', file: 'town_delivery.glb', kind: 'prop', pack: 'town', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'BeltStraight', file: 'town_belt.glb', kind: 'prop', pack: 'town', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'BerrySign', file: 'town_sign.glb', kind: 'prop', pack: 'town', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'BrickCorner', file: 'town_brick_corner.glb', kind: 'prop', pack: 'town', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'Fountain', file: 'town_Fountain.glb', kind: 'prop', pack: 'town', src: 'Factory world-pack (Blender builder)' },
  { name: 'ParkBench', file: 'town_ParkBench.glb', kind: 'prop', pack: 'town', src: 'Factory world-pack (Blender builder)' },
  { name: 'FlowerStall', file: 'town_FlowerStall.glb', kind: 'prop', pack: 'town', src: 'Factory world-pack (Blender builder)' },
  { name: 'Engineer', file: 'city_engineer.glb', kind: 'glb', pack: 'city', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'BrickWall', file: 'city_brick_wall.glb', kind: 'prop', pack: 'city', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'FactoryFloor', file: 'city_floor.glb', kind: 'prop', pack: 'city', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'BeltCurveLeft', file: 'city_belt_left.glb', kind: 'prop', pack: 'city', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'BeltCurveRight', file: 'city_belt_right.glb', kind: 'prop', pack: 'city', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'SupplyBox', file: 'city_supply.glb', kind: 'prop', pack: 'city', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'TrafficLight', file: 'city_TrafficLight.glb', kind: 'prop', pack: 'city', src: 'Factory world-pack (Blender builder)' },
  { name: 'Billboard', file: 'city_Billboard.glb', kind: 'prop', pack: 'city', src: 'Factory world-pack (Blender builder)' },
  { name: 'ParkingMeter', file: 'city_ParkingMeter.glb', kind: 'prop', pack: 'city', src: 'Factory world-pack (Blender builder)' },
  { name: 'PhoneBooth', file: 'city_PhoneBooth.glb', kind: 'prop', pack: 'city', src: 'Factory world-pack (Blender builder)' },
  { name: 'RoundPot', file: 'world_pot.glb', kind: 'prop', pack: 'world', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'DungeonWall', file: 'world_wall.glb', kind: 'prop', pack: 'world', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'WallCornerPiece', file: 'world_wall_corner.glb', kind: 'prop', pack: 'world', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'WallDoorway', file: 'world_wall_doorway.glb', kind: 'prop', pack: 'world', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'CastleTower', file: 'world_CastleTower.glb', kind: 'prop', pack: 'world', src: 'Factory world-pack (Blender builder)' },
  { name: 'MagicCauldron', file: 'world_MagicCauldron.glb', kind: 'prop', pack: 'world', src: 'Factory world-pack (Blender builder)' },
  { name: 'WizardHat', file: 'world_WizardHat.glb', kind: 'prop', pack: 'world', src: 'Factory world-pack (Blender builder)' },
  { name: 'DragonEgg', file: 'world_DragonEgg.glb', kind: 'prop', pack: 'world', src: 'Factory world-pack (Blender builder)' },
  { name: 'Campfire', file: 'world_Campfire.glb', kind: 'prop', pack: 'world', src: 'Factory world-pack (Blender builder)' },
  { name: 'MagicCrystal', file: 'world_MagicCrystal.glb', kind: 'prop', pack: 'world', src: 'Factory world-pack (Blender builder)' },
  { name: 'TallCactus', file: 'universe_cactus.glb', kind: 'prop', pack: 'universe', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'DesertTileA', file: 'universe_tile_a.glb', kind: 'prop', pack: 'universe', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'DesertTileB', file: 'universe_tile_b.glb', kind: 'prop', pack: 'universe', src: 'Pocket Hearth CC0 (pocket-hearth-props)' },
  { name: 'UFO', file: 'universe_UFO.glb', kind: 'prop', pack: 'universe', src: 'Factory world-pack (Blender builder)' },
  { name: 'LunarFlag', file: 'universe_LunarFlag.glb', kind: 'prop', pack: 'universe', src: 'Factory world-pack (Blender builder)' },
  { name: 'AlienEggs', file: 'universe_AlienEggs.glb', kind: 'prop', pack: 'universe', src: 'Factory world-pack (Blender builder)' },
  { name: 'Telescope', file: 'universe_Telescope.glb', kind: 'prop', pack: 'universe', src: 'Factory world-pack (Blender builder)' },
  { name: 'SpaceTent', file: 'universe_SpaceTent.glb', kind: 'prop', pack: 'universe', src: 'Factory world-pack (Blender builder)' },
  { name: 'MoonRock', file: 'universe_MoonRock.glb', kind: 'prop', pack: 'universe', src: 'Factory world-pack (Blender builder)' },
  { name: 'BankTeller', file: 'npc_BankTeller.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'Barista', file: 'npc_Barista.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'Bartender', file: 'npc_Bartender.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'BikeCourier', file: 'npc_BikeCourier.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'BodegaOwner', file: 'npc_BodegaOwner.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'Bouncer', file: 'npc_Bouncer.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'BusDriver', file: 'npc_BusDriver.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'CollegeStudent', file: 'npc_CollegeStudent.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'CommuterFemale', file: 'npc_CommuterFemale.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'CommuterMale', file: 'npc_CommuterMale.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'ConstructionWorker', file: 'npc_ConstructionWorker.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'DeliveryCourier', file: 'npc_DeliveryCourier.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'Doctor', file: 'npc_Doctor.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'DogWalker', file: 'npc_DogWalker.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'ElderlyResident', file: 'npc_ElderlyResident.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'Firefighter', file: 'npc_Firefighter.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'FoodRider', file: 'npc_FoodRider.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'Foreman', file: 'npc_Foreman.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'GothPerson', file: 'npc_GothPerson.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'GraffitiArtist', file: 'npc_GraffitiArtist.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'Hipster', file: 'npc_Hipster.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'HomelessPerson', file: 'npc_HomelessPerson.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'Imam', file: 'npc_Imam.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'Jogger', file: 'npc_Jogger.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'Librarian', file: 'npc_Librarian.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'MailCarrier', file: 'npc_MailCarrier.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'MallShopper', file: 'npc_MallShopper.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'Monk', file: 'npc_Monk.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'NeighborhoodKid', file: 'npc_NeighborhoodKid.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'Newsvendor', file: 'npc_Newsvendor.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'Nurse', file: 'npc_Nurse.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'Paramedic', file: 'npc_Paramedic.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'ParkingAttendant', file: 'npc_ParkingAttendant.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'PoliceOfficer', file: 'npc_PoliceOfficer.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'Priest', file: 'npc_Priest.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'PunkPerson', file: 'npc_PunkPerson.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'RushWorker', file: 'npc_RushWorker.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'SanitationWorker', file: 'npc_SanitationWorker.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'SchoolStudent', file: 'npc_SchoolStudent.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'SecurityGuard', file: 'npc_SecurityGuard.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'Skateboarder', file: 'npc_Skateboarder.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'StreetMusician', file: 'npc_StreetMusician.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'StreetVendor', file: 'npc_StreetVendor.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'TaxiDriver', file: 'npc_TaxiDriver.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'Teacher', file: 'npc_Teacher.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'TeenagerPhone', file: 'npc_TeenagerPhone.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'TouristFemale', file: 'npc_TouristFemale.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'TouristMale', file: 'npc_TouristMale.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'TrafficCop', file: 'npc_TrafficCop.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'Valet', file: 'npc_Valet.glb', kind: 'glb', pack: 'people', src: 'Factory NPC rig (GLB, build_npcs.py)', isNew: true },
  { name: 'BackRoomKit', file: 'b2_BackRoomKit.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'BalconySet', file: 'b2_BalconySet.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'BankInteriorKit', file: 'b2_BankInteriorKit.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'BarInteriorKit', file: 'b2_BarInteriorKit.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'BarbecueGrill', file: 'b2_BarbecueGrill.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'BarbershopInteriorKit', file: 'b2_BarbershopInteriorKit.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'BasketballHoop', file: 'b2_BasketballHoop.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'BathroomSet', file: 'b2_BathroomSet.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'BedroomSet', file: 'b2_BedroomSet.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'BikeLaneSegment', file: 'b2_BikeLaneSegment.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'BoatSlipDock', file: 'b2_BoatSlipDock.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'BodegaInteriorKit', file: 'b2_BodegaInteriorKit.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'BridgeRailingSegment', file: 'b2_BridgeRailingSegment.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'BunkerDoor', file: 'b2_BunkerDoor.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'BusShelterDeluxe', file: 'b2_BusShelterDeluxe.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'CableTraySet', file: 'b2_CableTraySet.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'CanalWallSegment', file: 'b2_CanalWallSegment.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'CargoBarge', file: 'b2_CargoBarge.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'ChurchInteriorKit', file: 'b2_ChurchInteriorKit.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'ClassroomKit', file: 'b2_ClassroomKit.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'ClinicExamRoomKit', file: 'b2_ClinicExamRoomKit.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'ConvenienceStoreKit', file: 'b2_ConvenienceStoreKit.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'CourtroomKit', file: 'b2_CourtroomKit.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'CrosswalkSet', file: 'b2_CrosswalkSet.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'DinerInteriorKit', file: 'b2_DinerInteriorKit.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'DiningSet', file: 'b2_DiningSet.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'DogParkFence', file: 'b2_DogParkFence.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'DoubleUtilityPole', file: 'b2_DoubleUtilityPole.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'ElectricalVault', file: 'b2_ElectricalVault.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'EmergencyExitSign', file: 'b2_EmergencyExitSign.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'EntrywaySet', file: 'b2_EntrywaySet.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'FactoryFloorKit', file: 'b2_FactoryFloorKit.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'FerryBoat', file: 'b2_FerryBoat.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'FireStationInteriorKit', file: 'b2_FireStationInteriorKit.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'FishingBoat', file: 'b2_FishingBoat.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'FishingPier', file: 'b2_FishingPier.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'FloodLightRig', file: 'b2_FloodLightRig.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'GrindRail', file: 'b2_GrindRail.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'GymInteriorKit', file: 'b2_GymInteriorKit.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'HarborCrane', file: 'b2_HarborCrane.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'HomeOfficeDesk', file: 'b2_HomeOfficeDesk.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'HospitalWardKit', file: 'b2_HospitalWardKit.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'KitchenSet', file: 'b2_KitchenSet.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'LEDStreetlight', file: 'b2_LEDStreetlight.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'LargeParkFountain', file: 'b2_LargeParkFountain.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'LaundromatInteriorKit', file: 'b2_LaundromatInteriorKit.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'LaundryCloset', file: 'b2_LaundryCloset.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'LibraryInteriorKit', file: 'b2_LibraryInteriorKit.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'Lighthouse', file: 'b2_Lighthouse.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'LivingRoomSet', file: 'b2_LivingRoomSet.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'MaintenanceLadder', file: 'b2_MaintenanceLadder.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'ManholeShaft', file: 'b2_ManholeShaft.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'MosqueInteriorKit', file: 'b2_MosqueInteriorKit.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'MotelRoomKit', file: 'b2_MotelRoomKit.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'NightclubInteriorKit', file: 'b2_NightclubInteriorKit.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'OrnateParkBench', file: 'b2_OrnateParkBench.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'OverheadSignGantry', file: 'b2_OverheadSignGantry.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'ParkDrinkingFountain', file: 'b2_ParkDrinkingFountain.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'ParkLampPost', file: 'b2_ParkLampPost.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'ParkPavilion', file: 'b2_ParkPavilion.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'ParkingGarageInteriorKit', file: 'b2_ParkingGarageInteriorKit.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'ParkingLotMarkings', file: 'b2_ParkingLotMarkings.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'PawnShopInteriorKit', file: 'b2_PawnShopInteriorKit.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'PedestrianOverpass', file: 'b2_PedestrianOverpass.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'PicnicTableSet', file: 'b2_PicnicTableSet.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'PipeRackSet', file: 'b2_PipeRackSet.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'PlaygroundSet', file: 'b2_PlaygroundSet.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'PoliceStationInteriorKit', file: 'b2_PoliceStationInteriorKit.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'PondEdgeSegment', file: 'b2_PondEdgeSegment.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'RiverBuoy', file: 'b2_RiverBuoy.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'RoadIntersection4Way', file: 'b2_RoadIntersection4Way.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'RoadSegmentCurved', file: 'b2_RoadSegmentCurved.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'RoadSegmentStraight', file: 'b2_RoadSegmentStraight.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'RooftopBillboardLarge', file: 'b2_RooftopBillboardLarge.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'RooftopCellTower', file: 'b2_RooftopCellTower.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'RooftopHelipad', file: 'b2_RooftopHelipad.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'RooftopNeonSign', file: 'b2_RooftopNeonSign.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'RooftopPergola', file: 'b2_RooftopPergola.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'RooftopPool', file: 'b2_RooftopPool.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'RooftopSatelliteArray', file: 'b2_RooftopSatelliteArray.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'RooftopSkylightRow', file: 'b2_RooftopSkylightRow.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'RooftopStairBulkhead', file: 'b2_RooftopStairBulkhead.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'RooftopVentCluster', file: 'b2_RooftopVentCluster.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'Roundabout', file: 'b2_Roundabout.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'SandboxPark', file: 'b2_SandboxPark.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'SewerGrateLarge', file: 'b2_SewerGrateLarge.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'SewerTunnelSegment', file: 'b2_SewerTunnelSegment.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'SidewalkSegment', file: 'b2_SidewalkSegment.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'SkateRamp', file: 'b2_SkateRamp.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'SoccerGoal', file: 'b2_SoccerGoal.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'SpeedCameraPole', file: 'b2_SpeedCameraPole.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'StormDrainOutfall', file: 'b2_StormDrainOutfall.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'StudioApartmentSet', file: 'b2_StudioApartmentSet.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'SubwayCar', file: 'b2_SubwayCar.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'SubwayPlatformEdge', file: 'b2_SubwayPlatformEdge.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'SubwayPlatformKit', file: 'b2_SubwayPlatformKit.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'SubwayTrackSet', file: 'b2_SubwayTrackSet.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'SubwayTunnelSegment', file: 'b2_SubwayTunnelSegment.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'SumpPumpUnit', file: 'b2_SumpPumpUnit.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'SuspensionBridgeTower', file: 'b2_SuspensionBridgeTower.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'TempleInteriorKit', file: 'b2_TempleInteriorKit.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'TollBooth', file: 'b2_TollBooth.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'TrafficIsland', file: 'b2_TrafficIsland.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'TrainStationInteriorKit', file: 'b2_TrainStationInteriorKit.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'TramStop', file: 'b2_TramStop.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'UndergroundParkingRamp', file: 'b2_UndergroundParkingRamp.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'UndergroundSignSet', file: 'b2_UndergroundSignSet.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'UtilityTunnelSegment', file: 'b2_UtilityTunnelSegment.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'ValveWheelAssembly', file: 'b2_ValveWheelAssembly.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'WarehouseInteriorKit', file: 'b2_WarehouseInteriorKit.glb', kind: 'glb', pack: 'city', src: 'Factory batch2 (build_batch2.py)', isNew: true },
  { name: 'GiantCatStatue', file: 'city_GiantCatStatue.glb', kind: 'prop', pack: 'city', src: 'Factory world-pack (Blender builder)' },
  { name: 'RoadTile', file: 'city_RoadTile.glb', kind: 'prop', pack: 'city', src: 'Factory world-pack (Blender builder)' },
  { name: 'SidewalkSlab', file: 'city_SidewalkSlab.glb', kind: 'prop', pack: 'city', src: 'Factory world-pack (Blender builder)' },
  { name: 'ShopFront', file: 'city_ShopFront.glb', kind: 'prop', pack: 'city', src: 'Factory world-pack (Blender builder)' },
  { name: 'ParkingLot', file: 'city_ParkingLot.glb', kind: 'prop', pack: 'city', src: 'Factory world-pack (Blender builder)' },
  { name: 'RooftopGarden', file: 'city_RooftopGarden.glb', kind: 'prop', pack: 'city', src: 'Factory world-pack (Blender builder)' },
  { name: 'RoadCrossing', file: 'city_RoadCrossing.glb', kind: 'prop', pack: 'city', src: 'Factory world-pack (Blender builder)' },
  { name: 'ApartmentBlock', file: 'city_ApartmentBlock.glb', kind: 'prop', pack: 'city', src: 'Factory world-pack (Blender builder)' },
  { name: 'OfficeTower', file: 'city_OfficeTower.glb', kind: 'prop', pack: 'city', src: 'Factory world-pack (Blender builder)' },
  { name: 'BankBuilding', file: 'city_BankBuilding.glb', kind: 'prop', pack: 'city', src: 'Factory world-pack (Blender builder)' },
  { name: 'CityPark', file: 'city_CityPark.glb', kind: 'prop', pack: 'city', src: 'Factory world-pack (Blender builder)' },
  { name: 'BusShelter', file: 'city_BusShelter.glb', kind: 'prop', pack: 'city', src: 'Factory world-pack (Blender builder)' },
  { name: 'FireHydrant', file: 'city_FireHydrant.glb', kind: 'prop', pack: 'city', src: 'Factory world-pack (Blender builder)' },
  { name: 'StopSign', file: 'city_StopSign.glb', kind: 'prop', pack: 'city', src: 'Factory world-pack (Blender builder)' },
  { name: 'CityMapBoard', file: 'city_CityMapBoard.glb', kind: 'prop', pack: 'city', src: 'Factory world-pack (Blender builder)' },
  { name: 'CityBlockMap', file: 'city_CityBlockMap.glb', kind: 'prop', pack: 'city', src: 'Factory world-pack (Blender builder)' },
  { name: 'AFrameMenuBoard', file: 'city_AFrameMenuBoard.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'ATMKioskProp', file: 'city_ATMKioskProp.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'AbandonedTenement', file: 'city_AbandonedTenement.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'AlleyDumpsterSet', file: 'city_AlleyDumpsterSet.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'AlleyGraffitiWall', file: 'city_AlleyGraffitiWall.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'AlleyLadder', file: 'city_AlleyLadder.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'AlleyPipes', file: 'city_AlleyPipes.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'AlleyRat', file: 'city_AlleyRat.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'AlleyWallModule', file: 'city_AlleyWallModule.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'Ambulance', file: 'city_Ambulance.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'AntennaMast', file: 'city_AntennaMast.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'ArtistEasel', file: 'city_ArtistEasel.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'AutoGarage', file: 'city_AutoGarage.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'BackDoorSet', file: 'city_BackDoorSet.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'BankBranch', file: 'city_BankBranch.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'Barbershop', file: 'city_Barbershop.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'BarricadeLine', file: 'city_BarricadeLine.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'BikeRackProp', file: 'city_BikeRackProp.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'BillboardAdSet', file: 'city_BillboardAdSet.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'BoardingHouse', file: 'city_BoardingHouse.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'BollardProp', file: 'city_BollardProp.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'BookCart', file: 'city_BookCart.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'BoomLift', file: 'city_BoomLift.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'BoxTruck', file: 'city_BoxTruck.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'Brewery', file: 'city_Brewery.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'BridgeSegment', file: 'city_BridgeSegment.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'BusDepot', file: 'city_BusDepot.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'BusShelterProp', file: 'city_BusShelterProp.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'BusStopSignProp', file: 'city_BusStopSignProp.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'CableBundle', file: 'city_CableBundle.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'CafeSetProp', file: 'city_CafeSetProp.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'CapsuleHotel', file: 'city_CapsuleHotel.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'CarWash', file: 'city_CarWash.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'CardboardPile', file: 'city_CardboardPile.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'CargoBike', file: 'city_CargoBike.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'CementMixer', file: 'city_CementMixer.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'ChainLinkFence', file: 'city_ChainLinkFence.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'Church', file: 'city_Church.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'CityBusVehicle', file: 'city_CityBusVehicle.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'CityHall', file: 'city_CityHall.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'CivilianSedan', file: 'city_CivilianSedan.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'Clinic', file: 'city_Clinic.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'CobraStreetlight', file: 'city_CobraStreetlight.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'CoffeeKiosk', file: 'city_CoffeeKiosk.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'CommunityCenter', file: 'city_CommunityCenter.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'ContainerYard', file: 'city_ContainerYard.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'ConvenienceStore', file: 'city_ConvenienceStore.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'CornerBodega', file: 'city_CornerBodega.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'CornerModule', file: 'city_CornerModule.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'Courthouse', file: 'city_Courthouse.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'CraneTruck', file: 'city_CraneTruck.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'CurbSegment', file: 'city_CurbSegment.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'DecorativeStreetlight', file: 'city_DecorativeStreetlight.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'DeliveryScooter', file: 'city_DeliveryScooter.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'DeliveryVan', file: 'city_DeliveryVan.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'DigitalDisplayBoard', file: 'city_DigitalDisplayBoard.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'Diner24h', file: 'city_Diner24h.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'DirectionalArrowSign', file: 'city_DirectionalArrowSign.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'DrinkingFountain', file: 'city_DrinkingFountain.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'DumpsterProp', file: 'city_DumpsterProp.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'ElementarySchool', file: 'city_ElementarySchool.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'FacadeModule', file: 'city_FacadeModule.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'Factory', file: 'city_Factory.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'FamilySUV', file: 'city_FamilySUV.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'FerryTerminal', file: 'city_FerryTerminal.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'FireEngine', file: 'city_FireEngine.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'FireEscape', file: 'city_FireEscape.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'FireHydrantProp', file: 'city_FireHydrantProp.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'FireStation', file: 'city_FireStation.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'FishMarketTable', file: 'city_FishMarketTable.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'FlowerBed', file: 'city_FlowerBed.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'FlowerStand', file: 'city_FlowerStand.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'FoodTruck', file: 'city_FoodTruck.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'Forklift', file: 'city_Forklift.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'FrontLoader', file: 'city_FrontLoader.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'FruitStall', file: 'city_FruitStall.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'GarbageTruck', file: 'city_GarbageTruck.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'GasStation', file: 'city_GasStation.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'GraffitiDecalSet', file: 'city_GraffitiDecalSet.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'GraffitiTagPack', file: 'city_GraffitiTagPack.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'GrassPatch', file: 'city_GrassPatch.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'GuardrailSeg', file: 'city_GuardrailSeg.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'HangingBasket', file: 'city_HangingBasket.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'Hatchback', file: 'city_Hatchback.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'HighRiseCondo', file: 'city_HighRiseCondo.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'HighSchool', file: 'city_HighSchool.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'Hospital', file: 'city_Hospital.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'IceCreamTruck', file: 'city_IceCreamTruck.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'IceMachineProp', file: 'city_IceMachineProp.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'IvyWallPatch', file: 'city_IvyWallPatch.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'KitchenVent', file: 'city_KitchenVent.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'Laundromat', file: 'city_Laundromat.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'LoadingDock', file: 'city_LoadingDock.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'MailboxProp', file: 'city_MailboxProp.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'ManholeCover', file: 'city_ManholeCover.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'MenuStandProp', file: 'city_MenuStandProp.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'Mosque', file: 'city_Mosque.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'Motel', file: 'city_Motel.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'Motorcycle', file: 'city_Motorcycle.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'NeonSignProp', file: 'city_NeonSignProp.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'NewspaperBox', file: 'city_NewspaperBox.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'NewspaperStand', file: 'city_NewspaperStand.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'Nightclub', file: 'city_Nightclub.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'PalletStack', file: 'city_PalletStack.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'PalmTree', file: 'city_PalmTree.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'ParkBenchArea', file: 'city_ParkBenchArea.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'ParkBenchProp', file: 'city_ParkBenchProp.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'ParkBin', file: 'city_ParkBin.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'ParkedBicycle', file: 'city_ParkedBicycle.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'ParkedScooter', file: 'city_ParkedScooter.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'ParkingGarage', file: 'city_ParkingGarage.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'ParkingMeterProp', file: 'city_ParkingMeterProp.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'ParkingSignSet', file: 'city_ParkingSignSet.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'PawnShop', file: 'city_PawnShop.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'PayphoneBooth', file: 'city_PayphoneBooth.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'PhonePole', file: 'city_PhonePole.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'PickupTruck', file: 'city_PickupTruck.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'PigeonFlock', file: 'city_PigeonFlock.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'PlanterBoxProp', file: 'city_PlanterBoxProp.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'PlanterShrub', file: 'city_PlanterShrub.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'PoliceCruiser', file: 'city_PoliceCruiser.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'PolicePrecinct', file: 'city_PolicePrecinct.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'PopupTent', file: 'city_PopupTent.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'PortableToilet', file: 'city_PortableToilet.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'PostOffice', file: 'city_PostOffice.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'PosterCluster', file: 'city_PosterCluster.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'PosterPack', file: 'city_PosterPack.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'PottedPlant', file: 'city_PottedPlant.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'PowerSubstation', file: 'city_PowerSubstation.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'ProjectingSign', file: 'city_ProjectingSign.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'PropaneCage', file: 'city_PropaneCage.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'PublicLibrary', file: 'city_PublicLibrary.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'RampModule', file: 'city_RampModule.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'RecyclingBins', file: 'city_RecyclingBins.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'RecyclingPlant', file: 'city_RecyclingPlant.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'RoadBarricade', file: 'city_RoadBarricade.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'RoadMarkingSet', file: 'city_RoadMarkingSet.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'RollUpDoorProp', file: 'city_RollUpDoorProp.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'RoofParapetModule', file: 'city_RoofParapetModule.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'RooftopACUnit', file: 'city_RooftopACUnit.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'RooftopBillboard', file: 'city_RooftopBillboard.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'RooftopClothesline', file: 'city_RooftopClothesline.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'RooftopGardenSet', file: 'city_RooftopGardenSet.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'RooftopLoungeChair', file: 'city_RooftopLoungeChair.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'RooftopShanty', file: 'city_RooftopShanty.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'RooftopShed', file: 'city_RooftopShed.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'RooftopWaterTank', file: 'city_RooftopWaterTank.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'RowhouseTerrace', file: 'city_RowhouseTerrace.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'SandwichBoard', file: 'city_SandwichBoard.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'SatelliteDish', file: 'city_SatelliteDish.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'SchoolBus', file: 'city_SchoolBus.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'ScrapYard', file: 'city_ScrapYard.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'SewerGrate', file: 'city_SewerGrate.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'ShopSignSet', file: 'city_ShopSignSet.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'ShoppingCartProp', file: 'city_ShoppingCartProp.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'SidewalkTileSet', file: 'city_SidewalkTileSet.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'Skylight', file: 'city_Skylight.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'SolarPanelArray', file: 'city_SolarPanelArray.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'SouvenirCart', file: 'city_SouvenirCart.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'SpeakerStack', file: 'city_SpeakerStack.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'SpeedBump', file: 'city_SpeedBump.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'StagePlatform', file: 'city_StagePlatform.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'StairModule', file: 'city_StairModule.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'StorefrontModule', file: 'city_StorefrontModule.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'StormDrainGrate', file: 'city_StormDrainGrate.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'StrayCat', file: 'city_StrayCat.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'StreetBanner', file: 'city_StreetBanner.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'StreetBin', file: 'city_StreetBin.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'StreetFoodCart', file: 'city_StreetFoodCart.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'StreetMusicianSetup', file: 'city_StreetMusicianSetup.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'StreetNameSign', file: 'city_StreetNameSign.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'StreetNameSignSet', file: 'city_StreetNameSignSet.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'StreetSweeper', file: 'city_StreetSweeper.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'StreetTreeBare', file: 'city_StreetTreeBare.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'StreetTreeDeciduous', file: 'city_StreetTreeDeciduous.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'StringLightSet', file: 'city_StringLightSet.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'StripMallUnit', file: 'city_StripMallUnit.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'StripedAwning', file: 'city_StripedAwning.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'StudioApartments', file: 'city_StudioApartments.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'SuburbanDuplex', file: 'city_SuburbanDuplex.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'SubwayEntrance', file: 'city_SubwayEntrance.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'TShirtStall', file: 'city_TShirtStall.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'TaxiCab', file: 'city_TaxiCab.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'TempleGate', file: 'city_TempleGate.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'TowTruck', file: 'city_TowTruck.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'TrafficCone', file: 'city_TrafficCone.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'TrafficLightProp', file: 'city_TrafficLightProp.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'TrafficMirror', file: 'city_TrafficMirror.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'TrainStation', file: 'city_TrainStation.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'TransitSignSet', file: 'city_TransitSignSet.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'TreePitGuard', file: 'city_TreePitGuard.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'TunnelEntrance', file: 'city_TunnelEntrance.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'UtilityBox', file: 'city_UtilityBox.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'VegetableCart', file: 'city_VegetableCart.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'VendingMachineProp', file: 'city_VendingMachineProp.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'Warehouse', file: 'city_Warehouse.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'WarningSignSet', file: 'city_WarningSignSet.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'WaterTankPlant', file: 'city_WaterTankPlant.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'WindowDecalSet', file: 'city_WindowDecalSet.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
  { name: 'WoodenFenceSeg', file: 'city_WoodenFenceSeg.glb', kind: 'prop', pack: 'city', src: 'Factory city-list (build_city_list.py)' },
];

const app = document.getElementById('app');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(1);
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x191423);
const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 200);
scene.add(new THREE.HemisphereLight(0xfff2df, 0x3a3358, 1.5));
const sun = new THREE.DirectionalLight(0xffe8c8, 2.2);
sun.position.set(6, 12, 8);
scene.add(sun);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshToonMaterial({ color: 0x35304a }));
ground.rotation.x = -Math.PI / 2; ground.position.y = -0.01; scene.add(ground);

// selection ring (stage) + stage disc — same as asset-gallery.js
const ring = new THREE.Mesh(new THREE.RingGeometry(0.82, 1.0, 48), new THREE.MeshBasicMaterial({ color: 0xffb84d, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide }));
ring.rotation.x = -Math.PI / 2; ring.position.y = 0.085; ring.visible = false; ring.renderOrder = 10; scene.add(ring);
const stageDisc = new THREE.Group();
{
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.07, 36), new THREE.MeshToonMaterial({ color: 0x4a4362 }));
    disc.position.y = 0.035; stageDisc.add(disc);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.022, 10, 48), new THREE.MeshBasicMaterial({ color: 0xc8a44a }));
    rim.rotation.x = Math.PI / 2; rim.position.y = 0.072; stageDisc.add(rim);
    stageDisc.visible = false;
    scene.add(stageDisc);
}

const items = [];
const errors = [];
const loader = new GLTFLoader();
for (const a of ASSETS) {
    try {
        const gltf = await loader.loadAsync(`/preview-assets/${encodeURIComponent(a.file)}`);
        items.push({
            name: a.name, obj: gltf.scene, kind: a.kind, pack: a.pack, src: a.src, file: a.file,
            clips: gltf.animations.map(x => x.name), isNew: !!a.isNew,
            num: items.length + 1, _pos: new THREE.Vector3(), _foot: 1, _row: null,
        });
    } catch (e) { errors.push(`${a.file}: ${e.message}`); }
}
items.forEach((it, i) => { it.num = i + 1; });

// ---- Camera (orbit spherical, shared by grid + stage) ----
const camState = { target: new THREE.Vector3(0, 0, 0), dist: 40, fitDist: 40, yaw: 0, pitch: 1.02 };
function applyCamera() {
    const sp = Math.sin(camState.pitch);
    camera.position.set(
        camState.target.x + camState.dist * sp * Math.sin(camState.yaw),
        camState.target.y + camState.dist * Math.cos(camState.pitch),
        camState.target.z + camState.dist * sp * Math.cos(camState.yaw)
    );
    camera.lookAt(camState.target);
}
function zoomBy(k) {
    const min = state.mode === 'stage' ? 1.1 : 2.2;
    const max = state.mode === 'stage' ? 16 : 95;
    camState.dist = Math.min(max, Math.max(min, camState.dist * k));
    state.lastInteract = clock.elapsedTime;
    applyCamera();
    syncState();
}

// ---- Layout (grid mode) — same fit/cell math as asset-gallery.js ----
const CELL = 1.35;
function layout(visible) {
    const n = visible.length;
    const cols = n <= 30 ? 6 : 10;
    const rows = Math.max(1, Math.ceil(n / cols));
    visible.forEach((it, i) => {
        const col = i % cols, row = Math.floor(i / cols);
        it.obj.position.set(0, 0, 0);
        it.obj.scale.setScalar(1);
        it.obj.rotation.set(0, 0, 0);
        it.obj.updateWorldMatrix(true, true);
        let box3;
        try { box3 = new THREE.Box3().setFromObject(it.obj); }
        catch (e) { box3 = new THREE.Box3(new THREE.Vector3(-0.5, 0, -0.5), new THREE.Vector3(0.5, 1, 0.5)); }
        const size = box3.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z, 0.001);
        const fit = Math.min(1.12 / maxDim, 1);
        it.obj.scale.setScalar(fit);
        it.obj.updateWorldMatrix(true, true);
        let box2;
        try { box2 = new THREE.Box3().setFromObject(it.obj); } catch (e) { box2 = box3; }
        const cx = (box2.min.x + box2.max.x) / 2, cz = (box2.min.z + box2.max.z) / 2;
        it.obj.position.set(
            (col - (cols - 1) / 2) * CELL - cx,
            -box2.min.y,
            (row - (rows - 1) / 2) * CELL - cz
        );
        it._pos.copy(it.obj.position).add(new THREE.Vector3(cx, Math.max(0, (box2.max.y - box2.min.y) / 2), cz));
        it._foot = Math.max(box2.max.x - box2.min.x, box2.max.z - box2.min.z, 0.4);
        it.obj.visible = true;
        scene.add(it.obj);
    });
    for (const it of items) if (!visible.includes(it)) it.obj.visible = false;
    const gridW = cols * CELL, gridD = rows * CELL;
    const vHalf = THREE.MathUtils.degToRad(camera.fov) / 2;
    const hHalf = Math.atan(Math.tan(vHalf) * camera.aspect);
    camState.fitDist = Math.min(95, Math.max(gridW / (2 * Math.tan(hHalf)), gridD / (2 * Math.tan(vHalf))) * 1.3 + 4);
    camState.target.set(0, 0, 0);
    camState.yaw = 0; camState.pitch = 1.02;
    camState.dist = camState.fitDist;
    applyCamera();
}

// ---- Filter state, index menu (left) ----
const state = { pack: 'all', query: '', view: 'packs', selected: null, mode: 'grid', lastInteract: -10 };
const menuEl = document.getElementById('menu');
const listEl = document.getElementById('indexList');
const crumbEl = document.getElementById('crumbBar');
const footEl = document.getElementById('menuFoot');
const reportEl = document.getElementById('report');
const stageNameEl = document.getElementById('stageName');
const stageDescEl = document.getElementById('stageDesc');
const exitBtn = document.getElementById('exitStage');
const hintEl = document.getElementById('hint');
const searchEl = document.getElementById('search');

function matches(it) {
    if (state.pack === 'new') { if (!it.isNew) return false; }
    else if (state.pack !== 'all' && it.pack !== state.pack) return false;
    const q = state.query.trim().toLowerCase();
    return !q || it.name.toLowerCase().includes(q);
}
const currentList = () => items.filter(matches);
const packCount = p => p === 'all' ? items.length : p === 'new' ? items.filter(it => it.isNew).length : items.filter(it => it.pack === p).length;

function tagFor(it) {
    const base = it.pack === 'people' ? `<span class="idxTag tn">PEOPLE</span>`
        : it.pack === 'village' ? `<span class="idxTag tn">VILLAGE</span>`
        : it.pack === 'city' ? `<span class="idxTag horror">CITY</span>`
        : `<span class="idxTag">${it.pack.toUpperCase()}</span>`;
    return it.isNew ? base + ` <span class="idxTag" style="background:#eab308;color:#422006">★NEW</span>` : base;
}
function tagForLegacy(it) {
    if (it.pack === 'people') return `<span class="idxTag tn">PEOPLE</span>`;
    if (it.pack === 'village') return `<span class="idxTag tn">VILLAGE</span>`;
    if (it.pack === 'city') return `<span class="idxTag horror">CITY</span>`;
    return `<span class="idxTag">${it.pack.toUpperCase()}</span>`;
}
const PACK_ROWS = [
    { id: 'people', label: '1 · PEOPLE PACK' },
    { id: 'village', label: '2 · VILLAGE PACK' },
    { id: 'town', label: '3 · TOWN PACK' },
    { id: 'city', label: '4 · CITY PACK' },
    { id: 'world', label: '5 · WORLD PACK' },
    { id: 'universe', label: '6 · UNIVERSE PACK' },
    { id: 'all', label: 'ALL ASSETS' },
    { id: 'new', label: '★ NEW BUILDS' }
];
function packLabel(p) {
    const row = PACK_ROWS.find(r => r.id === p);
    return row ? row.label : 'ALL ASSETS';
}
const escHtml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function renderMenu() {
    const visible = currentList();
    if (state.view === 'search') {
        crumbEl.innerHTML = `<button id="crumbBack">← BACK</button><span id="crumbText">SEARCH “${escHtml(state.query)}” · in ${packLabel(state.pack)} (${visible.length})</span><button id="crumbClear">✕ CLEAR</button>`;
    } else if (state.view === 'pack') {
        crumbEl.innerHTML = `<button id="crumbBack">← PACKS</button><span id="crumbText">${packLabel(state.pack)} (${packCount(state.pack)})</span>`;
    } else {
        crumbEl.innerHTML = `<span id="crumbText">ALL PACKS — pick a situation (1–6), ALL, or ★ NEW BUILDS (latest batch only) to drill down</span>`;
    }
    const backBtn = crumbEl.querySelector('#crumbBack');
    if (backBtn) backBtn.addEventListener('click', () => backToPacks());
    const clearBtn = crumbEl.querySelector('#crumbClear');
    if (clearBtn) clearBtn.addEventListener('click', () => clearSearch());
    listEl.innerHTML = '';
    for (const it of items) it._row = null;
    if (state.view === 'packs') {
        for (const pr of PACK_ROWS) {
            const b = document.createElement('button');
            b.className = 'packRow';
            b.dataset.packrow = pr.id;
            b.innerHTML = `<span>${pr.label}</span><span class="cnt">${packCount(pr.id)}</span><span class="arr">›</span>`;
            b.addEventListener('click', () => drillPack(pr.id));
            listEl.appendChild(b);
        }
        return;
    }
    if (!visible.length) {
        const d = document.createElement('div');
        d.style.cssText = 'padding:14px;color:#b8aee0;font:13px system-ui,sans-serif;line-height:1.6';
        d.innerHTML = `No assets match “${escHtml(state.query)}” in ${packLabel(state.pack)}.<br>Clear the search or pick another pack.`;
        listEl.appendChild(d);
        return;
    }
    visible.forEach(it => {
        const row = document.createElement('button');
        row.className = 'idxRow' + (state.selected === it ? ' sel' : '');
        row.dataset.num = it.num;
        row.innerHTML = `<span class="idxNum">${String(it.num).padStart(3, '0')}</span><span class="idxName">${it.name}</span>${tagFor(it)}`;
        row.addEventListener('click', () => enterStage(it));
        listEl.appendChild(row);
        it._row = row;
    });
}
function drillPack(pack) {
    state.pack = pack;
    state.view = 'pack';
    state.query = '';
    searchEl.value = '';
    applyFilter();
}
function backToPacks() {
    state.pack = 'all';
    state.view = 'packs';
    state.query = '';
    searchEl.value = '';
    applyFilter();
}
function clearSearch() {
    state.query = '';
    searchEl.value = '';
    state.view = state.pack === 'all' ? 'packs' : 'pack';
    applyFilter();
    searchEl.focus();
}
function syncState() {
    window.__galleryState = {
        pack: state.pack, query: state.query, view: state.view, mode: state.mode,
        visible: currentList().length, selected: state.selected?.name || null,
        dist: Math.round(camState.dist * 10) / 10,
        yaw: Math.round(camState.yaw * 100) / 100
    };
}
function applyFilter() {
    if (state.mode === 'stage') exitStage(true);
    const visible = currentList();
    layout(visible);
    renderMenu();
    const byK = {};
    for (const it of visible) byK[it.kind] = (byK[it.kind] || 0) + 1;
    reportEl.textContent =
        `GLB ASSET GALLERY — ${visible.length}/${items.length} shown (${Object.entries(byK).map(([k, v]) => `${k} ${v}`).join(' · ')}) · pack ${state.pack.toUpperCase()}\n` +
        `TnGirl (factory) · KayQuer CC0 people · Pocket Hearth CC0 props\n` +
        (errors.length ? `ERRORS:\n${errors.join('\n')}` : 'no load errors');
    footEl.textContent = `${visible.length} of ${items.length} shown · ${packLabel(state.pack)} · click a number to open its stage`;
    syncState();
    return visible;
}
const scrim = document.getElementById('menuScrim');
function setMenu(open) {
    menuEl.classList.toggle('open', open);
    scrim.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    renderer.domElement.style.position = open ? 'fixed' : '';
    renderer.domElement.style.left = open ? '25vw' : '';
    renderer.domElement.style.top = open ? '0' : '';
    renderer.domElement.style.width = open ? '75vw' : '';
    renderer.domElement.style.height = open ? '100vh' : '';
    renderer.domElement.style.objectFit = 'contain';
}
function onSearch(value) {
    state.query = value;
    state.view = value.trim() ? 'search' : (state.pack === 'all' ? 'packs' : 'pack');
    applyFilter();
}

// ---- Stage mode ----
function descFor(it) {
    const lines = [
        `#${it.num} ${it.name}`,
        `${it.kind} · ${it.pack} pack · ${it.src}`,
        `File: ${it.file} · Clips (stored, not played here): ${it.clips.length ? it.clips.join(', ') : 'none'}`
    ];
    return lines.join('\n');
}
function enterStage(it, { keepCam = false } = {}) {
    if (!matches(it)) { state.pack = 'all'; state.query = ''; searchEl.value = ''; state.view = 'packs'; applyFilter(); }
    state.mode = 'stage';
    state.selected = it;
    for (const o of items) o.obj.visible = o === it;
    scene.add(it.obj);
    it.obj.position.set(0, 0, 0);
    it.obj.scale.setScalar(1);
    it.obj.rotation.set(0, 0, 0);
    it.obj.updateWorldMatrix(true, true);
    let box3;
    try { box3 = new THREE.Box3().setFromObject(it.obj); }
    catch (e) { box3 = new THREE.Box3(new THREE.Vector3(-0.5, 0, -0.5), new THREE.Vector3(0.5, 1, 0.5)); }
    const size = box3.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const fit = 1.5 / maxDim;
    it.obj.scale.setScalar(fit);
    it.obj.updateWorldMatrix(true, true);
    let box2;
    try { box2 = new THREE.Box3().setFromObject(it.obj); } catch (e) { box2 = box3; }
    it.obj.position.y = 0.07 - box2.min.y;
    it._foot = Math.max(size.x, size.z) * fit;
    stageDisc.visible = true;
    ring.visible = true;
    ring.position.set(0, 0.078, 0);
    ring.scale.setScalar(Math.max(0.5, it._foot * 0.62));
    const list = currentList();
    const idxInList = list.indexOf(it);
    stageNameEl.querySelector('.nm').textContent = `#${it.num} · ${it.name}`;
    stageNameEl.querySelector('.kb').textContent = `${it.kind.toUpperCase()} · ${it.pack.toUpperCase()} PACK · ${idxInList + 1} / ${list.length} in current view · ← → to browse`;
    stageNameEl.style.display = 'block';
    stageDescEl.querySelector('.txt').textContent = descFor(it);
    stageDescEl.style.display = 'flex';
    exitBtn.style.display = 'block';
    hintEl.style.display = 'none';
    for (const o of items) o._row?.classList.toggle('sel', o === it);
    renderMenu();
    if (!keepCam) {
        camState.target.set(0, 0.75, 0);
        camState.yaw = 0.55; camState.pitch = 1.02; camState.dist = 3.6;
    }
    state.lastInteract = clock.elapsedTime;
    applyCamera();
    syncState();
}
function exitStage(silent = false) {
    if (state.mode !== 'stage') return;
    state.mode = 'grid';
    state.selected = null;
    stageDisc.visible = false;
    ring.visible = false;
    stageNameEl.style.display = 'none';
    stageDescEl.style.display = 'none';
    exitBtn.style.display = 'none';
    hintEl.style.display = '';
    for (const o of items) o._row?.classList.remove('sel');
    if (!silent) applyFilter();
    else syncState();
}
function stepStage(dir) {
    const list = currentList();
    if (!list.length) return;
    let idx = state.selected ? list.indexOf(state.selected) : -1;
    if (idx < 0) idx = dir > 0 ? -1 : 0;
    const next = list[(idx + dir + list.length) % list.length];
    enterStage(next, { keepCam: state.mode === 'stage' });
}

// ---- UI wiring ----
document.getElementById('menuBtn').addEventListener('click', () => {
    const opening = !menuEl.classList.contains('open');
    setMenu(opening);
    if (opening) setTimeout(() => searchEl.focus(), 60);
});
document.getElementById('menuClose').addEventListener('click', () => setMenu(false));
scrim.addEventListener('click', () => setMenu(false));
document.getElementById('infoBtn').addEventListener('click', () => reportEl.classList.toggle('info-open'));
searchEl.addEventListener('input', () => onSearch(searchEl.value));
searchEl.addEventListener('keydown', e => e.stopPropagation());
document.getElementById('zoomIn').addEventListener('click', () => zoomBy(0.78));
document.getElementById('zoomOut').addEventListener('click', () => zoomBy(1.28));
document.getElementById('zoomReset').addEventListener('click', () => {
    if (state.mode === 'stage') { camState.target.set(0, 0.75, 0); camState.yaw = 0.55; camState.pitch = 1.02; camState.dist = 3.6; }
    else { camState.target.set(0, 0, 0); camState.yaw = 0; camState.pitch = 1.02; camState.dist = camState.fitDist; }
    state.lastInteract = clock.elapsedTime;
    applyCamera(); syncState();
});
let autoOrbit = false;
const orbitBtn = document.getElementById('orbitToggle');
orbitBtn.addEventListener('click', () => {
    autoOrbit = !autoOrbit;
    orbitBtn.textContent = autoOrbit ? '⏸' : '▶';
    orbitBtn.classList.toggle('active', autoOrbit);
    state.lastInteract = clock.elapsedTime;
});
document.getElementById('prevBtn').addEventListener('click', () => stepStage(-1));
document.getElementById('nextBtn').addEventListener('click', () => stepStage(1));
exitBtn.addEventListener('click', () => exitStage());

// Orbit drag + click-to-open (raycast) + wheel zoom — same factors as asset-gallery.js
const raycaster = new THREE.Raycaster();
let dragging = false, dragMoved = 0, lastX = 0, lastY = 0, downT = 0;
const canvas = renderer.domElement;
canvas.addEventListener('pointerdown', e => {
    dragging = true; dragMoved = 0; lastX = e.clientX; lastY = e.clientY; downT = performance.now();
    canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    dragMoved += Math.abs(dx) + Math.abs(dy);
    if (dragMoved > 3) {
        camState.yaw -= dx * 0.0075;
        camState.pitch = Math.min(1.48, Math.max(0.15, camState.pitch + dy * 0.005));
        state.lastInteract = clock.elapsedTime;
        applyCamera();
    }
});
canvas.addEventListener('pointerup', e => {
    const wasDrag = dragMoved > 6 || performance.now() - downT > 450;
    dragging = false;
    state.lastInteract = clock.elapsedTime;
    if (wasDrag || state.mode === 'stage') return;
    const ndc = new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(currentList().map(it => it.obj), true);
    if (hits.length) {
        let o = hits[0].object;
        while (o && !items.some(it => it.obj === o)) o = o.parent;
        const it = items.find(x => x.obj === o);
        if (it) enterStage(it);
    }
});
canvas.addEventListener('wheel', e => { e.preventDefault(); zoomBy(e.deltaY > 0 ? 1.12 : 0.89); }, { passive: false });
addEventListener('keydown', e => {
    if (e.target?.tagName === 'INPUT') return;
    if (e.key === 'ArrowRight') { stepStage(1); }
    else if (e.key === 'ArrowLeft') { stepStage(-1); }
    else if (e.key === 'Escape') { if (state.mode === 'stage') exitStage(); setMenu(false); }
    else if (e.key === '+' || e.key === '=') zoomBy(0.78);
    else if (e.key === '-') zoomBy(1.28);
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); menuEl.classList.add('open'); searchEl.focus(); }
});
addEventListener('resize', () => {
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
});

// ---- Go ----
applyFilter();
window.__galleryReady = true;

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;
    if (state.mode === 'stage' && autoOrbit && !dragging) {
        camState.yaw += dt * 0.22; // auto-orbit only while Play is pressed
        applyCamera();
    }
    if (ring.visible) ring.material.opacity = 0.65 + Math.sin(t * 5) * 0.3;
    renderer.render(scene, camera);
});
