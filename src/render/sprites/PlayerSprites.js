import { getSprite } from '../PixelArt.js';

/**
 * PlayerSprites
 * Builds the player's pixel-art look entirely from vector drawing calls at
 * a tiny native resolution (see render/PixelArt.js for why that gives a
 * crisp "pixel art" result). One parametric drawWorker() function covers
 * all 4 facing directions and every animation frame, so adding a new pose
 * later means adding one branch instead of a whole new hand-drawn sprite.
 *
 * Palette is shared across frames so the character reads as one consistent
 * design: copper-accented industrial suit to match the game's overall
 * color identity (see styles/main.css --accent-copper).
 */
const W = 24;
const H = 30;

const PALETTE = {
  helmet: '#d97757',
  helmetShade: '#9c4a2c',
  visor: '#bdf4ff',
  visorGlow: '#5fd0e8',
  suit: '#3a4350',
  suitShade: '#262c35',
  suitLight: '#4d5868',
  backpack: '#2b2f36',
  backpackTrim: '#54595f',
  boot: '#1c1e22',
  glove: '#6b727c',
  tool: '#c7cdd6',
  toolDark: '#7a818c',
  outline: '#0d1117',
  chestLight: '#f4b183',
};

/** facing: 'N' | 'S' | 'E' | 'W'. anim: 'idle' | 'walk0' | 'walk1' | 'interact'. */
export function getPlayerSprite(facing, anim) {
  const id = `player_${facing}_${anim}`;
  return getSprite(id, W, H, (ctx) => drawWorker(ctx, facing, anim));
}

function drawWorker(ctx, facing, anim) {
  const legSwing = anim === 'walk0' ? 2 : anim === 'walk1' ? -2 : 0;
  const bob = anim === 'walk0' || anim === 'walk1' ? 1 : 0;
  const interacting = anim === 'interact';

  ctx.translate(0, bob);

  // --- Shadow under feet ---
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(W / 2, H - 2, 7, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // --- Backpack (visible behind, so drawn first; biggest when facing away) ---
  const backpackVisible = facing !== 'S';
  if (backpackVisible) {
    ctx.fillStyle = PALETTE.backpack;
    ctx.fillRect(W / 2 - 5, 10, 10, 11);
    ctx.fillStyle = PALETTE.backpackTrim;
    ctx.fillRect(W / 2 - 5, 12, 2, 7);
    ctx.fillRect(W / 2 + 3, 12, 2, 7);
  }

  // --- Legs / boots (two simple blocks, offset for the walk cycle) ---
  ctx.fillStyle = PALETTE.boot;
  ctx.fillRect(W / 2 - 4, 21 + legSwing * 0.3, 3, 7 - legSwing * 0.2);
  ctx.fillRect(W / 2 + 1, 21 - legSwing * 0.3, 3, 7 + legSwing * 0.2);

  // --- Torso (suit) ---
  ctx.fillStyle = PALETTE.suit;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 6, 12);
  ctx.lineTo(W / 2 + 6, 12);
  ctx.lineTo(W / 2 + 5, 22);
  ctx.lineTo(W / 2 - 5, 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.suitShade;
  ctx.fillRect(W / 2 - 6, 18, 12, 4);

  // Chest light - the character's one small "tech" accent, glowing copper.
  if (facing === 'S' || facing === 'E' || facing === 'W') {
    ctx.fillStyle = PALETTE.chestLight;
    ctx.fillRect(W / 2 - 1, 15, 2, 2);
  }

  // --- Arms + tool ---
  ctx.fillStyle = PALETTE.suit;
  const armOffset = anim === 'walk0' ? -1 : anim === 'walk1' ? 1 : 0;
  ctx.fillRect(W / 2 - 8, 13 + armOffset, 3, 7);
  ctx.fillRect(W / 2 + 5, 13 - armOffset, 3, 7);
  ctx.fillStyle = PALETTE.glove;
  ctx.fillRect(W / 2 - 8, 19 + armOffset, 3, 2);
  ctx.fillRect(W / 2 + 5, 19 - armOffset, 3, 2);

  // Tool (wrench) - held on the right hand, raised when interacting.
  ctx.save();
  const toolX = W / 2 + 7;
  const toolY = interacting ? 10 : 18;
  ctx.translate(toolX, toolY);
  if (interacting) ctx.rotate(-0.5);
  ctx.fillStyle = PALETTE.toolDark;
  ctx.fillRect(-1, 0, 2, 6);
  ctx.fillStyle = PALETTE.tool;
  ctx.beginPath();
  ctx.arc(0, -1, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // --- Helmet ---
  ctx.fillStyle = PALETTE.helmet;
  ctx.beginPath();
  ctx.arc(W / 2, 8, 7, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(W / 2 - 7, 8, 14, 4);
  ctx.fillStyle = PALETTE.helmetShade;
  ctx.fillRect(W / 2 - 7, 10, 14, 2);

  // Visor: bright cyan facing the camera (S), dim sliver on the sides, fully
  // hidden from the back (N) so direction is readable at a glance.
  if (facing === 'S') {
    ctx.fillStyle = PALETTE.visor;
    ctx.fillRect(W / 2 - 5, 6, 10, 3);
    ctx.fillStyle = PALETTE.visorGlow;
    ctx.fillRect(W / 2 - 5, 7, 10, 1);
  } else if (facing === 'E') {
    ctx.fillStyle = PALETTE.visor;
    ctx.fillRect(W / 2 + 1, 6, 4, 3);
  } else if (facing === 'W') {
    ctx.fillStyle = PALETTE.visor;
    ctx.fillRect(W / 2 - 5, 6, 4, 3);
  }

  // --- Outline pass for readability against any background ---
  ctx.strokeStyle = PALETTE.outline;
  ctx.lineWidth = 0.6;
  ctx.strokeRect(W / 2 - 6, 12, 12, 10);
}
