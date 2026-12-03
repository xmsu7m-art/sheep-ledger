# Sheep Ledger — Implementation Tasks

Tasks are ordered by dependency. Each group must be complete before the next group begins.

---

## Group 1 — Project scaffold

- [x] **T-01** Create `index.html` with the semantic page skeleton: `<header>`, `<main>`, `<footer>`, and placeholder regions for the toolbar, ledger grid, and modal.
- [x] **T-02** Create `styles.css` with CSS custom properties for the colour palette (risk-level colours, neutrals, spacing scale, font stack) and a minimal CSS reset.
- [x] **T-03** Create `app.js` as an IIFE or ES module with no logic yet — just the entry-point comment and the `DOMContentLoaded` listener that calls `init()`.
- [x] **T-04** Create `sample-data.js` exporting (or assigning to a global) an array of exactly 6 sample entries that match the data model: cloud trial credit, free VPS runtime, promo credit code, hackathon submission, subscription trial, API credit. Each entry must have at least 3 stages with varied statuses and realistic dates spanning a range that produces at least one entry in each of the Overdue, Urgent, Watch, and Safe risk levels when the app is viewed near the sample data's authoring date.
- [x] **T-05** Wire `sample-data.js` into `index.html` before `app.js`.

---

## Group 2 — Data layer

- [x] **T-06** Implement `generateId()` returning a UUID v4 string (using `crypto.randomUUID()` where available, with a simple fallback).
- [x] **T-07** Implement `loadEntries()` reading `sheep-ledger-entries` from localStorage and returning a parsed `Entry[]`, or `[]` if the key is absent or JSON parsing fails.
- [x] **T-08** Implement `saveEntries(entries)` serialising the array to JSON and writing it to `sheep-ledger-entries` in localStorage.
- [x] **T-09** Implement `addEntry(entry)`, `updateEntry(entry)`, and `deleteEntry(id)` that mutate the in-memory entries array and call `saveEntries` after each change.

---

## Group 3 — Business logic

- [x] **T-10** Implement `subtractBusinessDays(dateStr, days)` that takes a YYYY-MM-DD string and a non-negative integer and returns a YYYY-MM-DD string representing the result of stepping backwards through weekdays only. Zero days returns the input unchanged.
- [x] **T-11** Implement `getLastSafeDate(entry)` that finds the first pending stage, calls `subtractBusinessDays` with its date and lead time, and returns the resulting YYYY-MM-DD string or `null` if no pending stage exists.
- [x] **T-12** Implement `getRiskLevel(entry)` that calls `getLastSafeDate`, compares the result to today, and returns one of the six risk-level strings: `"overdue"`, `"urgent"`, `"watch"`, `"safe"`, `"complete"`, `"missed"`.
- [x] **T-13** Implement `getDaysFromToday(dateStr)` returning an integer (negative = past, 0 = today, positive = future) for use in countdown display.

---

## Group 4 — Rendering

- [x] **T-14** Implement `renderCard(entry)` returning an HTML element representing one entry card, including the risk badge, name, provider, category, countdown line, last safe date, next pending stage, and action buttons (Edit, Delete).
- [x] **T-15** Implement `renderTimeline(stages)` returning the stage-chain element used inside each card: dots + labels + dates coloured by status, with the next pending stage visually highlighted.
- [x] **T-16** Implement `renderLedger(entries)` clearing and re-populating the ledger grid container with cards produced by `renderCard`. Show the appropriate empty-state message when the array is empty.
- [x] **T-17** Implement `applyFilterAndSort(entries, filter, sortAsc)` that filters by risk level string (or passes all through for `"all"`) and sorts ascending or descending by last safe date, with null-last-safe entries sorted to the end.
- [x] **T-18** Render the header: logo/title, Add Entry button, Export button, Import file input (hidden, triggered by a visible Import button), Load Sample Data button.
- [x] **T-19** Render the toolbar: seven filter pills and the sort toggle button, with active-state styling.
- [x] **T-20** Render the footer: live entry count and last-saved timestamp (read from a `lastSaved` value updated by `saveEntries`).

---

## Group 5 — Entry form

- [x] **T-21** Build the modal/panel HTML structure for the entry form with all fields (name, provider, category, notes, stages section) and Save/Cancel buttons.
- [x] **T-22** Implement `openForm(entry | null)` that populates the form with an existing entry's values for edit mode, or clears it for add mode, then shows the modal.
- [x] **T-23** Implement the dynamic stages section: Add Stage button appends a blank stage block; each stage block has Remove, ↑, and ↓ controls that mutate the stage order in the DOM.
- [x] **T-24** Implement form validation: mark required fields that are empty, warn when a `done` stage has a future date, prevent submission if any required field is missing.
- [x] **T-25** Implement form submission: collect field values into an `Entry` object, call `addEntry` or `updateEntry`, close the modal, and re-render the ledger.

---

## Group 6 — User interactions

- [x] **T-26** Wire the Add Entry button to `openForm(null)`.
- [x] **T-27** Wire each card's Edit button to `openForm(entry)` for the corresponding entry.
- [x] **T-28** Wire each card's Delete button to a confirmation dialog, then `deleteEntry(id)` and re-render on confirmation.
- [x] **T-29** Wire filter pills so clicking a pill sets the active filter, re-runs `applyFilterAndSort`, and re-renders.
- [x] **T-30** Wire the sort toggle so clicking it flips `sortAsc`, updates the button label, and re-renders.

---

## Group 7 — Import / Export / Sample data

- [x] **T-31** Implement `exportLedger(entries)` that serialises entries to JSON and triggers a file download named `sheep-ledger-export.json`.
- [x] **T-32** Implement `importLedger(file)` that reads the selected file, parses JSON, validates that it is an array of objects with the required fields, shows an error on failure, and on success confirms with the user before replacing the ledger and re-rendering.
- [x] **T-33** Implement `loadSampleData()` that checks for existing entries, confirms before overwriting, then copies the sample-data array (deep clone, re-generate IDs), saves, and re-renders.

---

## Group 8 — Polish and correctness

- [x] **T-34** Add responsive grid CSS: 3 columns ≥ 1024 px, 2 columns 640–1023 px, 1 column < 640 px.
- [x] **T-35** Add the pulsing-ring animation for the next pending stage dot in the timeline.
- [x] **T-36** Ensure all risk badge colours match the design spec (`#e53e3e`, `#dd6b20`, `#d69e2e`, `#38a169`, `#718096`, `#822727`).
- [x] **T-37** Verify the `subtractBusinessDays` function against the four examples in the design doc and add at least those cases as inline comments or a small self-test block in a comment.
- [x] **T-38** Confirm that `loadEntries` handles corrupt localStorage gracefully (falls back to `[]` and does not throw).
- [x] **T-39** Confirm that the filter + sort pipeline covers the edge cases: all entries complete, all entries overdue, mixed pending/null-safe-date entries.
- [x] **T-40** Final pass: remove any `console.log` debug statements, verify the app works with localStorage cleared, and confirm all six sample entries load with varied risk levels.

---

## Group 9 — QA fix pass (2026-12-03)

- [x] **T-41** Seed the sample ledger automatically on first run: when the `sheep-ledger-entries` key is absent from `localStorage`, load the sample entries (deep clone, re-generated IDs) and persist them, so a first-time visitor sees the dashboard instead of an empty state. A present-but-empty key (user deleted everything) must not reseed, and existing data must never be overwritten.
- [x] **T-42** Make the Urgent sample weekday-stable: change sample-002's next pending stage to deadline `_d(5)` with `leadTimeDays: 2` (and its following stage to `_d(7)`), so the last safe date lands 1–3 days out on every starting weekday. The previous `_d(4)` / 3-business-day combination produced Overdue on Thursday–Saturday starts. Verified with a seven-weekday sweep asserting all six risk levels.
