import { BUILDING_TYPES } from '../utils/Constants.js';

const OPTIONS = [
  { type: BUILDING_TYPES.MINER, label: 'Minero', glyph: '⛏' },
  { type: BUILDING_TYPES.CONVEYOR, label: 'Cinta', glyph: '➤' },
  { type: BUILDING_TYPES.CHEST, label: 'Cofre', glyph: '▭' },
];

/**
 * BuildMenu
 * Renders the bottom-right palette of buildable machines. Clicking an
 * option tells BuildingManager what to place; the manager itself owns the
 * preview/rotation/placement logic, this class is purely presentational.
 */
export class BuildMenu {
  constructor(buildingManager) {
    this.buildingManager = buildingManager;
    this.root = document.getElementById('build-menu');
    this._render();
  }

  _render() {
    this.root.innerHTML = '';
    OPTIONS.forEach(({ type, label, glyph }) => {
      const btn = document.createElement('div');
      btn.className = 'build-option';
      btn.innerHTML = `<span class="glyph">${glyph}</span><span class="label">${label}</span>`;
      btn.addEventListener('click', () => {
        const isSame = this.buildingManager.selectedType === type;
        this.buildingManager.selectBuilding(isSame ? null : type);
        this._refreshSelection();
      });
      btn.dataset.type = type;
      this.root.appendChild(btn);
    });
  }

  _refreshSelection() {
    [...this.root.children].forEach((el) => {
      el.classList.toggle('selected', el.dataset.type === this.buildingManager.selectedType);
    });
  }
}
