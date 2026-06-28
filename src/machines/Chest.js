import { Machine } from './Machine.js';
import { Inventory } from '../inventory/Inventory.js';
import { BUILDING_TYPES, MACHINE_TUNING } from '../utils/Constants.js';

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

  render(ctx, tileSize) {
    const baseX = this.tileX * tileSize;
    const baseY = this.tileY * tileSize;
    const pad = tileSize * 0.12;

    ctx.fillStyle = '#7a5230';
    ctx.fillRect(baseX + pad, baseY + pad, tileSize - pad * 2, tileSize - pad * 2);
    ctx.strokeStyle = '#3f2a18';
    ctx.lineWidth = 2;
    ctx.strokeRect(baseX + pad, baseY + pad, tileSize - pad * 2, tileSize - pad * 2);

    ctx.fillStyle = '#d9b27c';
    ctx.fillRect(baseX + pad, baseY + tileSize / 2 - 2, tileSize - pad * 2, 4);

    const fillRatio = this.inventory.slots.filter((s) => s).length / this.inventory.size;
    if (fillRatio > 0) {
      ctx.fillStyle = '#e6edf3';
      ctx.font = `${Math.round(tileSize * 0.22)}px monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(
        `${this.inventory.slots.filter((s) => s).length}/${this.inventory.size}`,
        baseX + tileSize / 2,
        baseY + tileSize * 0.85
      );
    }
  }
}
