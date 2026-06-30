/**
 * Tooltip
 * Tiny DOM panel that follows the cursor and shows whatever
 * machine.getTooltipInfo() returns (see machines/Machine.js for the default
 * and each subclass's override). Pure presentation - it has no idea what a
 * "miner" or "furnace" is, which keeps new machine types tooltip-ready for
 * free as long as they implement getTooltipInfo().
 */
export class Tooltip {
  constructor() {
    this.el = document.getElementById('hover-tooltip');
    this.visible = false;
  }

  show(info, screenX, screenY) {
    this.el.innerHTML = `
      <div class="tooltip-title">${info.title}</div>
      ${info.lines.map((line) => `<div class="tooltip-line">${line}</div>`).join('')}
    `;
    this.el.style.left = `${screenX + 18}px`;
    this.el.style.top = `${screenY + 18}px`;
    this.el.classList.remove('hidden');
    this.visible = true;
  }

  hide() {
    if (!this.visible) return;
    this.el.classList.add('hidden');
    this.visible = false;
  }
}
