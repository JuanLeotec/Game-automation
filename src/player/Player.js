import { Entity } from '../entities/Entity.js';
import { Inventory } from '../inventory/Inventory.js';
import { PLAYER_TUNING, INVENTORY_TUNING } from '../utils/Constants.js';
import { getPlayerSprite } from '../render/sprites/PlayerSprites.js';
import { drawSpriteCentered } from '../render/PixelArt.js';

const WALK_FRAME_SECONDS = 0.16;
const INTERACT_DURATION = 0.3;
const DISPLAY_WIDTH = 30;
const DISPLAY_HEIGHT = 38;

/**
 * Player
 * Top-down controllable character: WASD-independent movement (camera has
 * its own WASD binding for free look, player uses the same keys to walk -
 * see InputManager wiring in main.js), rotates to face the mouse cursor,
 * and exposes interact() for opening nearby chests. Visuals are delegated
 * to render/sprites/PlayerSprites.js so this class only tracks animation
 * *state*, not pixels.
 */
export class Player extends Entity {
  constructor(x, y) {
    super(x, y);
    this.rotation = 0; // radians, 0 = facing right
    this.isMoving = false;
    this.walkAnimTime = 0;
    this.interactTimer = 0;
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
    if (this.interactTimer > 0) this.interactTimer = Math.max(0, this.interactTimer - dt);
  }

  playInteractAnimation() {
    this.interactTimer = INTERACT_DURATION;
  }

  faceTowards(worldX, worldY) {
    this.rotation = Math.atan2(worldY - this.position.y, worldX - this.position.x);
  }

  /** Maps the continuous facing angle to one of the 4 sprite directions. */
  get facingDirection() {
    const deg = (this.rotation * 180) / Math.PI;
    if (deg >= -45 && deg < 45) return 'E';
    if (deg >= 45 && deg < 135) return 'S';
    if (deg >= -135 && deg < -45) return 'N';
    return 'W';
  }

  get animState() {
    if (this.interactTimer > 0) return 'interact';
    if (!this.isMoving) return 'idle';
    return Math.floor(this.walkAnimTime / WALK_FRAME_SECONDS) % 2 === 0 ? 'walk0' : 'walk1';
  }

  /** Clamp inside the playable world so the player cannot walk off the map. */
  clampToWorld(pixelWidth, pixelHeight, margin = 16) {
    this.position.x = Math.max(margin, Math.min(pixelWidth - margin, this.position.x));
    this.position.y = Math.max(margin, Math.min(pixelHeight - margin, this.position.y));
  }

  render(ctx) {
    const sprite = getPlayerSprite(this.facingDirection, this.animState);
    drawSpriteCentered(ctx, sprite, this.position.x, this.position.y + 2, DISPLAY_WIDTH, DISPLAY_HEIGHT);
  }
}
