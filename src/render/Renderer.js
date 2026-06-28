import { TILE_COLORS, RESOURCE_TYPES } from '../utils/Constants.js';

const RESOURCE_COLORS = {
  [RESOURCE_TYPES.IRON]: '#9aa5b1',
  [RESOURCE_TYPES.COPPER]: '#e2895a',
  [RESOURCE_TYPES.COAL]: '#1c1e22',
};

/**
 * Renderer
 * Draws the world in camera space. The only optimization that matters at
 * this scale is tile/resource/machine culling - everything outside the
 * camera's visible rect is skipped before it ever reaches a draw call,
 * which is what lets the engine stay smooth with maps far bigger than the
 * screen and machine counts in the thousands.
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
        ctx.fillStyle = TILE_COLORS[tile.type];
        ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
        drawn++;
      }
    }

    for (const node of this.world.resourceNodes.values()) {
      if (node.tileX < minX || node.tileX > maxX || node.tileY < minY || node.tileY > maxY) continue;
      this._renderResourceNode(node, tileSize);
    }

    if (performanceMonitor) performanceMonitor.report({ tilesRendered: drawn });
  }

  _renderResourceNode(node, tileSize) {
    const ctx = this.ctx;
    const cx = node.tileX * tileSize + tileSize / 2;
    const cy = node.tileY * tileSize + tileSize / 2;
    ctx.fillStyle = RESOURCE_COLORS[node.type] || '#fff';
    ctx.beginPath();
    ctx.arc(cx, cy, tileSize * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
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
