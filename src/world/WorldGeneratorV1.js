import { SeededRandom } from '../utils/IDGenerator.js';
import { TILE_TYPES, RESOURCE_TYPES } from '../utils/Constants.js';

/**
 * WorldGeneratorV1 — FROZEN, do not modify.
 * This is the exact v0.0.1 world generation algorithm, kept byte-for-byte
 * so any save created before v0.0.2 keeps regenerating the same terrain its
 * machines were built on. All new development happens in
 * world/WorldGeneratorV2.js instead.
 *
 * WorldGenerator
 * Produces a deterministic tile grid + resource node list from a single
 * numeric seed. Because everything here is a pure function of `seed`, the
 * save file never needs to store the map itself - only the seed and any
 * deltas (depletion, in future versions). This is the key trick that keeps
 * the game scalable to huge maps without bloating localStorage.
 *
 * Biome layout: cheap smoothed value-noise (two octaves) maps to
 * grass/sand/stone/water. Ore deposits are scattered as small circular
 * clusters on top of stone, biased away from the spawn area.
 */
export class WorldGeneratorV1 {
  constructor(seed, width, height) {
    this.seed = seed;
    this.width = width;
    this.height = height;
    this.rng = new SeededRandom(seed);
    // Independent noise lattices per octave/purpose so they don't correlate.
    this._latticeA = buildLattice(width, height, new SeededRandom(seed * 7 + 1));
    this._latticeB = buildLattice(width, height, new SeededRandom(seed * 13 + 2));
  }

  noise(x, y) {
    const a = sampleLattice(this._latticeA, x / 9, y / 9, this.width, this.height);
    const b = sampleLattice(this._latticeB, x / 23, y / 23, this.width, this.height);
    return a * 0.65 + b * 0.35;
  }

  tileTypeAt(x, y) {
    const n = this.noise(x, y);
    const cx = this.width / 2;
    const cy = this.height / 2;
    const distFromCenter = Math.hypot(x - cx, y - cy) / Math.hypot(cx, cy);

    if (n < 0.32) return TILE_TYPES.WATER;
    if (n < 0.4) return TILE_TYPES.SAND;
    if (n > 0.72 && distFromCenter > 0.25) return TILE_TYPES.STONE;
    return TILE_TYPES.GRASS;
  }

  /** Generates ore deposit clusters and returns them as plain {type,tileX,tileY} entries. */
  generateResourceNodes() {
    const nodes = [];
    const clusterCount = Math.floor((this.width * this.height) / 900);
    const oreTypes = [RESOURCE_TYPES.IRON, RESOURCE_TYPES.COPPER, RESOURCE_TYPES.COAL];

    for (let i = 0; i < clusterCount; i++) {
      const type = oreTypes[this.rng.int(0, oreTypes.length - 1)];
      const cx = this.rng.int(4, this.width - 5);
      const cy = this.rng.int(4, this.height - 5);
      const radius = this.rng.int(2, 4);

      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const x = cx + dx;
          const y = cy + dy;
          if (x < 0 || y < 0 || x >= this.width || y >= this.height) continue;
          if (dx * dx + dy * dy > radius * radius) continue;
          if (this.tileTypeAt(x, y) === TILE_TYPES.WATER) continue;
          if (!this.rng.chance(0.85)) continue;
          nodes.push({ type, tileX: x, tileY: y });
        }
      }
    }
    return nodes;
  }
}

function buildLattice(width, height, rng) {
  const resolution = 18; // points per lattice axis, then bilinearly sampled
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
  const fx = clamp01(nx % 1 < 0 ? (nx % 1) + 1 : nx % 1) * resolution;
  const fy = clamp01(ny % 1 < 0 ? (ny % 1) + 1 : ny % 1) * resolution;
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
function clamp01(v) {
  return Math.max(0, Math.min(0.999999, v));
}
