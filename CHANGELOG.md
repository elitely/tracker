# Life Tracker changelog

Each released update has a distinct application version. Releases are listed
newest first. Application versions do not change the existing cloud/backup
data schema.

## V - 6.4 — Topic colors and bold selected topic
- Choose a color from the topic edit menu.

## V - 6.3 — Subject ordering and Global Settings
- Reorder subjects within a topic and restore the last section and view preferences on startup.

## V - 6.2 — Outliner search
- Removed the automatic Topic outline entry. Existing content becomes Saved notes. Search all finds topic names, subjects, bullets and notes.

## V - 6.1 — Draggable Outliner topics
- Drag topic handles on desktop or mobile. Arrow keys, Home and End also move topics. The order is saved for sync, backups and exports.

## V - 6.0 — Outliner
- Added topic and subject outlines, nested branches, completion, notes and search.
- Added a mobile editor with a separate subject picker and touch controls.
- Added Markdown, text and OPML downloads with topic and subject names.
- Full JSON backups, cloud sync and folder sync now include outlines.

## V - 5.6 — Carry recurring subtask progress
- Recurring main tasks retain checked and unchecked subtask states when new copies are generated.
- Custom recurrence templates carry checked states forward; matching checked items transfer to already-generated later unfinished occurrences upon main-task completion.
- Existing later copies keep their independently checked items, other row edits and order; completed history is untouched.
- Manual Duplicate still creates an independent, unchecked checklist.
- Updated version history and service-worker cache to 5.6. No data schema change.

## V - 5.5 — Upcoming planning horizons
- Restored the Upcoming sidebar label, including migration of the former Next 3 Months default.
- Upcoming uses three non-overlapping future date groups in Board and List views: up to 3 months, after 3 through 6 months, and after 6 months through 1 year.
- Each unfinished task appears once, according to its earliest future start or due date; dates and counts update automatically.
- Today's completed tasks and the Completed archive retain the V5.4 behavior.
- Updated in-app history and offline service-worker cache to 5.5. No data schema change.

## V - 5.4 — Today’s completions and next 3 months
- Added Completed today in the Today / Overdue board lane and List view.
- Today's completed records appear in the sidebar Completed Tasks view on the next local day; existing records without completion dates remain in the archive.
- Next 3 Months replaces Upcoming, with a rolling three-calendar-month limit on future due or start dates. The saved view order and other custom names are retained.
- Counts, search and priority filtering are consistent with the new date views.
- Updated in-app history and service-worker cache to 5.4; no data schema change.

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
