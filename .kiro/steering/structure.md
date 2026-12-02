# Structure Steering — Sheep Ledger

## Repository layout

```
sheep-ledger/
├── index.html          # Single HTML file — full page skeleton, all regions
├── styles.css          # All styles — custom properties, layout, components, animations
├── app.js              # All application logic — data layer, business logic, rendering, events
├── sample-data.js      # Fixture data only — exports/assigns SAMPLE_ENTRIES global array
└── .kiro/
    ├── specs/
    │   └── sheep-ledger/
    │       ├── requirements.md
    │       ├── design.md
    │       └── tasks.md
    └── steering/
        ├── product.md
        ├── tech.md
        └── structure.md
```

No other files should be added. No subdirectories under the project root.

## File responsibilities

### `index.html`
- Declares the page structure: `<header>`, `<main>`, `<footer>`, and the modal container.
- Contains all static landmark regions and ARIA roles.
- Loads `sample-data.js` then `app.js` as the last two `<script>` tags before `</body>`.
- Links `styles.css` in `<head>`.
- Contains no inline JavaScript beyond the two `<script src>` tags.
- Contains no inline styles.

### `styles.css`
- `:root` block at the top defines every custom property (colours, spacing, radii, font sizes, z-indices).
- Sections, in order: reset, typography, layout (header / main / footer), toolbar, card grid, entry card, stage timeline, risk badge variants, entry form / modal, empty states, animations, responsive breakpoints.
- One section per logical UI region, separated by a comment heading.

### `app.js`
Sections in order, each preceded by a `// --- SECTION NAME ---` comment:

1. **Constants** — key names, risk-level strings, category list.
2. **Utilities** — `generateId`, `escapeHtml`, `formatDate`, `getDaysFromToday`.
3. **Date / business-day logic** — `subtractBusinessDays`, `getLastSafeDate`, `getRiskLevel`.
4. **Data layer** — `loadEntries`, `saveEntries`, `addEntry`, `updateEntry`, `deleteEntry`.
5. **Rendering** — `renderTimeline`, `renderCard`, `renderLedger`, `renderFooter`.
6. **Filter / sort** — `applyFilterAndSort`.
7. **Form** — `openForm`, `closeForm`, `buildStageBlock`, form validation, form submission.
8. **Import / Export / Sample data** — `exportLedger`, `importLedger`, `loadSampleData`.
9. **Event wiring** — all `addEventListener` calls, bound on `DOMContentLoaded`.
10. **Init** — `init()` function called at the bottom of `DOMContentLoaded`.

No section may reach into the responsibilities of another except through the defined function calls. Rendering functions do not write to localStorage; data-layer functions do not touch the DOM.

### `sample-data.js`
- Assigns a single global: `const SAMPLE_ENTRIES = [ … ];`
- Must be loaded before `app.js`.
- Contains no logic — only the literal array of six entry objects matching the data model exactly.
- Dates are hardcoded relative to the authoring date; they are not computed at runtime.

## Naming conventions

| Thing              | Convention              | Example                        |
|--------------------|-------------------------|--------------------------------|
| JS functions       | camelCase               | `getLastSafeDate`              |
| JS constants       | SCREAMING_SNAKE_CASE    | `LS_KEY`, `RISK_LEVELS`        |
| JS variables       | camelCase               | `entries`, `sortAsc`           |
| CSS custom props   | `--kebab-case`          | `--color-urgent`, `--space-md` |
| CSS classes        | BEM-lite kebab-case     | `entry-card__badge--overdue`   |
| HTML `id`s         | kebab-case              | `ledger-grid`, `entry-form`    |
| HTML `data-*`      | kebab-case              | `data-entry-id`, `data-risk`   |

## DOM id registry

The following `id` values are reserved and used by `app.js` to locate elements. Do not reuse them for other elements.

| id                  | Element purpose                                   |
|---------------------|---------------------------------------------------|
| `ledger-grid`       | Card grid container inside `<main>`               |
| `entry-form`        | The `<form>` element inside the modal             |
| `form-modal`        | The modal overlay `<div>`                         |
| `stages-container`  | The repeating stage blocks wrapper inside the form|
| `filter-toolbar`    | The filter pill row                               |
| `sort-toggle`       | The sort direction button                         |
| `btn-add-entry`     | Header "Add Entry" button                         |
| `btn-export`        | Header "Export" button                            |
| `btn-import`        | Header visible "Import" button                    |
| `file-import`       | Hidden `<input type="file">` for import           |
| `btn-sample`        | Header "Load Sample Data" button                  |
| `footer-count`      | Entry count span in footer                        |
| `footer-saved`      | Last-saved timestamp span in footer               |

## State model

All mutable runtime state lives in `app.js` as module-level `let` variables in the **Init** section:

```js
let entries   = [];        // current in-memory ledger
let filter    = 'all';     // active risk filter string
let sortAsc   = true;      // sort direction
let editingId = null;      // id of entry being edited, or null for add mode
```

No state is stored on DOM elements (no reading back from the DOM to determine application state).
