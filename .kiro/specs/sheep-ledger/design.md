# Sheep Ledger — Design

## Data Model

### Entry

```
{
  id:        string,          // UUID v4, assigned at creation
  name:      string,          // display name, required
  provider:  string,          // e.g. "AWS", "DigitalOcean", required
  category:  string,          // one of the allowed category values (see below)
  notes:     string,          // optional free text
  stages:    Stage[]          // ordered array, at least one element
}
```

**Allowed categories:** `Trial` | `VPS` | `Credit` | `Subscription` | `Hackathon` | `API` | `Other`

---

### Stage

```
{
  id:          string,        // UUID v4, assigned at creation
  label:       string,        // e.g. "Apply", "Verify email", "Redeem code"
  date:        string,        // ISO date YYYY-MM-DD — the stage's hard deadline
  status:      string,        // one of: "done" | "pending" | "missed"
  leadTimeDays: number        // non-negative integer — business days of lead time needed
}
```

A typical stage chain looks like:

```
Apply (pending, leadTime 2) → Verify (pending, leadTime 1) → Redeem code (pending, leadTime 3) → Expire (pending, leadTime 0)
```

Stages are stored in order; `stages[0]` is the first action required.

---

### localStorage Schema

**Key:** `sheep-ledger-entries`  
**Value:** JSON-serialised `Entry[]`

```json
[
  {
    "id": "...",
    "name": "AWS Free Tier",
    "provider": "Amazon",
    "category": "Trial",
    "notes": "",
    "stages": [
      { "id": "...", "label": "Sign up",     "date": "2025-08-01", "status": "done",    "leadTimeDays": 2 },
      { "id": "...", "label": "Verify card", "date": "2025-08-10", "status": "pending", "leadTimeDays": 3 },
      { "id": "...", "label": "Expire",      "date": "2025-11-01", "status": "pending", "leadTimeDays": 7 }
    ]
  }
]
```

The app reads this key on startup, writes it on every mutating operation (add, edit, delete, import), and clears it only on explicit user action (import or confirmed overwrite). No other keys are used.

---

## Last Safe Action Date Algorithm

**Definition:** Given an entry, the last safe action date is the latest calendar date on which a user can begin acting and still complete the next pending stage before its deadline.

**Algorithm:**

1. Find the first stage in `stages[]` where `status === "pending"`. Call it *target*.
2. If no such stage exists, return `null` (entry has no pending work).
3. Parse *target.date* as a local calendar date.
4. Subtract *target.leadTimeDays* business days (Mon–Fri) from that date:
   - Start with `remaining = leadTimeDays`.
   - Step backwards one calendar day at a time.
   - Each day that is a weekday (Monday–Friday) decrements `remaining` by 1.
   - Saturdays and Sundays are skipped without decrementing.
   - Stop when `remaining === 0`, or immediately if `leadTimeDays === 0`.
5. Return the resulting date as the last safe action date.

**Examples:**

| Stage date  | Lead time | Last safe date | Notes                        |
|-------------|-----------|----------------|------------------------------|
| 2025-08-04 (Mon) | 2 bd | 2025-07-31 (Thu) | steps back over Fri, Thu     |
| 2025-08-11 (Mon) | 1 bd | 2025-08-08 (Fri) | crosses weekend backward     |
| 2025-08-01 (Fri) | 0 bd | 2025-08-01 (Fri) | no subtraction needed        |
| 2025-08-04 (Mon) | 5 bd | 2025-07-28 (Mon) | 5 weekdays back              |

**Implementation notes:**
- "Today" is always computed from `new Date()` in local time and normalised to midnight for comparisons.
- Dates are compared as strings (`YYYY-MM-DD`) or as UTC-midnight `Date` objects to avoid timezone shifts.
- Lead time 0 means the last safe date equals the stage deadline itself.

---

## Risk Levels

Risk is computed from the last safe action date and the entry's stage statuses. "Today" means the current local date at midnight.

| Risk level | Badge colour        | Condition                                                                 |
|------------|---------------------|---------------------------------------------------------------------------|
| Overdue    | Red `#e53e3e`       | Last safe date exists and is strictly before today                        |
| Urgent     | Orange `#dd6b20`    | Last safe date exists and is 0–3 calendar days from today (inclusive)     |
| Watch      | Yellow `#d69e2e`    | Last safe date exists and is 4–7 calendar days from today (inclusive)     |
| Safe       | Green `#38a169`     | Last safe date exists and is 8+ calendar days from today                  |
| Complete   | Grey `#718096`      | No pending stages, no missed stages (all stages are `done`)               |
| Missed     | Dark red `#822727`  | No pending stages, at least one stage has status `missed`                 |

"Days from today" is `lastSafeDate - today` measured in whole calendar days (not business days).

---

## UI Layout

### Overall page structure

```
┌──────────────────────────────────────────────────────┐
│  HEADER: logo · title · "Add Entry" button · Export · Import · Load Sample │
├──────────────────────────────────────────────────────┤
│  TOOLBAR: filter pills (All Overdue Urgent Watch Safe Complete Missed)      │
│           sort control (↑↓ Last safe date)                                  │
├──────────────────────────────────────────────────────┤
│  LEDGER GRID (responsive cards)                                             │
│  ┌────────────────────┐  ┌────────────────────┐                            │
│  │ ENTRY CARD         │  │ ENTRY CARD         │                            │
│  │ [Risk badge] Name  │  │ [Risk badge] Name  │                            │
│  │ Provider · Category│  │ Provider · Category│                            │
│  │ ⏱ N days / overdue │  │ ...                │                            │
│  │ Next: stage label  │  │                    │                            │
│  │ [stage timeline]   │  │                    │                            │
│  │ [Edit] [Delete]    │  │ [Edit] [Delete]    │                            │
│  └────────────────────┘  └────────────────────┘                            │
├──────────────────────────────────────────────────────┤
│  FOOTER: entry count · last saved timestamp                                 │
└──────────────────────────────────────────────────────┘
```

### Entry card anatomy

- **Risk badge** — coloured pill showing risk level text (Overdue / Urgent / Watch / Safe / Complete / Missed).
- **Name** — prominent heading.
- **Provider · Category** — secondary line in muted text.
- **Countdown** — "Act within N days" or "Overdue by N days" or "No pending stages".
- **Last safe date** — explicit calendar date in small text below countdown.
- **Next pending stage** — label + deadline date, highlighted.
- **Stage timeline** — compact horizontal chain: each stage is a dot + label + date, coloured by status (done=green, pending=blue, missed=red). The next pending stage gets a pulsing ring.
- **Action row** — Edit button, Delete button (icon + text).

### Entry form (modal / panel)

Fields in order:
1. Name (text input)
2. Provider (text input)
3. Category (select)
4. Notes (textarea)
5. Stages section — repeating block per stage:
   - Label (text input)
   - Date (date input, YYYY-MM-DD)
   - Status (select: done / pending / missed)
   - Lead time in business days (number input, min 0)
   - [Remove stage] button
   - [↑] [↓] reorder buttons
6. [Add stage] button
7. [Save] [Cancel] buttons

Validation feedback appears inline beneath each field. The form does not submit if required fields are missing.

### Filter toolbar

Seven pills, only one active at a time. Clicking an already-active pill deselects it (reverts to All). Active pill matches the colour of its risk level. "All" is always grey.

### Sort control

A single labelled button: "Last safe date ↑" / "Last safe date ↓". Clicking it toggles ascending/descending. Default is ascending (most urgent first).

### Empty states

- No entries at all: centred illustration area with "No entries yet — add one or load sample data."
- Filter returns no matches: "No entries match the selected filter."

### Responsive breakpoints

- ≥ 1024 px: 3-column card grid.
- 640–1023 px: 2-column card grid.
- < 640 px: single-column stack.
