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
    onSelectLevel: (lvl) => {
      engine?.startNewGame(lvl);
    },
    onNextLevel: () => {
      const next = engine ? engine.progression.getNextLevel(engine.gameState.level) : 1;
      engine?.startNewGame(next);
    },
    onRestartLevel: () => {
      engine?.startNewGame(engine?.gameState.level || 1);
    },
  });

  engine = new GameEngine({ gameCanvas, gameUI });
  gameUI.renderLevelSelect(engine.progression, 5);
  gameUI.updateHUD(engine.gameState);
  engine.start();

  // Pause/resume when returning to menu
  document.getElementById('btn-menu')?.addEventListener('click', () => {
    engine.setState(GAME_STATES.MENU);
  });

  // Mouse interaction mapped to logical canvas coordinates
  gameCanvas.canvas.addEventListener('click', (e) => {
    const rect = gameCanvas.canvas.getBoundingClientRect();
    const scaleX = gameCanvas.logicalWidth / rect.width;
    const scaleY = gameCanvas.logicalHeight / rect.height;
    const lx = (e.clientX - rect.left) * scaleX;
    const ly = (e.clientY - rect.top) * scaleY;
    engine.handleCanvasClick(lx, ly);
  });

  // Keyboard interaction
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' || e.key === ' ') {
      e.preventDefault();
    }
    engine.handleKeyDown(e.key);
  });

  console.info(`[${GAME_CONFIG.id}] ${GAME_CONFIG.title} initialized (Phase ${GAME_CONFIG.phase}).`);
}

document.addEventListener('DOMContentLoaded', initGame);
