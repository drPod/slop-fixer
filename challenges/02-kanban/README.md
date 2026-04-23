# Challenge 02 — Kanban Board

Difficulty: **medium** (~500–700 LOC of generated JS).

This is where a code-reading agent starts to struggle. Too much state spread across too many event handlers to reason about statically. You need to *see* the bug happen.

## What it's supposed to do

A three-column Kanban (To do / Doing / Done) with:

- Add / edit / delete cards per column.
- Drag-and-drop cards between columns, with insertion-line feedback.
- Persist everything to `localStorage`, reload on refresh.
- Keyboard navigation: arrows move focus, Enter edits, Delete removes, `⌘`/`Ctrl`+arrows move cards.
- Status bar in the footer describes the last action and resets after a couple seconds.
- A `Clear board` button with a confirmation dialog.

## Run it

```sh
npx serve challenges/02-kanban/app
```

If you fixed Challenge 01 already, stop that server first or run this on a different port (`npx serve challenges/02-kanban/app -l 3001`).

## Likely failure modes (without spoiling which are real)

The bugs that hurt most here tend to be runtime-only:

- Drag events fire on the wrong target (text node, delete button, nested span).
- `dragover` not getting `preventDefault()`-ed — drops silently fail.
- localStorage writes during `dragend` overlapping with DOM reads.
- Focus lost after DOM mutation; keyboard nav jumps to the wrong card.
- `contenteditable` blur racing with keydown (Enter to commit vs Escape to cancel).
- Event listeners attached at the wrong level (delegated vs per-card) causing stale closures.

Reading `script.js` will reveal some of these; others will only show up when you actually drag, type, and tab through the UI.

## Files

- `app/index.html`, `app/styles.css` — **hand-written**, trustworthy.
- `app/script.js` — **model-generated**, uncorrected. All bugs live here.
- `prompt.md` — the exact prompt used to generate `script.js`.
- `CHANGELOG.md` — log your fixes here.

## Rules

- Fix only `app/script.js`.
- One entry in `CHANGELOG.md` per bug.
- If localStorage has stale garbage from a previous run, clear it in DevTools (Application → Local Storage) — that's a legitimate troubleshooting step, not cheating.
