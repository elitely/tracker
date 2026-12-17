# Life Tracker V4.1.1 — Default Today / Overdue view

On startup or refresh, Tasks opens directly in Today / Overdue instead of Collect. The existing date filter continues to exclude tasks with no scheduled dates. The existing New task behavior is unchanged: when creating a task in Today / Overdue the due date is prefilled with today, and it can be cleared or edited.

All other behavior, including custom recurring tasks, sidebar preference persistence, zoom, appearance and Syncthing, is unchanged.

## Upgrade
Export a full JSON backup, then upload index.html, tasks.js, settings.js, sync.js and sw.js to the same GitHub Pages repository. Reopen online after deployment and verify Version 4.1.1, without clearing site storage. Upgrade both devices before using custom recurrence.

Validation: simulated startup, filter, active navigation, task creation defaults and Collect navigation passed. Actual device deployment not verified.
