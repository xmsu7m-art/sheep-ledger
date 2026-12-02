# Product Steering — Sheep Ledger

## What this product is

Sheep Ledger is a single-page web app for tracking time-sensitive multi-stage offers: free trials, free VPS allocations, and promotional credits. The core problem it solves is deadline-chain blindness — a user signs up for an offer but forgets that redeeming it requires three sequential steps, each with its own cut-off date.

## Who uses it

A technically literate individual (developer, hobbyist, power user) who accumulates cloud free-tier accounts, promo credits, and trial subscriptions and wants a lightweight local tool to avoid missing them.

## Core value proposition

Given a chain of ordered stages (apply → verify → code issued → redeem → expire), the app works backwards from the next pending deadline, subtracts the required lead time in business days, and surfaces the **last safe action date**: the latest day the user can start acting and still hit the deadline. Everything in the UI is organised around this number.

## Supported offer types

- **Trial** — time-limited free access to a paid service
- **VPS** — free compute allocation with a runtime deadline
- **Credit** — promotional spending credit with an expiry
- **Subscription** — trial period that auto-converts to paid
- **Hackathon** — submission deadline chains
- **API** — free-tier API quota or trial key
- **Other** — catch-all

## Risk tiers (user-facing language)

| Label    | Meaning in plain language                         |
|----------|---------------------------------------------------|
| Overdue  | You missed the last safe day — act immediately    |
| Urgent   | Act within the next 3 days                        |
| Watch    | Act this week (4–7 days)                          |
| Safe     | More than a week away                             |
| Complete | All stages finished successfully                  |
| Missed   | A deadline was missed and the offer is likely lost|

## Out of scope (do not add)

- Server-side storage, user accounts, or sync.
- Notifications or reminders (browser or email).
- Calendar integration.
- Sharing or collaboration features.
- Automatic detection or scraping of offers.
- Any form of payment or subscription inside the app itself.

## Design principles

1. **Local-first.** All data lives in the user's browser. No network calls beyond loading the page itself.
2. **No build step.** The app must run by opening `index.html` in a browser — no npm, no bundler.
3. **Urgency is the primary axis.** Default view sorts by last safe action date ascending. Everything else is secondary.
4. **Minimal but complete.** Add what the requirements ask for; do not add speculative features.
