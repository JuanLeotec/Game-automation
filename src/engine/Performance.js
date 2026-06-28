/**
 * PerformanceMonitor
 * Aggregates the numbers the HUD shows (fps, frame time, how many objects
 * are alive/rendered). Kept separate from GameLoop so other systems can
 * report counts without the loop needing to know about them.
 */
export class PerformanceMonitor {
  constructor() {
    this.stats = {
      fps: 0,
      frameTimeMs: 0,
      tilesRendered: 0,
      machinesTotal: 0,
      itemsOnBelts: 0,
    };
  }

  update(gameLoop) {
    this.stats.fps = gameLoop.fps;
    this.stats.frameTimeMs = Math.round(gameLoop.frameTime * 1000);
  }

  report(partial) {
    Object.assign(this.stats, partial);
  }
}
