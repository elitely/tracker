# Upgrade to Life Tracker V - 5.3

## What's new
- The sidebar section **Lists / Projects** is now **Tasks Management**.
- Drag the grip (⠿) beside any list to move it up or down. A blue line shows
  where it will be dropped. On touch devices, drag the grip, not the list name.
  Tap the list name to open its tasks normally.
- Focus a grip with the keyboard and use Up/Down or Home/End.
- The order is saved automatically, works offline, and syncs to the other
  device via the existing cloud synchronization.
- New lists are placed at the end; renaming a list preserves its position.
  Existing list IDs, colors, tasks, recurring schedules and trackers are unchanged.
- See **Workspace → Version history** for changes in every release.

## Upgrade from V - 5.2
1. Export a current JSON backup for safety.
2. Extract this ZIP. In your existing GitHub Pages repository, replace
   index.html, tasks.js, sync.js and sw.js. (The complete web package is also
   included if upgrading from an older release.)
3. Wait for GitHub Pages to deploy. Reopen the app online on both devices,
   and verify that the sidebar says **V - 5.3** before dragging any lists.
4. Reorder a list and let cloud sync finish; then verify the order on mobile.

The explicit taskListOrder field stores ordered list IDs in the existing JSON
snapshot (schema version 3). No SQL migration, Supabase project changes, or
database retention changes are needed. Update both devices before reordering:
older app versions do not preserve this new field. Do not clear browser storage
or reinstall the app. Conflicting independent reorder operations follow the
existing sync review process.

## Validation
Node-based integration tests passed for mouse/touch pointer movement, keyboard
reordering, cancellation, auto-scroll, local save rollback, stale drag guards,
backup normalization, cloud round-trip of list order and independent offline
changes, conflicting reorders, and existing subtask/tracker/sync regressions.
Real browser and physical mobile interaction were not available in this
environment, so verify the drag behavior on your actual devices after updating.
