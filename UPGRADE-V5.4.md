# Upgrade to Life Tracker V - 5.4

## What's new

### Completed today
- Mark any task completed, by its checkbox or by saving its status as Completed.
  It appears immediately in **Today / Overdue → Completed today**, even if it
  was not originally scheduled for today.
- The third Board-view lane and a separate section in List view show these
  completions. You can reopen a task by clicking its checked box.
- During the same local calendar day, the task is not listed in the sidebar's
  **Completed** (or **Completed Tasks**) view. After midnight it appears there
  automatically. The view refreshes on launch, focus, return from a background
  tab, and at the regular 30-second check while open.
- Existing completed records without a completion date remain in the archive.
  Recurring tasks still create their next copies as before. The actual task
  record is not moved or duplicated at midnight.

### Next 3 Months
- The old **Upcoming** category is now **Next 3 Months**. An existing stored
  Upcoming label is updated too; the saved sidebar order and unrelated
  customized labels are preserved.
- A task must be unfinished and have a start date or due date strictly after
  today and on or before the date three calendar months from today.
  For example, December 25 through March 25 excludes December 25 itself
  and includes March 25. January 31 through April 30 clamps to month-end.
- A task that has started but has a deadline within the window can appear in
  both Today / Overdue and Next 3 Months, as in the prior date filters.
- Undated, completed, and wholly out-of-window tasks are not shown there.

## Upgrade from V - 5.3
1. Export a current JSON backup for safety.
2. Extract this ZIP and replace these four files in the **existing** GitHub
   Pages repository: index.html, tasks.js, sync.js, sw.js.
3. Wait for GitHub Pages to finish deploying, open the same app URL online,
   and refresh/reopen it on PC and mobile until the sidebar shows V - 5.4.
4. Check today's completed task lane and the new date filter.

Update both devices to the same version. No new Supabase setup, schema migration,
or data import is required. Do not clear browser storage, uninstall, or change
the app URL: the existing database and local records use the same format and
storage keys.

## Validation
Node integration tests passed using the actual task controller, date functions,
backup normalization, completion and reopen handlers, recurring tasks, rendering
and view counts. Tested the midnight refresh/resume, month-end boundaries,
legacy labels, filters and preserved records. Prior simulated cloud-sync, list,
subtask and tracker reorder tests also passed. Actual desktop/phone visual
rendering and live deployment have not been verified; a working local browser
was unavailable.
