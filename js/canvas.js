export const LOGICAL_WIDTH = 1280;
export const LOGICAL_HEIGHT = 720;

export class GameCanvas {
  constructor(canvasId, containerId) {
    this.canvas = document.getElementById(canvasId);
    this.container = document.getElementById(containerId);
    if (!this.canvas) {
      throw new Error(`Canvas element "#${canvasId}" not found.`);
    }
    this.ctx = this.canvas.getContext('2d');
    if (!this.ctx) {
      throw new Error('2D rendering context is unavailable.');
    }

    this.logicalWidth = LOGICAL_WIDTH;
    this.logicalHeight = LOGICAL_HEIGHT;
    this.dpr = 1;
    this.displayWidth = LOGICAL_WIDTH;
    this.displayHeight = LOGICAL_HEIGHT;

    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize);
    this.resize();
  }

  resize() {
    const rect = this.container
      ? this.container.getBoundingClientRect()
      : { width: window.innerWidth, height: window.innerHeight };

    const availW = Math.max(320, rect.width - 32);
    const availH = Math.max(180, rect.height - 32);
    const targetAspect = this.logicalWidth / this.logicalHeight;

    let displayW = availW;
    let displayH = displayW / targetAspect;

    if (displayH > availH) {
      displayH = availH;
      displayW = displayH * targetAspect;
    }

    this.displayWidth = Math.floor(displayW);
    this.displayHeight = Math.floor(displayH);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.style.width = `${this.displayWidth}px`;
    this.canvas.style.height = `${this.displayHeight}px`;
    this.canvas.width = Math.floor(this.logicalWidth * this.dpr);
    this.canvas.height = Math.floor(this.logicalHeight * this.dpr);

    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  clear() {
    this.ctx.fillStyle = '#09101d';
    this.ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);
  }

  renderInitScreen() {
    const ctx = this.ctx;
    this.clear();

    // Subtle diagnostic grid
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.08)';
    ctx.lineWidth = 1;
    const step = 40;
    for (let x = 0; x <= this.logicalWidth; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.logicalHeight);
      ctx.stroke();
    }
    for (let y = 0; y <= this.logicalHeight; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.logicalWidth, y);
      ctx.stroke();
    }

    // Center reticle
    const cx = this.logicalWidth / 2;
    const cy = this.logicalHeight / 2;
    ctx.strokeStyle = '#2dd4bf';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 90, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 26px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('G1088: ISOTOPE SOLENOID', cx, cy - 10);

    ctx.fillStyle = '#5eead4';
    ctx.font = '400 15px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(
      `Canvas Initialized (${this.logicalWidth}x${this.logicalHeight} @ ${this.dpr}x DPR)`,
      cx,
      cy + 22
    );
  }

  destroy() {
    window.removeEventListener('resize', this._onResize);
  }
}
