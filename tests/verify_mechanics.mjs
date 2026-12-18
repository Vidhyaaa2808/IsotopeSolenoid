import assert from 'node:assert/strict';
import { HalfLifeEnergySystem } from '../js/energy.js';
import { PulseResourceManager } from '../js/resources.js';
import { FrictionController, FRICTION_STATES } from '../js/friction.js';
import { CyclotronEnvironment } from '../js/cyclotron.js';
import { RhythmController } from '../js/rhythm.js';
import { ParticleTrailSystem } from '../js/particles.js';
import { LevelProgression } from '../js/levels.js';

// 1. Half-life energy decay
const energy = new HalfLifeEnergySystem({ maxEnergy: 100, halfLifeSeconds: 10 });
energy.update(10);
assert.ok(Math.abs(energy.energy - 50) < 0.01, 'Energy should halve after one half-life');
assert.equal(energy.consume(20), true);
assert.equal(energy.consume(40), false);
energy.restore(10);
assert.ok(Math.abs(energy.energy - 40) < 0.01);

// 2. Pulse resource management
const res = new PulseResourceManager({ maxPulses: 2, rechargeInterval: 2.0 });
assert.equal(res.consumePulse(), true);
assert.equal(res.consumePulse(), true);
assert.equal(res.consumePulse(), false, 'Should block pulse when 0 available');
res.update(2.0);
assert.equal(res.pulses, 1, 'Should recharge 1 pulse after interval');

// 3. Friction mechanics
const friction = new FrictionController();
assert.equal(friction.state, FRICTION_STATES.HIGH);
assert.equal(friction.toggle(), FRICTION_STATES.ZERO);
assert.equal(friction.getRingSpeedMultiplier(), 3.2);
assert.equal(friction.getRechargeMultiplier(), 1.35);

// 4. Solenoid alignment & pin-lock actuation
const cyclo = new CyclotronEnvironment(640, 360, 1);
assert.equal(cyclo.solenoidUnits.length, 4);
// Unit 0 starts misaligned (+1)
assert.equal(cyclo.pulseUnit(0).unlocked, false, 'Misaligned unit must not unlock pin-lock');
cyclo.rotateUnit(0, -1);
assert.equal(cyclo.isUnitAligned(0), true);
assert.equal(cyclo.pulseUnit(0).unlocked, true, 'Aligned unit must unlock pin-lock');

// 5. Rhythm controller
const rhythm = new RhythmController(1);
assert.equal(rhythm.isInWindow(), true);
const evalOn = rhythm.evaluatePulse();
assert.equal(evalOn.onBeat, true);
assert.equal(evalOn.streak, 1);

// 6. Particle trail collision
const particles = new ParticleTrailSystem(640, 360, 1);
const headAngle = particles.trails[0].angle;
assert.equal(particles.isRouteBlocked(headAngle), true, 'Should detect route blocked at trail head');

// 7. Five-level progression & Level 3 layout
const prog = new LevelProgression();
assert.equal(prog.isUnlocked(1), true);
assert.equal(prog.isUnlocked(4), false);
prog.completeLevel(1);
prog.completeLevel(2);
prog.completeLevel(3);
assert.equal(prog.isUnlocked(4), true, 'Level 4 should unlock after completing Level 3');
const cyclo3 = new CyclotronEnvironment(640, 360, 3);
assert.equal(cyclo3.solenoidUnits.length, 6);

// 8. Level 4 dual-orbit particle interference & progression to Level 5
const particles4 = new ParticleTrailSystem(640, 360, 4);
assert.equal(particles4.trails.length, 5, 'Level 4 should have 5 dual-orbit trails');
assert.notEqual(particles4.trails[0].orbitRadius, particles4.trails[1].orbitRadius);
prog.completeLevel(4);
assert.equal(prog.isUnlocked(5), true, 'Level 5 should unlock after completing Level 4');

// 9. Level 5 layout, particles, rhythm, and completion
const cyclo5 = new CyclotronEnvironment(640, 360, 5);
assert.equal(cyclo5.solenoidUnits.length, 8, 'Level 5 should have 8 solenoid units');
assert.equal(cyclo5.pinLocks.locks.length, 8, 'Level 5 should have 8 pin-locks');
const particles5 = new ParticleTrailSystem(640, 360, 5);
assert.equal(particles5.trails.length, 6, 'Level 5 should have 6 dual-orbit trails');
const rhythm5 = new RhythmController(5);
assert.equal(rhythm5.beatInterval, 0.85);
assert.equal(rhythm5.windowHalf, 0.20);
prog.completeLevel(5);
assert.equal(prog.isCompleted(5), true);
assert.equal(prog.getNextLevel(5), 1);

console.log('ALL 5-LEVEL MECHANIC TESTS PASSED');
