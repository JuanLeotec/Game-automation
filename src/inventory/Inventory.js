import { ItemStack } from './ItemStack.js';
import { eventBus } from '../utils/EventBus.js';

/**
 * Inventory
 * A fixed number of slots, each holding either null or an ItemStack.
 * Stacking, adding/removing, and slot-to-slot moves (drag & drop) all live
 * here so any UI on top (player inventory, chest panel) is a thin view.
 * Emits 'inventory:changed' so UI code can re-render reactively instead of
 * polling every frame.
 */
export class Inventory {
  constructor(size, ownerId = 'inventory') {
    this.size = size;
    this.ownerId = ownerId;
    this.slots = new Array(size).fill(null);
  }

  _notify() {
    eventBus.emit('inventory:changed', { ownerId: this.ownerId, inventory: this });
  }

  /** Adds an item, filling existing stacks first, then empty slots. Returns leftover quantity. */
  addItem(itemId, quantity) {
    let remaining = quantity;

    for (const slot of this.slots) {
      if (remaining <= 0) break;
      if (slot && slot.itemId === itemId && !slot.isFull) {
        remaining = slot.add(remaining);
      }
    }

    for (let i = 0; i < this.slots.length && remaining > 0; i++) {
      if (this.slots[i] === null) {
        const stack = new ItemStack(itemId, 0);
        remaining = stack.add(remaining);
        this.slots[i] = stack;
      }
    }

    this._notify();
    return remaining;
  }

  /** True if at least `quantity` of itemId could be added right now. */
  canAccept(itemId, quantity = 1) {
    let capacity = 0;
    for (const slot of this.slots) {
      if (slot === null) return true; // an empty slot can absorb anything
      if (slot.itemId === itemId) capacity += slot.maxStack - slot.quantity;
      if (capacity >= quantity) return true;
    }
    return capacity >= quantity;
  }

  removeItem(itemId, quantity) {
    let remaining = quantity;
    for (let i = 0; i < this.slots.length && remaining > 0; i++) {
      const slot = this.slots[i];
      if (slot && slot.itemId === itemId) {
        remaining -= slot.remove(remaining);
        if (slot.quantity <= 0) this.slots[i] = null;
      }
    }
    this._notify();
    return quantity - remaining;
  }

  countItem(itemId) {
    return this.slots.reduce((sum, s) => (s && s.itemId === itemId ? sum + s.quantity : sum), 0);
  }

  isFull() {
    return this.slots.every((s) => s !== null && s.isFull);
  }

  /** Moves/merges/swaps slot contents - the core operation behind drag & drop. */
  moveSlot(fromIndex, toIndex) {
    if (fromIndex === toIndex) return;
    const from = this.slots[fromIndex];
    const to = this.slots[toIndex];
    if (!from) return;

    if (to && to.itemId === from.itemId) {
      const leftover = to.add(from.quantity);
      this.slots[fromIndex] = leftover > 0 ? new ItemStack(from.itemId, leftover) : null;
    } else {
      this.slots[toIndex] = from;
      this.slots[fromIndex] = to;
    }
    this._notify();
  }

  /** Moves a stack between two different Inventory instances (e.g. player <-> chest). */
  static transferSlot(sourceInv, sourceIndex, targetInv) {
    const stack = sourceInv.slots[sourceIndex];
    if (!stack) return;
    const leftover = targetInv.addItem(stack.itemId, stack.quantity);
    sourceInv.slots[sourceIndex] = leftover > 0 ? new ItemStack(stack.itemId, leftover) : null;
    sourceInv._notify();
  }

  toJSON() {
    return this.slots.map((s) => (s ? s.toJSON() : null));
  }

  loadJSON(data = []) {
    this.slots = new Array(this.size).fill(null);
    data.forEach((entry, i) => {
      if (i < this.size && entry) this.slots[i] = ItemStack.fromJSON(entry);
    });
    this._notify();
  }
}
