export const GAME_STATES = {
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  WIN: 'WIN',
  LOSE: 'LOSE',
};

export function createInitialGameState(level = 1) {
  return {
    level,
    levelLabel: level === 1 ? 'LEVEL 01 // TUTORIAL' : 'LEVEL 02 // FINALE',
    energyPct: 100,
    pulses: 6,
    maxPulses: 6,
    frictionState: 'HIGH',
    locksUnlocked: 0,
    locksTotal: level === 1 ? 4 : 6,
    elapsedTime: 0,
  };
}

export class GameEngine {
  constructor({ gameCanvas, gameUI }) {
    this.gameCanvas = gameCanvas;
    this.gameUI = gameUI;
    this.state = GAME_STATES.MENU;
    this.gameState = createInitialGameState(1);

    this._rafId = null;
    this._lastTimestamp = 0;
    this._running = false;
  }

  start() {
    if (this._running) return;
    this._running = true;
    this._lastTimestamp = performance.now();
    const loop = (now) => {
      if (!this._running) return;
      const rawDt = (now - this._lastTimestamp) / 1000;
      this._lastTimestamp = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);

      this.update(dt);
      this.render();
      this._rafId = requestAnimationFrame(loop);
    };
    this._rafId = requestAnimationFrame(loop);
  }

  stop() {
    this._running = false;
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  setState(nextState) {
    this.state = nextState;
  }

  startNewGame(level = 1) {
    this.gameState = createInitialGameState(level);
    this.state = GAME_STATES.PLAYING;
    this.gameUI.updateHUD(this.gameState);
  }

  update(dt) {
    if (this.state !== GAME_STATES.PLAYING) {
      return;
    }
    this.gameState.elapsedTime += dt;
  }

  render() {
    const ctx = this.gameCanvas.ctx;
    const w = this.gameCanvas.logicalWidth;
    const h = this.gameCanvas.logicalHeight;

    this.gameCanvas.clear();

    // Background diagnostic grid
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.06)';
    ctx.lineWidth = 1;
    const step = 40;
    for (let x = 0; x <= w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    if (this.state === GAME_STATES.PLAYING) {
      const cx = w / 2;
      const cy = h / 2;
      ctx.strokeStyle = '#2dd4bf';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 110, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 20px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`ENGINE ACTIVE // ${this.gameState.levelLabel}`, cx, cy - 8);

      ctx.fillStyle = '#7dd3fc';
      ctx.font = '400 14px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(`Elapsed: ${this.gameState.elapsedTime.toFixed(2)}s`, cx, cy + 20);
    } else {
      this.gameCanvas.renderInitScreen();
    }
  }
}
