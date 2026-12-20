# Life Tracker changelog

Each released update has a distinct application version. Releases are listed
newest first. Application versions do not change the existing cloud/backup
data schema.

## V - 5.3 — Draggable task lists
- Renamed the Lists / Projects sidebar section to Tasks Management.
- Drag the grip beside a list to move it up or down on desktop or mobile.
- Keyboard support: focus the grip and use Up/Down or Home/End.
- Saved list order is included in offline storage, JSON backups and cloud sync.
- List IDs, tasks, list colors, tags, tracker records and recurrence settings remain intact.
- Updated the in-app release history and service-worker cache to 5.3.

## V - 5.2 — Compact mobile tracker layout and version history
- Reduced wasted horizontal space in the phone's tracker-name column.
- Kept words intact and made multiple-word labels wrap at normal boundaries.
- Retained drag handles and tracker icons; moved note indicators underneath
  the icons on phones and hid the decorative arrow.
- Desktop tracker layout, measurements and cloud synchronization unchanged.
- Added Workspace → Version history with release descriptions.
- Updated sidebar, browser title, Workspace and offline cache to 5.2.

## V - 5.1 — Whole-word wrapping
- Corrected tracker names breaking between individual letters.
- Increased name-column room, retained drag handles, and updated the version
  label style to “V - 5.0”.
- The original word-wrap archive and then-installed app still displayed 5.0;
  this change is retrospectively assigned release 5.1 for clarity.

## V - 5.0 — Draggable trackers
- Added draggable tracker rows, including category/kind/search and completed views.
- Automatically persisted and synchronized tracker order.
- Retained draggable subtasks.

## V - 4.2.1 — Draggable subtasks
- Added mouse, touch and keyboard subtask reordering.
- Preserved subtask content, checkbox state and stable IDs.
- Hardened cached cloud snapshots against unintentional nested local mutation.

## V - 4.2.0 — Supabase cloud synchronization
- Added optional authenticated PC/mobile cloud synchronization.
- Retained local/offline data, revision history, export and backups.
- Added safe conflict review and stale-write protection.

For new releases, update this changelog, the in-app release list, the displayed
version labels, the service-worker cache version and the ZIP's filename together.
