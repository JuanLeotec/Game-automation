import { getSprite } from '../PixelArt.js';
import { RESOURCE_TYPES } from '../../utils/Constants.js';

/**
 * ResourceSprites
 * One rocky-outcrop tile texture per ore type. Resource nodes are placed as
 * organic multi-tile blobs by WorldGeneratorV2, so simply tiling this
 * texture across every node tile is what makes them read as a real vein
 * running through the terrain rather than a row of floating icons.
 */
const SIZE = 32;

const PALETTES = {
  [RESOURCE_TYPES.IRON]: { rock: '#7d8794', rockDark: '#5d6571', vein: '#c7d0d9', veinDark: '#9aa5b1' },
  [RESOURCE_TYPES.COPPER]: { rock: '#8a6450', rockDark: '#5f4434', vein: '#e2895a', veinDark: '#b15a2c' },
  [RESOURCE_TYPES.COAL]: { rock: '#3a3d42', rockDark: '#22242a', vein: '#16181c', veinDark: '#000000' },
};

export function getResourceTileSprite(resourceType, variant = 0) {
  const palette = PALETTES[resourceType];
  if (!palette) return null;
  return getSprite(`ore_${resourceType}_${variant}`, SIZE, SIZE, (ctx) => draw(ctx, palette, variant));
}

function draw(ctx, palette, variant) {
  const seedOffset = variant * 7;
  ctx.fillStyle = palette.rockDark;
  blob(ctx, 16, 17, 13, seedOffset);
  ctx.fillStyle = palette.rock;
  blob(ctx, 15, 15, 11, seedOffset + 3);

  // Ore veins as a handful of angular streaks across the rock.
  ctx.strokeStyle = palette.vein;
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI + variant;
    ctx.beginPath();
    ctx.moveTo(16 + Math.cos(a) * 8, 16 + Math.sin(a) * 8);
    ctx.lineTo(16 + Math.cos(a + 0.6) * 3, 16 + Math.sin(a + 0.6) * 3);
    ctx.stroke();
  }
  ctx.fillStyle = palette.veinDark;
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  ctx.arc(13, 13, 1.6, 0, Math.PI * 2);
  ctx.arc(20, 19, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

/** Irregular rounded blob so deposits don't look like perfect circles. */
function blob(ctx, cx, cy, r, seedOffset) {
  ctx.beginPath();
  const points = 9;
  for (let i = 0; i <= points; i++) {
    const a = (i / points) * Math.PI * 2;
    const wobble = 0.8 + 0.2 * Math.sin(a * 3 + seedOffset);
    const x = cx + Math.cos(a) * r * wobble;
    const y = cy + Math.sin(a) * r * wobble;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}
