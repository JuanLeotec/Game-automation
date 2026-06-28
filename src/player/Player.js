import { Entity } from '../entities/Entity.js';
import { Inventory } from '../inventory/Inventory.js';
import { PLAYER_TUNING, INVENTORY_TUNING } from '../utils/Constants.js';

/**
 * Player
 * Top-down controllable character: WASD-independent movement (camera has
 * its own WASD binding for free look, player uses the same keys to walk -
 * see InputManager wiring in main.js), rotates to face the mouse cursor,
 * and exposes interact() for opening nearby chests.
 */
export class Player extends Entity {
  constructor(x, y) {
    super(x, y);
    this.rotation = 0; // radians, 0 = facing right
    this.isMoving = false;
    this.walkAnimTime = 0;
    this.inventory = new Inventory(INVENTORY_TUNING.PLAYER_SLOTS, 'player');
  }

  /** dirX/dirY are -1..1 movement intent, already normalized by the caller. */
  move(dirX, dirY, dt) {
    this.isMoving = dirX !== 0 || dirY !== 0;
    if (this.isMoving) {
      this.position.x += dirX * PLAYER_TUNING.SPEED * dt;
      this.position.y += dirY * PLAYER_TUNING.SPEED * dt;
      this.walkAnimTime += dt;
    }
  }

  faceTowards(worldX, worldY) {
    this.rotation = Math.atan2(worldY - this.position.y, worldX - this.position.x);
  }

  /** Clamp inside the playable world so the player cannot walk off the map. */
  clampToWorld(pixelWidth, pixelHeight, margin = 16) {
    this.position.x = Math.max(margin, Math.min(pixelWidth - margin, this.position.x));
    this.position.y = Math.max(margin, Math.min(pixelHeight - margin, this.position.y));
  }

  render(ctx) {
    const { x, y } = this.position;
    const bob = this.isMoving ? Math.sin(this.walkAnimTime * 10) * 2 : 0;

    ctx.save();
    ctx.translate(x, y + bob);

    // Soft shadow.
    ctx.beginPath();
    ctx.ellipse(0, 12, 10, 4, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fill();

    // Body.
    ctx.fillStyle = '#d97757';
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6b3a26';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Direction indicator (a small "nose" pointing at the mouse / facing dir).
    ctx.rotate(this.rotation);
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(14, -4);
    ctx.lineTo(14, 4);
    ctx.closePath();
    ctx.fillStyle = '#f4e7c1';
    ctx.fill();

    ctx.restore();
  }
}
