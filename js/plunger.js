export class MagneticPlunger {
  constructor(unitId, { pulseDuration = 0.45 } = {}) {
    this.unitId = unitId;
    this.pulseDuration = pulseDuration;
    this.active = false;
    this.pulseTimer = 0;
    this.extension = 0; // 0 = retracted (inactive), 1 = fully extended (active)
  }

  triggerPulse() {
    this.active = true;
    this.pulseTimer = this.pulseDuration;
    this.extension = 1;
  }

  update(dt) {
    if (!this.active) {
      this.extension = Math.max(0, this.extension - dt * 4);
      return;
    }

    this.pulseTimer -= dt;
    if (this.pulseTimer <= 0) {
      this.pulseTimer = 0;
      this.active = false;
    } else {
      this.extension = Math.min(1, this.pulseTimer / this.pulseDuration);
    }
  }

  render(ctx) {
    // Plunger rod extending inward toward the cyclotron core
    const rodLength = 10 + this.extension * 18;
    ctx.fillStyle = this.active ? '#5eead4' : '#475569';
    ctx.fillRect(-5, -26 - rodLength, 10, rodLength);

    // Plunger tip
    ctx.fillStyle = this.active ? '#f0fdfa' : '#94a3b8';
    ctx.beginPath();
    ctx.arc(0, -26 - rodLength, 6, 0, Math.PI * 2);
    ctx.fill();

    // Activation pulse feedback ring
    if (this.active) {
      ctx.strokeStyle = `rgba(94, 234, 212, ${this.extension * 0.85})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -26 - rodLength, 10 + (1 - this.extension) * 14, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}
