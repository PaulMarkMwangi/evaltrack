# EvalTrack architecture

## Design direction

Three styles considered:

- **Field notebook / operations console** — a calm, tactile workbench with warm paper neutrals and ink-green navigation. Probability 0.06.
- **Precision control room** — a cool dark dashboard with dense telemetry and bright status lights. Probability 0.05.
- **Editorial scorecard** — a bright, typographic report with large numbers and modular cards. Probability 0.04.

Chosen: **Field notebook / operations console**.

### Design Movement

Contemporary editorial operations UI: the clarity of a printed scorecard combined with the responsiveness of a modern internal tool.

### Core Principles

1. Make the next operational action obvious: the primary “Record evaluation” action is always close to the current context.
2. Use large, legible numbers for progress and smaller labels for context.
3. Keep status colors semantic and restrained: green for passed, amber for pending, coral for failed/attention.
4. Favor calm spacing, thin rules, and tactile surfaces over glossy decoration.

### Color Philosophy

The workspace uses a soft bone background so the interface feels like a well-kept field notebook, with deep ink-green navigation for focus. Coral is the signature action color: warm, energetic, and reserved for recording or attention states. Muted sage and sand support the scan without competing with the numbers.

### Layout Paradigm

A persistent left rail anchors the operator, while the main canvas is an asymmetric scorecard: the progress chart has visual priority, the status mix sits beside it, and the activity log forms the lower operational ledger. On mobile the rail becomes a top strip and the scorecard stacks vertically.

### Signature Elements

- A coral “record” button with a small plus mark, visually distinct from passive navigation.
- A progress ring built from a thin sage track and coral completion arc.
- Compact status pills with a left color marker, echoing a physical evaluation ledger.

### Interaction Philosophy

Interactions should feel reversible and quick. The entry form uses clear defaults, validates only what is necessary, and closes with a confirmation toast. Search and outcome filters update the ledger immediately. The dashboard exposes enough context to make a decision without opening a second page.

### Animation

Use short 180–240ms ease-out transitions for panels, buttons, and progress changes. Avoid continuous motion. The progress ring animates once on load and after a new evaluation is recorded; table rows fade in only when the filter result changes.

### Typography System

Use a system sans stack for operational labels and body copy, with a slightly warmer serif display face for high-level page titles if available. In implementation, `Georgia` is used for the title accent and `Inter`-like system sans for the rest. Numeric metrics use tabular numerals and a medium-to-bold weight.

### Brand Essence

EvalTrack is a calm operational scorecard for teams who need to record work and know where they stand without wrestling with a spreadsheet. Personality: grounded, clear, quietly confident.

### Brand Voice

Headlines and labels are direct, specific, and reassuring. CTAs describe the action rather than hype it.

- “Keep the queue moving.”
- “Record the result and keep your totals current.”

### Wordmark & Logo

The mark is a compact outlined check inside a rounded square, paired with a two-weight wordmark: “Eval” in ink and “Track” in coral. In the app, the mark is drawn with CSS rather than a generic text-only logo.

### Signature Brand Color

**Track Coral** `#E9775B` — warm, legible, and ownable without feeling like an alert red.

## System architecture

- **Frontend:** React + Vite + Tailwind utilities, with tRPC React Query for data access.
- **Backend:** Express + tRPC procedures in `server/routers.ts`.
- **Persistence:** Managed MySQL through Drizzle ORM. `evaluations` stores each result; `trackerSettings` stores the active target.
- **Routes:** `/` dashboard and `/history` full evaluation ledger. `/manus-routes.json` documents both app routes.
- **Data contract:** `evaluation.list`, `evaluation.overview`, `evaluation.create`, and `evaluation.updateTarget` are public procedures for this internal, no-login-first workflow.
- **Validation:** Zod input schemas guard create/filter inputs; UI performs lightweight required-field validation.

## Business logic

- `completed` counts evaluations with a non-pending outcome.
- `passed` and `failed` are explicit outcomes; `pending` remains in the queue.
- Daily and weekly totals are computed from `completedAt` in server time.
- Target progress is `min(completed / target, 1)` and defaults to 40.
- New records default to the current date and `pending` outcome so operators can quickly save a result and refine it.
