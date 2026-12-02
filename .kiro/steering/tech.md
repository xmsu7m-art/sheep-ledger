# Tech Steering — Sheep Ledger

## Stack

- **HTML5** — single file `index.html`, semantic elements throughout.
- **CSS3** — single file `styles.css`, custom properties for theming, no preprocessor.
- **Vanilla JavaScript** — single file `app.js` (ES2020, no transpilation), plus `sample-data.js` for fixture data.
- **No build step, no npm, no frameworks, no bundler.** The app must work by opening `index.html` directly in a browser.

## Browser target

Modern evergreen browsers (Chrome 90+, Firefox 90+, Safari 15+, Edge 90+). No IE11 support required.

## JavaScript style rules

- Use `const` by default; `let` when reassignment is needed; never `var`.
- Prefer plain functions over classes for logic (pure functions where possible).
- DOM manipulation via standard `document.createElement` / `element.innerHTML` — no virtual DOM.
- Event delegation on stable container elements rather than per-element listeners where it reduces listener count.
- Avoid global variables; expose only what is needed to wire HTML event attributes (prefer `addEventListener` over `onclick=` attributes in HTML).
- No `eval`, no `innerHTML` with unsanitised user input. Build DOM nodes programmatically or escape text before inserting as HTML.

## Data persistence

- `localStorage` only, key `sheep-ledger-entries`.
- Read on `DOMContentLoaded`; write after every mutation.
- Handle parse errors from `JSON.parse` with a `try/catch` that falls back to `[]`.

## Date handling

- Represent dates as YYYY-MM-DD strings in the data model.
- Parse to `Date` objects only for arithmetic; normalise to local midnight to avoid UTC offset issues: `new Date(dateStr + 'T00:00:00')`.
- Do not use any third-party date library.

## ID generation

- Use `crypto.randomUUID()` where available.
- Fallback: `Date.now().toString(36) + Math.random().toString(36).slice(2)` (sufficient for local single-user data).

## File import / export

- Export: `URL.createObjectURL(new Blob([json], { type: 'application/json' }))` with a programmatically clicked `<a download>`.
- Import: `<input type="file" accept=".json">` hidden element, triggered by a visible button.

## CSS conventions

- Custom properties on `:root` for all colours, spacing units, border radii, and font sizes.
- BEM-lite naming: `block__element--modifier`. Keep selectors shallow (≤ 3 levels).
- No `!important` except to override browser defaults on resets.
- Animation limited to: pulsing ring on next-pending stage dot, modal fade-in.

## No-go patterns

- No external CDN dependencies (no jQuery, no Bootstrap, no icon fonts).
- No `document.write`.
- No inline styles set via JavaScript except for dynamic values that cannot be expressed as CSS classes (e.g. programmatic animation keyframe values).
- No cookies, IndexedDB, or sessionStorage — localStorage only.
