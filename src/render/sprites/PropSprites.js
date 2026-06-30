import { getSprite } from '../PixelArt.js';

/**
 * PropSprites
 * Every non-interactive decoration the world generator scatters around
 * (trees, bushes, flowers, rocks, cacti, reeds, dead trees, ruins). Each is
 * a tiny vector drawing rendered once and cached - see render/PixelArt.js.
 * Kept in one file because these are simple, numerous, and share a lot of
 * drawing patterns (a blob of foliage color over a trunk, a few rock
 * facets); splitting them into one file each would add navigation cost for
 * no real benefit.
 */
const SIZE = 28;

export function getPropSprite(key) {
  const drawFn = DRAWERS[key];
  if (!drawFn) return null;
  return getSprite(`prop_${key}`, SIZE, SIZE, drawFn);
}

const DRAWERS = {
  tree_pine: (ctx) => {
    shadow(ctx);
    ctx.fillStyle = '#4a3322';
    ctx.fillRect(SIZE / 2 - 1.5, 20, 3, 6);
    ctx.fillStyle = '#1f4029';
    triangle(ctx, SIZE / 2, 4, 9, 10);
    triangle(ctx, SIZE / 2, 9, 8, 9);
    ctx.fillStyle = '#2c5a38';
    triangle(ctx, SIZE / 2 - 1, 6, 6, 7);
  },
  tree_round: (ctx) => {
    shadow(ctx);
    ctx.fillStyle = '#4a3322';
    ctx.fillRect(SIZE / 2 - 1.5, 18, 3, 7);
    ctx.fillStyle = '#356b3d';
    ctx.beginPath();
    ctx.arc(SIZE / 2, 11, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a5630';
    ctx.beginPath();
    ctx.arc(SIZE / 2 + 3, 14, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#418a4a';
    ctx.beginPath();
    ctx.arc(SIZE / 2 - 3, 8, 4, 0, Math.PI * 2);
    ctx.fill();
  },
  dead_tree: (ctx) => {
    shadow(ctx);
    ctx.strokeStyle = '#4a4034';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(SIZE / 2, 24);
    ctx.lineTo(SIZE / 2, 8);
    ctx.lineTo(SIZE / 2 - 5, 3);
    ctx.moveTo(SIZE / 2, 13);
    ctx.lineTo(SIZE / 2 + 6, 8);
    ctx.stroke();
  },
  bush: (ctx) => {
    shadow(ctx);
    ctx.fillStyle = '#3c6b3f';
    for (const [dx, dy, r] of [[-4, 2, 5], [4, 2, 5], [0, -2, 6]]) {
      ctx.beginPath();
      ctx.arc(SIZE / 2 + dx, 18 + dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#cf6f5f';
    ctx.beginPath();
    ctx.arc(SIZE / 2 - 2, 16, 1.1, 0, Math.PI * 2);
    ctx.arc(SIZE / 2 + 3, 18, 1.1, 0, Math.PI * 2);
    ctx.fill();
  },
  flower: (ctx) => {
    ctx.fillStyle = '#3a5a40';
    ctx.fillRect(SIZE / 2 - 0.5, 18, 1, 6);
    const colors = ['#e7c64c', '#e3768a', '#8fb8e0'];
    ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
    for (const [dx, dy] of [[0, -3], [3, 0], [0, 3], [-3, 0]]) {
      ctx.beginPath();
      ctx.arc(SIZE / 2 + dx, 16 + dy, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff1b8';
    ctx.beginPath();
    ctx.arc(SIZE / 2, 16, 1.3, 0, Math.PI * 2);
    ctx.fill();
  },
  cactus: (ctx) => {
    shadow(ctx);
    ctx.fillStyle = '#4c8a4f';
    ctx.fillRect(SIZE / 2 - 2.5, 9, 5, 14);
    ctx.fillRect(SIZE / 2 - 6, 13, 4, 4);
    ctx.fillRect(SIZE / 2 + 2, 11, 4, 4);
    ctx.fillStyle = '#3a6e3d';
    ctx.fillRect(SIZE / 2 - 2.5, 9, 1.5, 14);
    ctx.fillStyle = '#e8c97a';
    ctx.fillRect(SIZE / 2 - 1, 8, 2, 2);
  },
  dune_rock: (ctx) => {
    shadow(ctx);
    ctx.fillStyle = '#9c8358';
    polygon(ctx, [[-7, 4], [-3, -4], [4, -6], [8, 2], [3, 6], [-5, 6]], SIZE / 2, 18);
    ctx.fillStyle = '#7c6843';
    ctx.fillRect(SIZE / 2 - 5, 17, 10, 3);
  },
  rock_cluster: (ctx) => {
    shadow(ctx);
    ctx.fillStyle = '#6b6e75';
    polygon(ctx, [[-8, 5], [-4, -6], [3, -8], [9, -1], [6, 7], [-6, 7]], SIZE / 2, 18);
    ctx.fillStyle = '#838790';
    polygon(ctx, [[-2, -5], [3, -7], [5, -2], [1, 0]], SIZE / 2, 16);
    ctx.fillStyle = '#4d5057';
    ctx.fillRect(SIZE / 2 - 6, 18, 12, 3);
  },
  reeds: (ctx) => {
    ctx.strokeStyle = '#5a7a4a';
    ctx.lineWidth = 1.4;
    for (const dx of [-4, -1, 2, 5]) {
      ctx.beginPath();
      ctx.moveTo(SIZE / 2 + dx, 22);
      ctx.quadraticCurveTo(SIZE / 2 + dx + 2, 14, SIZE / 2 + dx, 6);
      ctx.stroke();
    }
  },
  ruins: (ctx) => {
    shadow(ctx);
    ctx.fillStyle = '#3a3f47';
    ctx.fillRect(SIZE / 2 - 9, 14, 18, 8);
    ctx.fillStyle = '#23262b';
    ctx.fillRect(SIZE / 2 - 9, 14, 18, 2);
    ctx.fillRect(SIZE / 2 - 6, 8, 4, 8);
    ctx.fillStyle = '#d97757';
    ctx.globalAlpha = 0.7;
    ctx.fillRect(SIZE / 2 + 1, 17, 2, 2);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#15171a';
    ctx.lineWidth = 1;
    ctx.strokeRect(SIZE / 2 - 9, 14, 18, 8);
  },
};

function shadow(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(SIZE / 2, 23, 8, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
}

function triangle(ctx, cx, topY, halfWidth, height) {
  ctx.beginPath();
  ctx.moveTo(cx, topY);
  ctx.lineTo(cx - halfWidth, topY + height);
  ctx.lineTo(cx + halfWidth, topY + height);
  ctx.closePath();
  ctx.fill();
}

function polygon(ctx, points, ox, oy) {
  ctx.beginPath();
  points.forEach(([x, y], i) => {
    if (i === 0) ctx.moveTo(ox + x, oy + y);
    else ctx.lineTo(ox + x, oy + y);
  });
  ctx.closePath();
  ctx.fill();
}
