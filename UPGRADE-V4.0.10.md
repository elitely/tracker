# Life Tracker V4.0.10 — Correct Today / Overdue filtering

An undated task is no longer placed in Today / Overdue simply because it was created today. Only unfinished tasks with an explicitly scheduled start date or due date of today or earlier are included. Completed tasks and unscheduled tasks are excluded. An undated task still appears in its normal Collect or project view, and All Tasks. The sidebar count and task list use the same predicate. Future dates remain eligible for Upcoming.

No task data is modified by the correction. The earlier sidebar state persistence, zoom and appearance settings remain intact.

## Upgrade
Back up your data, upload index.html, tasks.js, settings.js, sync.js and sw.js to the existing GitHub Pages repository, then reopen online after deployment. Confirm Version 4.0.10. Do not clear site storage.

Validation: JavaScript syntax, simulated Today / Overdue list/count/board, blank/invalid/future/start/due/completed date combinations, and sidebar state persistence tests passed. Actual desktop/Android deployment not verified.
