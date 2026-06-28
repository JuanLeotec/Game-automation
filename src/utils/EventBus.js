/**
 * EventBus
 * Minimal publish/subscribe hub. Modules that should not know about each
 * other directly (e.g. Inventory and InventoryUI, or SaveManager and the
 * rest of the game) communicate through named events instead of direct
 * references. This keeps every folder under src/ independent, which is the
 * whole point of the modular architecture.
 */
export class EventBus {
  constructor() {
    this.listeners = new Map();
  }

  on(event, callback) {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event).add(callback);
    return () => this.off(event, callback);
  }

  off(event, callback) {
    const set = this.listeners.get(event);
    if (set) set.delete(callback);
  }

  emit(event, payload) {
    const set = this.listeners.get(event);
    if (!set) return;
    for (const callback of set) callback(payload);
  }
}

// Single shared instance used across the whole game. Importing this file
// from anywhere always yields the same bus.
export const eventBus = new EventBus();
