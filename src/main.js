import { GameLoop } from './engine/GameLoop.js';
import { Camera } from './engine/Camera.js';
import { PerformanceMonitor } from './engine/Performance.js';
import { TileMap } from './world/TileMap.js';
import { Player } from './player/Player.js';
import { BuildingManager } from './machines/BuildingManager.js';
import { Renderer } from './render/Renderer.js';
import { Lighting } from './render/Lighting.js';
import { ParticleSystem } from './render/Particles.js';
import { InputManager } from './input/InputManager.js';
import { SaveManager } from './save/SaveManager.js';
import { AudioManager } from './audio/AudioManager.js';
import { HUD } from './ui/HUD.js';
import { BuildMenu } from './ui/BuildMenu.js';
import { MainMenu } from './ui/MainMenu.js';
import { UIManager } from './ui/UIManager.js';
import { OptionsMenu as Options } from './ui/OptionsMenu.js';
import { eventBus } from './utils/EventBus.js';
import { BUILD_OPTIONS, WORLD, WORLD_GEN_VERSION } from './utils/Constants.js';

const FOOTSTEP_INTERVAL = 0.28;

/**
 * Game
 * Top-level orchestrator. Holds references to every subsystem and defines
 * the two functions the GameLoop calls: update(dt) for simulation,
 * render() for drawing. This is intentionally the only file that imports
 * "everything" - every other module only knows its own folder's neighbours,
 * which is what keeps src/ genuinely modular.
 */
class Game {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    this._resizeCanvas();
    window.addEventListener('resize', () => this._resizeCanvas());

    this.settings = { volume: 0.6, showFps: true, soundEnabled: true };
    this.audioManager = new AudioManager();
    this.saveManager = new SaveManager();
    this.input = new InputManager(this.canvas);
    this.performanceMonitor = new PerformanceMonitor();
    this.hud = new HUD();
    this.particles = new ParticleSystem();
    this.lighting = new Lighting();
    this._footstepTimer = 0;

    this.world = null;
    this.player = null;
    this.buildingManager = null;
    this.camera = null;
    this.renderer = null;
    this.uiManager = null;
    this.buildMenu = null;

    this.gameLoop = new GameLoop({
      update: (dt) => this._update(dt),
      render: () => this._render(),
    });

    this._setupMenus();
    this._bindSoundEvents();
  }

  _resizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  /** Sound effects react to gameplay events without those systems needing to know audio exists. */
  _bindSoundEvents() {
    eventBus.on('build:placed', () => this.audioManager.playPlaceBuilding());
    eventBus.on('build:removed', () => this.audioManager.playRemoveBuilding());
    eventBus.on('miner:extracted', () => this.audioManager.playMineTick());
    eventBus.on('furnace:smelted', () => this.audioManager.playSmeltPing());
  }

  /** Browsers require a user gesture before any audio can play - every menu button doubles as that gesture. */
  _unlockAudio() {
    this.audioManager.unlock();
    this.audioManager.setMuted(!this.settings.soundEnabled);
    this.audioManager.setVolume(this.settings.volume);
  }

  _setupMenus() {
    this.optionsMenu = new Options({
      audioManager: this.audioManager,
      hud: this.hud,
      settings: this.settings,
      onResetSave: () => {
        this.saveManager.clear();
        this.uiManager?.toast('Partida guardada eliminada.');
      },
    });

    this.mainMenu = new MainMenu({
      hasSave: this.saveManager.hasSave(),
      onNewGame: () => {
        this._unlockAudio();
        this._startNewGame();
      },
      onContinue: () => {
        this._unlockAudio();
        this._continueGame();
      },
      onOptions: () => {
        this._unlockAudio();
        this.optionsMenu.show();
      },
    });

    document.getElementById('btn-resume').addEventListener('click', () => this._setPaused(false));
    document.getElementById('btn-pause-options').addEventListener('click', () => this.optionsMenu.show());
    document.getElementById('btn-pause').addEventListener('click', () => this._togglePause());
  }

  _startNewGame() {
    this._initWorld(WORLD.SEED_DEFAULT + Math.floor(Math.random() * 100000), WORLD_GEN_VERSION);
    this.player.position.set(this.world.pixelWidth / 2, this.world.pixelHeight / 2);
    this._afterWorldReady();
  }

  _continueGame() {
    const snapshot = this.saveManager.load();
    if (!snapshot) return this._startNewGame();

    // worldGenVersion defaults to 1 inside SaveManager.load() for anything
    // saved before v0.0.2 existed, so old terrain/resources never shift.
    this._initWorld(snapshot.world.seed, snapshot.world.worldGenVersion);
    this.world.applyDepletionDeltas(snapshot.world.depletedResourceKeys || []);
    this.player.position.set(snapshot.player.x, snapshot.player.y);
    this.player.rotation = snapshot.player.rotation || 0;
    this.player.inventory.loadJSON(snapshot.player.inventory || []);
    this.buildingManager.loadFromSave(snapshot.machines || []);
    if (snapshot.settings) Object.assign(this.settings, snapshot.settings);
    this.hud.setShowFps(this.settings.showFps);
    document.getElementById('opt-fps').checked = this.settings.showFps;
    document.getElementById('opt-sound').checked = this.settings.soundEnabled !== false;
    document.getElementById('opt-volume').value = Math.round(this.settings.volume * 100);
    this.audioManager.setMuted(!this.settings.soundEnabled);
    this.audioManager.setVolume(this.settings.volume);

    this._afterWorldReady();
  }

  _initWorld(seed, genVersion) {
    this.world = new TileMap(WORLD.WIDTH_TILES, WORLD.HEIGHT_TILES, seed, genVersion);
    this.player = new Player(0, 0);
    this.buildingManager = new BuildingManager(this.world);
    this.camera = new Camera(this.canvas, this.world.pixelWidth, this.world.pixelHeight);
    this.renderer = new Renderer(this.ctx, this.world);
  }

  _afterWorldReady() {
    this.uiManager = new UIManager({
      player: this.player,
      buildingManager: this.buildingManager,
      audioManager: this.audioManager,
    });
    this.buildMenu = new BuildMenu(this.buildingManager, this.audioManager);
    this.hud.show();
    this.hud.setShowFps(this.settings.showFps);
    this._bindGameplayInput();
    this.gameLoop.start();
  }

  _bindGameplayInput() {
    this.canvas.addEventListener('mousedown', (e) => {
      if (this.uiManager.isModalOpen) return;
      const worldPos = this.camera.screenToWorld(this.input.mouse.x, this.input.mouse.y);
      const tile = this.world.worldToTile(worldPos.x, worldPos.y);

      if (e.button === 2) {
        this.buildingManager.removeAt(tile.x, tile.y);
      } else if (e.button === 0 && this.buildingManager.selectedType) {
        this.buildingManager.placeAt(tile.x, tile.y);
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape') {
        // Escape closes whichever panel is open, or toggles pause if none is.
        if (!this.uiManager.inventoryPanel.classList.contains('hidden')) {
          this.uiManager.closePanel('inventory-panel');
        } else if (!this.uiManager.chestPanel.classList.contains('hidden')) {
          this.uiManager.closePanel('chest-panel');
        } else {
          this._togglePause();
        }
        return;
      }
      if (e.code === 'KeyI' || e.code === 'Tab') {
        e.preventDefault();
        if (this.gameLoop.paused || !this.uiManager.chestPanel.classList.contains('hidden')) return;
        this.uiManager.toggleInventory();
        return;
      }
      if (this.uiManager.isModalOpen) return;

      if (e.code === 'KeyR') this.buildingManager.rotatePreview();
      if (e.code === 'KeyE') this._tryInteract();
      if (e.code === 'KeyQ') this.buildingManager.cancelSelection();

      const hotkeyOption = BUILD_OPTIONS.find((opt) => opt.hotkey === e.code);
      if (hotkeyOption) {
        this.buildingManager.selectBuilding(hotkeyOption.type);
        this.buildMenu.syncToSelection();
      }
    });
  }

  /** Opens the nearest chest within interaction range, if any. Bound to the E key. */
  _tryInteract() {
    const playerTile = this.world.worldToTile(this.player.position.x, this.player.position.y);
    const candidates = [
      { x: playerTile.x, y: playerTile.y - 1 },
      { x: playerTile.x + 1, y: playerTile.y },
      { x: playerTile.x, y: playerTile.y + 1 },
      { x: playerTile.x - 1, y: playerTile.y },
      { x: playerTile.x, y: playerTile.y },
    ];
    for (const tile of candidates) {
      const machine = this.buildingManager.getMachineAt(tile.x, tile.y);
      if (machine && machine.type === 'chest') {
        this.player.playInteractAnimation();
        this.uiManager.openChestPanel(machine);
        return;
      }
    }
    this.player.playInteractAnimation();
  }

  _togglePause() {
    this._setPaused(!this.gameLoop.paused);
  }

  _setPaused(paused) {
    this.gameLoop.setPaused(paused);
    if (paused) {
      this.uiManager.showPause();
      this._save();
    } else {
      this.uiManager.hidePause();
    }
  }

  _update(dt) {
    const movement = this.input.getMovementVector();
    const blocked = this.uiManager.isModalOpen;

    this.lighting.update(dt);

    if (!blocked) {
      this.player.move(movement.x, movement.y, dt);
      this.player.clampToWorld(this.world.pixelWidth, this.world.pixelHeight);

      if (this.player.isMoving) {
        this._footstepTimer += dt;
        if (this._footstepTimer >= FOOTSTEP_INTERVAL) {
          this._footstepTimer = 0;
          this.audioManager.playFootstep();
          this.particles.spawnFootstep(this.player.position.x, this.player.position.y + 10);
        }
      } else {
        this._footstepTimer = FOOTSTEP_INTERVAL;
      }

      const worldMouse = this.camera.screenToWorld(this.input.mouse.x, this.input.mouse.y);
      this.player.faceTowards(worldMouse.x, worldMouse.y);

      const tile = this.world.worldToTile(worldMouse.x, worldMouse.y);
      this.buildingManager.setPreviewTile(tile.x, tile.y);
      this._updateHoverTooltip(tile);

      if (this.input.wheelDelta !== 0) this.camera.zoomBy(this.input.wheelDelta);

      if (this.input.mouse.middleDown) {
        if (!this.camera.isDragging) this.camera.startDrag(this.input.mouse.x, this.input.mouse.y);
        else this.camera.updateDrag(this.input.mouse.x, this.input.mouse.y);
      } else if (this.camera.isDragging) {
        this.camera.endDrag();
      }

      // Camera follows the player unless the user is actively dragging it.
      if (!this.camera.isDragging) {
        this.camera.targetPosition.set(this.player.position.x, this.player.position.y);
      }

      this.buildingManager.update(dt, this.particles);
    } else {
      this.uiManager.tooltip.hide();
    }

    this.particles.update(dt);
    this.camera.update(dt);
    this.performanceMonitor.update(this.gameLoop);
    this.performanceMonitor.report({ machinesTotal: this.buildingManager.machines.length });
    this.saveManager.tickAutosave(dt, this._saveState());

    this.input.endFrame();
  }

  /** Shows a small floating panel with the hovered machine's live state, if any (no panel open, nothing selected to build). */
  _updateHoverTooltip(tile) {
    if (this.buildingManager.selectedType) {
      this.uiManager.tooltip.hide();
      return;
    }
    const machine = this.buildingManager.getMachineAt(tile.x, tile.y);
    if (machine && machine.getTooltipInfo) {
      this.uiManager.tooltip.show(machine.getTooltipInfo(), this.input.mouse.x, this.input.mouse.y);
    } else {
      this.uiManager.tooltip.hide();
    }
  }

  _render() {
    this.renderer.clear(this.canvas);
    this.camera.applyTransform(this.ctx);

    this.renderer.renderTiles(this.camera, this.performanceMonitor);
    this.renderer.renderGrid(this.camera);

    // Warm glow under actively working machines, drawn before the machines
    // themselves so it reads as light spilling onto the ground around them.
    const dark = 1 - this.lighting.brightness;
    if (dark > 0.05) {
      for (const machine of this.buildingManager.machines) {
        if (machine.type === 'furnace' && machine._status === 'working') {
          const cx = machine.tileX * this.world.tileSize + this.world.tileSize / 2;
          const cy = machine.tileY * this.world.tileSize + this.world.tileSize / 2;
          Lighting.renderGlow(this.ctx, cx, cy, this.world.tileSize * 1.6);
        }
      }
    }

    this.buildingManager.render(this.ctx, this.world.tileSize, this.camera);
    this.buildingManager.renderPreview(this.ctx, this.world.tileSize);
    this.player.render(this.ctx, this.camera);
    this.particles.render(this.ctx);

    this.ctx.restore();

    // Ambient day/night darkening happens in screen space, on top of
    // everything else, so it tints the whole frame uniformly.
    this.lighting.renderAmbientOverlay(this.ctx, this.canvas);

    this.hud.update({
      performanceMonitor: this.performanceMonitor,
      player: this.player,
      world: this.world,
      camera: this.camera,
      lighting: this.lighting,
      buildingManager: this.buildingManager,
    });
  }

  _saveState() {
    return {
      world: this.world,
      player: this.player,
      buildingManager: this.buildingManager,
      settings: this.settings,
    };
  }

  _save() {
    if (!this.world) return;
    this.saveManager.save(this._saveState());
  }

  bindLifecycleSave() {
    window.addEventListener('beforeunload', () => this._save());
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') this._save();
    });
  }
}

const game = new Game();
game.bindLifecycleSave();
// Exposed for diagnostics/automated testing only - never read by gameplay code itself.
window.__titan = game;
