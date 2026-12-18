export class GameUI {
  constructor({ onStartGame } = {}) {
    this.menuOverlay = document.getElementById('menu-overlay');
    this.instructionsOverlay = document.getElementById('instructions-overlay');
    this.levelIndicator = document.getElementById('level-indicator');
    this.energyFill = document.getElementById('hud-energy-fill');
    this.energyText = document.getElementById('hud-energy-text');
    this.pulsesText = document.getElementById('hud-pulses');
    this.frictionText = document.getElementById('hud-friction');
    this.locksText = document.getElementById('hud-locks');

    this.btnStart = document.getElementById('btn-start');
    this.btnInstructions = document.getElementById('btn-instructions');
    this.btnBackMenu = document.getElementById('btn-back-menu');
    this.btnMenu = document.getElementById('btn-menu');

    this.onStartGame = onStartGame;
    this._bindEvents();
  }

  _bindEvents() {
    this.btnStart?.addEventListener('click', () => {
      this.hideAllOverlays();
      if (typeof this.onStartGame === 'function') {
        this.onStartGame();
      }
    });

    this.btnInstructions?.addEventListener('click', () => {
      this.showInstructions();
    });

    this.btnBackMenu?.addEventListener('click', () => {
      this.showMenu();
    });

    this.btnMenu?.addEventListener('click', () => {
      this.showMenu();
    });
  }

  showMenu() {
    this.menuOverlay?.classList.remove('hidden');
    this.instructionsOverlay?.classList.add('hidden');
  }

  showInstructions() {
    this.menuOverlay?.classList.add('hidden');
    this.instructionsOverlay?.classList.remove('hidden');
  }

  hideAllOverlays() {
    this.menuOverlay?.classList.add('hidden');
    this.instructionsOverlay?.classList.add('hidden');
  }

  updateHUD({ levelLabel, energyPct, pulses, maxPulses, frictionState, locksUnlocked, locksTotal }) {
    if (levelLabel && this.levelIndicator) {
      this.levelIndicator.textContent = levelLabel;
    }
    if (typeof energyPct === 'number') {
      const clamped = Math.max(0, Math.min(100, Math.round(energyPct)));
      if (this.energyFill) this.energyFill.style.width = `${clamped}%`;
      if (this.energyText) this.energyText.textContent = `${clamped}%`;
    }
    if (typeof pulses === 'number' && typeof maxPulses === 'number' && this.pulsesText) {
      this.pulsesText.textContent = `${pulses} / ${maxPulses}`;
    }
    if (frictionState && this.frictionText) {
      const isZero = frictionState === 'ZERO';
      this.frictionText.textContent = isZero ? 'ZERO' : 'HIGH';
      this.frictionText.classList.toggle('state-zero', isZero);
      this.frictionText.classList.toggle('state-high', !isZero);
    }
    if (typeof locksUnlocked === 'number' && typeof locksTotal === 'number' && this.locksText) {
      this.locksText.textContent = `${locksUnlocked} / ${locksTotal}`;
    }
  }
}
