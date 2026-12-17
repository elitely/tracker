# Life Tracker V4.0.5 — streamlined task interface

The Task Management tab now uses a flat, divider-separated list rather than individual cards. Existing functionality is preserved.

- Square task checkboxes with larger touch targets, compact task titles, and a secondary metadata line for recurring schedules, project, dates, progress and subtasks.
- Tag colors appear as small dots beside the task, and colored tag-shaped icons appear in the sidebar.
- Projects have a colored list icon; customize it in the project's three-dot edit menu. Existing projects are assigned a consistent display color automatically without modifying their records.
- Views, Lists / Projects, and Tags are independently collapsible. The five standard views retain their names and reorder controls.
- Right-side priority indicators, note shortcuts, and edit buttons.
- Existing search, sorting, priority filter, list/board switch, settings, exports, offline PWA and Syncthing retained. Tracker layout is unchanged.
- The reference image includes additional timer/estimate features. These are not introduced in this visual update.

Project colors are stored in the existing project records and included in ordinary JSON backups and data synchronization. Appearance preferences remain local to each device (V4.0.4).

## Updating an existing installation
1. Export a full JSON backup on both devices and pause Syncthing before upgrading.
2. Extract the update zip and upload **index.html, tasks.js, sync.js, sw.js** to the same GitHub Pages repository, replacing existing files together. Keep settings.js and all other files from V4.0.4.
3. Wait for GitHub Pages deployment, then open/refresh online on both devices. Confirm Version 4.0.5 in Workspace before resuming Syncthing. Do not clear site storage or remove the existing installation.
4. If upgrading from an earlier version without settings.js, instead use the complete ZIP, which includes all required app files.

## Validation
Node syntax checks and simulated navigation, category customization, section collapse, metadata rendering, project color persistence, Today / Overdue and appearance setting regressions passed. Actual desktop and Android visual rendering and live Syncthing deployment have not been verified.
