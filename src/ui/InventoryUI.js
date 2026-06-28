import { getIcon } from '../render/IconRenderer.js';
import { ItemDatabase } from '../inventory/ItemDatabase.js';
import { Inventory } from '../inventory/Inventory.js';
import { eventBus } from '../utils/EventBus.js';

// Registry so a drop handler can resolve "which Inventory does this ownerId
// belong to" without every UI panel needing direct references to every
// other panel's inventory.
const registry = new Map();

/**
 * InventoryUI
 * One reusable component for rendering any Inventory as a grid of slots,
 * with native HTML5 drag-and-drop for re-ordering and for moving items
 * between two different inventories (e.g. chest <-> player). Re-renders
 * automatically whenever the underlying Inventory emits 'inventory:changed'.
 */
export class InventoryUI {
  constructor(container, inventory, { slice = null, showKeyHints = false } = {}) {
    this.container = container;
    this.inventory = inventory;
    this.slice = slice; // [start, end) to render only a sub-range (quickbar)
    this.showKeyHints = showKeyHints;

    registry.set(inventory.ownerId, inventory);
    eventBus.on('inventory:changed', ({ ownerId }) => {
      if (ownerId === inventory.ownerId) this.render();
    });
    this.render();
  }

  render() {
    this.container.innerHTML = '';
    const [start, end] = this.slice || [0, this.inventory.size];

    for (let i = start; i < end; i++) {
      const stack = this.inventory.slots[i];
      const slotEl = document.createElement('div');
      slotEl.className = 'slot';
      slotEl.draggable = !!stack;
      slotEl.dataset.index = String(i);

      if (this.showKeyHints) {
        const hint = document.createElement('span');
        hint.className = 'key-hint';
        hint.textContent = (i - start + 1) % 10;
        slotEl.appendChild(hint);
      }

      if (stack) {
        const def = ItemDatabase.get(stack.itemId);
        const img = document.createElement('img');
        img.src = getIcon(stack.itemId).toDataURL();
        img.title = def ? `${def.name} (${stack.quantity})` : stack.itemId;
        slotEl.appendChild(img);

        const qty = document.createElement('span');
        qty.className = 'qty';
        qty.textContent = stack.quantity;
        slotEl.appendChild(qty);
      }

      this._bindDragHandlers(slotEl, i);
      this.container.appendChild(slotEl);
    }
  }

  _bindDragHandlers(slotEl, index) {
    slotEl.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData(
        'application/json',
        JSON.stringify({ ownerId: this.inventory.ownerId, index })
      );
    });

    slotEl.addEventListener('dragover', (e) => {
      e.preventDefault();
      slotEl.classList.add('drag-over');
    });
    slotEl.addEventListener('dragleave', () => slotEl.classList.remove('drag-over'));

    slotEl.addEventListener('drop', (e) => {
      e.preventDefault();
      slotEl.classList.remove('drag-over');
      const raw = e.dataTransfer.getData('application/json');
      if (!raw) return;
      const { ownerId, index: fromIndex } = JSON.parse(raw);
      const sourceInventory = registry.get(ownerId);
      if (!sourceInventory) return;

      if (sourceInventory === this.inventory) {
        this.inventory.moveSlot(fromIndex, index);
      } else {
        Inventory.transferSlot(sourceInventory, fromIndex, this.inventory);
      }
    });
  }
}
