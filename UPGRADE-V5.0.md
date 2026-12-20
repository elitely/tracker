# Life Tracker V5.0 — Draggable trackers and subtasks

Life Tracker V5.0 adds manual tracker ordering to V4.2.1, while retaining draggable
subtasks, Supabase cloud sync, Syncthing, local storage, notes and backups.

## Using the new tracker ordering

1. Open the **Trackers** section and select All trackers or any category/type/kind.
2. Press the six-dot grip to the left of the tracker's name.
3. Drag up/down and release at the blue placement line. A long list scrolls while
   you drag near the screen edge.
4. The new order is saved immediately after dropping. No separate Save button is necessary.

Mouse and touch use the same pointer-based interaction. A keyboard user can
focus the grip and press Up/Down to move one position, Home/End to move to the
first/last position, or Escape to cancel an active drag. Clicking the tracker
name still opens details, and the daily measurement circles still work as before.

### Ordering behavior

- Every active tracker can be reordered from All trackers. Type/category,
  kind, and search filtered lists also support reordering. Only the visible
  trackers' relative order changes; filtered-out trackers keep their original slots.
- The Completed list also supports manual ordering; this replaces the previous
  default date-based ordering of completed items with the saved order.
  Archived trackers remain archived; restore them to the tracker grid if you
  want to reposition them.
- All dated measurements, notes, tracker names, IDs, categories and completion
  information remain associated with their original trackers.
- Order is stored in the existing ordered metrics array, not in a new database
  table. It is included in the existing JSON backups, full-table exports and
  cloud sync. Independent offline record changes can be merged. Concurrent
  incompatible order changes on both devices may require conflict review.
- Subtasks retain the V4.2.1 drag handles and their separate Save task behavior.

## Upgrade an existing installation

1. Export a full JSON backup on **both** devices. Ensure both say **Cloud up to date**.
2. Extract this package.
3. If already on **V4.2.1**, replace these three files in your current GitHub Pages
   repository: `index.html`, `sync.js`, and `sw.js`.
4. If on V4.2.0 or an earlier version, deploy all web application files from this
   package together, including `tasks.js` and `cloud-sync.js`. Follow any previous
   upgrade considerations applicable to your version.
5. Wait for GitHub Pages to deploy, close/reopen the existing app online on both
   devices, and verify **Version 5.0** in Workspace and the sidebar.
6. Try reordering a couple of trackers on PC. Check that the new order appears
   on your Android device. Repeat from Android to PC.
7. Confirm the tracked values, notes and completed records are intact.

Use your existing GitHub Pages URL. Do not delete the installed app, clear
site storage, or upload private backups or database credentials to GitHub.

**No Supabase SQL or schema changes are required.** The displayed application
version is now 5.0, but the existing data-schema version remains 3 for compatibility
with your current database, backups and the existing 10-revision retention rule.
Do not rerun the database setup for this upgrade.

For a fresh Supabase setup only, consult UPGRADE-V4.2.0.md.

## Validation

- All external and inline JavaScript passed syntax checks.
- Simulated pointer/drag tests covered mouse and touch-style events, drop markers,
  reordering at intermediate positions, filtered lists, completed trackers, keyboard
  input, long-list autoscroll, cancellation, re-render safety and local-save failure.
- Checked that tracker objects, IDs, private notes and dated measurements are preserved.
- Re-ran subtask drag tests and cloud-sync regression tests; added bidirectional
  tracker-order synchronization and an offline order/measurement merge.
- Existing tasks.js, cloud-sync.js, notes-export.js, settings.js, database setup,
  manifest and icons were retained from V4.2.1 byte-for-byte.
- Real browser rendering and physical touchscreen behavior were not tested
  in this development environment. Verify the first reorder on each actual device.
