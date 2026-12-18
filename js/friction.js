export const FRICTION_STATES = {
  HIGH: 'HIGH',
  ZERO: 'ZERO',
};

export class FrictionController {
  constructor(initialState = FRICTION_STATES.HIGH) {
    this.state = initialState;
  }

  toggle() {
    this.state =
      this.state === FRICTION_STATES.HIGH ? FRICTION_STATES.ZERO : FRICTION_STATES.HIGH;
    return this.state;
  }

  isZeroFriction() {
    return this.state === FRICTION_STATES.ZERO;
  }

  getRingSpeedMultiplier() {
    return this.isZeroFriction() ? 3.2 : 1.0;
  }

  getRechargeMultiplier() {
    return this.isZeroFriction() ? 1.35 : 1.0;
  }

  render(ctx, width, height) {
    const isZero = this.isZeroFriction();

    // Subtle environmental border glow
    ctx.save();
    ctx.strokeStyle = isZero ? 'rgba(56, 189, 248, 0.35)' : 'rgba(251, 191, 36, 0.25)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, width - 8, height - 8);

    // Top-right friction badge
    ctx.fillStyle = isZero ? 'rgba(56, 189, 248, 0.14)' : 'rgba(251, 191, 36, 0.14)';
    ctx.strokeStyle = isZero ? '#38bdf8' : '#fbbf24';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(width - 210, 16, 190, 30, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isZero ? '#7dd3fc' : '#fde68a';
    ctx.font = '600 12px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`[F] FRICTION: ${this.state}`, width - 115, 31);
    ctx.restore();
  }
}
