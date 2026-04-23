# Challenge 01 — Particle Gravity Playground

Difficulty: **warm-up** (~160 LOC of generated JS).

## What it's supposed to do

A full-window canvas simulation:

- Click to spawn particles.
- The **mouse cursor acts as a gravity well** — particles are pulled toward it.
- Particles attract each other (n-body gravity, softened).
- Motion trails: each frame draws a translucent black rectangle over the canvas so old positions fade out.
- HUD (top-left) shows particle count, FPS, and running/paused state.
- When two particles collide, they **merge** into one with combined mass (conserving momentum).
- Keyboard: `Space` pause, `R` reset, `C` clear trails.

## Run it

```sh
npx serve challenges/01-particle-gravity/app
```

Open the URL it prints in Chrome. Expect brokenness.

## Files

- `app/index.html`, `app/styles.css` — **hand-written**. These are fine. Don't edit them unless you're 100% sure.
- `app/script.js` — **model-generated**, uncorrected. This is where the bugs live.
- `prompt.md` — the exact prompt used to generate `script.js`. Useful for understanding what the model was *trying* to produce.
- `CHANGELOG.md` — log your fixes here.

## Rules

- Fix only `app/script.js`.
- One entry in `CHANGELOG.md` per bug.
- Don't rewrite from scratch.
