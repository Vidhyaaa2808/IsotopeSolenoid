import { MagneticPlunger } from './plunger.js';
import { PinLockSystem } from './pinlock.js';

export class CyclotronEnvironment {
  constructor(centerX, centerY, level = 1) {
    this.centerX = centerX;
    this.centerY = centerY;
    this.level = level;
    this.ringRadii = [120, 200, 280];
    this.fieldRotation = 0;
    this.selectedIndex = 0;
    this.solenoidUnits = this._createSolenoidUnits(level);
    this.pinLocks = new PinLockSystem(centerX, centerY, this.solenoidUnits);
  }

  _createSolenoidUnits(level) {
    const count = level === 1 ? 4 : level === 5 ? 8 : 6;
    const baseRadius = level === 1 ? 200 : level === 4 ? 250 : 240;
    const initialOffsets =
      level === 1
        ? [1, -1, 2, 0]
        : level === 3
        ? [2, -2, 1, -2, 2, -1]
        : level === 5
        ? [2, -2, 1, -1, 2, -2, 1, -2]
        : [2, -1, 1, -2, 1, 0];
    const units = [];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count - Math.PI / 2;
      const radius =
        level === 3
          ? i % 2 === 0
            ? 210
            : 265
          : level === 5
          ? i % 2 === 0
            ? 225
            : 270
          : baseRadius;
      const alignmentStep = initialOffsets[i % initialOffsets.length];
      units.push({
        id: `SOL-${i + 1}`,
        index: i,
        angle,
        x: this.centerX + Math.cos(angle) * radius,
        y: this.centerY + Math.sin(angle) * radius,
        radius: 28,
        coilCount: 3,
        alignmentStep, // 0 = aligned, non-zero = misaligned
        plunger: new MagneticPlunger(`SOL-${i + 1}`),
      });
    }
    return units;
  }

  selectUnit(index) {
    if (index >= 0 && index < this.solenoidUnits.length) {
      this.selectedIndex = index;
    }
  }

  rotateUnit(index, delta) {
    const unit = this.solenoidUnits[index];
    if (!unit) return;
    let next = unit.alignmentStep + delta;
    if (next > 2) next = -2;
    if (next < -2) next = 2;
    unit.alignmentStep = next;
  }

  isUnitAligned(index) {
    const unit = this.solenoidUnits[index];
    return unit ? unit.alignmentStep === 0 : false;
  }

  findUnitAt(x, y) {
    return this.solenoidUnits.findIndex((u) => {
      const dx = x - u.x;
      const dy = y - u.y;
      return dx * dx + dy * dy <= (u.radius + 10) * (u.radius + 10);
    });
  }

  update(dt) {
    this.fieldRotation = (this.fieldRotation + dt * 0.35) % (Math.PI * 2);
    for (const unit of this.solenoidUnits) {
      unit.plunger.update(dt);
    }
    this.pinLocks.update(dt);
  }

  pulseUnit(index) {
    const unit = this.solenoidUnits[index];
    if (!unit) return { pulsed: false, unlocked: false };
    unit.plunger.triggerPulse();
    const unlocked = this.pinLocks.tryActuate(index, unit.alignmentStep === 0);
    return { pulsed: true, unlocked };
  }

  render(ctx) {
    const { centerX, centerY } = this;

    // Outer containment glow
    const grad = ctx.createRadialGradient(centerX, centerY, 40, centerX, centerY, 310);
    grad.addColorStop(
      0,
      this.level === 5 ? 'rgba(192, 132, 252, 0.16)' : 'rgba(45, 212, 191, 0.14)'
    );
    grad.addColorStop(
      0.6,
      this.level === 5 ? 'rgba(244, 63, 94, 0.06)' : 'rgba(56, 189, 248, 0.05)'
    );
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

    // Pin-locks on inner ring
    this.pinLocks.render(ctx);

    // Individual solenoid units
    this.solenoidUnits.forEach((unit) => {
      this._renderSolenoidUnit(ctx, unit);
    });
  }

  _renderSolenoidUnit(ctx, unit) {
    const aligned = unit.alignmentStep === 0;
    const isSelected = unit.index === this.selectedIndex;
    const tiltAngle = unit.alignmentStep * 0.28;

    // Selection ring
    if (isSelected) {
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(unit.x, unit.y, unit.radius + 10, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(unit.x, unit.y);
    ctx.rotate(unit.angle + Math.PI / 2 + tiltAngle);

    // Alignment guide beam toward core
    ctx.strokeStyle = aligned ? 'rgba(45, 212, 191, 0.55)' : 'rgba(248, 113, 113, 0.35)';
    ctx.lineWidth = aligned ? 2 : 1;
    ctx.setLineDash(aligned ? [] : [4, 4]);
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(0, -78);
    ctx.stroke();
    ctx.setLineDash([]);

    // Solenoid housing
    ctx.fillStyle = '#111d33';
    ctx.strokeStyle = aligned ? '#2dd4bf' : '#f87171';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-22, -26, 44, 52, 6);
    ctx.fill();
    ctx.stroke();

    // Magnetic coils
    ctx.strokeStyle = unit.plunger.active ? '#5eead4' : aligned ? '#2dd4bf' : '#fb923c';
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

    // Unit ID & alignment status label
    ctx.fillStyle = aligned ? '#5eead4' : '#fca5a5';
    ctx.font = '600 11px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${unit.id} ${aligned ? 'OK' : 'ALIGN'}`, unit.x, unit.y + 42);
  }
}
