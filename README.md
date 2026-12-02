# Sheep Ledger 🐑

Track free trials and promo credits before their deadline chains expire on you.

## The problem

Signing up for a free tier is easy. Actually keeping it is not. Most offers require several sequential steps — create account, verify email, redeem code, deploy a resource, cancel before billing — each with its own cut-off date. Forget one and the offer disappears. Sheep Ledger keeps every deadline chain visible so you always know the last day you can safely start acting.

## Key features

- **Last safe action date** — works backwards from the next pending deadline, subtracts the required lead time in business days, and surfaces the latest date you can begin and still hit the deadline.
- **Risk badges** — Overdue, Urgent, Watch, Safe, Complete, Missed. Cards sort by urgency by default.
- **Stage timeline** — a compact horizontal chain per entry showing every step and its status (done / pending / missed). The next pending stage pulses.
- **Filter pills** — focus on a single risk tier with one click.
- **Add / Edit / Delete** — full entry management with inline validation.
- **Import / Export** — back up your ledger to JSON or restore it on another machine.
- **Sample data** — six realistic entries that cover every risk level, so you can explore the app without typing anything.
- **Local-first** — all data lives in `localStorage`. No server, no account, no network calls.

## How the last-safe-action-date algorithm works

1. Find the first stage in the entry's stage chain where `status === "pending"`. Call it the *target stage*.
2. Take its `date` (the hard deadline) and subtract `leadTimeDays` **business days** (Monday–Friday only, skipping weekends) by stepping backwards one calendar day at a time, counting only weekdays.
3. The result is the last safe action date — the latest calendar date on which you can start and still meet the deadline.

If `leadTimeDays` is 0 the last safe date equals the deadline itself. If no pending stage exists (all done or missed), no last safe date is shown.

**Example:** a stage deadline of Monday 2025-08-04 with a lead time of 2 business days → last safe date is Thursday 2025-07-31 (stepping back over Friday the 1st and Thursday the 31st).

Risk is then derived by comparing the last safe date to today:

| Condition | Risk |
|---|---|
| Last safe date before today | Overdue |
| 0–3 days away | Urgent |
| 4–7 days away | Watch |
| 8+ days away | Safe |
| All stages done, none missed | Complete |
| No pending stages, at least one missed | Missed |

## How to run

Open `index.html` in any modern browser — no install, no build step, no server required.

```
open index.html          # macOS
xdg-open index.html      # Linux
start index.html         # Windows
```

Or serve it over GitHub Pages by pushing the repo root and enabling Pages in the repository settings.

## How Kiro was used

Sheep Ledger was built with a spec-driven workflow inside [Kiro](https://kiro.dev):

1. **Requirements** (`.kiro/specs/sheep-ledger/requirements.md`) — 14 user stories covering ledger management, risk computation, the dashboard, and import/export.
2. **Design** (`.kiro/specs/sheep-ledger/design.md`) — data model, the last-safe-date algorithm with four worked examples, risk-level definitions, UI layout, and responsive breakpoints.
3. **Tasks** (`.kiro/specs/sheep-ledger/tasks.md`) — 40 implementation tasks in eight dependency-ordered groups, from scaffold through polish.
4. **Steering files** (`.kiro/steering/`) — `product.md`, `tech.md`, and `structure.md` constrained every agent response: local-first, no build step, vanilla JS, BEM-lite CSS, specific file responsibilities and naming conventions.

Kiro's agent worked through the task list in order, with the steering files keeping each change consistent with the architecture and conventions defined up front.

## Tech stack

- HTML5 — single `index.html`, semantic elements throughout
- CSS3 — custom properties for every colour, spacing, and radius; no preprocessor
- Vanilla JavaScript (ES2020) — `app.js` for all logic, `sample-data.js` for fixtures
- `localStorage` for persistence — no backend, no dependencies

## License

MIT

