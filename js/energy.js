export class HalfLifeEnergySystem {
  constructor({ maxEnergy = 100, halfLifeSeconds = 35 } = {}) {
    this.maxEnergy = maxEnergy;
    this.energy = maxEnergy;
    this.halfLifeSeconds = halfLifeSeconds;
  }

  update(dt) {
    if (this.energy <= 0 || dt <= 0) return;
    const decayFactor = Math.pow(0.5, dt / this.halfLifeSeconds);
    this.energy = Math.max(0, this.energy * decayFactor);
  }

  consume(amount) {
    if (this.energy < amount) return false;
    this.energy = Math.max(0, this.energy - amount);
    return true;
  }

  restore(amount) {
    this.energy = Math.min(this.maxEnergy, this.energy + amount);
  }

  getPercentage() {
    return (this.energy / this.maxEnergy) * 100;
  }

  isDepleted() {
    return this.energy <= 0.5;
  }
}
