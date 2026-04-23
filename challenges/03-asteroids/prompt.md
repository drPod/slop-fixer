You are writing `script.js` for a browser-only Asteroids-style arcade game. The HTML and CSS are already written — you only produce the JavaScript. No frameworks, no imports, no external libraries, no build step.

## The DOM that already exists

When `script.js` runs, the DOM is ready. These elements exist:

- `<canvas id="game">` — the play field. You must set its `width`/`height` attributes to match its displayed size (including on window resize), using `devicePixelRatio` for crispness.
- HUD:
  - `<span id="score">` — current score. Update on every scoring event.
  - `<span id="high-score">` — best score (from `localStorage` key `"asteroids-high-score"`).
  - `<span id="wave">` — current wave number, starts at 1.
  - `<span id="lives">` — remaining lives. Add CSS class `"low"` when lives ≤ 1.
- Start screen `<div id="start-screen" class="overlay">` — visible on load. Contains `<button id="start-btn">Start</button>`.
- Pause screen `<div id="paused-screen" class="overlay hidden">` — show by removing `hidden`; hide by adding it.
- Game over screen `<div id="game-over-screen" class="overlay hidden">` with:
  - `<span id="final-score">` — write final score here.
  - `<p id="new-high" class="new-high hidden">` — remove `hidden` if this run beat the old high score.
  - `<button id="restart-btn">Play again</button>`.

Toggle overlays by adding/removing the `hidden` class. Never destroy the overlay elements.

## Gameplay

### Ship
- A triangular ship rendered as vector lines (outlined, not filled). Starts at canvas center, facing up.
- Rotates left/right with `←` / `→` at a constant angular velocity while held.
- Thrust with `↑`: applies acceleration along the ship's current heading. Draw a small flickering thrust flame behind the ship while thrusting.
- Fires a bullet with `Space` from the ship's nose. Rate-limit to ~5 bullets per second.
- Screen-wraps on all four edges.
- Has inertia: no friction. Velocity persists until another force (or wrap).

### Bullets
- Travel in a straight line from muzzle at a fixed speed much faster than the ship.
- Live for ~1 second (or until off-canvas — but since we wrap, use TTL).
- Do NOT wrap — they disappear at the edge.
- Max ~8 simultaneous bullets.

### Asteroids
- Three sizes: LARGE, MEDIUM, SMALL.
- Rendered as irregular rocky polygons (outlined). Generate each asteroid's outline once at spawn with random vertex jitter so they all look different.
- Rotate slowly while drifting.
- Screen-wrap on all four edges.
- LARGE hit → splits into 2 MEDIUM, both inheriting velocity with a random perturbation.
- MEDIUM hit → splits into 2 SMALL.
- SMALL hit → destroyed, no split.
- Scores: LARGE = 20, MEDIUM = 50, SMALL = 100.

### Waves
- Wave 1 starts with 4 LARGE asteroids spawned at random positions, at least a safe distance from the ship.
- Each subsequent wave has one more large asteroid (wave N = N + 3 large).
- Wave clears when all asteroids are gone. Short delay (~1.5 s) then next wave.
- Bonus: 500 points when a wave clears.

### Collisions
- Bullet ↔ asteroid: circle-vs-circle using asteroid's bounding radius. Remove bullet, damage/split asteroid, add score, spawn a short particle explosion at the impact point.
- Ship ↔ asteroid: circle-vs-circle. Ship loses a life, brief explosion, respawn at center after ~1 s with 2 seconds of invulnerability (render the ship blinking during this time; no collisions while invulnerable).
- Game over when lives reach 0. Show the game over screen, compare to high score in localStorage, save if new.

### Particles
- Short-lived point particles (5–15) burst out on asteroid hits and ship deaths. Random velocity, fade to transparent over ~600 ms.

### Sound
- Use the Web Audio API (`AudioContext`). Initialize lazily after the first user gesture (starting the game) to avoid autoplay blocking.
- Short "pew" beep on firing (a square wave pitched ~880 Hz, ~60 ms envelope).
- "Boom" on asteroid destruction (filtered noise burst, ~200 ms decay).
- "Dead" on ship death (lower-pitched noise burst, ~500 ms decay).
- `M` toggles mute.

### Controls summary
- `←` / `→` — rotate.
- `↑` — thrust.
- `Space` — fire.
- `P` — pause / resume (show / hide the paused overlay).
- `M` — mute / unmute.
- `Start` / `Play again` buttons — start or restart the game.

### Game loop
- `requestAnimationFrame`. Use a time-based delta (seconds) so behaviour is frame-rate-independent.
- While paused, the loop still runs but nothing advances (render the last frame only).
- While the start screen or game over screen is up, the simulation should not advance; only a subtle ambient background (e.g. a few slow-moving background asteroids behind the overlay) would be nice but isn't required.

### Rendering
- Clear the canvas each frame with a solid black fill (no motion trails — unlike the particle playground, this game wants crisp vector look).
- Draw everything in the HUD accent color (`#7fff9a`) or plain white. Outlined vector shapes, no gradients, no textures.

## Output format

Return exactly one fenced code block with the full contents of `script.js`. No prose before or after. Just:

```js filename=script.js
// ...your code...
```
