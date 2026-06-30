import { PARTICLE_TUNING } from '../utils/Constants.js';

/**
 * ParticleSystem
 * A flat array + manual swap-remove keeps this allocation-light even with
 * hundreds of short-lived particles (drill dust, furnace smoke, sparks,
 * footstep puffs). Capped at PARTICLE_TUNING.MAX_PARTICLES so a screen full
 * of working machines can never spiral into a performance problem - oldest
 * particles are simply dropped once the cap is hit.
 */
export class ParticleSystem {
  constructor() {
    this.particles = [];
  }

  spawn({ x, y, vx = 0, vy = 0, life = 0.6, size = 2, color = '#fff', gravity = 0, fade = true }) {
    if (this.particles.length >= PARTICLE_TUNING.MAX_PARTICLES) this.particles.shift();
    this.particles.push({ x, y, vx, vy, life, maxLife: life, size, color, gravity, fade });
  }

  /** Dust kicked up by a working miner drill bit. */
  spawnDust(x, y) {
    for (let i = 0; i < 2; i++) {
      this.spawn({
        x,
        y,
        vx: (Math.random() - 0.5) * 18,
        vy: -Math.random() * 14 - 4,
        life: 0.5 + Math.random() * 0.3,
        size: 1.5 + Math.random() * 1.5,
        color: '#bfae8e',
        gravity: 30,
      });
    }
  }

  /** Soft grey smoke rising from an active furnace chimney. */
  spawnSmoke(x, y) {
    this.spawn({
      x: x + (Math.random() - 0.5) * 4,
      y,
      vx: (Math.random() - 0.5) * 6,
      vy: -16 - Math.random() * 8,
      life: 1.1 + Math.random() * 0.5,
      size: 2.5 + Math.random() * 2,
      color: 'rgba(180,180,190,0.55)',
      gravity: -4,
    });
  }

  /** Warm ember/spark from a furnace firebox. */
  spawnSpark(x, y) {
    this.spawn({
      x,
      y,
      vx: (Math.random() - 0.5) * 20,
      vy: -Math.random() * 20 - 10,
      life: 0.35 + Math.random() * 0.2,
      size: 1.2,
      color: '#ffb066',
      gravity: 60,
    });
  }

  /** Tiny puff under the player's boots while walking. */
  spawnFootstep(x, y) {
    this.spawn({
      x,
      y,
      vx: (Math.random() - 0.5) * 6,
      vy: -2,
      life: 0.3,
      size: 1.5,
      color: 'rgba(255,255,255,0.18)',
      gravity: 10,
    });
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  render(ctx) {
    for (const p of this.particles) {
      const alpha = p.fade ? Math.max(0, p.life / p.maxLife) : 1;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}
