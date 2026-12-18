export class PinLockSystem {
  constructor(centerX, centerY, solenoidUnits) {
    this.centerX = centerX;
    this.centerY = centerY;
    this.ringRadius = 120;
    this.locks = solenoidUnits.map((unit, idx) => ({
      id: `LOCK-${idx + 1}`,
      unitIndex: idx,
      angle: unit.angle,
      x: centerX + Math.cos(unit.angle) * this.ringRadius,
      y: centerY + Math.sin(unit.angle) * this.ringRadius,
      unlocked: false,
      flashTimer: 0,
    }));
  }

  tryActuate(unitIndex, isAligned) {
    const lock = this.locks[unitIndex];
    if (!lock || lock.unlocked || !isAligned) {
      return false;
    }
    lock.unlocked = true;
    lock.flashTimer = 0.5;
    return true;
  }

  update(dt) {
    for (const lock of this.locks) {
      if (lock.flashTimer > 0) {
        lock.flashTimer = Math.max(0, lock.flashTimer - dt);
      }
    }
  }

  getUnlockedCount() {
    return this.locks.filter((l) => l.unlocked).length;
  }

  isAllUnlocked() {
    return this.locks.length > 0 && this.locks.every((l) => l.unlocked);
  }

  render(ctx) {
    for (const lock of this.locks) {
      ctx.save();
      ctx.translate(lock.x, lock.y);
      ctx.rotate(lock.angle + Math.PI / 2);

      // Pin-lock housing
      ctx.fillStyle = lock.unlocked ? '#064e3b' : '#1e293b';
      ctx.strokeStyle = lock.unlocked ? '#34d399' : '#64748b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-12, -12, 24, 24, 4);
      ctx.fill();
      ctx.stroke();

      // Inner pin indicator
      ctx.fillStyle = lock.unlocked ? '#6ee7b7' : '#f87171';
      ctx.beginPath();
      ctx.arc(0, 0, lock.unlocked ? 5 : 4, 0, Math.PI * 2);
      ctx.fill();

      // Actuation flash ring
      if (lock.flashTimer > 0) {
        ctx.strokeStyle = `rgba(52, 211, 153, ${lock.flashTimer * 2})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 16 + (0.5 - lock.flashTimer) * 24, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
    }
  }
}
