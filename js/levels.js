export const MAX_LEVELS = 5;

export const LEVEL_CONFIGS = {
  1: {
    level: 1,
    name: 'Controlled Tutorial',
    label: 'LEVEL 01 // TUTORIAL',
    halfLifeSeconds: 35,
    maxPulses: 6,
    rechargeInterval: 3.5,
    trailDelaySeconds: 6.0,
    solenoidCount: 4,
  },
  2: {
    level: 2,
    name: 'High-Pressure Finale',
    label: 'LEVEL 02 // FINALE',
    halfLifeSeconds: 25,
    maxPulses: 6,
    rechargeInterval: 4.2,
    trailDelaySeconds: 0,
    solenoidCount: 6,
  },
  3: {
    level: 3,
    name: 'Advanced Solenoid Control',
    label: 'LEVEL 03 // ADVANCED SOLENOID',
    halfLifeSeconds: 24,
    maxPulses: 6,
    rechargeInterval: 4.3,
    trailDelaySeconds: 0,
    solenoidCount: 6,
  },
  4: {
    level: 4,
    name: 'Particle Interference',
    label: 'LEVEL 04 // PARTICLE INTERFERENCE',
    halfLifeSeconds: 22,
    maxPulses: 6,
    rechargeInterval: 4.5,
    trailDelaySeconds: 0,
    solenoidCount: 6,
    energyCostPerPulse: 4,
  },
  5: {
    level: 5,
    name: 'Ultimate Solenoid Challenge',
    label: 'LEVEL 05 // ULTIMATE CHALLENGE',
    halfLifeSeconds: 20,
    maxPulses: 6,
    rechargeInterval: 4.8,
    trailDelaySeconds: 0,
    solenoidCount: 8,
    energyCostPerPulse: 5,
  },
};

export function getLevelConfig(level) {
  return LEVEL_CONFIGS[level] || LEVEL_CONFIGS[1];
}

export class LevelProgression {
  constructor() {
    this.unlockedLevel = 1;
    this.completedLevels = new Set();
  }

  isUnlocked(level) {
    return level >= 1 && level <= this.unlockedLevel;
  }

  isCompleted(level) {
    return this.completedLevels.has(level);
  }

  completeLevel(level) {
    this.completedLevels.add(level);
    if (level >= this.unlockedLevel && level < MAX_LEVELS) {
      this.unlockedLevel = level + 1;
    }
  }

  getNextLevel(level) {
    return level < MAX_LEVELS ? level + 1 : 1;
  }
}

export function renderTutorialHints(ctx, gameState, cyclotron) {
  if (gameState.level === 5) {
    ctx.save();
    ctx.fillStyle = 'rgba(13, 21, 38, 0.85)';
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(20, 16, 560, 32, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e9d5ff';
    ctx.font = '500 12px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      'LEVEL 05: ULTIMATE CHALLENGE — Unlock all 8 pin-locks!',
      32,
      32
    );
    ctx.restore();
    return;
  }
  if (gameState.level === 4) {
    ctx.save();
    ctx.fillStyle = 'rgba(13, 21, 38, 0.85)';
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(20, 16, 560, 32, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fecdd3';
    ctx.font = '500 12px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      'LEVEL 04: Dual-orbit particle interference! Time pulses between trails.',
      32,
      32
    );
    ctx.restore();
    return;
  }
  if (gameState.level === 3) {
    ctx.save();
    ctx.fillStyle = 'rgba(13, 21, 38, 0.85)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(20, 16, 560, 32, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#bae6fd';
    ctx.font = '500 12px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      'LEVEL 03: Staggered solenoids! Pin-locks require ON-BEAT pulses.',
      32,
      32
    );
    ctx.restore();
    return;
  }
  if (gameState.level === 2) {
    ctx.save();
    ctx.fillStyle = 'rgba(13, 21, 38, 0.85)';
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(20, 16, 560, 32, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fecdd3';
    ctx.font = '500 12px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      'FINALE: Unlock all 6 pin-locks! Alternate [F] Zero-Friction for faster pulse recharge.',
      32,
      32
    );
    ctx.restore();
    return;
  }
  if (gameState.level !== 1) return;

  const selected = cyclotron.solenoidUnits[cyclotron.selectedIndex];
  let hint = 'TUTORIAL: Unlock all 4 pin-locks before half-life energy depletes.';
  if (selected && selected.alignmentStep !== 0) {
    hint = `STEP 1: Align ${selected.id} (Click it or press A / D) until beam turns TEAL.`;
  } else if (gameState.locksUnlocked === 0) {
    hint = 'STEP 2: Press SPACE or Click aligned unit ON BEAT to actuate pin-lock.';
  } else if (gameState.elapsedTime < 6.0) {
    hint = 'STEP 3: Decaying particle trails will begin cycling soon. Watch the ring!';
  } else {
    hint = 'STEP 4: Avoid pulsing when a red particle trail crosses your firing lane.';
  }

  ctx.save();
  ctx.fillStyle = 'rgba(13, 21, 38, 0.85)';
  ctx.strokeStyle = '#2dd4bf';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(20, 16, 560, 32, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '500 12px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(hint, 32, 32);
  ctx.restore();
}
