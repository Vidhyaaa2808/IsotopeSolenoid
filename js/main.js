import { GameCanvas } from './canvas.js';
import { GameUI } from './ui.js';
import { GameEngine, GAME_STATES } from './engine.js';

export const GAME_CONFIG = {
  id: 'G1088',
  title: 'Isotope Solenoid',
  phase: 4,
};

function initGame() {
  const gameCanvas = new GameCanvas('game-canvas', 'stage');
  let engine = null;

  const gameUI = new GameUI({
    onStartGame: () => {
      engine?.startNewGame(1);
    },
  });

  engine = new GameEngine({ gameCanvas, gameUI });
  gameUI.updateHUD(engine.gameState);
  engine.start();

  // Pause/resume when returning to menu
  document.getElementById('btn-menu')?.addEventListener('click', () => {
    engine.setState(GAME_STATES.MENU);
  });

  console.info(`[${GAME_CONFIG.id}] ${GAME_CONFIG.title} initialized (Phase ${GAME_CONFIG.phase}).`);
}

document.addEventListener('DOMContentLoaded', initGame);
