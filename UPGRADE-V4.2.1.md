# Life Tracker V4.2.1 — Draggable subtasks

This patch adds subtask ordering to the existing V4.2.0 Cloud Sync Edition.
Your existing data, database, user account, sign-in session, offline storage,
cloud revision retention policy, backups and exported data formats are unchanged.

## What's new

- In Task Details and New Task, use the six-dot grip at the left of a subtask.
- Press or touch the grip, drag up/down and release at the blue placement line.
- The dialog scrolls when dragging near its top/bottom edge, for long lists.
- A focused grip can be moved with Up/Down arrow keys, or Home/End for the first/last position.
- Use Escape to cancel a drag. Releasing outside the window or losing pointer capture also cancels.
- The ordering remains part of the draft until **Save task** is clicked. Canceling the Task Details window discards the draft just as before.
- Existing subtask IDs, title edits, completion checks, and notes are preserved. Add and remove controls work as before.
- Task exports include the displayed subtask order, including the current draft when exporting MD/TXT from Task Details.
- After saving, the order synchronizes with Supabase and is included in backups and the existing optional folder sync. Concurrent conflicting edits to the same subtask array continue to require explicit conflict review.
- Minor defensive cloud fix: received nested objects are cloned before the local app edits them, protecting the cached sync baseline.

## Upgrade from V4.2.0

1. Export a separate complete JSON backup from both devices and verify **Cloud up to date**.
2. Extract this ZIP into a private working folder.
3. Replace these five web files in the same path of your existing GitHub Pages repository:
   - index.html
   - tasks.js
   - sync.js
   - cloud-sync.js
   - sw.js

   This is a complete package, so uploading all its web application files together is also fine.
   Do not upload private backups, passwords, tokens or project data.
4. Wait for GitHub Pages to deploy. Close and reopen the website/PWA on both devices while online.
5. Verify Version 4.2.1 in Workspace. Do not clear site storage or uninstall your existing app.
6. Open a task with several subtasks. Drag one to a different position, save, wait until Cloud up to date and check the new order on your other device.

**There is no database migration.** Do not rerun Supabase setup or alter your
existing database or 10-revision cleanup rule for this patch. Both the existing cloud
authentication state and folder configuration are retained. If setting up a brand-new
Supabase project instead, follow the detailed V4.2.0 setup guide.

## Validation

- JavaScript syntax checked (all external and inline scripts).
- Simulated mouse and touch pointer events, before/after placement, middle-list insertion,
  long-list scrolling, keyboard moves, Escape/cancel/outside release, and unchanged-row detection.
- Verified preserving existing row IDs, unsaved text and checkboxes, and serializing the new order
  for task save and draft export.
- Re-ran the V4.2.0 simulated cloud tests, including a PC-to-phone and phone-to-PC subtask reorder and nested-edit baseline isolation.
- No live browser rendering or direct testing on a physical PC/Android device was possible
  in this environment; a real test after deployment is recommended.
