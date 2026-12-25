# Upgrade to Life Tracker V - 5.5

## Upcoming planning horizons

The sidebar's **Next 3 Months** view is now **Upcoming** again. Its Board
view replaces the three status lanes with these date-based lanes. In List
view, the same three groups appear one below the other.

| Group | Range, relative to today |
| --- | --- |
| Next 3 Months | Tomorrow through today + 3 calendar months, inclusive |
| Next 6 Months | The following day through today + 6 calendar months, inclusive |
| Next 1 Year | The following day through today + 12 calendar months, inclusive |

- Each unfinished task is placed in only one group, using its earliest
  valid future start or due date. Tasks with a start date in the past or
  today can still appear in Upcoming if their due date is in the future.
- Both To do and In progress tasks can appear in any date group. Their original
  statuses are unchanged. Completed tasks, tasks without a valid future
  date, and tasks entirely beyond one year are excluded.
- Date ranges use local calendar days and clamp to the last day of the target
  month (for example, January 31 + 3 months = April 30; February 29 + 12
  months = February 28 when the next year is not a leap year).
- The date range, count and matching tasks are shown in every group. The
  sidebar count reflects all eligible tasks across the three groups.
  Search, priority filtering, sorting, editing and completion still work.
- Groups refresh on launch, focus, return to the app and the regular 30-second
  day check. A task can move into a nearer group without any changes to its
  saved dates or status.
- Today / Overdue retains the V5.4 Completed today section in List and Board
  views. Tasks completed today will enter the sidebar Completed archive
  after the local day changes. Other task boards retain their status lanes.

## Upgrade from V - 5.3 or V - 5.4

1. Export a JSON backup for safety.
2. Extract this package and replace **index.html, tasks.js, sync.js, sw.js**
   in the existing GitHub Pages repository.
3. Wait for deployment, then refresh/reopen the same app URL on both PC and
   phone until the sidebar displays V - 5.5.
4. Open Upcoming and switch to Board view to see the three columns.

Existing records, list IDs, ordering, notes, subtasks, tracker history,
recurrence settings, Supabase configuration and offline storage keys are
preserved. The V5.4 label Next 3 Months migrates to Upcoming; other custom
view labels and their order are retained. No database migration or new
Supabase setup is needed. Do not clear browser storage or change the app URL.

## Validation

The simulated app controller integration tests cover all three date ranges,
exact boundaries, month-end/leap-year limits, no duplicates, future start
dates and deadlines, status-independent grouping, priority/search filters,
completion from a date lane, day rollover and previous completion/archive
behavior. Existing cloud synchronization and reorder regression tests passed.
Real desktop/mobile visual rendering and deployment were not verified because
a working local browser was unavailable.
