/**
 * Constants
 * Every "magic number" that more than one module needs lives here. When
 * tuning the game (tile size, map size, mining speed, belt speed...) this is
 * the only file that should need editing.
 */

export const TILE_SIZE = 32;

export const WORLD = {
  WIDTH_TILES: 128,
  HEIGHT_TILES: 128,
  SEED_DEFAULT: 1337,
};

export const TILE_TYPES = Object.freeze({
  GRASS: 'grass',
  SAND: 'sand',
  WATER: 'water',
  STONE: 'stone',
});

export const TILE_WALKABLE = Object.freeze({
  [TILE_TYPES.GRASS]: true,
  [TILE_TYPES.SAND]: true,
  [TILE_TYPES.WATER]: false,
  [TILE_TYPES.STONE]: true,
});

export const TILE_COLORS = Object.freeze({
  [TILE_TYPES.GRASS]: '#3a5a40',
  [TILE_TYPES.SAND]: '#c9b27c',
  [TILE_TYPES.WATER]: '#1d4e6b',
  [TILE_TYPES.STONE]: '#5c5f66',
});

export const RESOURCE_TYPES = Object.freeze({
  IRON: 'iron_ore',
  COPPER: 'copper_ore',
  COAL: 'coal',
});

export const ITEM_IDS = Object.freeze({
  IRON_ORE: 'iron_ore',
  COPPER_ORE: 'copper_ore',
  COAL: 'coal',
  STONE: 'stone',
});

export const BUILDING_TYPES = Object.freeze({
  MINER: 'miner',
  CONVEYOR: 'conveyor',
  CHEST: 'chest',
});

// Cardinal directions used for machine rotation. Index = rotation state.
// 0: North (up), 1: East (right), 2: South (down), 3: West (left).
export const DIRECTIONS = [
  { x: 0, y: -1, name: 'N' },
  { x: 1, y: 0, name: 'E' },
  { x: 0, y: 1, name: 'S' },
  { x: -1, y: 0, name: 'W' },
];

export const MACHINE_TUNING = {
  MINER_MINE_INTERVAL: 1.2, // seconds per resource unit extracted
  MINER_INTERNAL_CAPACITY: 50,
  CONVEYOR_SPEED: 1.4, // tiles per second
  CONVEYOR_MAX_ITEMS: 4,
  CHEST_SLOTS: 20,
};

export const PLAYER_TUNING = {
  SPEED: 180, // pixels per second
  INTERACT_RANGE: 56,
};

export const CAMERA_TUNING = {
  MIN_ZOOM: 0.4,
  MAX_ZOOM: 2.5,
  ZOOM_STEP: 0.1,
  SMOOTHING: 10, // higher = snappier follow
};

export const INVENTORY_TUNING = {
  PLAYER_SLOTS: 30,
  QUICKBAR_SLOTS: 10,
  DEFAULT_MAX_STACK: 100,
};

export const SAVE_KEY = 'titan_save_v1';
export const AUTOSAVE_INTERVAL = 15; // seconds
