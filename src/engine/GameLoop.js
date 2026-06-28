/**
 * GameLoop
 * Decouples simulation from rendering using a fixed timestep accumulator:
 *  - update(dt) is called a fixed number of times per second (default 60),
 *    so gameplay logic (mining timers, belt movement) behaves identically
 *    regardless of monitor refresh rate.
 *  - render(alpha) is called once per animation frame, with `alpha` being
 *    the interpolation factor between the last two simulation steps (useful
 *    for smooth rendering at 144Hz+ without changing simulation speed).
 *
 * Includes a pause switch and basic frame-time safety (clamps huge deltas
 * that happen when the tab was backgrounded, to avoid a simulation "jump").
 */
export class GameLoop {
  constructor({ update, render, fixedStepHz = 60 } = {}) {
    this.updateFn = update;
    this.renderFn = render;
    this.fixedStep = 1 / fixedStepHz;
    this.maxFrameTime = 0.25; // clamp huge gaps (tab switch, debugger pause)

    this.running = false;
    this.paused = false;
    this.lastTime = 0;
    this.accumulator = 0;
    this.frameHandle = null;

    // Performance metrics, read by render/Performance.js or the HUD.
    this.fps = 0;
    this.frameTime = 0;
    this._fpsAccum = 0;
    this._fpsFrames = 0;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.frameHandle = requestAnimationFrame(this._tick.bind(this));
  }

  stop() {
    this.running = false;
    if (this.frameHandle) cancelAnimationFrame(this.frameHandle);
  }

  setPaused(paused) {
    this.paused = paused;
  }

  togglePause() {
    this.paused = !this.paused;
    return this.paused;
  }

  _tick(now) {
    if (!this.running) return;
    this.frameHandle = requestAnimationFrame(this._tick.bind(this));

    let delta = (now - this.lastTime) / 1000;
    this.lastTime = now;
    delta = Math.min(delta, this.maxFrameTime);
    this.frameTime = delta;

    this._trackFps(delta);

    if (!this.paused) {
      this.accumulator += delta;
      while (this.accumulator >= this.fixedStep) {
        this.updateFn(this.fixedStep);
        this.accumulator -= this.fixedStep;
      }
    }

    const alpha = this.accumulator / this.fixedStep;
    this.renderFn(alpha, this.paused);
  }

  _trackFps(delta) {
    this._fpsAccum += delta;
    this._fpsFrames += 1;
    if (this._fpsAccum >= 0.5) {
      this.fps = Math.round(this._fpsFrames / this._fpsAccum);
      this._fpsAccum = 0;
      this._fpsFrames = 0;
    }
  }
}
