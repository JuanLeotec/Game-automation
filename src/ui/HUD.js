/**
 * HUD
 * Updates the always-on overlay: FPS counter, coordinates, and a simple
 * placeholder minimap (colored dot for the player, faint world outline).
 * A real minimap with terrain/machine icons is left for a future version -
 * this one only needs to exist and reflect player position, per the brief.
 */
export class HUD {
  constructor() {
    this.root = document.getElementById('hud');
    this.fpsEl = document.getElementById('fps-counter');
    this.coordsEl = document.getElementById('coords-display');
    this.minimapCanvas = document.getElementById('minimap');
    this.minimapCtx = this.minimapCanvas.getContext('2d');
    this.showFps = true;
  }

  show() {
    this.root.classList.remove('hidden');
  }
  hide() {
    this.root.classList.add('hidden');
  }

  setShowFps(show) {
    this.showFps = show;
    this.fpsEl.classList.toggle('hidden', !show);
  }

  update(performanceMonitor, player, world) {
    if (this.showFps) {
      this.fpsEl.textContent = `FPS: ${performanceMonitor.stats.fps}`;
    }
    const tileX = Math.floor(player.position.x / world.tileSize);
    const tileY = Math.floor(player.position.y / world.tileSize);
    this.coordsEl.textContent = `X: ${tileX}  Y: ${tileY}`;

    this._renderMinimap(player, world);
  }

  _renderMinimap(player, world) {
    const ctx = this.minimapCtx;
    const size = this.minimapCanvas.width;
    ctx.fillStyle = '#0a0d11';
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(217,119,87,0.5)';
    ctx.lineWidth = 1;
    ctx.strokeRect(1, 1, size - 2, size - 2);

    const px = (player.position.x / world.pixelWidth) * size;
    const py = (player.position.y / world.pixelHeight) * size;
    ctx.fillStyle = '#d97757';
    ctx.beginPath();
    ctx.arc(px, py, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}
