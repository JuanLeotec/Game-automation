/**
 * OptionsMenu
 * Simple settings panel: master volume (wired to AudioManager, currently a
 * stub - see audio/AudioManager.js), FPS counter toggle, and a destructive
 * "erase save" action with no confirmation dialog needed since it is a
 * single deliberate click behind a menu, not a hot-path action.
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
