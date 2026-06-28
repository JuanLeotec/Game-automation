import { Tile } from './Tile.js';
import { ResourceNode } from './ResourceNode.js';
import { WorldGenerator } from './WorldGenerator.js';
import { TILE_SIZE } from '../utils/Constants.js';

/**
 * TileMap
 * Owns the tile grid and resource node lookup for the world. Generation is
 * delegated to WorldGenerator so this class only deals with storage and
 * queries - the part that render/collision/save actually need at runtime.
 *
 * Resource nodes are stored in a Map keyed by "x,y" for O(1) lookup, which
 * matters once thousands of machines start asking "is there ore at my
 * tile?" every frame.
 */
export class TileMap {
  constructor(width, height, seed) {
    this.width = width;
    this.height = height;
    this.seed = seed;
    this.tileSize = TILE_SIZE;

    this.tiles = [];
    this.resourceNodes = new Map();

    this._generate();
  }

  _generate() {
    const generator = new WorldGenerator(this.seed, this.width, this.height);
    for (let y = 0; y < this.height; y++) {
      const row = new Array(this.width);
      for (let x = 0; x < this.width; x++) {
        row[x] = new Tile(generator.tileTypeAt(x, y));
      }
      this.tiles.push(row);
    }

    for (const { type, tileX, tileY } of generator.generateResourceNodes()) {
      this.resourceNodes.set(key(tileX, tileY), new ResourceNode(type, tileX, tileY));
    }
  }

  inBounds(tileX, tileY) {
    return tileX >= 0 && tileY >= 0 && tileX < this.width && tileY < this.height;
  }

  getTile(tileX, tileY) {
    if (!this.inBounds(tileX, tileY)) return null;
    return this.tiles[tileY][tileX];
  }

  getResourceAt(tileX, tileY) {
    return this.resourceNodes.get(key(tileX, tileY)) || null;
  }

  /** Removes a depleted node so future lookups stay fast. */
  removeResourceAt(tileX, tileY) {
    this.resourceNodes.delete(key(tileX, tileY));
  }

  /** Restores depletion state from a save file (sparse - only depleted nodes are listed). */
  applyDepletionDeltas(depletedKeys = []) {
    for (const k of depletedKeys) this.resourceNodes.delete(k);
  }

  getDepletionDeltas() {
    // Placeholder for future depletable ore: currently nodes are infinite,
    // so there is nothing to persist yet. Kept here so SaveManager already
    // has a stable call site for when depletion ships.
    return [];
  }

  worldToTile(worldX, worldY) {
    return { x: Math.floor(worldX / this.tileSize), y: Math.floor(worldY / this.tileSize) };
  }

  tileToWorldCenter(tileX, tileY) {
    return {
      x: tileX * this.tileSize + this.tileSize / 2,
      y: tileY * this.tileSize + this.tileSize / 2,
    };
  }

  get pixelWidth() {
    return this.width * this.tileSize;
  }
  get pixelHeight() {
    return this.height * this.tileSize;
  }

  /** Returns the tile-index rectangle currently visible, for render culling. */
  getVisibleTileRange(worldRect) {
    const minX = Math.max(0, Math.floor(worldRect.left / this.tileSize) - 1);
    const minY = Math.max(0, Math.floor(worldRect.top / this.tileSize) - 1);
    const maxX = Math.min(this.width - 1, Math.ceil(worldRect.right / this.tileSize) + 1);
    const maxY = Math.min(this.height - 1, Math.ceil(worldRect.bottom / this.tileSize) + 1);
    return { minX, minY, maxX, maxY };
  }
}

function key(x, y) {
  return `${x},${y}`;
}
