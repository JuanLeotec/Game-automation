import { Miner } from './Miner.js';
import { Conveyor } from './Conveyor.js';
import { Chest } from './Chest.js';
import { Furnace } from './Furnace.js';
import { BUILDING_TYPES, BLOCKING_DECORATIONS } from '../utils/Constants.js';
import { eventBus } from '../utils/EventBus.js';

const FACTORIES = {
  [BUILDING_TYPES.MINER]: (x, y, r) => new Miner(x, y, r),
  [BUILDING_TYPES.CONVEYOR]: (x, y, r) => new Conveyor(x, y, r),
  [BUILDING_TYPES.CHEST]: (x, y, r) => new Chest(x, y, r),
  [BUILDING_TYPES.FURNACE]: (x, y, r) => new Furnace(x, y, r),
};

/**
 * BuildingManager
 * Owns every placed machine plus an occupancy index ("x,y" -> machine) for
 * O(1) collision checks and O(1) "what's on the tile in front of me"
 * queries (used heavily by Miner/Conveyor/Furnace output logic). Also
 * drives the ghost/preview while the player has a building selected,
 * rotation via R, and removal via right click.
 */
export class BuildingManager {
  constructor(world) {
    this.world = world;
    this.machines = [];
    this.occupancy = new Map();

    this.selectedType = null;
    this.previewRotation = 0;
    this.previewTile = null;
  }

  selectBuilding(type) {
    this.selectedType = type;
    eventBus.emit('build:selectionChanged', { type });
  }

  cancelSelection() {
    this.selectedType = null;
    this.previewTile = null;
  }

  rotatePreview() {
    this.previewRotation = (this.previewRotation + 1) % 4;
  }

  setPreviewTile(tileX, tileY) {
    this.previewTile = { x: tileX, y: tileY };
  }

  getMachineAt(tileX, tileY) {
    return this.occupancy.get(key(tileX, tileY)) || null;
  }

  isPlaceable(tileX, tileY) {
    if (!this.world.inBounds(tileX, tileY)) return false;
    const tile = this.world.getTile(tileX, tileY);
    if (!tile || !tile.walkable) return false;
    if (this.getMachineAt(tileX, tileY)) return false;
    if (this.world.isRuinAt && this.world.isRuinAt(tileX, tileY)) return false;
    const decoration = this.world.getDecorationAt ? this.world.getDecorationAt(tileX, tileY) : null;
    if (decoration && BLOCKING_DECORATIONS.has(decoration)) return false;
    return true;
  }

  /** Attempts to place the currently selected building at the given tile. Returns the machine or null. */
  placeAt(tileX, tileY) {
    if (!this.selectedType) return null;
    if (!this.isPlaceable(tileX, tileY)) return null;

    const factory = FACTORIES[this.selectedType];
    const machine = factory(tileX, tileY, this.previewRotation);
    this.machines.push(machine);
    this.occupancy.set(key(tileX, tileY), machine);
    // Clear any cosmetic decoration under the new building so the scene
    // stays readable (a miner sitting on top of a flower sprite looks odd).
    if (this.world.clearDecorationAt) this.world.clearDecorationAt(tileX, tileY);
    eventBus.emit('build:placed', { machine });
    return machine;
  }

  removeAt(tileX, tileY) {
    const machine = this.getMachineAt(tileX, tileY);
    if (!machine) return null;
    this.occupancy.delete(key(tileX, tileY));
    this.machines = this.machines.filter((m) => m !== machine);
    eventBus.emit('build:removed', { machine });
    return machine;
  }

  update(dt, particles) {
    for (const machine of this.machines) machine.update(dt, this.world, this, particles);
  }

  render(ctx, tileSize, camera) {
    const rect = camera.getVisibleWorldRect();
    for (const machine of this.machines) {
      const mx = machine.tileX * tileSize;
      const my = machine.tileY * tileSize;
      if (mx + tileSize < rect.left || mx > rect.right || my + tileSize < rect.top || my > rect.bottom) continue;
      machine.render(ctx, tileSize);
    }
  }

  /** Draws the translucent ghost of the building about to be placed, including its footprint outline. */
  renderPreview(ctx, tileSize) {
    if (!this.selectedType || !this.previewTile) return;
    const { x, y } = this.previewTile;
    const valid = this.isPlaceable(x, y);

    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.translate(x * tileSize, y * tileSize);
    ctx.fillStyle = valid ? '#4ade80' : '#ef4444';
    ctx.fillRect(2, 2, tileSize - 4, tileSize - 4);
    ctx.strokeStyle = valid ? '#bbf7d0' : '#fecaca';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.strokeRect(2, 2, tileSize - 4, tileSize - 4);
    ctx.setLineDash([]);

    // Direction indicator matches the rotation that will be applied.
    const dirAngle = (this.previewRotation * Math.PI) / 2;
    ctx.translate(tileSize / 2, tileSize / 2);
    ctx.rotate(dirAngle);
    ctx.fillStyle = '#0d1117';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.3, 0);
    ctx.lineTo(tileSize * 0.12, -tileSize * 0.12);
    ctx.lineTo(tileSize * 0.12, tileSize * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  serialize() {
    return this.machines.map((m) => {
      const base = m.toJSON();
      if (m.type === BUILDING_TYPES.MINER) {
        base.bufferItem = m.bufferItem;
        base.bufferQty = m.bufferQty;
      }
      if (m.type === BUILDING_TYPES.CONVEYOR) {
        base.items = m.items;
      }
      if (m.type === BUILDING_TYPES.CHEST) {
        base.inventory = m.inventory.toJSON();
      }
      if (m.type === BUILDING_TYPES.FURNACE) {
        base.oreItem = m.oreItem;
        base.oreQty = m.oreQty;
        base.fuelQty = m.fuelQty;
        base.outputItem = m.outputItem;
        base.outputQty = m.outputQty;
      }
      return base;
    });
  }

  loadFromSave(data = []) {
    this.machines = [];
    this.occupancy.clear();
    for (const entry of data) {
      const factory = FACTORIES[entry.type];
      if (!factory) continue; // unknown/future building type in an old or newer save - skip gracefully
      const machine = factory(entry.tileX, entry.tileY, entry.rotation);
      if (entry.type === BUILDING_TYPES.MINER) {
        machine.bufferItem = entry.bufferItem || null;
        machine.bufferQty = entry.bufferQty || 0;
      }
      if (entry.type === BUILDING_TYPES.CONVEYOR) {
        machine.items = entry.items || [];
      }
      if (entry.type === BUILDING_TYPES.CHEST) {
        machine.inventory.loadJSON(entry.inventory || []);
      }
      if (entry.type === BUILDING_TYPES.FURNACE) {
        machine.oreItem = entry.oreItem || null;
        machine.oreQty = entry.oreQty || 0;
        machine.fuelQty = entry.fuelQty || 0;
        machine.outputItem = entry.outputItem || null;
        machine.outputQty = entry.outputQty || 0;
      }
      this.machines.push(machine);
      this.occupancy.set(key(entry.tileX, entry.tileY), machine);
      // A building placed in a previous session should also have cleared
      // any decoration that was under it back then.
      if (this.world.clearDecorationAt) this.world.clearDecorationAt(entry.tileX, entry.tileY);
    }
  }
}

function key(x, y) {
  return `${x},${y}`;
}
