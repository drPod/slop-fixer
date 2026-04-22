# slop-fixer

A CS workshop. There is a broken interactive particle gravity playground in `app/`. Your job is to fix it.

The catch: **`app/script.js` was not written by a human**. It was generated in one shot by [`qwen2.5-coder:14b`](https://ollama.com/library/qwen2.5-coder) running locally via Ollama, and committed as-is without anyone reviewing it. Real, unedited model output — the kind of code you will meet in the wild every day for the rest of your career. The HTML and CSS around it are hand-written scaffolding so you can focus on the interesting bugs (the physics, the event loop, the state).

You will debug it with [Claude Code](https://claude.com/claude-code) driving [`chrome-devtools-mcp`](https://github.com/ChromeDevTools/chrome-devtools-mcp). Claude reads the console, takes screenshots, inspects the DOM, runs code in the page. You read the diff, decide, and log what happened.

## What the app is supposed to do

- A full-window canvas.
- Click to spawn particles.
- The mouse acts as a gravity well; particles also attract each other.
- Particles leave fading motion trails.
- HUD shows particle count and FPS.
- Keyboard: `Space` pauses, `R` resets, `C` clears trails.
- Close-enough particles merge into one heavier particle.

What the app actually does right now is whatever `qwen2.5-coder:14b` felt like producing. Probably not all of the above. Possibly none of it.

## Prerequisites

- macOS, Linux, or WSL.
- Node.js 20+ (`node --version`).
- Google Chrome.
- [Claude Code](https://claude.com/claude-code) installed and authenticated (`claude --version`).
- Optional, for regenerating fresh slop: [Ollama](https://ollama.com) with the model pulled (`ollama pull qwen2.5-coder:14b`).

## Setup

```sh
# 1. Clone this repo and cd in.
git clone <this-repo> slop-fixer && cd slop-fixer

# 2. Serve the app. In one terminal:
npx serve app
# Then open the URL it prints (usually http://localhost:3000) in Chrome.

# 3. Start Claude Code in another terminal, in the repo root:
claude
```

The first time you run Claude Code in this repo it will pick up `.mcp.json` and ask whether to enable `chrome-devtools-mcp`. Say yes.

## How to work

Talk to Claude like you would talk to a pair programmer who can see your browser.

- "The app is blank, can you look at the console?"
- "Take a screenshot of the canvas and tell me what you see."
- "Try clicking in the middle of the canvas and check if any particles appeared."
- "Evaluate `window.particles?.length` in the page and tell me what it returns."

Claude will use `chrome-devtools-mcp` to actually do those things. You approve each tool call the first time it runs.

## The rule

**For every bug you fix, add an entry to [`CHANGELOG.md`](./CHANGELOG.md).** Symptom, root cause, fix, how you found it. No exceptions. The changelog is the workshop deliverable — the working app is just the side effect.

Do not:
- Rewrite the whole app from scratch. The goal is to read and understand bad code, not avoid it.
- Paste the source into Claude and ask "what's wrong with this?" without reproducing the bug in the browser first. Bugs you can't reproduce aren't bugs, they're guesses.
- Skip changelog entries because a fix "was obvious". The obvious ones are the ones you'll need to explain in an interview.

## Regenerating the slop

If you finish early, or you want a different set of bugs to fight:

```sh
ollama serve &                        # if it isn't already running
ollama pull qwen2.5-coder:14b          # one-time, ~9 GB
ollama run qwen2.5-coder:14b < prompts/app.md > tmp/out.md
# Copy the single fenced code block in tmp/out.md into app/script.js.
# Leave the model output exactly as-is — do not clean it up, do not pretty-print it.
# That is cheating.
```

The HTML and CSS stay untouched — only `script.js` gets regenerated. Every regeneration produces different slop. Compare notes with a partner.

## Repo layout

```
slop-fixer/
├── README.md           # you are here
├── CHANGELOG.md        # your log of fixes — fill this in
├── .mcp.json           # chrome-devtools-mcp wiring for Claude Code
├── prompts/
│   └── app.md          # the single prompt used to generate the app
└── app/                # the broken app — served as static files
    ├── index.html      #   hand-written, trustworthy
    ├── styles.css      #   hand-written, trustworthy
    └── script.js       #   model-generated, unreviewed, intentionally untouched
```
