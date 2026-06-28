import { Vector2 } from '../utils/Vector2.js';
import { createId } from '../utils/IDGenerator.js';

/**
 * Entity
 * Minimal base class for anything that exists in world space and needs an
 * update/render cycle (player today, future NPCs/enemies/drones later).
 * Machines deliberately do NOT extend this - they are static grid objects
 * with different lifecycle needs, see machines/Machine.js.
 */
export class Entity {
  constructor(x = 0, y = 0) {
    this.id = createId('entity');
    this.position = new Vector2(x, y);
  }

  update(_dt) {
    // Overridden by subclasses.
  }

  render(_ctx, _camera) {
    // Overridden by subclasses.
  }
}
