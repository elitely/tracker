# Upgrade to Life Tracker V - 5.6

## Recurring subtask progress

Previously, the recurring task generators explicitly reset every subtask
checkbox to unchecked. This release fixes that behavior.

- Complete one or more subtasks, save the main task, and mark it completed.
  The next generated main task starts as To do, but the checklist retains
  its checked and unchecked items.
- The fix applies to daily, weekly, monthly, yearly and custom recurrence
  (Keep every copy, Skip missed dates and Wait until completed).
- Some custom recurrence rules create a future task before today's task is
  completed. When today's main task is marked complete, the app carries
  checked marks to matching subtask IDs in already-generated later
  unfinished copies. Their independently checked items, edited text,
  notes, row order and other task fields are preserved.
- A recurring template retains its carried progress. An intentional check
  or uncheck in the editor changes the template for newly generated copies.
  Progress already checked in existing later copies is not cleared by
  completing an earlier copy. A manually duplicated task remains a new
  independent task with unchecked subtasks.
- A completed task's historical checklist is never rewritten. An existing
  unchecked copy caused by an older release is not globally repaired on
  upgrade: re-check the relevant items in the current copy once. Progress
  then carries forward at completion. This avoids overriding intentional
  unchecked items in existing records.

## Upgrade from V - 5.5

1. Export a JSON backup for safety.
2. Extract this ZIP and replace **index.html, tasks.js, sync.js, sw.js** in
   your existing GitHub Pages repository.
3. Wait for deployment and reopen the same app URL online on PC and phone.
   Confirm the sidebar displays V - 5.6.
4. Tick a subtask, save the task, complete the main task, then open the next
   occurrence and verify the tick is still present.

No database migration, new Supabase setup, reinstall, or data import is needed.
Keep the same app URL and existing browser storage. All task records, notes,
trackers, schedules and settings are preserved. Update both devices before
using recurrence to avoid the older application's reset behavior.

## Validation

The actual task controller and editor-save handlers passed simulated DOM
integration tests for all four standard repeats and all three custom policies,
including checkbox and status-editor completion, pre-generated occurrences,
cumulative checklist progress, manually unchecked items in new copies, IDs,
order, independent edits and completed history, reload, and duplicate task
behavior. Existing cloud-sync, reorder, today-completion and upcoming-period
regressions also passed. Actual desktop/mobile visual interaction and live
deployment have not been verified.
