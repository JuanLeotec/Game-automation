/**
 * AudioManager
 * No audio assets ship with v0.0.1, but every system that will eventually
 * want sound (placing a building, opening a chest, ambient loop) already
 * calls into this manager so adding real audio later is a one-file change.
 * play()/setVolume() are safe no-ops until sounds are registered.
 */
export class AudioManager {
  constructor() {
    this.muted = false;
    this.masterVolume = 0.6;
    this.sounds = new Map(); // future: id -> AudioBuffer
  }

  registerSound(_id, _url) {
    // Placeholder for future: fetch + decodeAudioData, store in this.sounds.
  }

  play(id) {
    if (this.muted) return;
    if (!this.sounds.has(id)) return; // silently ignore until real sounds exist
  }

  setVolume(volume) {
    this.masterVolume = Math.max(0, Math.min(1, volume));
  }

  setMuted(muted) {
    this.muted = muted;
  }
}
