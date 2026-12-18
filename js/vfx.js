export class VFXSystem {
  constructor() {
    this.rings = [];
  }

  spawnRing(x, y, color = '#5eead4', maxRadius = 46) {
    if (this.rings.length > 24) {
      this.rings.shift();
    }
    this.rings.push({
      x,
      y,
      color,
      radius: 8,
      maxRadius,
      alpha: 0.9,
    });
  }

  update(dt) {
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.radius += dt * 110;
      r.alpha -= dt * 2.2;
      if (r.alpha <= 0 || r.radius >= r.maxRadius) {
        this.rings.splice(i, 1);
      }
    }
  }

  render(ctx) {
    for (const r of this.rings) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, r.alpha);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
}
