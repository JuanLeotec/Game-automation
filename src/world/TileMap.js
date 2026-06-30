import { Tile } from './Tile.js';
import { ResourceNode } from './ResourceNode.js';
import { WorldGeneratorV1 } from './WorldGeneratorV1.js';
import { WorldGeneratorV2 } from './WorldGeneratorV2.js';
import { TILE_SIZE, WORLD_GEN_VERSION, BIOME_TYPES } from '../utils/Constants.js';

/**
 * TileMap
 * Owns the tile grid, resource node lookup and decoration layer for the
 * world. Generation is delegated to a versioned generator class so this
 * class only deals with storage and queries.
 *
 * Why versioned: v0.0.2 introduced biomes/decorations/organic ore blobs
 * (WorldGeneratorV2). Saves created under v0.0.1 stored no generator
 * version, so they default to version 1 and keep regenerating with the
 * *original* algorithm (WorldGeneratorV1) forever - otherwise loading an
 * old save would shift the terrain under machines the player already
 * built. New games always use the latest generator.
 */
export class TileMap {
  constructor(width, height, seed, genVersion = WORLD_GEN_VERSION) {
    this.width = width;
    this.height = height;
    this.seed = seed;
    this.genVersion = genVersion;
    this.tileSize = TILE_SIZE;

    this.tiles = [];
    this.resourceNodes = new Map();
    this.decorations = new Map(); // "x,y" -> decoration sprite key
    this.ruins = new Set(); // "x,y" tiles flagged as industrial ruins

    this._generate();
  }

  _generate() {
    if (this.genVersion <= 1) {
      this._generateV1();
    } else {
      this._generateV2();
    }
  }

  _generateV1() {
    const generator = new WorldGeneratorV1(this.seed, this.width, this.height);
    for (let y = 0; y < this.height; y++) {
      const row = new Array(this.width);
      for (let x = 0; x < this.width; x++) {
        row[x] = new Tile(generator.tileTypeAt(x, y), BIOME_TYPES.GRASSLAND);
      }
      this.tiles.push(row);
    }
    for (const { type, tileX, tileY } of generator.generateResourceNodes()) {
      this.resourceNodes.set(key(tileX, tileY), new ResourceNode(type, tileX, tileY));
    }
  }

  _generateV2() {
    const generator = new WorldGeneratorV2(this.seed, this.width, this.height);

    for (let y = 0; y < this.height; y++) {
      const row = new Array(this.width);
      for (let x = 0; x < this.width; x++) {
        const type = generator.tileTypeAt(x, y);
        const biome = generator.biomeAt(x, y, type, generator.isNearWater(x, y));
        row[x] = new Tile(type, biome);
        if (generator.isRuin(x, y)) this.ruins.add(key(x, y));
      }
      this.tiles.push(row);
    }

    for (const { type, tileX, tileY } of generator.generateResourceNodes()) {
      this.resourceNodes.set(key(tileX, tileY), new ResourceNode(type, tileX, tileY));
    }

    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (this.ruins.has(key(x, y))) continue;
        const tile = this.tiles[y][x];
        const hasResource = this.resourceNodes.has(key(x, y));
        const decoration = generator.decorationAt(x, y, tile.type, tile.biome, hasResource);
        if (decoration) this.decorations.set(key(x, y), decoration);
      }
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

  getDecorationAt(tileX, tileY) {
    return this.decorations.get(key(tileX, tileY)) || null;
  }

  isRuinAt(tileX, tileY) {
    return this.ruins.has(key(tileX, tileY));
  }

  /** Clears a decoration once a building is placed on top of it (keeps the scene readable). */
  clearDecorationAt(tileX, tileY) {
    this.decorations.delete(key(tileX, tileY));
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
