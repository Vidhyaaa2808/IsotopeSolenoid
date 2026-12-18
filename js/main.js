export const GAME_CONFIG = {
  id: 'G1088',
  title: 'Isotope Solenoid',
  phase: 1,
};

function initProject() {
  const statusEl = document.getElementById('boot-status');
  if (statusEl) {
    statusEl.textContent = `${GAME_CONFIG.id}: ${GAME_CONFIG.title} — Entry point verified (Phase 01).`;
  }
  console.info(`[${GAME_CONFIG.id}] ${GAME_CONFIG.title} initialized (Phase ${GAME_CONFIG.phase}).`);
}

document.addEventListener('DOMContentLoaded', initProject);
