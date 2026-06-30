import { Machine } from './Machine.js';
import { BUILDING_TYPES, MACHINE_TUNING } from '../utils/Constants.js';
import { ItemDatabase } from '../inventory/ItemDatabase.js';
import { getConveyorSprite } from '../render/sprites/MachineSprites.js';
import { drawSprite } from '../render/PixelArt.js';
import { getIcon } from '../render/IconRenderer.js';

const GAP = 1 / MACHINE_TUNING.CONVEYOR_MAX_ITEMS;
const ROLLER_FRAME_SECONDS = 0.09;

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
    this._animClock = 0;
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
    this._animClock += dt;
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
    const moving = this.items.length > 0 || true; // rollers always idle-spin gently
    const frame = moving ? Math.floor(this._animClock / ROLLER_FRAME_SECONDS) % 4 : 0;

    ctx.save();
    ctx.translate(baseX + tileSize / 2, baseY + tileSize / 2);
    ctx.rotate(Math.atan2(dir.y, dir.x));
    const sprite = getConveyorSprite(frame);
    drawSprite(ctx, sprite, -tileSize / 2, -tileSize / 2, tileSize, tileSize);

    // Direction chevron, drawn on top so it reads clearly regardless of roller frame.
    ctx.fillStyle = '#9aa0a8';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.12, -tileSize * 0.18);
    ctx.lineTo(tileSize * 0.26, 0);
    ctx.lineTo(tileSize * 0.12, tileSize * 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Items travelling along the belt, rendered as their real item icon.
    for (const item of this.items) {
      const def = ItemDatabase.get(item.itemId);
      const x = baseX + tileSize / 2 + dir.x * (item.progress - 0.5) * tileSize;
      const y = baseY + tileSize / 2 + dir.y * (item.progress - 0.5) * tileSize;
      const iconSize = tileSize * 0.52;
      if (def) {
        drawSprite(ctx, getIcon(item.itemId, 24), x - iconSize / 2, y - iconSize / 2, iconSize, iconSize);
      }
    }
  }

  getTooltipInfo() {
    return {
      title: 'Cinta transportadora',
      lines: [`Objetos en tránsito: ${this.items.length}/${MACHINE_TUNING.CONVEYOR_MAX_ITEMS}`],
    };
  }
}
