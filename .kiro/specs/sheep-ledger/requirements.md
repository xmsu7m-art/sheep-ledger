# Sheep Ledger — Requirements

## Overview

Sheep Ledger is a single-page web app for tracking time-sensitive multi-stage offers: free trials, free VPS allocations, and promotional credits. Each offer moves through a chain of ordered stages (apply → verify → redeem → expire, etc.). Missing any stage by its deadline can forfeit the offer entirely.

---

## User Stories

### Core Ledger Management

**US-01 — Add an entry**
As a user, I want to add a ledger entry with a name, provider, category, and notes so that I can begin tracking an offer.

*Acceptance criteria:*
- Form accepts: name (required), provider (required), category (required, one of: Trial, VPS, Credit, Subscription, Hackathon, API, Other), notes (optional).
- Submitting a valid form appends the entry to the ledger and persists it immediately.
- Submitting with missing required fields shows inline validation feedback and does not save.

**US-02 — Add stages to an entry**
As a user, I want to define an ordered chain of stages for each entry so that I can record every deadline in the sequence.

*Acceptance criteria:*
- Each stage requires: label (required), date in YYYY-MM-DD format (required), status (required, one of: done, pending, missed), and lead time in business days (required, non-negative integer).
- An entry can have one or more stages.
- Stages are ordered; their order can be changed within the entry editor.
- A stage with status `done` cannot have a date in the future (warning, not a hard block).

**US-03 — Edit an entry**
As a user, I want to edit any field of an existing entry and its stages so that I can correct mistakes or update progress.

*Acceptance criteria:*
- All fields editable from the same form used to add entries.
- Editing and saving updates the entry in place and persists the change.
- Cancelling the edit leaves the entry unchanged.

**US-04 — Delete an entry**
As a user, I want to delete a ledger entry so that I can remove offers I no longer need to track.

*Acceptance criteria:*
- Delete action requires a confirmation prompt before removal.
- Confirmed deletion removes the entry from the ledger and from localStorage immediately.

**US-05 — Persist entries across page loads**
As a user, I want my entries to survive a page refresh so that I do not lose tracking data.

*Acceptance criteria:*
- All entries and stages are saved to localStorage on every create, update, and delete.
- On page load the app reads from localStorage and renders the saved state.
- If localStorage is empty the ledger starts empty (no phantom entries).

---

### Risk Computation

**US-06 — See the last safe action date**
As a user, I want the app to calculate the last safe action date for each entry so that I know the latest day I can act without missing a deadline.

*Acceptance criteria:*
- The last safe action date is derived from the next pending stage: take that stage's date and subtract its lead time in business days (Saturday and Sunday do not count).
- If an entry has no pending stages, no last safe date is shown.
- Business-day subtraction counts backwards through weekdays only; it never lands on a Saturday or Sunday.

**US-07 — See risk level badges**
As a user, I want each entry to display a color-coded risk badge so that I can assess urgency at a glance.

*Acceptance criteria:*
- Risk levels and their colors:
  - **Overdue** (red): last safe date is strictly before today.
  - **Urgent** (orange): last safe date is today or within the next 3 calendar days (0–3 days away).
  - **Watch** (yellow): last safe date is 4–7 calendar days from today.
  - **Safe** (green): last safe date is more than 7 calendar days away.
  - **Complete** (grey): all stages are done and none are missed.
  - **Missed** (dark red / maroon): no pending stages remain and at least one stage has status missed.
- Badge color updates automatically when today's date changes (recalculated on each page load and each render).

---

### Dashboard and Navigation

**US-08 — View countdown cards**
As a user, I want to see all entries as cards showing the countdown to the last safe action date so that I can prioritize my attention.

*Acceptance criteria:*
- Each card shows: entry name, provider, category, risk badge, days until last safe date (or "overdue by N days"), next pending stage label and date, and a summary stage-chain timeline.
- Cards with no pending stages display their completion or missed status instead of a countdown.

**US-09 — View stage timeline per entry**
As a user, I want to expand or view a timeline of all stages for an entry so that I can see the full chain at a glance.

*Acceptance criteria:*
- Each entry exposes a timeline showing all stages in order.
- Each stage in the timeline shows its label, date, status indicator (done / pending / missed), and lead time.
- The next pending stage is visually highlighted.

**US-10 — Sort entries by last safe action date**
As a user, I want to sort the ledger by last safe action date so that the most urgent entries appear first.

*Acceptance criteria:*
- Default sort order is ascending by last safe date (most urgent first).
- Entries with no pending stages sort after all entries that have one.
- A sort control lets the user toggle between ascending and descending.

**US-11 — Filter entries by risk level**
As a user, I want to filter the ledger to show only entries of a given risk level so that I can focus on a specific urgency tier.

*Acceptance criteria:*
- Filter controls cover: All, Overdue, Urgent, Watch, Safe, Complete, Missed.
- Selecting a filter hides entries that do not match; "All" shows every entry.
- Active filter is visually indicated.

---

### Data Import / Export

**US-12 — Export ledger to JSON**
As a user, I want to export all entries as a JSON file so that I can back up or share my data.

*Acceptance criteria:*
- Clicking Export downloads a file named `sheep-ledger-export.json`.
- The file contains a JSON array of all entries in the full data model format.
- An empty ledger exports as an empty array.

**US-13 — Import ledger from JSON**
As a user, I want to import entries from a JSON file so that I can restore a backup or load data from another device.

*Acceptance criteria:*
- Importing a valid JSON file replaces the current ledger with the imported entries.
- The app validates the imported data and shows an error message if the file is malformed or the schema does not match.
- Before replacing, the app confirms with the user that the current ledger will be overwritten.

---

### Sample Data

**US-14 — Load sample data**
As a user, I want to load a set of realistic sample entries so that I can explore the app without manually entering data.

*Acceptance criteria:*
- A "Load Sample Data" action is available from the UI.
- It loads exactly 6 entries: a cloud trial credit, a free VPS runtime, a promo credit code, a hackathon submission, a subscription trial, and an API credit.
- Each sample entry has at least 3 stages with realistic dates and varied risk levels.
- Loading sample data confirms before overwriting any existing entries.
