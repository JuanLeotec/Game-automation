/**
 * MainMenu
 * Entry overlay shown on load. "Continuar" only appears if a save exists.
 * Callbacks are injected from main.js so this class has zero knowledge of
 * how the game actually starts/loads - it only reports user intent.
 */
export class MainMenu {
  constructor({ hasSave, onNewGame, onContinue, onOptions }) {
    this.root = document.getElementById('main-menu');
    this.continueBtn = document.getElementById('btn-continue');

    if (hasSave) this.continueBtn.classList.remove('hidden');

    document.getElementById('btn-new-game').addEventListener('click', () => {
      this.hide();
      onNewGame();
    });
    this.continueBtn.addEventListener('click', () => {
      this.hide();
      onContinue();
    });
    document.getElementById('btn-options').addEventListener('click', onOptions);
  }

  show() {
    this.root.classList.remove('hidden');
  }
  hide() {
    this.root.classList.add('hidden');
  }
}
