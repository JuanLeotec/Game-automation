import { TILE_WALKABLE } from '../utils/Constants.js';

/**
 * Tile
 * Plain data holder for one cell of the world grid. Kept intentionally
 * tiny (no methods that allocate) because the grid can contain 100,000+
 * instances - this class only stores what render/collision actually need.
 */
export class Tile {
  constructor(type) {
    this.type = type;
    this.walkable = TILE_WALKABLE[type];
  }
}
