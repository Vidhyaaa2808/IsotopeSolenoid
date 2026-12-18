import { CyclotronEnvironment } from './cyclotron.js';
import { RhythmController } from './rhythm.js';
import { HalfLifeEnergySystem } from './energy.js';
import { PulseResourceManager } from './resources.js';
import { FrictionController } from './friction.js';
import { ParticleTrailSystem } from './particles.js';
import { getLevelConfig, renderTutorialHints, LevelProgression, MAX_LEVELS } from './levels.js';
import { SoundFX } from './audio.js';
import { VFXSystem } from './vfx.js';

export const GAME_STATES = {
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  WIN: 'WIN',
  LOSE: 'LOSE',
};

export function createInitialGameState(level = 1) {
  const cfg = getLevelConfig(level);
  return {
    level,
    levelLabel: cfg.label,
    energyPct: 100,
    pulses: cfg.maxPulses,
    maxPulses: cfg.maxPulses,
    frictionState: 'HIGH',
    locksUnlocked: 0,
    locksTotal: cfg.solenoidCount,
    elapsedTime: 0,
  };
}

export class GameEngine {
  constructor({ gameCanvas, gameUI }) {
    this.gameCanvas = gameCanvas;
    this.gameUI = gameUI;
    this.state = GAME_STATES.MENU;
    this.progression = new LevelProgression();
    this.gameState = createInitialGameState(1);
    this.cyclotron = new CyclotronEnvironment(
      this.gameCanvas.logicalWidth / 2,
      this.gameCanvas.logicalHeight / 2,
      1
    );
    this.rhythm = new RhythmController(1);
    this.energySystem = new HalfLifeEnergySystem({ halfLifeSeconds: 35 });
    this.resourceManager = new PulseResourceManager({ maxPulses: 6, rechargeInterval: 3.5 });
    this.friction = new FrictionController();
    this.particles = new ParticleTrailSystem(
      this.gameCanvas.logicalWidth / 2,
      this.gameCanvas.logicalHeight / 2,
      1
    );
    this.sfx = new SoundFX();
    this.vfx = new VFXSystem();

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

  handleCanvasClick(logicalX, logicalY) {
    if (this.state !== GAME_STATES.PLAYING) return;
    const hitIndex = this.cyclotron.findUnitAt(logicalX, logicalY);
    if (hitIndex === -1) return;

    this.cyclotron.selectUnit(hitIndex);
    const unit = this.cyclotron.solenoidUnits[hitIndex];
    if (unit.alignmentStep !== 0) {
      const step = unit.alignmentStep > 0 ? -1 : 1;
      this.cyclotron.rotateUnit(hitIndex, step);
    } else {
      this._triggerPulse(hitIndex);
    }
  }

  _triggerPulse(unitIndex) {
    if (!this.resourceManager.consumePulse()) {
      return;
    }
    const unit = this.cyclotron.solenoidUnits[unitIndex];
    if (unit && this.particles.isRouteBlocked(unit.angle)) {
      this.cyclotron.pulseUnit(unitIndex); // plunger fires but hits trail
      this.energySystem.consume(12);
      this.sfx.playBlocked();
      this.vfx.spawnRing(unit.x, unit.y, '#f43f5e', 52);
      this.rhythm.lastFeedback = 'ROUTE BLOCKED';
      this.rhythm.lastSuccess = false;
      this.rhythm.feedbackTimer = 0.9;
      this.gameState.pulses = this.resourceManager.pulses;
      this.gameState.energyPct = this.energySystem.getPercentage();
      this.gameUI.updateHUD(this.gameState);
      return;
    }

    const rhythmResult = this.rhythm.evaluatePulse();
    const requireOnBeat = this.gameState.level >= 3;
    if (requireOnBeat && !rhythmResult.onBeat) {
      this.cyclotron.solenoidUnits[unitIndex]?.plunger.triggerPulse();
      this.sfx.playPulse();
      if (unit) {
        this.vfx.spawnRing(unit.x, unit.y, '#fbbf24', 38);
      }
      this.rhythm.lastFeedback = 'OFF BEAT — LOCK HELD';
      this.gameState.pulses = this.resourceManager.pulses;
      this.gameUI.updateHUD(this.gameState);
      return;
    }

    const result = this.cyclotron.pulseUnit(unitIndex);
    if (this.energyCostPerPulse > 0) {
      this.energySystem.consume(this.energyCostPerPulse);
    }
    this.sfx.playPulse();
    if (unit) {
      this.vfx.spawnRing(unit.x, unit.y, '#5eead4', 44);
    }
    if (result.unlocked) {
      this.sfx.playUnlock();
      if (rhythmResult.onBeat) {
        this.energySystem.restore(8);
      }
    }
    this.gameState.pulses = this.resourceManager.pulses;
    this.gameState.locksUnlocked = this.cyclotron.pinLocks.getUnlockedCount();
    this.gameUI.updateHUD(this.gameState);

    if (this.cyclotron.pinLocks.isAllUnlocked()) {
      this.state = GAME_STATES.WIN;
      this.progression.completeLevel(this.gameState.level);
      this.gameUI.renderLevelSelect(this.progression, MAX_LEVELS);
      this.sfx.playWin();
      this.gameUI.showWinScreen(this.gameState.level, this.gameState.elapsedTime);
    }
  }

  handleKeyDown(key) {
    if (key === 'r' || key === 'R') {
      if (this.state === GAME_STATES.PLAYING || this.state === GAME_STATES.LOSE || this.state === GAME_STATES.WIN) {
        this.gameUI.hideAllOverlays();
        this.startNewGame(this.gameState.level);
        return;
      }
    }
    if (this.state !== GAME_STATES.PLAYING) return;
    const count = this.cyclotron.solenoidUnits.length;
    if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
      this.cyclotron.rotateUnit(this.cyclotron.selectedIndex, -1);
    } else if (key === 'ArrowRight' || key === 'd' || key === 'D') {
      this.cyclotron.rotateUnit(this.cyclotron.selectedIndex, 1);
    } else if (key === 'Tab') {
      this.cyclotron.selectUnit((this.cyclotron.selectedIndex + 1) % count);
    } else if (key === ' ' || key === 'Enter') {
      this._triggerPulse(this.cyclotron.selectedIndex);
    } else if (key === 'f' || key === 'F') {
      this.gameState.frictionState = this.friction.toggle();
      this.sfx.playFrictionToggle(this.friction.isZeroFriction());
      this.gameUI.updateHUD(this.gameState);
    } else if (key >= '1' && key <= String(count)) {
      this.cyclotron.selectUnit(Number(key) - 1);
    }
  }

  startNewGame(level = 1) {
    const cfg = getLevelConfig(level);
    this.gameState = createInitialGameState(level);
    this.cyclotron = new CyclotronEnvironment(
      this.gameCanvas.logicalWidth / 2,
      this.gameCanvas.logicalHeight / 2,
      level
    );
    this.rhythm = new RhythmController(level);
    this.energySystem = new HalfLifeEnergySystem({
      halfLifeSeconds: cfg.halfLifeSeconds,
    });
    this.resourceManager = new PulseResourceManager({
      maxPulses: cfg.maxPulses,
      rechargeInterval: cfg.rechargeInterval,
    });
    this.friction = new FrictionController();
    this.particles = new ParticleTrailSystem(
      this.gameCanvas.logicalWidth / 2,
      this.gameCanvas.logicalHeight / 2,
      level
    );
    this.trailDelaySeconds = cfg.trailDelaySeconds;
    this.energyCostPerPulse = cfg.energyCostPerPulse || 0;
    this.state = GAME_STATES.PLAYING;
    this.gameUI.updateHUD(this.gameState);
  }

  update(dt) {
    if (this.state !== GAME_STATES.PLAYING) {
      return;
    }
    this.gameState.elapsedTime += dt;
    this.cyclotron.update(dt * this.friction.getRingSpeedMultiplier());
    this.rhythm.update(dt);
    this.energySystem.update(dt);
    this.resourceManager.update(dt * this.friction.getRechargeMultiplier());
    if (this.gameState.elapsedTime >= (this.trailDelaySeconds || 0)) {
      const trailSpeedMult =
        this.gameState.level === 5 && this.friction.isZeroFriction() ? 1.25 : 1.0;
      this.particles.update(dt * trailSpeedMult);
    }
    this.vfx.update(dt);
    this.gameState.pulses = this.resourceManager.pulses;
    this.gameState.energyPct = this.energySystem.getPercentage();
    this.gameUI.updateHUD(this.gameState);

    if (this.energySystem.isDepleted()) {
      this.state = GAME_STATES.LOSE;
      this.sfx.playLose();
      this.gameUI.showLoseScreen();
    }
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
      this.cyclotron.render(ctx);
      if (this.gameState.elapsedTime >= (this.trailDelaySeconds || 0)) {
        this.particles.render(ctx);
      }
      this.vfx.render(ctx);
      this.rhythm.render(ctx, w / 2, h / 2, h);
      this.resourceManager.render(ctx, h);
      this.friction.render(ctx, w, h);
      renderTutorialHints(ctx, this.gameState, this.cyclotron);
    } else {
      this.gameCanvas.renderInitScreen();
    }
  }
}
