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
