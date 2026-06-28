import { SAVE_KEY, AUTOSAVE_INTERVAL } from '../utils/Constants.js';

/**
 * SaveManager
 * Persists everything needed to resume exactly where the player left off:
 * world seed (the map itself is regenerated from it, not stored - see
 * world/WorldGenerator.js), placed machines, player position/inventory,
 * and settings. Storage is abstracted behind a tiny `backend` interface
 * (get/set) so swapping localStorage for a server call in a future version
 * only means writing a new backend object, not touching this class' API.
 */
export class SaveManager {
  constructor(backend = localStorageBackend) {
    this.backend = backend;
    this.autosaveTimer = 0;
  }

  buildSnapshot({ world, player, buildingManager, settings }) {
    return {
      version: 1,
      savedAt: Date.now(),
      world: {
        seed: world.seed,
        width: world.width,
        height: world.height,
        depletedResourceKeys: world.getDepletionDeltas(),
      },
      player: {
        x: player.position.x,
        y: player.position.y,
        rotation: player.rotation,
        inventory: player.inventory.toJSON(),
      },
      machines: buildingManager.serialize(),
      settings,
    };
  }

  save(state) {
    const snapshot = this.buildSnapshot(state);
    this.backend.set(SAVE_KEY, JSON.stringify(snapshot));
    return snapshot;
  }

  hasSave() {
    return !!this.backend.get(SAVE_KEY);
  }

  load() {
    const raw = this.backend.get(SAVE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (err) {
      console.error('Save corrupto, se ignora:', err);
      return null;
    }
  }

  clear() {
    this.backend.remove(SAVE_KEY);
  }

  /** Call every fixed update tick; saves automatically every AUTOSAVE_INTERVAL seconds. */
  tickAutosave(dt, state) {
    this.autosaveTimer += dt;
    if (this.autosaveTimer >= AUTOSAVE_INTERVAL) {
      this.autosaveTimer = 0;
      this.save(state);
    }
  }
}

const localStorageBackend = {
  get(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (err) {
      console.warn('No se pudo guardar la partida (localStorage lleno o bloqueado):', err);
    }
  },
  remove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* noop */
    }
  },
};
