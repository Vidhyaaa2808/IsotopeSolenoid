import { GameCanvas } from './canvas.js';
import { GameUI } from './ui.js';

export const GAME_CONFIG = {
  id: 'G1088',
  title: 'Isotope Solenoid',
  phase: 3,
};

function initGame() {
  const gameCanvas = new GameCanvas('game-canvas', 'stage');
  gameCanvas.renderInitScreen();

  const gameUI = new GameUI({
    onStartGame: () => {
      gameCanvas.renderInitScreen();
      console.info(`[${GAME_CONFIG.id}] Start Game triggered.`);
    },
  });

  gameUI.updateHUD({
    levelLabel: 'LEVEL 01 // TUTORIAL',
    energyPct: 100,
    pulses: 6,
    maxPulses: 6,
    frictionState: 'HIGH',
    locksUnlocked: 0,
    locksTotal: 4,
  });

  window.addEventListener('resize', () => {
    gameCanvas.renderInitScreen();
  });

  console.info(`[${GAME_CONFIG.id}] ${GAME_CONFIG.title} initialized (Phase ${GAME_CONFIG.phase}).`);
}

document.addEventListener('DOMContentLoaded', initGame);
