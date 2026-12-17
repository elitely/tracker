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
