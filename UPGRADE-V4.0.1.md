# Life Tracker 4.0.1 — Compact task interface

- Removed the task summary (Open, Due/overdue, Completed) cards and Quick Add row. New task, search, priority filter, sorting, and board/list views remain.
- The top task sidebar contains Collect (formerly Inbox), Today / Overdue, Upcoming, and Completed Tasks.
- Click the three-dot button beside a category to edit its display name and position. Save category to apply. Reset name restores the default label when saved. On desktop, drag the left grip to reorder; on touch devices, use the Position selector.
- The original filters are unchanged: Collect shows open unassigned tasks, Today/Overdue shows open tasks due today or earlier, Upcoming shows open tasks with future deadlines, Completed Tasks shows completed tasks.
- All tasks, Someday, and In progress remain accessible under the collapsed Other views section below Lists / Projects.
- Category preferences are saved in the full JSON backup and included in Syncthing revisions. Existing tasks, tracker data, projects, notes, dates, and folder settings are preserved.

## Upgrade
1. Export a full JSON backup on each device.
2. Pause Syncthing transfers and stop editing on the other device during the update.
3. Extract the update ZIP. Replace index.html, tasks.js, sync.js, and sw.js in the same GitHub Pages repository root.
4. Wait for deployment, reopen online on both devices, and confirm Version 4.0.1. Do not clear site storage, uninstall, unlink the folder, or delete revision files.
5. Resume Syncthing once both devices are updated. Rename or reorder categories afterward.

Validation: JavaScript syntax, simulated task navigation, old-data migration, persisted rename/reorder, simulated drag, preserved filter semantics, and merging sidebar settings with independent task edits passed. Actual mobile rendering, native touch interaction and live Syncthing transfer need verification on the user's devices.
