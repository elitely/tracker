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
