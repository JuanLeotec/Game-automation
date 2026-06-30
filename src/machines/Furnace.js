import { Machine } from './Machine.js';
import { BUILDING_TYPES, FURNACE_TUNING, SMELTING_RECIPES } from '../utils/Constants.js';
import { ItemDatabase } from '../inventory/ItemDatabase.js';
import { getFurnaceSprite } from '../render/sprites/MachineSprites.js';
import { drawSpriteCentered } from '../render/PixelArt.js';
import { eventBus } from '../utils/EventBus.js';

const SMOKE_INTERVAL = 0.4;
const SPARK_INTERVAL = 0.6;
const WORK_FRAME_SECONDS = 0.25;

/**
 * Furnace
 * The first production-chain machine beyond raw extraction: feed it an ore
 * (iron or copper) plus coal as fuel, and it slowly produces ingots. Buffers
 * are kept as simple {item, qty} pairs - same lightweight pattern as
 * Miner's internal buffer - rather than a full Inventory, since a furnace
 * only ever needs to track three slots (ore in, fuel in, ingot out).
 */
export class Furnace extends Machine {
  constructor(tileX, tileY, rotation = 0) {
    super(BUILDING_TYPES.FURNACE, tileX, tileY, rotation);
    this.oreItem = null;
    this.oreQty = 0;
    this.fuelQty = 0;
    this.outputItem = null;
    this.outputQty = 0;
    this.progress = 0; // 0-1 toward the next ingot
    this._animClock = 0;
    this._smokeTimer = 0;
    this._sparkTimer = 0;
  }

  acceptsItem(itemId) {
    if (itemId === 'coal') return this.fuelQty < FURNACE_TUNING.FUEL_CAPACITY;
    if (SMELTING_RECIPES[itemId] && (this.oreItem === null || this.oreItem === itemId)) {
      return this.oreQty < FURNACE_TUNING.ORE_CAPACITY;
    }
    return false;
  }

  receiveItem(itemId) {
    if (itemId === 'coal' && this.fuelQty < FURNACE_TUNING.FUEL_CAPACITY) {
      this.fuelQty += 1;
      return true;
    }
    if (SMELTING_RECIPES[itemId] && this.oreQty < FURNACE_TUNING.ORE_CAPACITY && (this.oreItem === null || this.oreItem === itemId)) {
      this.oreItem = itemId;
      this.oreQty += 1;
      return true;
    }
    return false;
  }

  get _canSmelt() {
    return (
      this.oreQty > 0 &&
      this.fuelQty >= FURNACE_TUNING.FUEL_PER_SMELT &&
      (this.outputItem === null || this.outputQty < FURNACE_TUNING.OUTPUT_CAPACITY) &&
      (this.outputItem === null || this.outputItem === SMELTING_RECIPES[this.oreItem])
    );
  }

  get _status() {
    if (this._canSmelt) return 'working';
    if (this.oreQty > 0 && this.fuelQty < FURNACE_TUNING.FUEL_PER_SMELT) return 'blocked';
    if (this.outputQty >= FURNACE_TUNING.OUTPUT_CAPACITY) return 'blocked';
    return 'idle';
  }

  update(dt, _world, buildingManager, particles) {
    this._animClock += dt;

    if (this._canSmelt) {
      this.progress += dt / FURNACE_TUNING.SMELT_SECONDS;

      if (particles) {
        const tileSize = 32;
        const cx = this.tileX * tileSize + tileSize / 2;
        const cy = this.tileY * tileSize + tileSize / 2 - 18;
        this._smokeTimer += dt;
        if (this._smokeTimer >= SMOKE_INTERVAL) {
          this._smokeTimer = 0;
          particles.spawnSmoke(cx + 3, cy);
        }
        this._sparkTimer += dt;
        if (this._sparkTimer >= SPARK_INTERVAL) {
          this._sparkTimer = 0;
          particles.spawnSpark(cx, cy + 22);
        }
      }

      if (this.progress >= 1) {
        this.progress = 0;
        this.oreQty -= 1;
        this.fuelQty -= FURNACE_TUNING.FUEL_PER_SMELT;
        this.outputItem = SMELTING_RECIPES[this.oreItem];
        this.outputQty += 1;
        if (this.oreQty <= 0) this.oreItem = null;
        eventBus.emit('furnace:smelted', { x: this.tileX, y: this.tileY });
      }
    } else {
      this.progress = 0;
    }

    if (this.outputQty > 0) {
      const out = this.outputTile;
      const target = buildingManager.getMachineAt(out.x, out.y);
      if (target && target.acceptsItem(this.outputItem) && target.receiveItem(this.outputItem)) {
        this.outputQty -= 1;
        if (this.outputQty <= 0) this.outputItem = null;
      }
    }
  }

  render(ctx, tileSize) {
    const cx = this.tileX * tileSize + tileSize / 2;
    const cy = this.tileY * tileSize + tileSize / 2;
    const frame = Math.floor(this._animClock / WORK_FRAME_SECONDS) % 2;

    const sprite = getFurnaceSprite(this._status, frame);
    drawSpriteCentered(ctx, sprite, cx, cy, tileSize, tileSize);

    if (this.progress > 0) {
      const barW = tileSize * 0.7;
      const x = cx - barW / 2;
      const y = cy + tileSize * 0.42;
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(x, y, barW, 3);
      ctx.fillStyle = '#ff9b3d';
      ctx.fillRect(x, y, barW * this.progress, 3);
    }
  }

  getTooltipInfo() {
    const oreDef = this.oreItem ? ItemDatabase.get(this.oreItem) : null;
    const outDef = this.outputItem ? ItemDatabase.get(this.outputItem) : null;
    const statusLabel = { working: 'Fundiendo', blocked: 'Sin combustible / lleno', idle: 'Inactivo' }[this._status];
    return {
      title: 'Horno',
      lines: [
        `Estado: ${statusLabel}`,
        `Mineral: ${oreDef ? `${oreDef.name} x${this.oreQty}` : 'vacío'}`,
        `Combustible: Carbón x${this.fuelQty}`,
        `Salida: ${outDef ? `${outDef.name} x${this.outputQty}` : 'vacío'}`,
      ],
    };
  }

  toJSON() {
    const base = super.toJSON();
    base.oreItem = this.oreItem;
    base.oreQty = this.oreQty;
    base.fuelQty = this.fuelQty;
    base.outputItem = this.outputItem;
    base.outputQty = this.outputQty;
    return base;
  }
}
