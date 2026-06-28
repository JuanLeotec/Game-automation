import { Machine } from './Machine.js';
import { BUILDING_TYPES, MACHINE_TUNING } from '../utils/Constants.js';
import { ItemDatabase } from '../inventory/ItemDatabase.js';

const GAP = 1 / MACHINE_TUNING.CONVEYOR_MAX_ITEMS;

/**
 * Conveyor
 * Items are stored as {itemId, progress} where progress goes 0 (just
 * entered) to 1 (reached the end). Items keep a minimum spacing (GAP) so
 * they never visually overlap. When the lead item reaches progress 1 it
 * tries to hand off to whatever machine sits on the output tile; if that
 * machine can't accept right now the belt simply backs up, which is the
 * standard "blocked belt" behaviour players expect from this genre.
 *
 * Architecture note: this class only knows about its own items and its
 * immediate neighbour (via BuildingManager.getMachineAt). It never reaches
 * across the whole belt network, which is what keeps update() O(items on
 * this belt) instead of O(items on the whole map) - required to scale to
 * thousands of belts.
 */
export class Conveyor extends Machine {
  constructor(tileX, tileY, rotation = 0) {
    super(BUILDING_TYPES.CONVEYOR, tileX, tileY, rotation);
    this.items = []; // sorted ascending by progress
  }

  acceptsItem(_itemId) {
    if (this.items.length >= MACHINE_TUNING.CONVEYOR_MAX_ITEMS) return false;
    const rearMost = this.items[0];
    return !rearMost || rearMost.progress >= GAP;
  }

  receiveItem(itemId) {
    if (!this.acceptsItem(itemId)) return false;
    this.items.unshift({ itemId, progress: 0 });
    return true;
  }

  update(dt, _world, buildingManager) {
    if (this.items.length === 0) return;
    const step = MACHINE_TUNING.CONVEYOR_SPEED * dt;

    // Items are kept sorted ascending by progress; the last one is the lead item.
    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      const ahead = this.items[i + 1];
      const ceiling = ahead ? Math.max(item.progress, ahead.progress - GAP) : 1;
      item.progress = Math.min(item.progress + step, ceiling);
    }

    const lead = this.items[this.items.length - 1];
    if (lead.progress >= 1) {
      const out = this.outputTile;
      const target = buildingManager.getMachineAt(out.x, out.y);
      if (target && target.acceptsItem(lead.itemId) && target.receiveItem(lead.itemId)) {
        this.items.pop();
      }
      // else: stays at progress 1, belt is visibly blocked/full.
    }
  }

  render(ctx, tileSize) {
    const dir = this.outputDirection;
    const baseX = this.tileX * tileSize;
    const baseY = this.tileY * tileSize;

    ctx.save();
    ctx.fillStyle = '#262a30';
    ctx.fillRect(baseX + 2, baseY + 2, tileSize - 4, tileSize - 4);
    ctx.strokeStyle = '#15171a';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(baseX + 2, baseY + 2, tileSize - 4, tileSize - 4);

    // Chevron showing direction of travel.
    ctx.translate(baseX + tileSize / 2, baseY + tileSize / 2);
    ctx.rotate(Math.atan2(dir.y, dir.x));
    ctx.fillStyle = '#454b54';
    ctx.beginPath();
    ctx.moveTo(-4, -6);
    ctx.lineTo(6, 0);
    ctx.lineTo(-4, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Items travelling along the belt.
    for (const item of this.items) {
      const def = ItemDatabase.get(item.itemId);
      const x = baseX + tileSize / 2 + dir.x * (item.progress - 0.5) * tileSize;
      const y = baseY + tileSize / 2 + dir.y * (item.progress - 0.5) * tileSize;
      ctx.fillStyle = def ? def.color : '#fff';
      ctx.beginPath();
      ctx.arc(x, y, tileSize * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.4)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
}
