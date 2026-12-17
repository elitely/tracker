# Life Tracker V4.0.7 — Right workspace sizing

- Tasks now has independent zoom controls in the upper toolbar: minus, current percentage (click to reset to 100%), and plus. Range: 60–150% in 10% increments. The right workspace scales, not the left sidebar or dialogs. Tasks starts at 100%, regardless of the previously saved Tracker zoom.
- Settings > Appearance now includes a separate Right panel font size (12–24 px; default 16 px). It affects both Tasks and Trackers, including their headings and metadata. Sidebar and dialog font size is independently adjustable using the previous 12–18 px preference. Existing appearance settings are retained; the new right-side size defaults to at least 16 px or the previously chosen font size, whichever is larger.
- Increased readability of task metadata and toolbar text. The Settings preview reflects the right panel font.
- Tasks zoom and appearance sizes persist locally on each device, allowing different Windows and Android settings. Tracker zoom remains separately stored as before.
- All tasks, trackers, notes, syncing, filtering, export, offline functionality, and startup behavior are unchanged.

## Upgrade
Export a full JSON backup first. Upload index.html, tasks.js, settings.js, sync.js, sw.js from the update archive to the existing GitHub Pages repository. Wait for deployment and reopen the application online on both devices. Confirm Version 4.0.7 in Workspace. Do not clear site storage or remove the installed PWA.

## Validation
JavaScript syntax, simulated task zoom limits/reset/persistence, separate panel font preferences, preview/save/cancel/reset, existing appearance migration, startup and task-filter regression tests passed. Actual desktop and Android visual rendering and live deployment have not been verified.
