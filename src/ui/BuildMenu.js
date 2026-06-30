import { BUILD_OPTIONS, BUILD_CATEGORIES, CATEGORY_LABELS, UPCOMING_CATEGORIES } from '../utils/Constants.js';

const ALL_CATEGORIES = [
  BUILD_CATEGORIES.PRODUCTION,
  BUILD_CATEGORIES.LOGISTICS,
  BUILD_CATEGORIES.STORAGE,
  BUILD_CATEGORIES.ENERGY,
  BUILD_CATEGORIES.DECORATION,
];

/**
 * BuildMenu
 * Renders the bottom-right build palette as category tabs (Producción,
 * Logística, Almacenamiento, Energía, Decoración) over a grid of building
 * options - organisation requested for v0.0.2 so the menu scales past 3
 * buildings without becoming a single long row. Categories with no
 * buildings yet (Energía, Decoración) still show up, disabled, so the menu
 * already communicates where future systems will live.
 */
export class BuildMenu {
  constructor(buildingManager, audioManager) {
    this.buildingManager = buildingManager;
    this.audioManager = audioManager;
    this.root = document.getElementById('build-menu');
    this.activeCategory = BUILD_CATEGORIES.PRODUCTION;
    this._render();
  }

  _render() {
    this.root.innerHTML = '';

    const tabs = document.createElement('div');
    tabs.className = 'build-tabs';
    ALL_CATEGORIES.forEach((category) => {
      const upcoming = UPCOMING_CATEGORIES.includes(category);
      const tab = document.createElement('button');
      tab.className = 'build-tab';
      tab.textContent = CATEGORY_LABELS[category];
      tab.disabled = upcoming;
      tab.title = upcoming ? 'Próximamente' : '';
      tab.classList.toggle('active', category === this.activeCategory);
      tab.addEventListener('click', () => {
        this.activeCategory = category;
        this.audioManager?.playUiClick();
        this._render();
      });
      tabs.appendChild(tab);
    });
    this.root.appendChild(tabs);

    const grid = document.createElement('div');
    grid.className = 'build-options';
    const optionsForCategory = BUILD_OPTIONS.filter((opt) => opt.category === this.activeCategory);

    if (optionsForCategory.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'build-empty';
      empty.textContent = 'Próximamente';
      grid.appendChild(empty);
    }

    optionsForCategory.forEach(({ type, label, glyph, hotkey }) => {
      const btn = document.createElement('div');
      btn.className = 'build-option';
      const keyLabel = hotkey.replace('Digit', '');
      btn.innerHTML = `<span class="glyph">${glyph}</span><span class="label">${label}</span><span class="hotkey">${keyLabel}</span>`;
      btn.addEventListener('click', () => {
        const isSame = this.buildingManager.selectedType === type;
        this.buildingManager.selectBuilding(isSame ? null : type);
        this.audioManager?.playUiClick();
        this._refreshSelection();
      });
      btn.dataset.type = type;
      grid.appendChild(btn);
    });

    this.root.appendChild(grid);
    this._refreshSelection();
  }

  _refreshSelection() {
    this.root.querySelectorAll('.build-option').forEach((el) => {
      el.classList.toggle('selected', el.dataset.type === this.buildingManager.selectedType);
    });
  }

  /** Called by main.js after a hotkey-driven selection so the highlighted tab/option stays in sync. */
  syncToSelection() {
    const selected = BUILD_OPTIONS.find((opt) => opt.type === this.buildingManager.selectedType);
    if (selected && selected.category !== this.activeCategory) {
      this.activeCategory = selected.category;
      this._render();
    } else {
      this._refreshSelection();
    }
  }
}
