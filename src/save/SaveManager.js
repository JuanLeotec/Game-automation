import { SAVE_KEY, AUTOSAVE_INTERVAL } from '../utils/Constants.js';
import { eventBus } from '../utils/EventBus.js';

/**
 * SaveManager
 * Persists everything needed to resume exactly where the player left off:
 * world seed + the generator version it was created with (the map itself
 * is regenerated from those, not stored - see world/TileMap.js), placed
 * machines, player position/inventory, and settings. Storage is abstracted
 * behind a tiny `backend` interface (get/set) so swapping localStorage for
 * a server call in a future version only means writing a new backend
 * object, not touching this class' API.
 *
 * Compatibility with v0.0.1 saves: those files have no `worldGenVersion`
 * field at all. `load()` defaults it to 1 so TileMap picks the original
 * (frozen) generator and old worlds never shift under existing machines.
 */
export class SaveManager {
  constructor(backend = localStorageBackend) {
    this.backend = backend;
    this.autosaveTimer = 0;
  }

  buildSnapshot({ world, player, buildingManager, settings }) {
    return {
      version: 2,
      savedAt: Date.now(),
      world: {
        seed: world.seed,
        width: world.width,
        height: world.height,
        worldGenVersion: world.genVersion,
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
    eventBus.emit('game:saved', { at: snapshot.savedAt });
    return snapshot;
  }

  hasSave() {
    return !!this.backend.get(SAVE_KEY);
  }

  load() {
    const raw = this.backend.get(SAVE_KEY);
    if (!raw) return null;
    try {
      const snapshot = JSON.parse(raw);
      // v0.0.1 saves predate worldGenVersion entirely - default to 1 so the
      // frozen legacy generator is used and old terrain never shifts.
      if (snapshot.world && snapshot.world.worldGenVersion == null) {
        snapshot.world.worldGenVersion = 1;
      }
      return snapshot;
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
