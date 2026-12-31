# EvalTrack requirements

## Product goal

Create a web dashboard that records evaluation results and tracks numbers completed during daily operations.

## Required workflows

- Record an evaluation with evaluator name, category, outcome, notes, and completion date.
- Track completed evaluation numbers with daily, weekly, and overall totals.
- Set and monitor a completion target with a clear progress indicator.
- Show summary metrics for completed, pending, passed, failed, and total evaluations.
- Browse recent evaluation activity in a searchable, filterable history view.
- Surface lightweight outcome/status breakdowns for quick operational scanning.

## UX requirements

- The primary record action must be visible from the dashboard.
- The dashboard should be understandable at a glance: progress, key totals, and latest activity appear above the fold on desktop.
- The design should be calm, efficient, and operationally clear, with responsive behavior for smaller screens.
- Add confirmation feedback after a result is recorded or the target is updated.
- Empty states should explain what to do next rather than showing a broken-looking table.

## Data requirements

- Evaluation records are persisted in the managed database.
- Each record has an id, evaluator, category, outcome, notes, completion date, and created timestamp.
- Supported outcomes are `passed`, `failed`, and `pending`.
- The active completion target is persisted and defaults to 40.

## Out of scope

- Multi-user permissions, invitations, exports, and external integrations.
- Complex scheduling or automated notifications.
