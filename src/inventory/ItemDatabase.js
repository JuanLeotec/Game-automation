import { ITEM_IDS, INVENTORY_TUNING } from '../utils/Constants.js';

/**
 * ItemDatabase
 * Single source of truth for item metadata (name, description, max stack,
 * icon color). Adding a new resource in the future means adding one entry
 * here - nothing else needs to change.
 */
const ITEMS = {
  [ITEM_IDS.IRON_ORE]: {
    id: ITEM_IDS.IRON_ORE,
    name: 'Mineral de Hierro',
    description: 'Roca rica en hierro, base para fundir lingotes.',
    maxStack: INVENTORY_TUNING.DEFAULT_MAX_STACK,
    color: '#b9c2cc',
    accent: '#8a97a8',
  },
  [ITEM_IDS.COPPER_ORE]: {
    id: ITEM_IDS.COPPER_ORE,
    name: 'Mineral de Cobre',
    description: 'Roca con vetas de cobre, conductor esencial.',
    maxStack: INVENTORY_TUNING.DEFAULT_MAX_STACK,
    color: '#d97757',
    accent: '#9c4a2c',
  },
  [ITEM_IDS.COAL]: {
    id: ITEM_IDS.COAL,
    name: 'Carbón',
    description: 'Combustible sólido para máquinas y fundición.',
    maxStack: INVENTORY_TUNING.DEFAULT_MAX_STACK,
    color: '#2b2f36',
    accent: '#16181c',
  },
  [ITEM_IDS.STONE]: {
    id: ITEM_IDS.STONE,
    name: 'Piedra',
    description: 'Material de construcción básico.',
    maxStack: INVENTORY_TUNING.DEFAULT_MAX_STACK,
    color: '#9a958a',
    accent: '#6b675f',
  },
  [ITEM_IDS.IRON_INGOT]: {
    id: ITEM_IDS.IRON_INGOT,
    name: 'Lingote de Hierro',
    description: 'Hierro fundido y purificado, listo para fabricar piezas.',
    maxStack: INVENTORY_TUNING.DEFAULT_MAX_STACK,
    color: '#e3e8ed',
    accent: '#aab4c0',
    shape: 'ingot',
  },
  [ITEM_IDS.COPPER_INGOT]: {
    id: ITEM_IDS.COPPER_INGOT,
    name: 'Lingote de Cobre',
    description: 'Cobre fundido, conductor ideal para circuitos futuros.',
    maxStack: INVENTORY_TUNING.DEFAULT_MAX_STACK,
    color: '#e08a52',
    accent: '#b15a2c',
    shape: 'ingot',
  },
};

export const ItemDatabase = {
  get(itemId) {
    return ITEMS[itemId] || null;
  },
  all() {
    return Object.values(ITEMS);
  },
  maxStackFor(itemId) {
    const def = ITEMS[itemId];
    return def ? def.maxStack : INVENTORY_TUNING.DEFAULT_MAX_STACK;
  },
};
