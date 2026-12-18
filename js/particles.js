export class ParticleTrailSystem {
  constructor(centerX, centerY, level = 1) {
    this.centerX = centerX;
    this.centerY = centerY;
    this.level = level;
    this.orbitRadius = level === 1 ? 160 : 180;
    this.trails = this._createTrails(level);
  }

  _createTrails(level) {
    const count = level === 1 ? 2 : level === 5 ? 6 : level >= 4 ? 5 : 4;
    const speed = level === 1 ? 0.55 : level === 5 ? 1.15 : level >= 4 ? 1.05 : 0.95;
    const trails = [];
    for (let i = 0; i < count; i++) {
      const startAngle = (Math.PI * 2 * i) / count;
      const orbitRadius =
        level >= 4 ? (i % 2 === 0 ? 160 : 195) : this.orbitRadius;
      trails.push({
        id: `TRAIL-${i + 1}`,
        angle: startAngle,
        speed: i % 2 === 0 ? speed : -speed * 0.85,
        arcLength: level === 1 ? 0.45 : level === 5 ? 0.38 : level >= 4 ? 0.42 : 0.55,
        orbitRadius,
        life: 6.0,
        maxLife: 6.0,
        active: true,
      });
    }
    return trails;
  }

  update(dt) {
    for (const trail of this.trails) {
      trail.angle = (trail.angle + trail.speed * dt + Math.PI * 2) % (Math.PI * 2);
      trail.life -= dt;
      if (trail.life <= 0) {
        // Cycle trail with fresh decay timer
        trail.life = trail.maxLife;
      }
    }
  }

  isRouteBlocked(unitAngle) {
    const normUnit = ((unitAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const tolerance = 0.12;
    for (const trail of this.trails) {
      if (!trail.active) continue;
      const head = ((trail.angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const tail = ((head - trail.arcLength) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      if (tail <= head) {
        if (normUnit >= tail - tolerance && normUnit <= head + tolerance) return true;
      } else {
        // Wrap-around 0 / 2PI
        if (normUnit >= tail - tolerance || normUnit <= head + tolerance) return true;
      }
    }
    return false;
  }

  render(ctx) {
    for (const trail of this.trails) {
      const decayRatio = Math.max(0.2, trail.life / trail.maxLife);
      const start = trail.angle - trail.arcLength;
      const end = trail.angle;
      const r = trail.orbitRadius || this.orbitRadius;

      // Decaying particle trail arc
      ctx.save();
      ctx.strokeStyle = `rgba(244, 63, 94, ${0.75 * decayRatio})`;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(this.centerX, this.centerY, r, start, end);
      ctx.stroke();

      // Leading particle head
      const hx = this.centerX + Math.cos(end) * r;
      const hy = this.centerY + Math.sin(end) * r;
      ctx.fillStyle = '#fda4af';
      ctx.beginPath();
      ctx.arc(hx, hy, 6, 0, Math.PI * 2);
      ctx.fill();

      // Warning pulse ring around head
      ctx.strokeStyle = `rgba(251, 113, 133, ${0.6 * decayRatio})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(hx, hy, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
}
