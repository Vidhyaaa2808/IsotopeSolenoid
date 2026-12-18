import { MagneticPlunger } from './plunger.js';

export class CyclotronEnvironment {
  constructor(centerX, centerY, level = 1) {
    this.centerX = centerX;
    this.centerY = centerY;
    this.level = level;
    this.ringRadii = [120, 200, 280];
    this.fieldRotation = 0;
    this.solenoidUnits = this._createSolenoidUnits(level);
  }

  _createSolenoidUnits(level) {
    const count = level === 1 ? 4 : 6;
    const radius = level === 1 ? 200 : 240;
    const units = [];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count - Math.PI / 2;
      units.push({
        id: `SOL-${i + 1}`,
        index: i,
        angle,
        x: this.centerX + Math.cos(angle) * radius,
        y: this.centerY + Math.sin(angle) * radius,
        radius: 28,
        coilCount: 3,
        plunger: new MagneticPlunger(`SOL-${i + 1}`),
      });
    }
    return units;
  }

  update(dt) {
    this.fieldRotation = (this.fieldRotation + dt * 0.35) % (Math.PI * 2);
    for (const unit of this.solenoidUnits) {
      unit.plunger.update(dt);
    }
  }

  pulseUnit(index) {
    const unit = this.solenoidUnits[index];
    if (!unit) return false;
    unit.plunger.triggerPulse();
    return true;
  }

  render(ctx) {
    const { centerX, centerY } = this;

    // Outer containment glow
    const grad = ctx.createRadialGradient(centerX, centerY, 40, centerX, centerY, 310);
    grad.addColorStop(0, 'rgba(45, 212, 191, 0.14)');
    grad.addColorStop(0.6, 'rgba(56, 189, 248, 0.05)');
    grad.addColorStop(1, 'rgba(9, 16, 29, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(centerX, centerY, 310, 0, Math.PI * 2);
    ctx.fill();

    // Concentric containment rings
    this.ringRadii.forEach((r, idx) => {
      ctx.strokeStyle = idx === 1 ? 'rgba(45, 212, 191, 0.45)' : 'rgba(56, 189, 248, 0.25)';
      ctx.lineWidth = idx === 1 ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
      ctx.stroke();

      // Rotating magnetic field arcs
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(this.fieldRotation * (idx % 2 === 0 ? 1 : -1));
      ctx.strokeStyle = 'rgba(94, 234, 212, 0.55)';
      ctx.lineWidth = 2;
      for (let a = 0; a < 4; a++) {
        const start = (a * Math.PI) / 2;
        ctx.beginPath();
        ctx.arc(0, 0, r, start, start + 0.32);
        ctx.stroke();
      }
      ctx.restore();
    });

    // Center isotope core
    ctx.fillStyle = '#0f293a';
    ctx.strokeStyle = '#5eead4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#5eead4';
    ctx.font = '600 11px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CORE', centerX, centerY);

    // Individual solenoid units
    this.solenoidUnits.forEach((unit) => {
      this._renderSolenoidUnit(ctx, unit);
    });
  }

  _renderSolenoidUnit(ctx, unit) {
    ctx.save();
    ctx.translate(unit.x, unit.y);
    ctx.rotate(unit.angle + Math.PI / 2);

    // Solenoid housing
    ctx.fillStyle = '#111d33';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-22, -26, 44, 52, 6);
    ctx.fill();
    ctx.stroke();

    // Magnetic coils
    ctx.strokeStyle = unit.plunger.active ? '#5eead4' : '#2dd4bf';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      const y = i * 10;
      ctx.beginPath();
      ctx.moveTo(-16, y);
      ctx.lineTo(16, y);
      ctx.stroke();
    }

    // Magnetic plunger
    unit.plunger.render(ctx);

    ctx.restore();

    // Unit ID label
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 11px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(unit.id, unit.x, unit.y + 40);
  }
}
