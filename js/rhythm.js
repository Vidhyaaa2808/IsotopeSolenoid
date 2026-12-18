export class RhythmController {
  constructor(level = 1) {
    this.beatInterval = level === 1 ? 1.2 : level === 5 ? 0.85 : 0.95;
    this.windowHalf = level === 1 ? 0.28 : level === 5 ? 0.20 : 0.22;
    this.phase = 0; // 0..beatInterval
    this.streak = 0;
    this.lastFeedback = '';
    this.feedbackTimer = 0;
    this.lastSuccess = false;
  }

  update(dt) {
    this.phase = (this.phase + dt) % this.beatInterval;
    if (this.feedbackTimer > 0) {
      this.feedbackTimer = Math.max(0, this.feedbackTimer - dt);
      if (this.feedbackTimer === 0) {
        this.lastFeedback = '';
      }
    }
  }

  isInWindow() {
    const distFromBeat = Math.min(this.phase, this.beatInterval - this.phase);
    return distFromBeat <= this.windowHalf;
  }

  evaluatePulse() {
    const onBeat = this.isInWindow();
    if (onBeat) {
      this.streak += 1;
      this.lastFeedback = this.streak > 1 ? `ON BEAT x${this.streak}` : 'ON BEAT';
      this.lastSuccess = true;
    } else {
      this.streak = 0;
      this.lastFeedback = 'OFF BEAT';
      this.lastSuccess = false;
    }
    this.feedbackTimer = 0.85;
    return { onBeat, streak: this.streak, label: this.lastFeedback };
  }

  render(ctx, centerX, centerY, canvasHeight) {
    const progress = this.phase / this.beatInterval;
    const inWindow = this.isInWindow();

    // Shrinking beat ring around the core
    const ringRadius = 42 + (1 - progress) * 46;
    ctx.strokeStyle = inWindow ? '#34d399' : 'rgba(56, 189, 248, 0.5)';
    ctx.lineWidth = inWindow ? 3 : 1.5;
    ctx.beginPath();
    ctx.arc(centerX, centerY, ringRadius, 0, Math.PI * 2);
    ctx.stroke();

    // Bottom-center rhythm bar
    const barW = 240;
    const barH = 10;
    const barX = centerX - barW / 2;
    const barY = canvasHeight - 44;

    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#1e3356';
    ctx.lineWidth = 1;
    ctx.fillRect(barX, barY, barW, barH);
    ctx.strokeRect(barX, barY, barW, barH);

    // Target zone in center of bar
    const zoneRatio = (this.windowHalf * 2) / this.beatInterval;
    const zoneW = barW * zoneRatio;
    ctx.fillStyle = inWindow ? 'rgba(52, 211, 153, 0.45)' : 'rgba(45, 212, 191, 0.2)';
    ctx.fillRect(centerX - zoneW / 2, barY, zoneW, barH);

    // Moving beat cursor
    const shifted = ((progress + 0.5) % 1) * barW;
    ctx.fillStyle = inWindow ? '#34d399' : '#e2e8f0';
    ctx.fillRect(barX + shifted - 2, barY - 3, 4, barH + 6);

    // Feedback text
    if (this.lastFeedback) {
      ctx.fillStyle = this.lastSuccess ? '#34d399' : '#f87171';
      ctx.font = '700 13px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.lastFeedback, centerX, barY - 12);
    }
  }
}
