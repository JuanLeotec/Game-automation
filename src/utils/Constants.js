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

// Biomes are an additional visual/decoration layer on top of TILE_TYPES.
// They never change walkability - only palette, decoration density and the
// mix of ores that tend to spawn nearby. Keeping them orthogonal to
// TILE_TYPES is what lets v0.0.1 saves (which know nothing about biomes)
// keep working: a tile simply defaults to the grassland biome if missing.
export const BIOME_TYPES = Object.freeze({
  GRASSLAND: 'pradera',
  FOREST: 'bosque',
  DESERT: 'desierto',
  MOUNTAIN: 'montana',
  SWAMP: 'pantano',
});

export const ITEM_IDS = Object.freeze({
  IRON_ORE: 'iron_ore',
  COPPER_ORE: 'copper_ore',
  COAL: 'coal',
  STONE: 'stone',
  IRON_INGOT: 'iron_ingot',
  COPPER_INGOT: 'copper_ingot',
});

export const BUILDING_TYPES = Object.freeze({
  MINER: 'miner',
  CONVEYOR: 'conveyor',
  CHEST: 'chest',
  FURNACE: 'furnace',
});

export const BUILD_CATEGORIES = Object.freeze({
  PRODUCTION: 'produccion',
  LOGISTICS: 'logistica',
  STORAGE: 'almacenamiento',
  ENERGY: 'energia',
  DECORATION: 'decoracion',
});

// Single source of truth for the build menu: which buildings exist, which
// category they belong to, their hotkey and their display glyph/label.
// BuildMenu.js only renders this list - it has no building knowledge of its
// own, so adding a building later (e.g. a generator under "Energía") means
// adding one entry here.
export const BUILD_OPTIONS = [
  {
    type: BUILDING_TYPES.MINER,
    category: BUILD_CATEGORIES.PRODUCTION,
    label: 'Minero',
    glyph: '⛏',
    hotkey: 'Digit1',
  },
  {
    type: BUILDING_TYPES.FURNACE,
    category: BUILD_CATEGORIES.PRODUCTION,
    label: 'Horno',
    glyph: '🔥',
    hotkey: 'Digit4',
  },
  {
    type: BUILDING_TYPES.CONVEYOR,
    category: BUILD_CATEGORIES.LOGISTICS,
    label: 'Cinta',
    glyph: '➤',
    hotkey: 'Digit2',
  },
  {
    type: BUILDING_TYPES.CHEST,
    category: BUILD_CATEGORIES.STORAGE,
    label: 'Cofre',
    glyph: '▭',
    hotkey: 'Digit3',
  },
];

export const CATEGORY_LABELS = Object.freeze({
  [BUILD_CATEGORIES.PRODUCTION]: 'Producción',
  [BUILD_CATEGORIES.LOGISTICS]: 'Logística',
  [BUILD_CATEGORIES.STORAGE]: 'Almacenamiento',
  [BUILD_CATEGORIES.ENERGY]: 'Energía',
  [BUILD_CATEGORIES.DECORATION]: 'Decoración',
});

// Categories with no buildings yet ship as visible-but-disabled tabs so the
// menu already communicates where electricity/decoration will live in
// future versions, per the v0.0.2 brief.
export const UPCOMING_CATEGORIES = [BUILD_CATEGORIES.ENERGY, BUILD_CATEGORIES.DECORATION];

// Decorations the player can build over (purely cosmetic ground cover) vs
// ones solid enough that a machine shouldn't be placed on top of them.
// Anything not listed here is treated as non-blocking.
export const BLOCKING_DECORATIONS = new Set([
  'tree_pine',
  'tree_round',
  'dead_tree',
  'rock_cluster',
  'dune_rock',
  'cactus',
  'ruins',
]);

export const PARTICLE_TUNING = {
  MAX_PARTICLES: 400,
};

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

export const FURNACE_TUNING = {
  SMELT_SECONDS: 3,
  ORE_CAPACITY: 25,
  FUEL_CAPACITY: 25,
  OUTPUT_CAPACITY: 25,
  FUEL_PER_SMELT: 1,
};

// Maps an ore item to the ingot it produces in the furnace. Kept here
// rather than hardcoded in Furnace.js so future recipes are a one-line add.
export const SMELTING_RECIPES = {
  [ITEM_IDS.IRON_ORE]: ITEM_IDS.IRON_INGOT,
  [ITEM_IDS.COPPER_ORE]: ITEM_IDS.COPPER_INGOT,
};

export const DAY_NIGHT_TUNING = {
  CYCLE_SECONDS: 480, // full day+night length
  MIN_LIGHT: 0.4, // ambient brightness multiplier at the darkest point of night
};

// Resolution of the virtual pixel grid used to draw every procedural
// pixel-art sprite (player, machines, props, resources). Drawing at a fixed
// low resolution and scaling up on render is what gives the crisp "pixel
// art" look without needing external image assets.
export const SPRITE_GRID = 16;

// Bump this whenever WorldGenerator's algorithm changes in a way that would
// shift terrain under existing saves. TileMap reads the version stored in a
// save (defaulting to 1 for anything saved before this constant existed) so
// old worlds keep regenerating exactly as they were, while new games get the
// latest generator.
export const WORLD_GEN_VERSION = 2;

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
