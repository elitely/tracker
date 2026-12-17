# Life Tracker V4.1.0 — Custom recurring tasks

In Task Details, choose Repeat → Custom… . Set the interval (1–999), unit (days, weeks, months, years), weekdays for weeks, schedule start and optional inclusive end date. The editor previews up to five upcoming dates.

- Keep every copy: create each scheduled occurrence even if prior copies remain open; one upcoming copy is visible in Upcoming.
- Skip missed dates: skip ungenerated dates earlier than today; existing copies remain, and one upcoming copy is kept.
- Wait until completed: keep only one pending occurrence at a time; the next date follows the calendar schedule and skips missed dates after completion.
- Monthly/yearly schedules use the original anchor day, clamped to the last day of shorter months, including leap years. Weekly intervals are anchored to the Monday-start week containing the start date.
- On the first custom save, the task is assigned its first recurrence due date, and its ordinary start date is cleared. Schedule start is the anchor. New generated copies have separate task completion states and reset subtasks. Existing copies remain when you edit a schedule; updated rules/templates apply to subsequent generation. Choose Repeat: None and confirm to stop the entire schedule without deleting existing copies. Deleting one copy does not stop the series.
- Preset daily/weekly/monthly/yearly repeats retain their original repeat-after-completion behavior.
- Copies are generated when the app is open, resumed, or reopened; the PWA does not run a background scheduling service when closed. Very old schedules are processed in batches of up to 366 dates each pass.

Recurring rules and generation progress are included in full JSON backups, task JSON export and Syncthing data, with stable occurrence IDs. If simultaneous offline changes conflict, the existing sync conflict review applies.

## Upgrade
Before uploading, export full JSON backups on both devices and pause synchronization. Update index.html, tasks.js, settings.js, sync.js and sw.js together in the existing GitHub Pages repository. Reopen online and check Version 4.1.0 on both computer and Android before using custom recurrence or resuming Syncthing. Older versions do not preserve the new series registry. Do not clear site storage.

## Validation
JavaScript syntax and simulated recurrence tests passed for intervals, selected weekdays, month-end, leap-year dates, inclusive ends, policies, idempotent generation, deletion, stopping a series, schedule edits, and legacy repeat behavior. Actual browser/Android rendering and live two-device sync are not verified.
