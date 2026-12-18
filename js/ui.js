export class GameUI {
  constructor({ onStartGame, onSelectLevel, onNextLevel, onRestartLevel } = {}) {
    this.menuOverlay = document.getElementById('menu-overlay');
    this.instructionsOverlay = document.getElementById('instructions-overlay');
    this.winOverlay = document.getElementById('win-overlay');
    this.loseOverlay = document.getElementById('lose-overlay');
    this.levelSelectEl = document.getElementById('level-select');
    this.winTitle = document.getElementById('win-title');
    this.winStats = document.getElementById('win-stats');
    this.btnNextLevel = document.getElementById('btn-next-level');
    this.btnWinMenu = document.getElementById('btn-win-menu');
    this.btnRestart = document.getElementById('btn-restart');
    this.btnLoseMenu = document.getElementById('btn-lose-menu');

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
    this.onSelectLevel = onSelectLevel;
    this.onNextLevel = onNextLevel;
    this.onRestartLevel = onRestartLevel;
    this._bindEvents();
  }

  renderLevelSelect(progression, maxLevels = 5) {
    if (!this.levelSelectEl) return;
    this.levelSelectEl.innerHTML = '';
    for (let lvl = 1; lvl <= maxLevels; lvl++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      const unlocked = progression.isUnlocked(lvl);
      const completed = progression.isCompleted(lvl);
      btn.className = `level-btn ${unlocked ? 'unlocked' : ''} ${completed ? 'completed' : ''}`;
      btn.disabled = !unlocked;
      btn.textContent = completed ? `L${lvl} ✓` : unlocked ? `L${lvl}` : `L${lvl} 🔒`;
      btn.addEventListener('click', () => {
        if (!unlocked) return;
        this.hideAllOverlays();
        this.onSelectLevel?.(lvl);
      });
      this.levelSelectEl.appendChild(btn);
    }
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

    this.btnNextLevel?.addEventListener('click', () => {
      this.hideAllOverlays();
      if (typeof this.onNextLevel === 'function') {
        this.onNextLevel();
      }
    });

    this.btnRestart?.addEventListener('click', () => {
      this.hideAllOverlays();
      if (typeof this.onRestartLevel === 'function') {
        this.onRestartLevel();
      }
    });

    this.btnWinMenu?.addEventListener('click', () => this.showMenu());
    this.btnLoseMenu?.addEventListener('click', () => this.showMenu());
  }

  showMenu() {
    this.menuOverlay?.classList.remove('hidden');
    this.instructionsOverlay?.classList.add('hidden');
    this.winOverlay?.classList.add('hidden');
    this.loseOverlay?.classList.add('hidden');
  }

  showInstructions() {
    this.menuOverlay?.classList.add('hidden');
    this.instructionsOverlay?.classList.remove('hidden');
    this.winOverlay?.classList.add('hidden');
    this.loseOverlay?.classList.add('hidden');
  }

  showWinScreen(level, elapsedTime) {
    this.hideAllOverlays();
    if (this.winTitle) {
      this.winTitle.textContent =
        level < 5 ? `LEVEL 0${level} COMPLETE` : 'VICTORY // ALL 5 LEVELS CLEARED';
    }
    if (this.winStats) {
      this.winStats.textContent =
        level < 5
          ? `All pin-locks actuated in ${elapsedTime.toFixed(1)}s.`
          : `All 5 levels cleared (L1 ✓ L2 ✓ L3 ✓ L4 ✓ L5 ✓) in ${elapsedTime.toFixed(1)}s — Cyclotron Containment Mastered!`;
    }
    if (this.btnNextLevel) {
      this.btnNextLevel.textContent = level < 5 ? 'NEXT LEVEL' : 'PLAY AGAIN';
    }
    this.winOverlay?.classList.remove('hidden');
  }

  showLoseScreen() {
    this.hideAllOverlays();
    this.loseOverlay?.classList.remove('hidden');
  }

  hideAllOverlays() {
    this.menuOverlay?.classList.add('hidden');
    this.instructionsOverlay?.classList.add('hidden');
    this.winOverlay?.classList.add('hidden');
    this.loseOverlay?.classList.add('hidden');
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
