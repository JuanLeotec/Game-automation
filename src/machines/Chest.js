import { Machine } from './Machine.js';
import { Inventory } from '../inventory/Inventory.js';
import { BUILDING_TYPES, MACHINE_TUNING } from '../utils/Constants.js';
import { getChestSprite } from '../render/sprites/MachineSprites.js';
import { drawSpriteCentered } from '../render/PixelArt.js';

/**
 * Chest
 * Passive storage: accepts items pushed by miners/conveyors into its
 * Inventory, and can be opened by the player to move items in/out
 * (handled by ui/InventoryUI.js, which treats this exactly like the
 * player's inventory - same component, different backing Inventory).
 */
export class Chest extends Machine {
  constructor(tileX, tileY, rotation = 0) {
    super(BUILDING_TYPES.CHEST, tileX, tileY, rotation);
    this.inventory = new Inventory(MACHINE_TUNING.CHEST_SLOTS, this.id);
  }

  acceptsItem(itemId) {
    return this.inventory.canAccept(itemId, 1);
  }

  receiveItem(itemId) {
    const leftover = this.inventory.addItem(itemId, 1);
    return leftover === 0;
  }

  get _fillRatio() {
    return this.inventory.slots.filter((s) => s).length / this.inventory.size;
  }

  render(ctx, tileSize) {
    const cx = this.tileX * tileSize + tileSize / 2;
    const cy = this.tileY * tileSize + tileSize / 2;
    const sprite = getChestSprite(this._fillRatio);
    drawSpriteCentered(ctx, sprite, cx, cy, tileSize, tileSize);

    const filled = this.inventory.slots.filter((s) => s).length;
    if (filled > 0) {
      ctx.fillStyle = '#e6edf3';
      ctx.font = `${Math.round(tileSize * 0.22)}px monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(`${filled}/${this.inventory.size}`, cx, cy + tileSize * 0.62);
    }
  }

  getTooltipInfo() {
    const filled = this.inventory.slots.filter((s) => s).length;
    return {
      title: 'Cofre',
      lines: [`Ocupación: ${filled}/${this.inventory.size} slots`],
    };
  }
}
