import { DAY_NIGHT_TUNING } from '../utils/Constants.js';

/**
 * Lighting
 * A single continuously-advancing clock drives a full day→night→day cycle.
 * Rather than rendering a literal sun, the "lighting" is one dark
 * blue-black overlay drawn in screen space with globalAlpha derived from
 * the clock - cheap (one fillRect) regardless of world size, which matters
 * because it runs every frame on top of everything else. Active machines
 * (furnace fire, miner drill) add their own small radial-gradient glow on
 * top so they read as light sources cutting through the dark.
 */
export class Lighting {
  constructor(startElapsed = 0) {
    this.elapsed = startElapsed;
  }

  update(dt) {
    this.elapsed += dt;
  }

  /** 0 = darkest night, 1 = full daylight. */
  get brightness() {
    const t = (this.elapsed % DAY_NIGHT_TUNING.CYCLE_SECONDS) / DAY_NIGHT_TUNING.CYCLE_SECONDS;
    // Smooth sine wave so dawn/dusk fade gradually instead of snapping.
    const wave = (Math.sin(t * Math.PI * 2 - Math.PI / 2) + 1) / 2;
    return DAY_NIGHT_TUNING.MIN_LIGHT + wave * (1 - DAY_NIGHT_TUNING.MIN_LIGHT);
  }

  /** 'dia' | 'atardecer' | 'noche' | 'amanecer', for the HUD clock readout. */
  get periodLabel() {
    const t = (this.elapsed % DAY_NIGHT_TUNING.CYCLE_SECONDS) / DAY_NIGHT_TUNING.CYCLE_SECONDS;
    if (t < 0.22) return 'Amanecer';
    if (t < 0.47) return 'Día';
    if (t < 0.58) return 'Atardecer';
    return 'Noche';
  }

  get periodIcon() {
    return { Amanecer: '🌅', Día: '☀️', Atardecer: '🌇', Noche: '🌙' }[this.periodLabel];
  }

  /** Darkens the whole scene. Call in SCREEN space, after ctx.restore() from the camera transform. */
  renderAmbientOverlay(ctx, canvas) {
    const dark = 1 - this.brightness;
    if (dark <= 0.01) return;
    ctx.save();
    ctx.fillStyle = `rgba(8, 12, 24, ${dark * 0.72})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }

  /** Warm point-light glow, used under furnaces/active miners. Call in WORLD space. */
  static renderGlow(ctx, x, y, radius, color = 'rgba(255,170,90,0.35)') {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
