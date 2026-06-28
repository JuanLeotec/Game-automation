import { ItemDatabase } from './ItemDatabase.js';

/**
 * ItemStack
 * Represents one inventory slot's contents: an item id plus a quantity,
 * capped at that item's max stack size. Kept as a plain serializable shape
 * so SaveManager can JSON.stringify it directly.
 */
export class ItemStack {
  constructor(itemId, quantity = 1) {
    this.itemId = itemId;
    this.quantity = quantity;
  }

  get maxStack() {
    return ItemDatabase.maxStackFor(this.itemId);
  }

  get isFull() {
    return this.quantity >= this.maxStack;
  }

  /** Adds quantity, returns leftover that did not fit. */
  add(quantity) {
    const space = this.maxStack - this.quantity;
    const accepted = Math.min(space, quantity);
    this.quantity += accepted;
    return quantity - accepted;
  }

  remove(quantity) {
    const removed = Math.min(this.quantity, quantity);
    this.quantity -= removed;
    return removed;
  }

  clone() {
    return new ItemStack(this.itemId, this.quantity);
  }

  toJSON() {
    return { itemId: this.itemId, quantity: this.quantity };
  }

  static fromJSON(data) {
    if (!data) return null;
    return new ItemStack(data.itemId, data.quantity);
  }
}
