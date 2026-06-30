import { BIOME_TYPES } from '../utils/Constants.js';
import { getResourceTileSprite } from './sprites/ResourceSprites.js';
import { getPropSprite } from './sprites/PropSprites.js';
import { drawSprite } from './PixelArt.js';

// Biome-tinted ground colors. Walkability still comes purely from
// TILE_TYPES (see utils/Constants.js) - this table only changes what color
// a grass/sand/stone tile is painted, which is what gives pradera/bosque/
// desierto/montaña/pantano their own identity without touching collision.
const BIOME_COLORS = {
  [BIOME_TYPES.GRASSLAND]: { base: '#3a5a40', detail: '#456b4c' },
  [BIOME_TYPES.FOREST]: { base: '#2c4a32', detail: '#345c3b' },
  [BIOME_TYPES.DESERT]: { base: '#c9b27c', detail: '#d4c08f' },
  [BIOME_TYPES.MOUNTAIN]: { base: '#5c5f66', detail: '#6b6e76' },
  [BIOME_TYPES.SWAMP]: { base: '#3f4f3a', detail: '#48593f' },
};
const WATER_COLOR = '#1d4e6b';
const WATER_DETAIL = '#235e80';

/**
 * Renderer
 * Draws the world in camera space, in back-to-front layers: ground →
 * resource veins → decorations → (machines/player are drawn by their own
 * owners in main.js, after this). The only optimization that matters at
 * this scale is culling - everything outside the camera's visible rect is
 * skipped before it ever reaches a draw call, which is what lets the
 * engine stay smooth with maps far bigger than the screen.
 */
export class Renderer {
  constructor(ctx, world) {
    this.ctx = ctx;
    this.world = world;
  }

  clear(canvas) {
    this.ctx.fillStyle = '#05070a';
    this.ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  renderTiles(camera, performanceMonitor) {
    const ctx = this.ctx;
    const tileSize = this.world.tileSize;
    const rect = camera.getVisibleWorldRect();
    const { minX, minY, maxX, maxY } = this.world.getVisibleTileRange(rect);

    let drawn = 0;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const tile = this.world.getTile(x, y);
        if (!tile) continue;
        this._paintTile(ctx, tile, x, y, tileSize);
        drawn++;
      }
    }

    for (const node of this.world.resourceNodes.values()) {
      if (node.tileX < minX || node.tileX > maxX || node.tileY < minY || node.tileY > maxY) continue;
      this._renderResourceTile(node, tileSize);
    }

    if (this.world.decorations) {
      for (const [k, decorationKey] of this.world.decorations) {
        const [dx, dy] = k.split(',').map(Number);
        if (dx < minX || dx > maxX || dy < minY || dy > maxY) continue;
        this._renderDecoration(decorationKey, dx, dy, tileSize);
      }
    }

    if (performanceMonitor) performanceMonitor.report({ tilesRendered: drawn });
  }

  _paintTile(ctx, tile, x, y, tileSize) {
    const isWater = tile.type === 'water';
    const palette = isWater ? null : BIOME_COLORS[tile.biome] || BIOME_COLORS[BIOME_TYPES.GRASSLAND];
    // Cheap checkerboard-free texture: alternate base/detail shade using
    // tile parity so large flat biomes don't look like a single flat color.
    const useDetail = (x + y) % 2 === 0;
    ctx.fillStyle = isWater ? (useDetail ? WATER_DETAIL : WATER_COLOR) : useDetail ? palette.detail : palette.base;
    ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
  }

  _renderResourceTile(node, tileSize) {
    const variant = (node.tileX * 31 + node.tileY * 17) % 4;
    const sprite = getResourceTileSprite(node.type, variant);
    if (!sprite) return;
    drawSprite(this.ctx, sprite, node.tileX * tileSize, node.tileY * tileSize, tileSize, tileSize);
  }

  _renderDecoration(decorationKey, tileX, tileY, tileSize) {
    const sprite = getPropSprite(decorationKey);
    if (!sprite) return;
    // Decorations render a little taller than one tile and anchor at the
    // bottom, like a tree trunk rooted in its tile rather than floating.
    const w = tileSize * 1.15;
    const h = tileSize * 1.15;
    const x = tileX * tileSize + tileSize / 2 - w / 2;
    const y = tileY * tileSize + tileSize - h * 0.92;
    drawSprite(this.ctx, sprite, x, y, w, h);
  }

  renderGrid(camera) {
    const ctx = this.ctx;
    const tileSize = this.world.tileSize;
    if (camera.zoom < 0.6) return; // grid clutters the view when zoomed far out
    const rect = camera.getVisibleWorldRect();
    const { minX, minY, maxX, maxY } = this.world.getVisibleTileRange(rect);

    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = minX; x <= maxX + 1; x++) {
      ctx.moveTo(x * tileSize, minY * tileSize);
      ctx.lineTo(x * tileSize, (maxY + 1) * tileSize);
    }
    for (let y = minY; y <= maxY + 1; y++) {
      ctx.moveTo(minX * tileSize, y * tileSize);
      ctx.lineTo((maxX + 1) * tileSize, y * tileSize);
    }
    ctx.stroke();
  }
}
