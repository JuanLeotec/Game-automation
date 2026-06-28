import { Vector2 } from '../utils/Vector2.js';
import { CAMERA_TUNING } from '../utils/Constants.js';

/**
 * Camera
 * Handles zoom (mouse wheel), free pan (middle-mouse drag), WASD movement,
 * and smooth following/clamping to the world bounds. Exposes
 * worldToScreen/screenToWorld so renderer and input code share one source
 * of truth for coordinate conversion.
 */
export class Camera {
  constructor(canvas, worldPixelWidth, worldPixelHeight) {
    this.canvas = canvas;
    this.worldPixelWidth = worldPixelWidth;
    this.worldPixelHeight = worldPixelHeight;

    this.position = new Vector2(worldPixelWidth / 2, worldPixelHeight / 2);
    this.targetPosition = this.position.clone();
    this.zoom = 1;
    this.targetZoom = 1;

    this.isDragging = false;
    this._dragStart = null;
    this._dragCameraStart = null;
  }

  setWorldBounds(width, height) {
    this.worldPixelWidth = width;
    this.worldPixelHeight = height;
  }

  // --- Movement ---------------------------------------------------------
  pan(dx, dy) {
    this.targetPosition.x += dx / this.zoom;
    this.targetPosition.y += dy / this.zoom;
  }

  moveByDirection(dirX, dirY, speed, dt) {
    this.targetPosition.x += dirX * speed * dt;
    this.targetPosition.y += dirY * speed * dt;
  }

  startDrag(screenX, screenY) {
    this.isDragging = true;
    this._dragStart = { x: screenX, y: screenY };
    this._dragCameraStart = this.targetPosition.clone();
  }

  updateDrag(screenX, screenY) {
    if (!this.isDragging) return;
    const dx = (screenX - this._dragStart.x) / this.zoom;
    const dy = (screenY - this._dragStart.y) / this.zoom;
    this.targetPosition.x = this._dragCameraStart.x - dx;
    this.targetPosition.y = this._dragCameraStart.y - dy;
  }

  endDrag() {
    this.isDragging = false;
  }

  // --- Zoom --------------------------------------------------------------
  zoomBy(delta) {
    const step = delta > 0 ? -CAMERA_TUNING.ZOOM_STEP : CAMERA_TUNING.ZOOM_STEP;
    this.targetZoom = clamp(
      this.targetZoom + step * this.targetZoom * 2,
      CAMERA_TUNING.MIN_ZOOM,
      CAMERA_TUNING.MAX_ZOOM
    );
  }

  // --- Per-frame update ----------------------------------------------------
  update(dt) {
    this._clampTarget();
    const t = Math.min(1, CAMERA_TUNING.SMOOTHING * dt);
    this.position.lerp(this.targetPosition, t);
    this.zoom += (this.targetZoom - this.zoom) * t;
  }

  _clampTarget() {
    const halfW = this.canvas.width / 2 / this.targetZoom;
    const halfH = this.canvas.height / 2 / this.targetZoom;
    this.targetPosition.x = clamp(this.targetPosition.x, halfW, Math.max(halfW, this.worldPixelWidth - halfW));
    this.targetPosition.y = clamp(this.targetPosition.y, halfH, Math.max(halfH, this.worldPixelHeight - halfH));
  }

  // --- Coordinate conversion ----------------------------------------------
  worldToScreen(worldX, worldY) {
    return {
      x: (worldX - this.position.x) * this.zoom + this.canvas.width / 2,
      y: (worldY - this.position.y) * this.zoom + this.canvas.height / 2,
    };
  }

  screenToWorld(screenX, screenY) {
    return {
      x: (screenX - this.canvas.width / 2) / this.zoom + this.position.x,
      y: (screenY - this.canvas.height / 2) / this.zoom + this.position.y,
    };
  }

  /** Returns the world-space rectangle currently visible, used for culling. */
  getVisibleWorldRect() {
    const halfW = this.canvas.width / 2 / this.zoom;
    const halfH = this.canvas.height / 2 / this.zoom;
    return {
      left: this.position.x - halfW,
      top: this.position.y - halfH,
      right: this.position.x + halfW,
      bottom: this.position.y + halfH,
    };
  }

  /** Applies the camera transform to a canvas context. Call ctx.restore() after drawing. */
  applyTransform(ctx) {
    ctx.save();
    ctx.translate(this.canvas.width / 2, this.canvas.height / 2);
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this.position.x, -this.position.y);
  }
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
