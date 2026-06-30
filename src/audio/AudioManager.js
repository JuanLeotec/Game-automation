/**
 * AudioManager
 * v0.0.2 ships real sound without a single external audio file: every
 * effect (footstep, place, mine, belt tick, chest, ambient wind) is
 * synthesized on the fly with the Web Audio API (oscillators + filtered
 * noise). This keeps the project's "zero external assets" promise intact
 * while still satisfying "incorporar sonidos" from the brief. Swapping any
 * of these for a real recorded sample later is a one-function change.
 *
 * Browsers block audio until a user gesture; `unlock()` is called from the
 * first click in the main menu (see main.js), which is also a convenient
 * point to start the looping ambient bed.
 */
export class AudioManager {
  constructor() {
    this.muted = false;
    this.masterVolume = 0.6;
    this.ctx = null;
    this.ambientNodes = null;
    this._lastFootstep = 0;
  }

  unlock() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return; // older browsers without Web Audio simply stay silent
    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : this.masterVolume;
    this.master.connect(this.ctx.destination);
    this._startAmbient();
  }

  setVolume(volume) {
    this.masterVolume = Math.max(0, Math.min(1, volume));
    if (this.master) this.master.gain.value = this.muted ? 0 : this.masterVolume;
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : this.masterVolume;
  }

  /** Generic short blip: a single oscillator with an exponential decay envelope. */
  _blip({ freq = 440, duration = 0.12, type = 'sine', gain = 0.25, slideTo = null }) {
    if (!this.ctx || this.muted) return;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, this.ctx.currentTime + duration);
    env.gain.setValueAtTime(gain, this.ctx.currentTime);
    env.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(env).connect(this.master);
    osc.start();
    osc.stop(this.ctx.currentTime + duration + 0.02);
  }

  /** Short burst of filtered white noise - used for footsteps, dust, thuds. */
  _noiseBurst({ duration = 0.08, filterFreq = 800, gain = 0.18 }) {
    if (!this.ctx || this.muted) return;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const env = this.ctx.createGain();
    env.gain.value = gain;

    source.connect(filter).connect(env).connect(this.master);
    source.start();
  }

  // --- Named game events --------------------------------------------------
  playFootstep() {
    const now = (this.ctx && this.ctx.currentTime) || 0;
    if (now - this._lastFootstep < 0.22) return; // throttle to a believable cadence
    this._lastFootstep = now;
    this._noiseBurst({ duration: 0.07, filterFreq: 500 + Math.random() * 200, gain: 0.12 });
  }

  playPlaceBuilding() {
    this._blip({ freq: 180, slideTo: 90, duration: 0.16, type: 'square', gain: 0.3 });
  }

  playRemoveBuilding() {
    this._blip({ freq: 300, slideTo: 120, duration: 0.14, type: 'sawtooth', gain: 0.22 });
  }

  playMineTick() {
    this._blip({ freq: 850, slideTo: 500, duration: 0.08, type: 'triangle', gain: 0.18 });
  }

  playBeltTick() {
    this._blip({ freq: 1200, duration: 0.04, type: 'square', gain: 0.05 });
  }

  playChestOpen() {
    this._blip({ freq: 220, slideTo: 340, duration: 0.18, type: 'sine', gain: 0.22 });
  }

  playSmeltPing() {
    this._blip({ freq: 660, slideTo: 990, duration: 0.22, type: 'sine', gain: 0.2 });
  }

  playUiClick() {
    this._blip({ freq: 520, duration: 0.05, type: 'square', gain: 0.12 });
  }

  /** Soft looping wind bed: filtered noise loop with a slow drifting filter, kept very quiet. */
  _startAmbient() {
    if (!this.ctx || this.ambientNodes) return;
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 500;
    filter.Q.value = 0.6;

    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.05;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 250;
    lfo.connect(lfoGain).connect(filter.frequency);
    lfo.start();

    const ambientGain = this.ctx.createGain();
    ambientGain.gain.value = 0.05;

    source.connect(filter).connect(ambientGain).connect(this.master);
    source.start();

    this.ambientNodes = { source, filter, lfo, ambientGain };
  }
}
