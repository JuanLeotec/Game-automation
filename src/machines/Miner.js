import { Machine } from './Machine.js';
import { BUILDING_TYPES, MACHINE_TUNING } from '../utils/Constants.js';
import { getMinerSprite } from '../render/sprites/MachineSprites.js';
import { drawSpriteCentered } from '../render/PixelArt.js';
import { ItemDatabase } from '../inventory/ItemDatabase.js';
import { eventBus } from '../utils/EventBus.js';

const RESOURCE_TO_ITEM = {
  iron_ore: 'iron_ore',
  copper_ore: 'copper_ore',
  coal: 'coal',
};

const WORK_FRAME_SECONDS = 0.3;

/**
 * Miner
 * Must be built on a tile with a ResourceNode. Every MINE_INTERVAL seconds
 * it extracts one unit into its small internal buffer, then tries to push
 * that buffer onto whatever machine sits on its output tile (a conveyor or
 * a chest). Stops mining once the internal buffer is full so resources are
 * never silently discarded. Emits a couple of dust particles each time it
 * bites into the rock, purely cosmetic.
 */
export class Miner extends Machine {
  constructor(tileX, tileY, rotation = 0) {
    super(BUILDING_TYPES.MINER, tileX, tileY, rotation);
    this.mineTimer = 0;
    this.bufferItem = null;
    this.bufferQty = 0;
    this.isActive = false; // drives the pulsing animation
    this._animClock = 0;
  }

  update(dt, world, buildingManager, particles) {
    const node = world.getResourceAt(this.tileX, this.tileY);
    this.isActive = false;
    this._animClock += dt;

    if (node && this.bufferQty < MACHINE_TUNING.MINER_INTERNAL_CAPACITY) {
      this.mineTimer += dt;
      if (this.mineTimer >= MACHINE_TUNING.MINER_MINE_INTERVAL) {
        this.mineTimer = 0;
        const itemId = RESOURCE_TO_ITEM[node.type];
        const extracted = node.extract(1);
        if (extracted > 0) {
          this.bufferItem = itemId;
          this.bufferQty += extracted;
          this.isActive = true;
          eventBus.emit('miner:extracted', { x: this.tileX, y: this.tileY });
          if (particles) {
            const cx = this.tileX * world.tileSize + world.tileSize / 2;
            const cy = this.tileY * world.tileSize + world.tileSize / 2;
            particles.spawnDust(cx, cy + 4);
          }
        }
      }
    }

    // Try to hand off the buffer to whatever is on the output tile.
    if (this.bufferQty > 0) {
      const out = this.outputTile;
      const target = buildingManager.getMachineAt(out.x, out.y);
      if (target && target.acceptsItem(this.bufferItem)) {
        if (target.receiveItem(this.bufferItem)) {
          this.bufferQty -= 1;
          if (this.bufferQty <= 0) this.bufferItem = null;
        }
      }
    }
  }

  get _status() {
    if (this.bufferQty >= MACHINE_TUNING.MINER_INTERNAL_CAPACITY) return 'blocked';
    if (this.isActive || this.mineTimer > 0) return 'working';
    return 'idle';
  }

  render(ctx, tileSize) {
    const cx = this.tileX * tileSize + tileSize / 2;
    const cy = this.tileY * tileSize + tileSize / 2;
    const frame = Math.floor(this._animClock / WORK_FRAME_SECONDS) % 2;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((this.rotation * Math.PI) / 2);
    const sprite = getMinerSprite(this._status, frame);
    drawSpriteCentered(ctx, sprite, 0, 0, tileSize, tileSize);
    ctx.restore();

    if (this.bufferQty > 0) {
      ctx.fillStyle = '#e6edf3';
      ctx.font = `${Math.round(tileSize * 0.26)}px monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(String(this.bufferQty), cx, cy + tileSize * 0.62);
    }
  }

  getTooltipInfo() {
    const def = this.bufferItem ? ItemDatabase.get(this.bufferItem) : null;
    const statusLabel = { working: 'Extrayendo', blocked: 'Buffer lleno', idle: 'Sin mineral' }[this._status];
    return {
      title: 'Minero',
      lines: [
        `Estado: ${statusLabel}`,
        def ? `Buffer: ${def.name} x${this.bufferQty}` : 'Buffer: vacío',
      ],
    };
  }
}
