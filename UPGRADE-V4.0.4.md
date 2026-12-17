# Life Tracker V4.0.4 — Task navigation and Settings

## Changes
- The first Tasks sidebar section contains All Tasks, Collect, Today / Overdue, Upcoming, and Completed Tasks. All five can be dragged into a different order, or renamed and repositioned with their three-dot menus. Previous customized names and relative order are preserved.
- Removed the Other views section, including the Someday and In progress navigation links. No tasks or status records are deleted. In progress remains available as an individual task status. All Tasks lists unfinished tasks; completed tasks remain in Completed Tasks.
- Lists / Projects and Tags are unchanged.
- The separate Settings button opens an appearance window: font size (12–18 px relative to the original layout), font family, accent color, text color, four light background themes, and row spacing. Changes preview immediately. Save applies them permanently on that device; Cancel reverts them. Reset defaults can be previewed and saved.
- Appearance preferences are local to each browser/device and are not part of the Syncthing JSON or backups. Tracker-grid zoom is independent. The task navigation order remains in the existing synced app data.
- The V4.0.3 Today / Overdue fix is retained.

## Upgrade an existing GitHub Pages installation
1. Export a full JSON backup on each device, and pause Syncthing during the upgrade.
2. Extract life-tracker-v4.0.4-update.zip.
3. In the same repository and folder where the existing application is hosted, upload and commit these five files together:
   - index.html
   - tasks.js
   - settings.js (new file, required)
   - sync.js
   - sw.js
4. Wait for GitHub Pages deployment to finish.
5. Open or refresh the app online on both computer and Android. If you still see the old version, close all app windows and reopen online after the new service worker update. Check Version 4.0.4 in Workspace before resuming Syncthing.
6. Resume Syncthing. Keep the existing URL and local data. Do not clear site storage, uninstall the PWA, or delete the sync files.

For a fresh installation, use the complete ZIP, which includes the manifest and icons.

## Validation
JavaScript syntax and simulated navigation, migration, rename/reorder, appearance save/cancel/reset, persistence and date-filter regression tests passed. Actual GitHub deployment and Android rendering were not tested.
