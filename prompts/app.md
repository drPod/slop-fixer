You are writing `script.js` for a tiny browser-only particle gravity playground. The HTML and CSS are already written — you only need to produce the JavaScript.

## What the page already contains

The page loads `script.js` at the end of `<body>`, so the DOM is ready when it runs. These elements already exist:

- `<canvas id="playground">` — the canvas you will draw on. It is sized via CSS to fill the viewport; you must set its `width` and `height` attributes to match its displayed size (including on window resize) so drawing is not stretched.
- `<span id="particle-count">` — update its text each frame with the current particle count (integer).
- `<span id="fps">` — update its text each frame with the current FPS (integer).
- `<span id="status">` — set its text to `running` or `paused` and its `data-state` attribute to `"running"` or `"paused"` when the state changes.

There is no HTML you need to add. Only write JavaScript.

## What the script must do

- **Canvas sizing.** Use `devicePixelRatio` to make the canvas crisp on high-DPI displays. Re-apply on `window` resize.
- **Particles.** Each particle has position, velocity, mass, radius (derived from mass), and a color (derived from mass — small = cool blue, large = warm orange/red).
- **Spawning.** Click anywhere on the canvas to spawn a new particle at the click position with a small random velocity and a random mass in a reasonable range (say 1–5).
- **Gravity.**
  - Every particle attracts every other particle. Use an inverse-square-ish law softened with a small epsilon so nothing explodes.
  - The mouse cursor (while inside the canvas) acts as a heavy gravity well. Particles are pulled toward it.
- **Merging.** When two particles overlap (distance < sum of radii), merge them into one particle: conserve momentum, sum masses, average colors. This should reduce the particle count.
- **Trails.** Instead of fully clearing the canvas each frame, draw a translucent dark rectangle over the whole canvas so old positions fade out gradually.
- **Animation loop.** Use `requestAnimationFrame`. Maintain a smoothed FPS estimate and update the HUD each frame.
- **Keyboard.**
  - `Space` — toggle pause. When paused, the simulation does not advance (but the canvas still renders the last frame).
  - `R` — reset: remove all particles and clear the canvas fully once.
  - `C` — clear trails only: paint the canvas solid black once, keep particles in place.
- **Dark background**, vivid particles, responsive feel.

No frameworks, no imports, no external libraries. Just vanilla JS running in a browser. Everything must work when the page is opened directly from a static file server — no build step.

## Output format

Return exactly one fenced code block containing the full contents of `script.js`. No prose before it, no prose after it, no explanation. Just the code block:

```js filename=script.js
// ...your code...
```
