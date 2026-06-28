/**
 * IDGenerator
 * Two small helpers:
 *  - createId(): cheap unique ids for runtime entities (not persisted as-is).
 *  - SeededRandom: a deterministic pseudo-random generator so the world can
 *    be regenerated from a single numeric seed instead of saving every tile
 *    to disk. This is what lets the save system stay tiny even when the map
 *    has tens of thousands of tiles.
 */

let counter = 0;
export function createId(prefix = 'id') {
  counter += 1;
  return `${prefix}_${Date.now().toString(36)}_${counter.toString(36)}`;
}

// Mulberry32 - small, fast, good-enough distribution for world generation.
export class SeededRandom {
  constructor(seed = 1) {
    this.seed = seed >>> 0;
  }

  next() {
    let t = (this.seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  range(min, max) {
    return min + this.next() * (max - min);
  }

  int(min, max) {
    return Math.floor(this.range(min, max + 1));
  }

  chance(probability) {
    return this.next() < probability;
  }
}
