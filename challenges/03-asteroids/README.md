# Challenge 03 — Asteroids

Difficulty: **hard** (~800–1200 LOC of generated JS, tightly coupled game state).

A full arcade game. By this point Claude is not going to one-shot anything — the state machine, collision math, audio lifecycle, frame timing, and input handling all have to be right at once.

## What it's supposed to be

A clone-ish version of Asteroids:

- Triangular ship with rotation, thrust, inertia, and screen wrap.
- Fire bullets (rate-limited, TTL'd, don't wrap).
- Asteroids in three sizes that split on hit (LARGE → 2× MEDIUM → 2× SMALL → gone).
- Waves that get progressively harder.
- Score, high score (localStorage), lives, respawn-with-invulnerability.
- Particle explosions.
- Web Audio sound effects (fire, boom, death) initialized after first user gesture.
- Start / Pause / Game Over overlays.
- `←`/`→` rotate, `↑` thrust, `Space` fire, `P` pause, `M` mute.

## Run it

```sh
npx serve challenges/03-asteroids/app
```

(Use a unique port if another challenge is already being served: `-l 3002`.)

## What to expect

A 14B-parameter model writing 1000 lines of game code in one shot will produce bugs across basically every subsystem. Some you'll spot by reading; most you'll only find by playing. Examples of the *kind* of thing to watch for (not a spoiler — actual bugs will differ by generation):

- Coordinate-space bugs (devicePixelRatio scaling applied once, then used as if it weren't).
- Collision circles using visual radius vs physics radius inconsistently.
- Audio context started before the user gesture → silent game on Chrome.
- Invulnerability flag set but never cleared (or vice versa) → one death ends the game, or ship is immortal.
- Wave counter advances without checking asteroid count properly.
- Score state not reset on restart.
- Keydown repeat firing bullets far too fast.
- Paused overlay hiding but simulation still advancing.
- `requestAnimationFrame` stacking after pause/resume.

## Files

- `app/index.html`, `app/styles.css` — hand-written, trustworthy.
- `app/script.js` — model-generated. Every bug lives here.
- `prompt.md` — the prompt used to generate it.
- `CHANGELOG.md` — log your fixes.

## Rules

- Fix only `app/script.js`.
- One entry in `CHANGELOG.md` per bug.
- If the app seems completely unplayable, that's fine — the goal isn't a polished game, it's a diary of interesting bugs. Call it after 5–7 fixes.
