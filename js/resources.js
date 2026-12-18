export class PulseResourceManager {
  constructor({ maxPulses = 6, rechargeInterval = 3.5 } = {}) {
    this.maxPulses = maxPulses;
    this.pulses = maxPulses;
    this.rechargeInterval = rechargeInterval;
    this.rechargeTimer = 0;
    this.feedbackMessage = '';
    this.feedbackTimer = 0;
  }

  update(dt) {
    if (this.feedbackTimer > 0) {
      this.feedbackTimer = Math.max(0, this.feedbackTimer - dt);
      if (this.feedbackTimer === 0) {
        this.feedbackMessage = '';
      }
    }

    if (this.pulses < this.maxPulses) {
      this.rechargeTimer += dt;
      if (this.rechargeTimer >= this.rechargeInterval) {
        this.rechargeTimer -= this.rechargeInterval;
        this.pulses += 1;
      }
    } else {
      this.rechargeTimer = 0;
    }
  }

  consumePulse() {
    if (this.pulses <= 0) {
      this.feedbackMessage = 'NO PULSES AVAILABLE';
      this.feedbackTimer = 0.9;
      return false;
    }
    this.pulses -= 1;
    return true;
  }

  render(ctx, canvasHeight) {
    const x = 24;
    const y = canvasHeight - 44;
    const w = 150;
    const h = 8;

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 11px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`PULSE RECHARGE (${this.pulses}/${this.maxPulses})`, x, y - 8);

    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#1e3356';
    ctx.lineWidth = 1;
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);

    const pct = this.pulses >= this.maxPulses ? 1 : this.rechargeTimer / this.rechargeInterval;
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x, y, w * pct, h);

    if (this.feedbackMessage) {
      ctx.fillStyle = '#f87171';
      ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(this.feedbackMessage, x, y - 24);
    }
  }
}
