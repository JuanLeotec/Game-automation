import { eventBus } from '../utils/EventBus.js';
import { ItemDatabase } from '../inventory/ItemDatabase.js';
import { getIcon } from '../render/IconRenderer.js';
import { BIOME_TYPES } from '../utils/Constants.js';

const MINIMAP_BIOME_COLORS = {
  [BIOME_TYPES.GRASSLAND]: '#3a5a40',
  [BIOME_TYPES.FOREST]: '#2c4a32',
  [BIOME_TYPES.DESERT]: '#c9b27c',
  [BIOME_TYPES.MOUNTAIN]: '#5c5f66',
  [BIOME_TYPES.SWAMP]: '#3f4f3a',
};

/**
 * HUD
 * The always-on overlay: FPS, coordinates, zoom %, day/night clock, a save
 * flash indicator, a running tally of the resources the player is
 * carrying, and the minimap. Minimap is redrawn from a low-resolution
 * sample of the tile grid only once per second (not every frame) since the
 * world doesn't change shape - that keeps a 128x128 map cheap to summarize
 * even though the canvas itself is tiny.
 */
export class HUD {
  constructor() {
    this.root = document.getElementById('hud');
    this.fpsEl = document.getElementById('fps-counter');
    this.coordsEl = document.getElementById('coords-display');
    this.zoomEl = document.getElementById('zoom-display');
    this.dayNightEl = document.getElementById('daynight-display');
    this.saveIndicatorEl = document.getElementById('save-indicator');
    this.resourceBarEl = document.getElementById('resource-bar');
    this.minimapCanvas = document.getElementById('minimap');
    this.minimapCtx = this.minimapCanvas.getContext('2d');
    this.showFps = true;

    this._minimapBackground = null;
    this._minimapBuiltForWorld = null;

    eventBus.on('game:saved', () => this._flashSaveIndicator());
  }

  show() {
    this.root.classList.remove('hidden');
  }
  hide() {
    this.root.classList.add('hidden');
  }

  setShowFps(show) {
    this.showFps = show;
    this.fpsEl.classList.toggle('hidden', !show);
  }

  _flashSaveIndicator() {
    this.saveIndicatorEl.classList.add('flash');
    clearTimeout(this._saveTimeout);
    this._saveTimeout = setTimeout(() => this.saveIndicatorEl.classList.remove('flash'), 1400);
  }

  update({ performanceMonitor, player, world, camera, lighting, buildingManager }) {
    if (this.showFps) {
      this.fpsEl.textContent = `FPS: ${performanceMonitor.stats.fps}`;
    }
    const tileX = Math.floor(player.position.x / world.tileSize);
    const tileY = Math.floor(player.position.y / world.tileSize);
    this.coordsEl.textContent = `X: ${tileX}  Y: ${tileY}`;
    this.zoomEl.textContent = `Zoom: ${Math.round(camera.zoom * 100)}%`;
    this.dayNightEl.textContent = `${lighting.periodIcon} ${lighting.periodLabel}`;

    this._renderResourceBar(player);
    this._renderMinimap(player, world, buildingManager);
  }

  _renderResourceBar(player) {
    const totals = new Map();
    for (const stack of player.inventory.slots) {
      if (!stack) continue;
      totals.set(stack.itemId, (totals.get(stack.itemId) || 0) + stack.quantity);
    }

    this.resourceBarEl.innerHTML = '';
    for (const [itemId, qty] of totals) {
      const def = ItemDatabase.get(itemId);
      const chip = document.createElement('div');
      chip.className = 'resource-chip';
      const img = document.createElement('img');
      img.src = getIcon(itemId, 16).toDataURL();
      chip.appendChild(img);
      const span = document.createElement('span');
      span.textContent = `${def ? def.name.split(' ')[0] : itemId} x${qty}`;
      chip.appendChild(span);
      this.resourceBarEl.appendChild(chip);
    }
  }

  /** Rebuilds the cached biome-colored background once per world instance, then redraws the dynamic overlay every call. */
  _renderMinimap(player, world, buildingManager) {
    const ctx = this.minimapCtx;
    const size = this.minimapCanvas.width;

    if (this._minimapBuiltForWorld !== world) {
      this._minimapBackground = this._buildMinimapBackground(world, size);
      this._minimapBuiltForWorld = world;
    }

    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(this._minimapBackground, 0, 0);

    // Resource node dots, sampled sparsely so the minimap doesn't turn into noise.
    ctx.fillStyle = 'rgba(255,200,120,0.9)';
    let i = 0;
    for (const node of world.resourceNodes.values()) {
      i++;
      if (i % 6 !== 0) continue;
      const x = (node.tileX / world.width) * size;
      const y = (node.tileY / world.height) * size;
      ctx.fillRect(x, y, 1.5, 1.5);
    }

    // Machines as small copper marks.
    ctx.fillStyle = 'rgba(217,119,87,0.9)';
    for (const machine of buildingManager.machines) {
      const x = (machine.tileX / world.width) * size;
      const y = (machine.tileY / world.height) * size;
      ctx.fillRect(x, y, 1.5, 1.5);
    }

    ctx.strokeStyle = 'rgba(217,119,87,0.5)';
    ctx.lineWidth = 1;
    ctx.strokeRect(1, 1, size - 2, size - 2);

    const px = (player.position.x / world.pixelWidth) * size;
    const py = (player.position.y / world.pixelHeight) * size;
    ctx.fillStyle = '#d97757';
    ctx.beginPath();
    ctx.arc(px, py, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  _buildMinimapBackground(world, size) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0a0d11';
    ctx.fillRect(0, 0, size, size);

    const sampleStep = Math.max(1, Math.floor(world.width / size));
    for (let y = 0; y < world.height; y += sampleStep) {
      for (let x = 0; x < world.width; x += sampleStep) {
        const tile = world.getTile(x, y);
        if (!tile) continue;
        ctx.fillStyle = tile.type === 'water' ? '#1d4e6b' : MINIMAP_BIOME_COLORS[tile.biome] || '#3a5a40';
        const px = (x / world.width) * size;
        const py = (y / world.height) * size;
        const pw = Math.max(1, (sampleStep / world.width) * size);
        ctx.fillRect(px, py, pw, pw);
      }
    }
    return canvas;
  }
}
