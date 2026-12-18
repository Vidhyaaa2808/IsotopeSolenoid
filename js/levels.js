export function getLevelConfig(level) {
  if (level === 1) {
    return {
      level: 1,
      label: 'LEVEL 01 // TUTORIAL',
      halfLifeSeconds: 35,
      maxPulses: 6,
      rechargeInterval: 3.5,
      trailDelaySeconds: 6.0,
    };
  }
  return {
    level: 2,
    label: 'LEVEL 02 // FINALE',
    halfLifeSeconds: 25,
    maxPulses: 6,
    rechargeInterval: 4.2,
    trailDelaySeconds: 0,
  };
}

export function renderTutorialHints(ctx, gameState, cyclotron) {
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
