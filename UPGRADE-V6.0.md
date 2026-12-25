# Life Tracker 6.0 — Outliner

## Install on the existing site

1. Export a full JSON backup under Workspace → Export & backup.
2. In the same GitHub Pages folder, replace index.html, tasks.js, sync.js and sw.js. Add outliner.js and outliner.css beside them. The ZIP also contains the full app.
3. Open the app online on every device. Refresh or reopen it until each sidebar shows V - 6.0. Close any older tabs before creating outlines. Older versions can discard outline data when they sync.
4. Keep your current URL, browser storage and Supabase setup. No SQL change is needed.

## Write an outline

Choose Outliner below Tasks and Trackers. Use + beside Topics to create a topic. Select its name to open its own outline. Use + beside Subjects to create a separate outline within that topic. Each subject belongs to one topic. Use the three dots to rename or delete an item. Deleting a topic also deletes its subjects after confirmation.

On a phone, use the menu for Topics and tap Subjects to choose a subject. Select a subject or Topic outline to return to the full-width editor. Tap a bullet's text to select it. The bottom toolbar lets you insert, outdent, indent, move up or down, mark complete, add a note, and delete a branch. The dot next to a bullet toggles completion. An arrow folds or expands its children.

| Keyboard | Action |
| --- | --- |
| Enter | Split the bullet or insert a new one |
| Shift + Enter | Add a line break |
| Tab / Shift + Tab | Indent / outdent the branch |
| Alt + Up / Down | Move a branch among siblings |
| Ctrl or Command + Enter | Toggle completion |
| Backspace on an empty leaf | Outdent or remove the empty bullet |

Search matches text and notes within the open outline and shows matching bullets with their parents. Clear search before rearranging branches. Use Add bullet to start at the top level.

## Export and sync

Export the current subject with its topic name, the entire topic, or all topics. Markdown and plain text preserve indentation and checkbox marks. OPML stores hierarchy with _note and _status attributes. Support for these attributes varies by reader. Downloads include folded branches and ignore the search filter.

The app saves locally as you type. Workspace sync status shows whether your changes have reached another device. Full JSON backups include the outlines. Use full JSON for restoration. Importing an older backup replaces all current records, including outlines. Concurrent edits to the same outline on different devices may need conflict review. Sync before switching devices.

The automated tests use simulated browser events and a mock cloud service. Physical phone layout, live browser interaction and live Supabase deployment remain unverified.
