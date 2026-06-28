import { GameLoop } from './engine/GameLoop.js';
import { Camera } from './engine/Camera.js';
import { PerformanceMonitor } from './engine/Performance.js';
import { TileMap } from './world/TileMap.js';
import { Player } from './player/Player.js';
import { BuildingManager } from './machines/BuildingManager.js';
import { Renderer } from './render/Renderer.js';
import { InputManager } from './input/InputManager.js';
import { SaveManager } from './save/SaveManager.js';
import { AudioManager } from './audio/AudioManager.js';
import { HUD } from './ui/HUD.js';
import { BuildMenu } from './ui/BuildMenu.js';
import { MainMenu } from './ui/MainMenu.js';
import { UIManager } from './ui/UIManager.js';
import { OptionsMenu as Options } from './ui/OptionsMenu.js';
import { BUILDING_TYPES, WORLD } from './utils/Constants.js';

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

    this.settings = { volume: 0.6, showFps: true };
    this.audioManager = new AudioManager();
    this.saveManager = new SaveManager();
    this.input = new InputManager(this.canvas);
    this.performanceMonitor = new PerformanceMonitor();
    this.hud = new HUD();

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
  }

  _resizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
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
      onNewGame: () => this._startNewGame(),
      onContinue: () => this._continueGame(),
      onOptions: () => this.optionsMenu.show(),
    });

    document.getElementById('btn-resume').addEventListener('click', () => this._setPaused(false));
    document.getElementById('btn-pause-options').addEventListener('click', () => this.optionsMenu.show());
    document.getElementById('btn-pause').addEventListener('click', () => this._togglePause());
  }

  _startNewGame() {
    this._initWorld(WORLD.SEED_DEFAULT + Math.floor(Math.random() * 100000));
    this.player.position.set(this.world.pixelWidth / 2, this.world.pixelHeight / 2);
    this._afterWorldReady();
  }

  _continueGame() {
    const snapshot = this.saveManager.load();
    if (!snapshot) return this._startNewGame();

    this._initWorld(snapshot.world.seed);
    this.world.applyDepletionDeltas(snapshot.world.depletedResourceKeys || []);
    this.player.position.set(snapshot.player.x, snapshot.player.y);
    this.player.rotation = snapshot.player.rotation || 0;
    this.player.inventory.loadJSON(snapshot.player.inventory || []);
    this.buildingManager.loadFromSave(snapshot.machines || []);
    if (snapshot.settings) Object.assign(this.settings, snapshot.settings);
    this.hud.setShowFps(this.settings.showFps);
    document.getElementById('opt-fps').checked = this.settings.showFps;
    document.getElementById('opt-volume').value = Math.round(this.settings.volume * 100);

    this._afterWorldReady();
  }

  _initWorld(seed) {
    this.world = new TileMap(WORLD.WIDTH_TILES, WORLD.HEIGHT_TILES, seed);
    this.player = new Player(0, 0);
    this.buildingManager = new BuildingManager(this.world);
    this.camera = new Camera(this.canvas, this.world.pixelWidth, this.world.pixelHeight);
    this.renderer = new Renderer(this.ctx, this.world);
  }

  _afterWorldReady() {
    this.uiManager = new UIManager({ player: this.player, buildingManager: this.buildingManager });
    this.buildMenu = new BuildMenu(this.buildingManager);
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
      if (e.code === 'Digit1') this.buildingManager.selectBuilding(BUILDING_TYPES.MINER);
      if (e.code === 'Digit2') this.buildingManager.selectBuilding(BUILDING_TYPES.CONVEYOR);
      if (e.code === 'Digit3') this.buildingManager.selectBuilding(BUILDING_TYPES.CHEST);
      if (e.code === 'KeyQ') this.buildingManager.cancelSelection();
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
      if (machine && machine.type === BUILDING_TYPES.CHEST) {
        this.uiManager.openChestPanel(machine);
        return;
      }
    }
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

    if (!blocked) {
      this.player.move(movement.x, movement.y, dt);
      this.player.clampToWorld(this.world.pixelWidth, this.world.pixelHeight);

      const worldMouse = this.camera.screenToWorld(this.input.mouse.x, this.input.mouse.y);
      this.player.faceTowards(worldMouse.x, worldMouse.y);

      const tile = this.world.worldToTile(worldMouse.x, worldMouse.y);
      this.buildingManager.setPreviewTile(tile.x, tile.y);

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

      this.buildingManager.update(dt);
    }

    this.camera.update(dt);
    this.performanceMonitor.update(this.gameLoop);
    this.performanceMonitor.report({ machinesTotal: this.buildingManager.machines.length });
    this.saveManager.tickAutosave(dt, this._saveState());

    this.input.endFrame();
  }

  _render() {
    this.renderer.clear(this.canvas);
    this.camera.applyTransform(this.ctx);

    this.renderer.renderTiles(this.camera, this.performanceMonitor);
    this.renderer.renderGrid(this.camera);
    this.buildingManager.render(this.ctx, this.world.tileSize, this.camera);
    this.buildingManager.renderPreview(this.ctx, this.world.tileSize);
    this.player.render(this.ctx, this.camera);

    this.ctx.restore();

    this.hud.update(this.performanceMonitor, this.player, this.world);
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
