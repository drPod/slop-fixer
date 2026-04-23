You are writing `script.js` for a browser-only Kanban board. The HTML and CSS are already written — you only produce the JavaScript. No frameworks, no build step, no imports, no external libraries.

## The DOM that already exists

The page loads `script.js` at the end of `<body>`. When your code runs, these elements are in the document:

- Top bar:
  - `<h1>Kanban</h1>`
  - `<span id="card-count">` — update with total card count, e.g. `"0 cards"`, `"1 card"`, `"7 cards"` (correct singular/plural).
  - `<button id="clear-board">Clear board</button>` — when clicked, remove ALL cards after a `confirm()` dialog.
- Three columns, each with:
  - `<section class="column" data-column="todo|doing|done">` wrapping the column.
  - `<span class="column-count" data-count-for="todo|doing|done">0</span>` — update with that column's card count.
  - `<ul class="card-list" data-list-for="todo|doing|done">` — the list that holds card elements. You insert cards here.
  - `<button class="add-card-btn" data-add-for="todo|doing|done">+ Add card</button>` — when clicked, add a new card to that column.
- Footer:
  - `<span id="status-message">Ready.</span>` — update with short status strings as the user acts: `"Added card."`, `"Moved to Done."`, `"Saved."`, etc. Clear back to `"Ready."` after ~2 seconds.

## Card DOM you create

Every card must be an `<li class="card" tabindex="0" draggable="true">` with:

- An inner `<span class="card-text">` holding the card's text.
- A `<button class="card-delete" aria-label="Delete card">×</button>`.
- A unique id stored on the element (e.g. `element.dataset.cardId = ...`).

Generate card ids however you like (random, counter, crypto.randomUUID — your call).

## Behavior

### Cards
- **Add.** Clicking an `.add-card-btn` appends a new card to that column with default text `"New card"`. The new card should become the editing target immediately (see Edit).
- **Edit.** Double-click a card's text, OR press `Enter` on a focused card, to edit. Set the text span to `contenteditable="true"`, select all, focus it. Pressing `Enter` (without Shift) or blurring commits. Pressing `Escape` reverts. Empty text on commit → delete the card.
- **Delete.** Click the `×` button. `Backspace` or `Delete` on a focused card deletes it too. Removing the last card in a column is fine.

### Drag and drop (native HTML5 DnD)
- Dragging a card over a `.card-list` or `.column` highlights the drop target via the `data-drop-target="true"` attribute on the column.
- Dragging a card over another card shows an insertion line above or below via `data-drop-before="true"` / `data-drop-after="true"` based on whether the cursor is in the top or bottom half of the target card.
- On drop, move the dragged card to the correct column and insertion position. Clean up all `data-drop-*` attributes after drop AND after dragend (so a cancelled drag doesn't leave stale highlights).

### Persistence
- Whole board state is persisted to `localStorage` under the key `"kanban-state"` as JSON: `{ columns: { todo: [{id, text}, ...], doing: [...], done: [...] } }`.
- Persist on every change (add, edit, delete, drag move). Debounce saves by 250 ms so rapid keystrokes don't hammer localStorage.
- On page load, restore from `localStorage`. If the key is missing, seed with a small default board:
  - todo: `"Read the README"`, `"Open DevTools"`, `"Find a bug"`
  - doing: `"Fix a bug"`
  - done: `"Set up the workshop"`
- If JSON parsing fails, fall back to the default seed and show `"Corrupt state — reset to defaults."` in the status bar.

### Keyboard navigation
- `Tab` naturally focuses interactive elements (browser default — don't fight it).
- While a card is focused:
  - `↑` / `↓` — move focus to previous / next card *within the same column*. Wrap at boundaries.
  - `←` / `→` — move focus to the same index in the previous / next column (clamp at first/last column).
  - `Enter` — start editing (see Edit).
  - `Escape` — cancel edit if editing; otherwise blur.
  - `Backspace` / `Delete` — delete the card.
  - `⌘`/`Ctrl` + `↑` / `↓` — reorder the card up / down within its column.
  - `⌘`/`Ctrl` + `←` / `→` — move the card to the previous / next column (append at end).

### Counts and status
- Card counts (total and per-column) update after every mutation.
- `"0 cards"`, `"1 card"`, `"2 cards"` — pluralize correctly.
- The status message reflects the most recent action for about 2 seconds, then resets to `"Ready."`.

### Clear board
- `#clear-board` click → `confirm("Clear the entire board? This cannot be undone.")`; if OK, empty all columns, persist, and show `"Board cleared."` status.

## Output format

Return exactly one fenced code block with the full contents of `script.js`. No prose before or after. Just:

```js filename=script.js
// ...your code...
```
