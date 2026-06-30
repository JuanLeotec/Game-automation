import { getSprite } from '../PixelArt.js';

/**
 * MachineSprites
 * Industrial redesign of every placeable building. Each function returns a
 * small cached canvas for a given (status, animation frame) combination -
 * see render/PixelArt.js for why drawing small + scaling up gives the
 * pixel-art look. Status lights are the main "is this thing working?"
 * language shared across all machines: green = producing, amber = blocked
 * / waiting, grey = idle / no input, red = stopped.
 */
const SIZE = 32;

const STATUS_COLORS = {
  working: '#4ade80',
  blocked: '#f4b942',
  idle: '#6b727c',
  stopped: '#e0594f',
};

function statusLight(ctx, status, x, y, time) {
  const pulse = status === 'working' ? 0.75 + Math.sin(time / 140) * 0.25 : 1;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = STATUS_COLORS[status] || STATUS_COLORS.idle;
  ctx.beginPath();
  ctx.arc(x, y, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

/** facing in radians is applied by the caller via ctx.rotate before drawImage, so sprites are drawn facing "up/output-right" by convention (East). */
export function getMinerSprite(status, frame) {
  return getSprite(`miner_${status}_${frame}`, SIZE, SIZE, (ctx) => drawMiner(ctx, status, frame));
}

function drawMiner(ctx, status, frame) {
  const c = SIZE / 2;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(c, c + 11, 11, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Housing.
  ctx.fillStyle = '#3a3f47';
  ctx.fillRect(c - 12, c - 12, 24, 22);
  ctx.fillStyle = '#2c2f35';
  ctx.fillRect(c - 12, c - 12, 24, 4);
  ctx.strokeStyle = '#15171a';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(c - 12, c - 12, 24, 22);

  // Rivets.
  ctx.fillStyle = '#54595f';
  ctx.fillRect(c - 11, c - 9, 1.5, 1.5);
  ctx.fillRect(c + 9.5, c - 9, 1.5, 1.5);

  // Drill column + bit, sinks down a couple px when actively mining.
  const drillDrop = status === 'working' ? (frame === 0 ? 0 : 3) : 0;
  ctx.fillStyle = '#6b727c';
  ctx.fillRect(c - 2.5, c - 9, 5, 8 + drillDrop);
  ctx.fillStyle = status === 'working' ? '#d97757' : '#5a5f66';
  ctx.beginPath();
  ctx.moveTo(c - 4, c - 1 + drillDrop);
  ctx.lineTo(c + 4, c - 1 + drillDrop);
  ctx.lineTo(c, c + 6 + drillDrop);
  ctx.closePath();
  ctx.fill();

  // Output chute (visual hint of facing East by convention).
  ctx.fillStyle = '#23262b';
  ctx.fillRect(c + 9, c + 1, 5, 5);

  statusLight(ctx, status, c - 9, c - 9, frame * 280);
}

export function getConveyorSprite(frame) {
  return getSprite(`conveyor_${frame}`, SIZE, SIZE, (ctx) => drawConveyor(ctx, frame));
}

function drawConveyor(ctx, frame) {
  // Base plate + side rails.
  ctx.fillStyle = '#262a30';
  ctx.fillRect(1, 1, SIZE - 2, SIZE - 2);
  ctx.fillStyle = '#1b1e22';
  ctx.fillRect(1, 1, SIZE - 2, 4);
  ctx.fillRect(1, SIZE - 5, SIZE - 2, 4);

  // Rollers - small cylinders across the belt, offset each frame to fake motion.
  ctx.fillStyle = '#454b54';
  const offset = (frame % 4) * 2 - 3;
  for (let x = -4; x <= SIZE + 4; x += 8) {
    ctx.beginPath();
    ctx.ellipse(x + offset, SIZE / 2, 2.6, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#15171a';
  ctx.lineWidth = 1;
  ctx.strokeRect(1, 1, SIZE - 2, SIZE - 2);
}

export function getChestSprite(fillRatio) {
  const tier = fillRatio >= 1 ? 'full' : fillRatio > 0.6 ? 'high' : fillRatio > 0 ? 'mid' : 'empty';
  return getSprite(`chest_${tier}`, SIZE, SIZE, (ctx) => drawChest(ctx, fillRatio));
}

function drawChest(ctx, fillRatio) {
  const c = SIZE / 2;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(c, c + 11, 11, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#7a5230';
  ctx.fillRect(c - 11, c - 8, 22, 18);
  ctx.fillStyle = '#5e3e24';
  ctx.fillRect(c - 11, c - 8, 22, 4);
  ctx.strokeStyle = '#3f2a18';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(c - 11, c - 8, 22, 18);

  ctx.fillStyle = '#d9b27c';
  ctx.fillRect(c - 11, c - 1, 22, 2);
  ctx.fillStyle = '#3f2a18';
  ctx.fillRect(c - 1.5, c - 4, 3, 4);

  const status = fillRatio >= 1 ? 'stopped' : fillRatio > 0.6 ? 'blocked' : fillRatio > 0 ? 'working' : 'idle';
  statusLight(ctx, status, c + 8, c - 5, 0);
}

export function getFurnaceSprite(status, frame) {
  return getSprite(`furnace_${status}_${frame}`, SIZE, SIZE, (ctx) => drawFurnace(ctx, status, frame));
}

function drawFurnace(ctx, status, frame) {
  const c = SIZE / 2;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(c, c + 12, 12, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Stone body.
  ctx.fillStyle = '#5c5f66';
  ctx.fillRect(c - 13, c - 10, 26, 22);
  ctx.fillStyle = '#4a4d54';
  for (let i = -12; i < 12; i += 6) {
    ctx.fillRect(c + i, c - 10, 1, 22);
  }
  ctx.strokeStyle = '#22242a';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(c - 13, c - 10, 26, 22);

  // Chimney.
  ctx.fillStyle = '#3a3d42';
  ctx.fillRect(c + 5, c - 18, 6, 9);

  // Firebox window - glows brighter and flickers when smelting.
  const lit = status === 'working';
  ctx.fillStyle = lit ? (frame % 2 === 0 ? '#ff9b3d' : '#ff7a29') : '#2a1c14';
  ctx.fillRect(c - 7, c - 1, 14, 9);
  ctx.strokeStyle = '#15171a';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(c - 7, c - 1, 14, 9);
  if (lit) {
    ctx.fillStyle = 'rgba(255,200,120,0.5)';
    ctx.beginPath();
    ctx.arc(c, c + 3, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  statusLight(ctx, lit ? 'working' : status, c - 10, c - 7, frame * 280);
}
