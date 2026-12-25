# Life Tracker V - 6.2 — Outliner search

**Current release:** [UPGRADE-V6.2.md](UPGRADE-V6.2.md).
See [CHANGELOG.md](CHANGELOG.md) or Workspace → Version history.

- **Outliner** organizes topics, subjects and nested notes. See the current upgrade guide for mobile controls and exports.
- **Recurring subtasks:** checked items carry forward to new occurrences. Matching checked items also carry to already-generated later unfinished copies when the main task is completed.
- **Upcoming:** three separate rolling periods, Next 3 Months, Next 6 Months, Next 1 Year.
- **Today / Overdue:** completed tasks remain in Completed today until the next local day, then appear in the Completed Tasks view.
- Existing records, settings, data schema, offline support and cloud configuration are retained.

## Previous release notes (historical labels)

# Life Tracker V - 5.0 — Compact mobile tracker view

**Latest update:** [UPGRADE-V5.0-MOBILE-COMPACT.md](UPGRADE-V5.0-MOBILE-COMPACT.md) reduces the phone tracker-name column width without breaking words or changing the desktop layout, existing data or Supabase project.

Previous release notes below.

# Life Tracker V - 5.0 — Tracker name word-wrap patch

**Latest update:** [UPGRADE-V5.0-WORD-WRAP.md](UPGRADE-V5.0-WORD-WRAP.md) fixes mid-word letter breaking, gives tracker names more space, and changes the version label. No database migration or setup is required.

Previous release notes below.

# Life Tracker V5.0 — Draggable trackers and subtasks

**Start here:** [UPGRADE-V5.0.md](UPGRADE-V5.0.md) explains tracker drag handles, category and completed-list ordering, automatic saving and the three-file upgrade from V4.2.1. The existing Supabase project and data schema remain unchanged.

The complete V4.2.1 subtask ordering feature is retained. For a new cloud project, follow [UPGRADE-V4.2.0.md](UPGRADE-V4.2.0.md).

## Previous release notes

# Life Tracker V4.2.1 — Draggable subtasks

**Upgrade:** [UPGRADE-V4.2.1.md](UPGRADE-V4.2.1.md) explains the new drag handles, touch/keyboard reordering, and the five-file upgrade. Existing Supabase setup and data remain unchanged.

For a brand-new Supabase setup, follow [UPGRADE-V4.2.0.md](UPGRADE-V4.2.0.md). Previous release notes below.

# Life Tracker V4.2.0 — Cloud Sync Edition

**Start here:** [UPGRADE-V4.2.0.md](UPGRADE-V4.2.0.md) contains the complete Supabase setup, GitHub Pages upgrade, PC and Android enrollment, important backup and privacy procedures, and validation notes.

The application now supports optional built-in Supabase cloud synchronization alongside its existing offline local storage and optional Syncthing folder mode. It requires a privately configured Supabase project and matching account on each device. The included [supabase-setup.sql](supabase-setup.sql) creates the authenticated revision database. No project credentials or personal records are included.

## Previous release notes

The historical release notes below describe older versions and their original behavior. Follow the V4.2.0 guide for the current upgrade.

# Life Tracker V4.1.4 — Organized exports and individual records

## Organized ZIP exports
Open Workspace → Export & backup (also available under Export tasks). Choose Notes folders (Markdown for Obsidian or plain text) or Complete records (Markdown).

Notes archives:
- Daily Notes/YYYY-MM/YYYY-MM-DD.md (or .txt), one file per nonempty dated daily note.
- Tracker Notes/Category/Title — Record ID.md, one file per tracker with notes.
- Task Notes/Project/Title — Record ID.md, one file per task with notes, including completed tasks.

Complete records archives include Daily Notes plus Trackers/Category and Tasks/Project, including records without notes. Markdown documents include YAML frontmatter properties (title, identifier, type, status, dates, tags, project/category, repeat information where relevant), original notes, task subtasks and tracker dated measurement history. Notes exports omit subtasks and tracker measurement history. Existing free-form dated notes are preserved as written; the app does not invent dates for notes without dates.

Extract the ZIP into a private Obsidian vault folder or read the individual files in any Markdown/text editor. Exports are snapshots, not a two-way Obsidian sync. Filenames use sanitized titles and record IDs to help avoid collisions. Exported files are unencrypted; keep private financial or health information secure.

## Individual export
- Task Details: Export MD / Export TXT reads the current form, including unsaved edits, tags, project, recurrence and subtasks. Export does not save or change tasks. Actual completion date is retained only when the task is marked completed, and no completion date is invented for an unsaved change to Completed.
- Tracker details: Export MD / Export TXT includes stored notes, section/category, date started/completed, status and dated measurements. The individual tracker-note editor also exports the current note text, without saving it.

## Upgrade
Back up your data, then upload index.html, tasks.js, settings.js, sync.js, sw.js **and the new notes-export.js** to the existing GitHub Pages repository. Keep all files together. Wait for deployment, reopen online on both devices, verify Version 4.1.4. No data migration or changes to Syncthing schema. Do not clear site storage.

## Validation
JavaScript syntax, synthetic data export tests, ZIP extraction and CRC, UTF-8 filenames, folder structure, duplicate titles, YAML parsing, draft export and record-data preservation passed. Actual desktop/Android browser downloads and live Obsidian import not verified.

---

# Life Tracker V4.1.3 — Larger note windows

Daily Notes (in both Tasks and Trackers) and individual Tracker Notes now use an expanded writing dialog: up to 1080 px wide and 820 px tall on desktop, nearly full width and height on mobile. Text areas use more of the available space and retain resizing and scrolling. Note text is at least 16 px; the footer remains accessible while scrolling. Task Details also opens in a wider dialog with a larger note field. Other dialogs retain their original dimensions.

Existing date selection, insert-date, note contents, saving, export, offline storage and synchronization are unchanged. No data migration is required.

## Upgrade
Export a backup, then upload index.html, tasks.js, settings.js, sync.js and sw.js to the existing repository. Reopen online after deployment, verify Version 4.1.3. Do not clear storage.

Validation: JavaScript syntax, dialog mode routing and responsive CSS declarations checked. Actual desktop and mobile rendering and keyboard behavior have not been verified.

---

# Life Tracker V4.1.2 — Daily Note on Tasks

The Tasks toolbar includes the existing Add Daily Note button beside New task. It opens exactly the same date-based Daily Note dialog as the Trackers button. Notes are shared between tabs, not duplicated; they retain the existing offline storage, full backup, notes export and Syncthing behavior.

All other app behavior remains unchanged, including startup in Today / Overdue and custom recurring tasks.

## Upgrade
Back up your data and upload index.html, tasks.js, settings.js, sync.js and sw.js to your existing GitHub Pages repository. Reopen online and verify Version 4.1.2. Do not clear site storage.

Validation: syntax and shared daily-note event wiring checked; actual device deployment not verified.

---

# Life Tracker V4.1.1 — Default Today / Overdue view

On startup or refresh, Tasks opens directly in Today / Overdue instead of Collect. The existing date filter continues to exclude tasks with no scheduled dates. The existing New task behavior is unchanged: when creating a task in Today / Overdue the due date is prefilled with today, and it can be cleared or edited.

All other behavior, including custom recurring tasks, sidebar preference persistence, zoom, appearance and Syncthing, is unchanged.

## Upgrade
Export a full JSON backup, then upload index.html, tasks.js, settings.js, sync.js and sw.js to the same GitHub Pages repository. Reopen online after deployment and verify Version 4.1.1, without clearing site storage. Upgrade both devices before using custom recurrence.

Validation: simulated startup, filter, active navigation, task creation defaults and Collect navigation passed. Actual device deployment not verified.

---

# Life Tracker V4.1.0 — Custom recurring tasks

In Task Details, choose Repeat → Custom… . Set the interval (1–999), unit (days, weeks, months, years), weekdays for weeks, schedule start and optional inclusive end date. The editor previews up to five upcoming dates.

- Keep every copy: create each scheduled occurrence even if prior copies remain open; one upcoming copy is visible in Upcoming.
- Skip missed dates: skip ungenerated dates earlier than today; existing copies remain, and one upcoming copy is kept.
- Wait until completed: keep only one pending occurrence at a time; the next date follows the calendar schedule and skips missed dates after completion.
- Monthly/yearly schedules use the original anchor day, clamped to the last day of shorter months, including leap years. Weekly intervals are anchored to the Monday-start week containing the start date.
- On the first custom save, the task is assigned its first recurrence due date, and its ordinary start date is cleared. Schedule start is the anchor. New generated copies have separate task completion states and reset subtasks. Existing copies remain when you edit a schedule; updated rules/templates apply to subsequent generation. Choose Repeat: None and confirm to stop the entire schedule without deleting existing copies. Deleting one copy does not stop the series.
- Preset daily/weekly/monthly/yearly repeats retain their original repeat-after-completion behavior.
- Copies are generated when the app is open, resumed, or reopened; the PWA does not run a background scheduling service when closed. Very old schedules are processed in batches of up to 366 dates each pass.

Recurring rules and generation progress are included in full JSON backups, task JSON export and Syncthing data, with stable occurrence IDs. If simultaneous offline changes conflict, the existing sync conflict review applies.

## Upgrade
Before uploading, export full JSON backups on both devices and pause synchronization. Update index.html, tasks.js, settings.js, sync.js and sw.js together in the existing GitHub Pages repository. Reopen online and check Version 4.1.0 on both computer and Android before using custom recurrence or resuming Syncthing. Older versions do not preserve the new series registry. Do not clear site storage.

## Validation
JavaScript syntax and simulated recurrence tests passed for intervals, selected weekdays, month-end, leap-year dates, inclusive ends, policies, idempotent generation, deletion, stopping a series, schedule edits, and legacy repeat behavior. Actual browser/Android rendering and live two-device sync are not verified.

---

# Life Tracker V4.0.10 — Correct Today / Overdue filtering

An undated task is no longer placed in Today / Overdue simply because it was created today. Only unfinished tasks with an explicitly scheduled start date or due date of today or earlier are included. Completed tasks and unscheduled tasks are excluded. An undated task still appears in its normal Collect or project view, and All Tasks. The sidebar count and task list use the same predicate. Future dates remain eligible for Upcoming.

No task data is modified by the correction. The earlier sidebar state persistence, zoom and appearance settings remain intact.

## Upgrade
Back up your data, upload index.html, tasks.js, settings.js, sync.js and sw.js to the existing GitHub Pages repository, then reopen online after deployment. Confirm Version 4.0.10. Do not clear site storage.

Validation: JavaScript syntax, simulated Today / Overdue list/count/board, blank/invalid/future/start/due/completed date combinations, and sidebar state persistence tests passed. Actual desktop/Android deployment not verified.

---

# Life Tracker V4.0.9 — Remember sidebar sections

Views, Lists / Projects, and Tags each remember whether they were last expanded or collapsed. The preference is saved automatically in local browser storage, restored on refresh or reopening the PWA, and kept separate for each device. First-time users see all three expanded. Existing behavior of opening a section after saving a project or tag is retained and remembered.

No changes to task records, trackers, dates, sync data, or other settings. Clearing browser/site storage resets these UI preferences.

## Upgrade
Back up your data, upload index.html, tasks.js, settings.js, sync.js and sw.js to the existing GitHub Pages repository, then reopen online after deployment. Confirm Version 4.0.9. Do not clear site storage.

Validation: JavaScript syntax and simulated collapse/expand, refresh, tab switch, and unavailable/invalid local storage tests passed. Actual device rendering and deployment not verified.

---

# Life Tracker V4.0.8 — Compact personalized header

- Tasks appears on the left and Trackers on the right. Tasks remains the startup tab.
- The subtitle now reads “V4.0.8 · Mamunur Rashid” in a slightly smaller font (10 px at the default sidebar size).
- No changes to task or tracker data, sync, zoom, settings or other behavior.

## Upgrade
Export a full JSON backup first, then upload index.html, tasks.js, settings.js, sync.js and sw.js from the update archive to the existing GitHub Pages repository. Wait for deployment, reopen online, confirm Version 4.0.8. Do not clear site storage.

Header order and text verified in source; simulated tab and task regression tests passed. Actual device rendering/deployment not verified.

---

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

---

# Life Tracker V4.0.6 — Tasks opens by default

Life Tracker starts with the Tasks tab selected and the existing Collect view open. Switching to Trackers remains available; reopening or refreshing the app returns to Tasks.

All V4.0.5 interface features and previous data, offline, and synchronization functionality are retained. No data schema changes.

## Installing the update
Export a full JSON backup first. Upload index.html, tasks.js, settings.js, sync.js and sw.js from the update archive to the existing GitHub Pages repository. Wait for deployment, close and reopen the app online, and confirm Version 4.0.6 in Workspace. Do not clear site storage or delete your synced data.

Startup and tab-switch behavior and task filter regression tests passed using a simulated UI. Actual device deployment has not been verified.

---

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

---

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

---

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

---

# Life Tracker 4.0.2 — Task Tags

A dedicated Tags section now appears immediately below Lists / Projects in the Tasks sidebar. It is independent of the habit-tracker Types / Tags section.

- Existing comma-separated task tags are discovered automatically, including tags on completed tasks. Matching is case-insensitive and ignores surrounding whitespace. No sample tags or tasks are created.
- Click + beside Tags to create a tag, select a color, and choose its position.
- Click any tag to filter open tasks across all lists and projects. The number beside a tag counts open tasks, not completed ones. Completed tagged tasks also appear in the tag's board-view Completed lane and remain in the Completed Tasks view.
- Click the three-dot button to rename, recolor, reorder by position, or delete a tag. Renaming updates associated open and completed tasks. Deleting removes the tag from associated tasks, not the tasks themselves.
- Select saved tags using the chips in the task editor, or type new comma-separated tags. A task can have multiple tags. New tasks created from a tag view start with that tag assigned.
- The Tags header collapses/expands the sidebar section. Task tag metadata, assignments and order are saved offline, included in full JSON backups and Syncthing revisions. Task-only JSON export also includes tag metadata.
- The V4.0.1 layout and all existing tracker and task features are retained.

## Updating
Back up each device and temporarily pause Syncthing. Replace index.html, tasks.js, sync.js and sw.js together in the existing GitHub Pages repository. Reopen online on both devices and verify Version 4.0.2 in Workspace before resuming Syncthing or editing tags. Older versions do not retain the new tag registry. Do not clear storage, unlink folders, uninstall, or delete revision files.

Validation: JavaScript syntax; simulated UI and data migration tests; case-insensitive matching, filtered counts and board history; multiple-tag assignment; creation, rename, color and position; delete without loss of tasks; backup normalization; and independent task/tag sync merge passed. Actual Android visual rendering and live two-device transfer are not verified here.

---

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

---

# Life Tracker 4.0 — Task Management

Upgrade **every device to 4.0 before creating tasks or resuming Syncthing**. Older versions do not understand task data and can discard it when synchronizing. Export independent full JSON backups on both devices and pause synchronization during the upgrade. Upload index.html, tasks.js, sync.js and sw.js to the same GitHub Pages repository root. Reopen online, refresh until Version 4.0 is visible in Workspace, and then resume synchronization. Do not clear browser storage or delete revision files. Existing tracker data and folder handles are retained.

Select Tasks in the sidebar. Quick capture goes into Inbox or the currently selected custom list; use New task to set dates, priority, status, tags, notes, repeat and subtasks. Completing a recurring task creates its next occurrence, based on completion or a later scheduled due date. Reopening a completed occurrence does not delete the next occurrence. Switch between list and status board; change status in task details. Task export supports XLSX, CSV, TXT, Markdown and task-only JSON. Use Workspace > Export & backup > JSON for a restorable full backup including trackers and tasks. Task-only JSON is an export, not a full restore file. Existing tracker-specific exports remain tracker-specific. No scheduled notifications or drag-and-drop board moves are implemented.

Offline assets include tasks.js. Actual installed Android PWA and live Syncthing synchronization require device verification.


---

# Life Tracker V3.2.3 — Compact workspace

The sidebar footer is reduced to one Workspace button. It opens an in-app window with Export & backup, Archived trackers, Syncthing sync, installation (when not already installed), and local-storage/version information. A small live status dot remains on the Workspace button, with a short label when reconnection, conflict review or a sync error needs attention. The main-panel reconnect button remains available when needed. Use the back arrow in the Export, Archived trackers or Syncthing window to return to Workspace.

## Upgrade

Export a JSON backup on each device first. Extract the update ZIP, then replace index.html, sync.js and sw.js together in the same GitHub Pages repository and URL. README.md is optional. Wait for deployment, then reopen or refresh the PWA online. Verify V3.2.3 in the sidebar brand or Workspace window. Do not clear storage, uninstall, unlink your folder, change URLs or delete revision files.

Existing tracker data formats, saved folder handles, revision history, permissions, and merge logic are unchanged from V3.2.2. The new Workspace window permits background sync, just like the existing Syncthing window. Editing/export/backup dialogs still pause incoming merge operations as before. Installation is offered only when the app has not already been installed in the active session.

Validation: JavaScript syntax, sidebar structure, simulated Workspace navigation, status changes, folder permission recovery, and installation visibility passed. The actual desktop/mobile visual rendering and PWA upgrade on Android were not verified in a live browser in this environment.

---

# Life Tracker V3.2.2 — Android folder reconnection

## Updating from V3.1, V3.2 or V3.2.1

1. Export a separate JSON backup on **each** device (Export & backup → JSON backup). Keep those backups outside the Syncthing folder and never upload them to GitHub.
2. Extract the update ZIP and upload **index.html, sync.js and sw.js together** (README.md is optional) to the same GitHub Pages repository, branch and folder. The full ZIP also contains the manifest, app icons and .nojekyll for a fresh installation. Do not change your GitHub Pages URL.
3. Wait for GitHub Pages to finish deploying. Open the app online on each device, then close and reopen or refresh it again. Confirm **Version 3.2.2** in the sidebar. Do not clear site data, uninstall the app or delete revision files.
4. If Android has paused access, tap **Reconnect folder** in the tracker toolbar or sidebar. Chrome may show a read/write permission prompt. If it offers **Allow on every visit**, choose it. If permission is denied or the remembered folder cannot be accessed, tap **Reselect sync folder** and select the exact same Syncthing folder. Confirm reconnecting to that folder.
5. Wait until Life Tracker reports the folder is up to date. Syncthing still needs to finish transferring the revision files independently. If the app requests a conflict review, compare the local and received records before selecting a copy.
6. Make a small test edit, let Syncthing transfer the change, and verify the edit on the other device.

## Android permission behavior

A PWA cannot grant itself permission to access an Android folder. Chrome/device policy determines whether access is retained between sessions. Life Tracker remembers the folder in IndexedDB, checks permissions when returning to the app, and never launches a permission prompt in the background. The explicit Reconnect and Check / save now buttons request access directly from a tap; once granted, automatic folder checks resume. If the browser offers only temporary access, a new tap may still be needed after a full close or revocation.

Reselecting the same folder retains the existing merge baseline and history, including pending local changes. Linking a different folder remains a separate action. No data is automatically deleted or reset during reconnect. If the browser does not support external folder access, manual JSON export/import via Syncthing still works; importing replaces current records, so use independent backups first.

Version labels and the service worker cache name are now consistent. The V3.2.1 mobile sticky-column fix and all V3.2 data and revision formats remain intact. No Google Drive or login is added.

## V3.2.2 validation

JavaScript syntax checks and simulated folder-permission tests passed for permission suspended at startup, direct-gesture reconnect, denied access with unsynced local notes, same-folder reselect preserving the revision ancestry, Check / save now, and local edits while permission is paused. This environment could not run a real Chromium executable; Android-specific permission persistence, actual file-picker behavior, and PWA offline/update behavior still need to be verified on your device.

--- 

# Life Tracker V3.2 — Syncthing Recovery Edition

## Upgrade safely from V3.1

1. Stop editing on both devices. Export a JSON backup from each device (Export & backup → JSON backup). Keep these outside the shared Syncthing folder. Keep both if they contain different records. Never upload personal JSON data to GitHub.
2. Extract the V3.2 ZIP. Upload the contents to the **same GitHub repository and branch** used by V3.1, replacing the application files. In particular, replace index.html, sync.js and sw.js together. Keep the same GitHub Pages URL; this preserves local browser storage and the saved folder handle when available.
3. After GitHub Pages deploys, open the site online on each device. Close/reopen or refresh again to activate the new service worker. The sidebar displays V3.2. Do not clear browser site data or uninstall the app to force the update. Once the new version is loaded, it can work offline. Use V3.2 on both devices before resuming edits.
4. If necessary, open Syncthing sync and grant folder access again. Wait until Syncthing is up to date, then Check / save now. Missing historical parent files no longer make the entire folder unreadable.

## If you deleted the revision files

1. Make sure the device you choose as the source contains all records you want to keep. Compare your independent backups. If the other device has unique changes, preserve those before continuing.
2. On this source device, open Syncthing sync → Recover / reset from this device. Read the confirmation. This downloads a JSON backup, writes a separate recovery JSON backup in the linked folder, and creates a new full revision. It does not delete any existing revision files. Use the recovery action on **one device only** initially.
3. Let Syncthing transfer the new files. On the other device, open Life Tracker V3.2 and select Check / save now. If a review is requested, download the received copy and compare it with your local backup. Choose Use received copy only if it contains the data you want, or Keep this device if you want the local data instead. Overlapping edits require review.
4. Verify trackers, notes, daily entries and completed projects on both devices. Make a small test change on one, allow Syncthing to finish, and verify it arrives on the other. Then test offline use.

## What's changed

- Missing revision references are listed by filename, but no longer automatically block synchronization.
- Every new revision stores a full snapshot and its known ancestry. The app also attempts to retain the last common snapshot in local storage, subject to browser quota.
- Three-way merging combines compatible changes when a common base is known and ancestry can be verified (e.g., separate tracker ticks, separate dates or separate notes). Conflicting edits to the same value or text, incompatible structural edits, or uncertain history require a choice; no blind last-write-wins.
- Recovery/reset creates a backed-up full snapshot. If files are corrupt or still transferring, the app stops rather than ignoring them. Wait for transfer or move the corrupt file to a safe backup outside the shared folder before retrying. If needed, link a fresh shared folder after backing up both devices.
- Optional automatic cleanup is OFF by default. Enable it in Syncthing sync → Automatically clean old history. It removes only verified ancestors older than 30 days, retaining at least 30 newest revisions and all independent heads. Syncthing propagates deletions. Keep separate JSON backups. Cleanup is not a hard cap; young revisions, independent histories and recovery backup files are retained.
- No Google Drive or login; GitHub Pages hosts code only. Data remains local and in the linked folder. The private JSON data is not encrypted by Life Tracker. Folder access needs a supported browser and permission; manual import/export remains available. Automatic folder checks run while the app is open, and Syncthing handles transfer separately.

## New installation

Create a GitHub repository, upload the application files at its root, enable Settings → Pages → Deploy from a branch → main → / (root), and open its HTTPS URL in Chrome. Install via Chrome's Install app / Add to Home screen option. Create a dedicated Syncthing shared folder, link it on the first device, let files transfer completely, then link it on the second device. Import any previous JSON backup on the source device first. Never upload the shared data folder to GitHub.

## Testing

JavaScript syntax checks and simulated folder tests passed for independent edit merging, overlapping-edit conflict detection, missing ancestor recovery, empty-folder recovery/reset, unknown ancestry safety, and retention of 30 snapshots. Actual Chrome/Android file permissions, service worker installation/update, and Syncthing transfer were not tested in this environment.
