/**
 * InputManager
 * Single place that listens to the DOM and exposes a clean polling API
 * (isKeyDown, wasKeyPressed, mouse position/buttons). Game/UI code never
 * attaches its own DOM listeners - this avoids the classic bug where two
 * unrelated modules both bind 'keydown' and start fighting over events.
 */
export class InputManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.keysDown = new Set();
    this.keysPressedThisFrame = new Set();
    this.mouse = { x: 0, y: 0, leftDown: false, rightDown: false, middleDown: false };
    this.wheelDelta = 0;

    this._bind();
  }

  _bind() {
    window.addEventListener('keydown', (e) => {
      if (!this.keysDown.has(e.code)) this.keysPressedThisFrame.add(e.code);
      this.keysDown.add(e.code);
    });
    window.addEventListener('keyup', (e) => this.keysDown.delete(e.code));

    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.x = e.clientX - rect.left;
      this.mouse.y = e.clientY - rect.top;
    });

    this.canvas.addEventListener('mousedown', (e) => {
      if (e.button === 0) this.mouse.leftDown = true;
      if (e.button === 1) this.mouse.middleDown = true;
      if (e.button === 2) this.mouse.rightDown = true;
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.mouse.leftDown = false;
      if (e.button === 1) this.mouse.middleDown = false;
      if (e.button === 2) this.mouse.rightDown = false;
    });

    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.wheelDelta += e.deltaY;
    }, { passive: false });
  }

  isKeyDown(code) {
    return this.keysDown.has(code);
  }

  wasKeyPressed(code) {
    return this.keysPressedThisFrame.has(code);
  }

  /** Call once per frame, after game logic has read keysPressedThisFrame. */
  endFrame() {
    this.keysPressedThisFrame.clear();
    this.wheelDelta = 0;
  }

  getMovementVector() {
    let x = 0;
    let y = 0;
    if (this.isKeyDown('KeyW') || this.isKeyDown('ArrowUp')) y -= 1;
    if (this.isKeyDown('KeyS') || this.isKeyDown('ArrowDown')) y += 1;
    if (this.isKeyDown('KeyA') || this.isKeyDown('ArrowLeft')) x -= 1;
    if (this.isKeyDown('KeyD') || this.isKeyDown('ArrowRight')) x += 1;
    if (x !== 0 && y !== 0) {
      const len = Math.hypot(x, y);
      x /= len;
      y /= len;
    }
    return { x, y };
  }
}
