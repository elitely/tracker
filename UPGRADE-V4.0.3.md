# Life Tracker 4.0.3 — Today / Overdue fix

The previous Today / Overdue filter only checked the due date, so tasks without a due date were excluded even when created or scheduled for today.

The corrected view includes:
- Unfinished tasks with a due date today or earlier.
- Unfinished tasks whose start date is today or earlier, including those with a future deadline.
- Tasks created today with no start or due date.

Completed tasks are excluded. Old undated tasks remain in Collect, their project, or Someday; they are not assigned an artificial overdue deadline. Future-only tasks stay in Upcoming, which now also recognizes future start dates. Tasks already started with a future deadline can legitimately appear in both Today / Overdue and Upcoming. The sidebar count and displayed task list use the same filter. Date-based views update when the device resumes or the local day changes.

This is a filter-only correction: no task dates, tasks, tags, trackers, or storage formats have been changed.

## Update
Back up both devices, replace index.html, tasks.js, sync.js, and sw.js together in the same GitHub Pages repository, wait for deployment, and reopen online. Confirm Version 4.0.3. Do not clear storage or delete existing data files. Use the same version on your computer and phone.

Validation: JavaScript syntax and simulated task view tests passed for due today, overdue, start dates, undated tasks created today, future schedules, completed tasks, project tasks, sidebar counts, board views, and local-day rollover using the Dhaka timezone. Actual device deployment is not verified here.
