import { InventoryUI } from './InventoryUI.js';
import { Tooltip } from './Tooltip.js';
import { INVENTORY_TUNING } from '../utils/Constants.js';

/**
 * UIManager
 * Thin coordinator that owns panel visibility state (which DOM overlays are
 * open), the hover tooltip, and toast notifications. Individual panels
 * (HUD, BuildMenu, MainMenu, OptionsMenu) manage their own internals; this
 * class is the only place that needs to know "is the game currently
 * playable or is a modal blocking input", which main.js checks before
 * reading WASD/clicks.
 */
export class UIManager {
  constructor({ player, buildingManager, audioManager }) {
    this.player = player;
    this.buildingManager = buildingManager;
    this.audioManager = audioManager;
    this.tooltip = new Tooltip();

    this.inventoryPanel = document.getElementById('inventory-panel');
    this.chestPanel = document.getElementById('chest-panel');
    this.pauseOverlay = document.getElementById('pause-overlay');

    this.openChest = null;

    new InventoryUI(document.getElementById('quickbar'), player.inventory, {
      slice: [0, INVENTORY_TUNING.QUICKBAR_SLOTS],
      showKeyHints: true,
    });
    new InventoryUI(document.getElementById('inventory-grid'), player.inventory);

    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => this.closePanel(btn.dataset.close));
    });
  }

  get isModalOpen() {
    return (
      !this.inventoryPanel.classList.contains('hidden') ||
      !this.chestPanel.classList.contains('hidden') ||
      !this.pauseOverlay.classList.contains('hidden') ||
      !document.getElementById('main-menu').classList.contains('hidden') ||
      !document.getElementById('options-menu').classList.contains('hidden')
    );
  }

  toggleInventory() {
    if (!this.chestPanel.classList.contains('hidden')) return;
    this.inventoryPanel.classList.toggle('hidden');
  }

  openChestPanel(chestMachine) {
    this.openChest = chestMachine;
    document.getElementById('chest-grid').innerHTML = '';
    document.getElementById('chest-player-grid').innerHTML = '';
    new InventoryUI(document.getElementById('chest-grid'), chestMachine.inventory);
    new InventoryUI(document.getElementById('chest-player-grid'), this.player.inventory);
    this.chestPanel.classList.remove('hidden');
    this.audioManager?.playChestOpen();
  }

  closePanel(id) {
    document.getElementById(id).classList.add('hidden');
    if (id === 'chest-panel') this.openChest = null;
  }

  showPause() {
    this.pauseOverlay.classList.remove('hidden');
  }
  hidePause() {
    this.pauseOverlay.classList.add('hidden');
  }

  toast(message) {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => el.remove(), 2500);
  }
}
