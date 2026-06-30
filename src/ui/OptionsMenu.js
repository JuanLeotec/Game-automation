/**
 * OptionsMenu
 * Simple settings panel: master volume, a sound on/off toggle, FPS counter
 * toggle, and a destructive "erase save" action with no confirmation
 * dialog needed since it is a single deliberate click behind a menu, not a
 * hot-path action. Sound effects themselves are synthesized procedurally -
 * see audio/AudioManager.js - so there is nothing to download here.
 */
export class OptionsMenu {
  constructor({ audioManager, hud, onResetSave, settings }) {
    this.root = document.getElementById('options-menu');
    this.settings = settings;

    const volumeInput = document.getElementById('opt-volume');
    volumeInput.value = Math.round(settings.volume * 100);
    volumeInput.addEventListener('input', (e) => {
      const v = Number(e.target.value) / 100;
      settings.volume = v;
      audioManager.setVolume(v);
    });

    const fpsInput = document.getElementById('opt-fps');
    fpsInput.checked = settings.showFps;
    fpsInput.addEventListener('change', (e) => {
      settings.showFps = e.target.checked;
      hud.setShowFps(e.target.checked);
    });

    const soundInput = document.getElementById('opt-sound');
    soundInput.checked = settings.soundEnabled !== false;
    soundInput.addEventListener('change', (e) => {
      settings.soundEnabled = e.target.checked;
      audioManager.setMuted(!e.target.checked);
    });

    document.getElementById('btn-reset-save').addEventListener('click', onResetSave);

    this.root.querySelectorAll('[data-close="options-menu"]').forEach((btn) =>
      btn.addEventListener('click', () => this.hide())
    );
  }

  show() {
    this.root.classList.remove('hidden');
  }
  hide() {
    this.root.classList.add('hidden');
  }
}
