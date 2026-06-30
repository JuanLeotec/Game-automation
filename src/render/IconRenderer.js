import { ItemDatabase } from '../inventory/ItemDatabase.js';

/**
 * IconRenderer
 * Draws a small cached canvas icon per item id, procedurally, so the game
 * needs zero external image assets to be playable. Replacing these with
 * real sprite art later only means swapping what drawIcon() returns - all
 * UI code calls getIcon(itemId) and never knows the difference.
 */
const cache = new Map();

export function getIcon(itemId, size = 32) {
  const cacheKey = `${itemId}_${size}`;
  if (cache.has(cacheKey)) return cache.get(cacheKey);

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  drawIcon(ctx, itemId, size);

  cache.set(cacheKey, canvas);
  return canvas;
}

function drawIcon(ctx, itemId, size) {
  const def = ItemDatabase.get(itemId);
  const color = def ? def.color : '#888';
  const accent = def ? def.accent : '#444';
  const shape = def ? def.shape : 'rock';
  const c = size / 2;

  ctx.save();
  ctx.translate(c, c);

  if (shape === 'ingot') {
    drawIngot(ctx, color, accent, size);
  } else {
    drawRock(ctx, color, accent, size);
  }

  ctx.restore();
}

function drawRock(ctx, color, accent, size) {
  const c = size / 2;
  // Rounded rock/nugget silhouette, shared shape across all raw resources
  // keeps the icon set visually cohesive while the color carries identity.
  ctx.beginPath();
  ctx.moveTo(-c * 0.6, -c * 0.2);
  ctx.lineTo(-c * 0.2, -c * 0.65);
  ctx.lineTo(c * 0.35, -c * 0.5);
  ctx.lineTo(c * 0.6, c * 0.1);
  ctx.lineTo(c * 0.2, c * 0.65);
  ctx.lineTo(-c * 0.45, c * 0.5);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = Math.max(1, size * 0.05);
  ctx.stroke();

  // Speckles to suggest mineral texture.
  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.6;
  ctx.beginPath();
  ctx.arc(-c * 0.15, -c * 0.1, size * 0.04, 0, Math.PI * 2);
  ctx.arc(c * 0.18, c * 0.12, size * 0.035, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawIngot(ctx, color, accent, size) {
  const c = size / 2;
  // Classic trapezoid ingot bar with a highlight stripe to read as metal.
  ctx.beginPath();
  ctx.moveTo(-c * 0.55, c * 0.35);
  ctx.lineTo(-c * 0.4, -c * 0.15);
  ctx.lineTo(c * 0.4, -c * 0.15);
  ctx.lineTo(c * 0.55, c * 0.35);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = Math.max(1, size * 0.05);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fillRect(-c * 0.3, -c * 0.06, c * 0.6, size * 0.045);
}
