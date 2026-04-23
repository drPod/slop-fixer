# slop-fixer

A CS workshop. You fix broken web apps using [Claude Code](https://claude.com/claude-code) driving [`chrome-devtools-mcp`](https://github.com/ChromeDevTools/chrome-devtools-mcp).

Every `script.js` in this repo was generated in one shot by [`qwen2.5-coder:14b`](https://ollama.com/library/qwen2.5-coder) running locally via Ollama, and committed **without human review**. Real, unedited model output. The HTML and CSS around each app are hand-written scaffolding so bugs stay concentrated in the JavaScript where the interesting debugging lives.

## The pitch

"Fix a model's bugs" sounds trivial until you try it on something real. The whole point of the workshop is to feel the gap between:

- **Reading the code and reasoning about it** — fine for tiny scripts.
- **Driving the running app from the browser side** (screenshots, console, DOM, page-evaluate) — what you need once the code is big enough that nobody can hold it all in their head at once.

Challenge 1 is the "wow, Claude one-shots it" demo. Challenges 2 and 3 are where the devtools loop starts earning its keep.

## Prerequisites

- macOS, Linux, or WSL.
- Node.js 20+ (`node --version`).
- Google Chrome.
- [Claude Code](https://claude.com/claude-code) installed and logged in (`claude --version`).
- Optional, for regenerating: [Ollama](https://ollama.com) with `ollama pull qwen2.5-coder:14b` (~9 GB).

## Challenges

| # | Project | Size | What makes it hard |
|---|---------|------|--------------------|
| [01](./challenges/01-particle-gravity/) | Particle gravity playground | ~160 LOC | Warm-up. Mostly visual/canvas bugs. |
| [02](./challenges/02-kanban/) | Drag-and-drop Kanban board | ~400 LOC | Event plumbing, focus, localStorage, DnD. |
| [03](./challenges/03-asteroids/) | Asteroids-style arcade game | ~800 LOC | Game state, collision math, audio lifecycle, input. |

Start with 01. Don't skip.

## How to run a challenge

Each challenge lives in `challenges/<NN>-<name>/` and is completely self-contained.

```sh
# In one terminal, serve the challenge's app folder:
npx serve challenges/01-particle-gravity/app

# In another terminal at the repo root, start Claude Code:
claude
```

The first time Claude Code runs in this repo it will pick up `.mcp.json` and ask whether to enable `chrome-devtools-mcp`. Say yes. From then on, every Claude conversation in this repo has the Chrome-DevTools tools available.

Doing two challenges in the same afternoon? Serve each on a different port: `npx serve challenges/02-kanban/app -l 3001`.

## How to work

Treat Claude like a pair programmer who can see your browser. **Don't ask it to "fix the app"**. Give it the smallest reproducible symptom you observed and make it investigate from the browser side before suggesting a change:

- "The card count in the header says 0 after I added three cards. Take a screenshot and check `document.getElementById('card-count').textContent`."
- "When I press `R`, nothing happens. Look at the console when I press it."
- "The ship fires 30 bullets per second. Read the keydown handler and evaluate `document.activeElement`."

If Claude proposes a fix without having *observed* the bug in the browser via chrome-devtools-mcp, push back: "reproduce it first". This is the habit the workshop is building.

## The rule

For every bug you fix in a challenge, add an entry to **that challenge's** `CHANGELOG.md`. Symptom, root cause, fix, which MCP tools caught it, and **be honest about whether you could have found it by reading alone**. The CHANGELOG is the workshop deliverable — the working app is the side effect.

## Don'ts

- Don't rewrite `script.js` from scratch. Reading bad code and surgical-editing it is the skill.
- Don't paste the whole file into Claude and say "what's wrong with this?" without first reproducing a specific symptom in the browser.
- Don't skip CHANGELOG entries because a fix was "obvious". Obvious-in-hindsight ≠ obvious-during-debugging.
- Don't touch `index.html` or `styles.css`. They are not the slop.

## Regenerating slop

Each challenge's `prompt.md` is the exact prompt used to generate its `script.js`. To re-roll a different set of bugs:

```sh
ollama serve &   # if it's not already running

# For whichever challenge you want fresh slop for:
jq -n --rawfile prompt challenges/02-kanban/prompt.md \
  '{model:"qwen2.5-coder:14b", prompt:$prompt, stream:false,
    options:{num_ctx:16384, num_predict:-1}}' \
  | curl -s http://localhost:11434/api/generate -d @- \
  | jq -r .response > tmp/out.md

# Paste the single code block from tmp/out.md into challenges/.../app/script.js.
# Do NOT clean up the output. That's cheating.
```

## Repo layout

```
slop-fixer/
├── README.md                     # you are here
├── .mcp.json                     # chrome-devtools-mcp for Claude Code
├── .gitignore
└── challenges/
    ├── 01-particle-gravity/
    │   ├── README.md
    │   ├── CHANGELOG.md
    │   ├── prompt.md
    │   └── app/
    │       ├── index.html        # hand-written
    │       ├── styles.css        # hand-written
    │       └── script.js         # model-generated — all bugs live here
    ├── 02-kanban/                # same shape
    └── 03-asteroids/             # same shape
```
