import { GameCanvas } from './canvas.js';

export const GAME_CONFIG = {
  id: 'G1088',
  title: 'Isotope Solenoid',
  phase: 2,
};

function initGame() {
  const gameCanvas = new GameCanvas('game-canvas', 'stage');
  gameCanvas.renderInitScreen();

  window.addEventListener('resize', () => {
    gameCanvas.renderInitScreen();
  });

  console.info(`[${GAME_CONFIG.id}] ${GAME_CONFIG.title} initialized (Phase ${GAME_CONFIG.phase}).`);
}

document.addEventListener('DOMContentLoaded', initGame);
