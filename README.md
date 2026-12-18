# G1088: Isotope Solenoid

## Project Description
**G1088: Isotope Solenoid** is a single-screen 2D resource-management puzzle game built with HTML5, CSS3, Vanilla JavaScript, and HTML5 Canvas. Players operate half-life solenoid rigs across cyclotron containment rings, pulsing magnetic plungers to actuate pin-locks in rapid rhythmic sequences while alternating rooms between high-friction and zero-friction states before decaying particle trails block the route.

## Gameplay Objective
Actuate all pin-locks in rapid rhythmic sequences across cyclotron containment rings before half-life energy depletes, across two playable levels:
- **Level 1 (Controlled Tutorial):** Master basic solenoid alignment, rhythmic plunger pulsing, and resource management before decaying particle trails begin cycling.
- **Level 2 (High-Pressure Finale):** Combine half-life solenoid control with faster moving decaying particle trails, tighter rhythm timing, and room friction alternation across 6 solenoid units.

## Controls
- **Mouse Click:** Select a solenoid unit; click a misaligned unit to align it, or click an aligned unit to fire a magnetic pulse.
- **Keyboard:**
  - `Tab` or `1`–`6`: Select solenoid unit.
  - `A` / `D` or `←` / `→`: Rotate/align the selected solenoid unit.
  - `Space` / `Enter`: Fire magnetic pulse on the selected solenoid.
  - `F`: Toggle room friction state (`HIGH` ↔ `ZERO`).
  - `R`: Instant restart of the current level.

## Technology Stack
- HTML5
- CSS3
- Vanilla JavaScript (ES Modules)
- HTML5 Canvas & Web Audio API

## How to Run the Game
Serve the project directory with any static HTTP server (required for ES modules), for example:
```bash
python3 -m http.server 8080
```
Then open `http://localhost:8080` in your browser.
