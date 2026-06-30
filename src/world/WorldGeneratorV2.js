import { SeededRandom } from '../utils/IDGenerator.js';
import { TILE_TYPES, RESOURCE_TYPES, BIOME_TYPES } from '../utils/Constants.js';

/**
 * WorldGeneratorV2
 * The v0.0.2 generator. Still 100% deterministic from `seed` (same
 * trick as v1 - see TileMap.js for why that keeps saves tiny), but adds:
 *  - a second noise channel (moisture) to paint biomes on top of the base
 *    terrain, which only changes look/decorations, never walkability;
 *  - decorations (trees, bushes, flowers, rocks, reeds, ruins) as a sparse
 *    visual-only layer;
 *  - ore deposits as organic, multi-tile blobs instead of near-perfect
 *    circles, so they read as natural deposits rather than stamped shapes.
 *
 * IMPORTANT: this file must never be imported by anything that needs to
 * reproduce a v0.0.1 world - that is what WorldGeneratorV1.js is for.
 * TileMap picks one or the other based on the save's worldGenVersion.
 */
export class WorldGeneratorV2 {
  constructor(seed, width, height) {
    this.seed = seed;
    this.width = width;
    this.height = height;
    this.rng = new SeededRandom(seed);
    this._elevation = buildLattice(new SeededRandom(seed * 7 + 1));
    this._detail = buildLattice(new SeededRandom(seed * 13 + 2));
    this._moisture = buildLattice(new SeededRandom(seed * 31 + 5));
    this._oreField = buildLattice(new SeededRandom(seed * 53 + 9));
  }

  _elevationAt(x, y) {
    const a = sampleLattice(this._elevation, x / 9, y / 9);
    const b = sampleLattice(this._detail, x / 23, y / 23);
    return a * 0.65 + b * 0.35;
  }

  _moistureAt(x, y) {
    return sampleLattice(this._moisture, x / 27, y / 27);
  }

  tileTypeAt(x, y) {
    const n = this._elevationAt(x, y);
    const cx = this.width / 2;
    const cy = this.height / 2;
    const distFromCenter = Math.hypot(x - cx, y - cy) / Math.hypot(cx, cy);

    if (n < 0.3) return TILE_TYPES.WATER;
    if (n < 0.38) return TILE_TYPES.SAND;
    if (n > 0.74 && distFromCenter > 0.22) return TILE_TYPES.STONE;
    return TILE_TYPES.GRASS;
  }

  /** Biome only affects visuals/decorations - never walkability. */
  biomeAt(x, y, tileType, isNearWater) {
    if (tileType === TILE_TYPES.SAND) return BIOME_TYPES.DESERT;
    if (tileType === TILE_TYPES.STONE) return BIOME_TYPES.MOUNTAIN;
    if (tileType !== TILE_TYPES.GRASS) return BIOME_TYPES.GRASSLAND;

    const moisture = this._moistureAt(x, y);
    if (moisture > 0.45 && isNearWater) return BIOME_TYPES.SWAMP;
    if (moisture > 0.58) return BIOME_TYPES.FOREST;
    return BIOME_TYPES.GRASSLAND;
  }

  /** Cheap 3x3 "is there water adjacent" check, used to seed swamps near lakes. */
  isNearWater(x, y) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (this.tileTypeAt(x + dx, y + dy) === TILE_TYPES.WATER) return true;
      }
    }
    return false;
  }

  /** Decoration sprite key for a tile, or null. Sparse and biome-dependent. */
  decorationAt(x, y, tileType, biome, hasResource) {
    if (hasResource || tileType === TILE_TYPES.WATER) return null;
    const roll = sampleLattice(this._detail, x / 3.3 + 0.5, y / 3.3 + 0.5);

    if (biome === BIOME_TYPES.FOREST) {
      if (roll > 0.82) return 'tree_pine';
      if (roll > 0.7) return 'tree_round';
      if (roll > 0.63) return 'bush';
      return null;
    }
    if (biome === BIOME_TYPES.GRASSLAND) {
      if (roll > 0.93) return 'tree_round';
      if (roll > 0.88) return 'flower';
      if (roll > 0.84) return 'bush';
      return null;
    }
    if (biome === BIOME_TYPES.DESERT) {
      if (roll > 0.9) return 'cactus';
      if (roll > 0.85) return 'dune_rock';
      return null;
    }
    if (biome === BIOME_TYPES.MOUNTAIN) {
      if (roll > 0.8) return 'rock_cluster';
      return null;
    }
    if (biome === BIOME_TYPES.SWAMP) {
      if (roll > 0.78) return 'reeds';
      if (roll > 0.7) return 'dead_tree';
      return null;
    }
    return null;
  }

  /** Very rare decorative industrial ruins, away from spawn. */
  isRuin(x, y) {
    const cx = this.width / 2;
    const cy = this.height / 2;
    const dist = Math.hypot(x - cx, y - cy);
    if (dist < 20) return false;
    const roll = sampleLattice(this._oreField, x / 4.1 + 0.25, y / 4.1 + 0.25);
    return roll > 0.975;
  }

  /** Organic ore deposit blobs - returns {type, tileX, tileY} entries. */
  generateResourceNodes() {
    const nodes = [];
    const clusterCount = Math.floor((this.width * this.height) / 700);
    const oreTypes = [RESOURCE_TYPES.IRON, RESOURCE_TYPES.COPPER, RESOURCE_TYPES.COAL];

    for (let i = 0; i < clusterCount; i++) {
      const type = oreTypes[this.rng.int(0, oreTypes.length - 1)];
      const cx = this.rng.int(5, this.width - 6);
      const cy = this.rng.int(5, this.height - 6);
      const radius = this.rng.int(3, 6);
      const fieldOffsetX = this.rng.next() * 50;
      const fieldOffsetY = this.rng.next() * 50;

      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const x = cx + dx;
          const y = cy + dy;
          if (x < 0 || y < 0 || x >= this.width || y >= this.height) continue;
          if (this.tileTypeAt(x, y) === TILE_TYPES.WATER) continue;

          const distRatio = Math.hypot(dx, dy) / radius;
          if (distRatio > 1) continue;
          // Organic falloff: blend distance-from-center with local noise so
          // the edge of the deposit is irregular instead of a clean circle.
          const edgeNoise = sampleLattice(
            this._oreField,
            (x + fieldOffsetX) / 4,
            (y + fieldOffsetY) / 4
          );
          const keepChance = (1 - distRatio) * 0.7 + edgeNoise * 0.5;
          if (keepChance < 0.45) continue;

          nodes.push({ type, tileX: x, tileY: y });
        }
      }
    }
    return nodes;
  }
}

function buildLattice(rng) {
  const resolution = 20;
  const lattice = [];
  for (let y = 0; y <= resolution; y++) {
    const row = [];
    for (let x = 0; x <= resolution; x++) row.push(rng.next());
    lattice.push(row);
  }
  return { resolution, values: lattice };
}

function sampleLattice(lattice, nx, ny) {
  const { resolution, values } = lattice;
  const fx = wrap01(nx) * resolution;
  const fy = wrap01(ny) * resolution;
  const x0 = Math.floor(fx) % resolution;
  const y0 = Math.floor(fy) % resolution;
  const x1 = (x0 + 1) % resolution;
  const y1 = (y0 + 1) % resolution;
  const tx = fx - Math.floor(fx);
  const ty = fy - Math.floor(fy);

  const v00 = values[y0][x0];
  const v10 = values[y0][x1];
  const v01 = values[y1][x0];
  const v11 = values[y1][x1];

  const top = lerp(v00, v10, smooth(tx));
  const bottom = lerp(v01, v11, smooth(tx));
  return lerp(top, bottom, smooth(ty));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}
function smooth(t) {
  return t * t * (3 - 2 * t);
}
function wrap01(v) {
  const m = v % 1;
  return m < 0 ? m + 1 : Math.min(m, 0.999999);
}
