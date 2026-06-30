import { createId } from '../utils/IDGenerator.js';
import { DIRECTIONS } from '../utils/Constants.js';

/**
 * Machine
 * Base class for everything placed via the building system (miner,
 * conveyor, chest...). Unlike Entity, machines are grid-aligned and static
 * - they live at integer tile coordinates and only rotate in 90° steps.
 * Subclasses implement update(dt, world, buildingManager) and
 * render(ctx, tileSize).
 */
export class Machine {
  constructor(type, tileX, tileY, rotation = 0) {
    this.id = createId('machine');
    this.type = type;
    this.tileX = tileX;
    this.tileY = tileY;
    this.rotation = rotation; // 0-3, see DIRECTIONS
    this.footprint = { width: 1, height: 1 };
  }

  get outputDirection() {
    return DIRECTIONS[this.rotation];
  }

  get outputTile() {
    const dir = this.outputDirection;
    return { x: this.tileX + dir.x, y: this.tileY + dir.y };
  }

  rotate() {
    this.rotation = (this.rotation + 1) % 4;
  }

  update(_dt, _world, _buildingManager, _particles) {
    // Overridden by subclasses.
  }

  render(_ctx, _tileSize) {
    // Overridden by subclasses.
  }

  /** Used by the hover tooltip (ui/Tooltip.js). Override per subclass for real info. */
  getTooltipInfo() {
    return { title: this.type, lines: [] };
  }

  /** Whether this machine's internal storage can currently accept the given item. */
  acceptsItem(_itemId) {
    return false;
  }

  /** Pushes one unit of itemId into this machine. Returns true if accepted. */
  receiveItem(_itemId) {
    return false;
  }

  toJSON() {
    return { id: this.id, type: this.type, tileX: this.tileX, tileY: this.tileY, rotation: this.rotation };
  }
}
