import { Machine } from './Machine.js';
import { BUILDING_TYPES, MACHINE_TUNING } from '../utils/Constants.js';

const RESOURCE_TO_ITEM = {
  iron_ore: 'iron_ore',
  copper_ore: 'copper_ore',
  coal: 'coal',
};

/**
 * Miner
 * Must be built on a tile with a ResourceNode. Every MINE_INTERVAL seconds
 * it extracts one unit into its small internal buffer, then tries to push
 * that buffer onto whatever machine sits on its output tile (a conveyor or
 * a chest). Stops mining once the internal buffer is full so resources are
 * never silently discarded.
 */
export class Miner extends Machine {
  constructor(tileX, tileY, rotation = 0) {
    super(BUILDING_TYPES.MINER, tileX, tileY, rotation);
    this.mineTimer = 0;
    this.bufferItem = null;
    this.bufferQty = 0;
    this.isActive = false; // drives the pulsing animation
  }

  update(dt, world, buildingManager) {
    const node = world.getResourceAt(this.tileX, this.tileY);
    this.isActive = false;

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

  render(ctx, tileSize) {
    const cx = this.tileX * tileSize + tileSize / 2;
    const cy = this.tileY * tileSize + tileSize / 2;
    const pulse = this.isActive ? 1 + Math.sin(performance.now() / 120) * 0.08 : 1;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((this.rotation * Math.PI) / 2);

    ctx.fillStyle = '#3a3f47';
    ctx.fillRect(-tileSize * 0.42, -tileSize * 0.42, tileSize * 0.84, tileSize * 0.84);
    ctx.strokeStyle = '#15171a';
    ctx.lineWidth = 2;
    ctx.strokeRect(-tileSize * 0.42, -tileSize * 0.42, tileSize * 0.84, tileSize * 0.84);

    // Drill head - pulses while actively mining.
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#d97757';
    ctx.beginPath();
    ctx.arc(0, 0, tileSize * 0.18, 0, Math.PI * 2);
    ctx.fill();

    // Output arrow.
    ctx.fillStyle = '#f4e7c1';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.3, 0);
    ctx.lineTo(tileSize * 0.18, -tileSize * 0.08);
    ctx.lineTo(tileSize * 0.18, tileSize * 0.08);
    ctx.closePath();
    ctx.fill();

    ctx.restore();

    if (this.bufferQty > 0) {
      ctx.fillStyle = '#e6edf3';
      ctx.font = `${Math.round(tileSize * 0.28)}px monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(String(this.bufferQty), cx, cy + tileSize * 0.55);
    }
  }
}
