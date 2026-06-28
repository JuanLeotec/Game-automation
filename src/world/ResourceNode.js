/**
 * ResourceNode
 * A mineral deposit sitting on top of a tile (iron, copper or coal). Miners
 * reference these by tile coordinates. `amount` lets future versions add
 * depletable deposits without any other module needing to change.
 */
export class ResourceNode {
  constructor(type, tileX, tileY, amount = Infinity) {
    this.type = type;
    this.tileX = tileX;
    this.tileY = tileY;
    this.amount = amount;
  }

  get depleted() {
    return this.amount <= 0;
  }

  extract(quantity = 1) {
    if (this.amount === Infinity) return quantity;
    const taken = Math.min(quantity, this.amount);
    this.amount -= taken;
    return taken;
  }
}
