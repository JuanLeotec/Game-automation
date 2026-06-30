/**
 * PixelArt
 * The whole "no external image assets" visual identity of v0.0.2 rests on
 * one technique: every sprite (player, machines, props, resources) is
 * drawn once with normal Canvas 2D vector calls onto a *tiny* offscreen
 * canvas (e.g. 24x28 pixels), then blitted onto the real scene scaled up
 * with image smoothing disabled. Drawing small + scaling without smoothing
 * is what produces the crisp, blocky "pixel art" silhouette - no external
 * binary assets, no network requests, fully reproducible from code.
 *
 * Sprites are cached by id since the vast majority are static per
 * (type, variant, frame) combination.
 */
const cache = new Map();

/**
 * Returns a cached low-res canvas for `id`, building it with `drawFn` the
 * first time. drawFn receives (ctx, width, height) and should draw at full
 * pixel precision - no scaling needed inside drawFn.
 */
export function getSprite(id, width, height, drawFn) {
  if (cache.has(id)) return cache.get(id);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  drawFn(canvas.getContext('2d'), width, height);
  cache.set(id, canvas);
  return canvas;
}

/** Blits a low-res sprite onto the destination context without smoothing. */
export function drawSprite(ctx, sprite, dx, dy, dWidth, dHeight) {
  const prev = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sprite, dx, dy, dWidth, dHeight);
  ctx.imageSmoothingEnabled = prev;
}

/** Same as drawSprite but centered on (cx, cy) instead of top-left aligned. */
export function drawSpriteCentered(ctx, sprite, cx, cy, dWidth, dHeight) {
  drawSprite(ctx, sprite, cx - dWidth / 2, cy - dHeight / 2, dWidth, dHeight);
}

export function clearSpriteCache() {
  cache.clear();
}
